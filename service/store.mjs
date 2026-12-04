import { DatabaseSync } from 'node:sqlite';
import { randomUUID, createHmac, timingSafeEqual } from 'node:crypto';

export class Fault extends Error { constructor(status, message) { super(message); this.status = status; } }
const requireValue = (ok, status = 400, message = 'Invalid request') => { if (!ok) throw new Fault(status, message); };
const word = v => typeof v === 'string' && /^[A-Za-z0-9_.:@-]{1,160}$/.test(v);
export const defaults = () => ({ language: 'en', modules: {}, categories: {}, inApp: true });

export class Store {
  constructor(filename, sources, clock = () => Date.now()) {
    this.sources = sources; this.clock = clock;
    this.db = new DatabaseSync(filename);
    this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY, tenant TEXT NOT NULL, source TEXT NOT NULL, event_id TEXT NOT NULL,
        target TEXT NOT NULL, title TEXT NOT NULL, preview TEXT NOT NULL, category TEXT NOT NULL,
        priority TEXT NOT NULL, created_at TEXT NOT NULL, expires_at TEXT,
        UNIQUE(tenant,source,event_id));
      CREATE TABLE IF NOT EXISTS recipients (
        notification_id TEXT NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
        subject TEXT NOT NULL, read_at TEXT, dismissed_at TEXT,
        PRIMARY KEY(notification_id,subject));
      CREATE INDEX IF NOT EXISTS recipient_subject ON recipients(subject,notification_id);
      CREATE TABLE IF NOT EXISTS preferences (tenant TEXT NOT NULL, subject TEXT NOT NULL, value TEXT NOT NULL,
        PRIMARY KEY(tenant,subject));`);
  }
  now() { return new Date(this.clock()).toISOString(); }
  preferences(user) {
    const r = this.db.prepare('SELECT value FROM preferences WHERE tenant=? AND subject=?').get(user.tenant,user.sub);
    return r ? JSON.parse(r.value) : defaults();
  }
  savePreferences(user, p) {
    requireValue(p && ['en','tr','de','ar'].includes(p.language) && typeof p.inApp === 'boolean');
    for (const key of ['modules','categories']) {
      requireValue(p[key] && typeof p[key] === 'object' && !Array.isArray(p[key]) && Object.keys(p[key]).length <= 100);
      requireValue(Object.entries(p[key]).every(([k,v]) => word(k) && ['immediate','off'].includes(v)));
    }
    const clean = {language:p.language,inApp:p.inApp,modules:p.modules,categories:p.categories};
    this.db.prepare('INSERT INTO preferences VALUES(?,?,?) ON CONFLICT(tenant,subject) DO UPDATE SET value=excluded.value')
      .run(user.tenant,user.sub,JSON.stringify(clean));
    return clean;
  }
  ingest(user, event) {
    requireValue(event && event.version === 1 && word(event.source) && word(event.eventId) && word(event.target));
    const source = this.sources[event.source];
    requireValue(source && source.clientId === user.clientId && user.roles.includes('nextnotify.produce'),403,'Producer not authorized');
    requireValue(Array.isArray(event.recipients) && event.recipients.length > 0 && event.recipients.length <= 100 && event.recipients.every(word));
    requireValue(typeof event.title === 'string' && event.title.trim().length > 0 && event.title.length <= 180);
    requireValue(typeof event.preview === 'string' && event.preview.length <= 400);
    requireValue(['routine','action','critical'].includes(event.priority) && word(event.category));
    // Critical is presentation only: it never overrides the person's explicit opt-out.
    requireValue(!event.expiresAt || (Number.isFinite(Date.parse(event.expiresAt)) && Date.parse(event.expiresAt) > this.clock()));
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const prior = this.db.prepare('SELECT id FROM notifications WHERE tenant=? AND source=? AND event_id=?').get(user.tenant,event.source,event.eventId);
      if (prior) { this.db.exec('COMMIT'); return {id:prior.id,deduplicated:true}; }
      const id = randomUUID();
      this.db.prepare('INSERT INTO notifications VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(id,user.tenant,event.source,event.eventId,event.target,event.title.trim(),event.preview,event.category,event.priority,this.now(),event.expiresAt ?? null);
      for (const sub of new Set(event.recipients)) {
        // Transactional in-app delivery; no external channel is enabled or inferred.
        const p = this.preferences({tenant:user.tenant,sub});
        if (p.inApp && p.modules[event.source] !== 'off' && p.categories[event.category] !== 'off')
          this.db.prepare('INSERT INTO recipients(notification_id,subject) VALUES(?,?)').run(id,sub);
      }
      this.db.exec('COMMIT'); return {id,deduplicated:false};
    } catch(e) { this.db.exec('ROLLBACK'); throw e; }
  }
  owned(user,id) {
    const row=this.db.prepare(`SELECT n.*,r.read_at,r.dismissed_at FROM notifications n JOIN recipients r ON r.notification_id=n.id
      WHERE n.id=? AND n.tenant=? AND r.subject=?`).get(id,user.tenant,user.sub);
    requireValue(row,404,'Notification unavailable'); return row;
  }
  list(user, params = {}) {
    const size = Math.min(100, Math.max(1, Number(params.size) || 30));
    const page = Math.max(0, Math.min(100000, Number(params.page) || 0));
    requireValue(Number.isInteger(size) && Number.isInteger(page));
    let where='n.tenant=? AND r.subject=?'; const args=[user.tenant,user.sub];
    if (params.status === 'unread') { where+=' AND r.read_at IS NULL AND r.dismissed_at IS NULL AND (n.expires_at IS NULL OR n.expires_at>?)'; args.push(this.now()); }
    if (params.status === 'read') where+=' AND r.read_at IS NOT NULL';
    for(const key of ['source','priority']) if(params[key]) { where+=` AND n.${key}=?`; args.push(params[key]); }
    if(params.search) { where+=' AND (n.title LIKE ? OR n.preview LIKE ?)'; args.push(`%${String(params.search).slice(0,180)}%`,`%${String(params.search).slice(0,180)}%`); }
    for(const [key,op] of [['from','>='],['to','<=']]) if(params[key]) {
      requireValue(Number.isFinite(Date.parse(params[key]))); where+=` AND n.created_at${op}?`; args.push(new Date(params[key]).toISOString());
    }
    const join=' FROM notifications n JOIN recipients r ON r.notification_id=n.id WHERE '+where;
    const total=this.db.prepare('SELECT COUNT(*) AS count'+join).get(...args).count;
    const items=this.db.prepare('SELECT n.*,r.read_at,r.dismissed_at'+join+' ORDER BY n.created_at DESC,n.id DESC LIMIT ? OFFSET ?').all(...args,size,page*size);
    return {items:items.map(r=>this.public(r)),total,page,size,unread:this.count(user)};
  }
  count(user) { return this.db.prepare(`SELECT COUNT(*) AS count FROM notifications n JOIN recipients r ON r.notification_id=n.id
    WHERE n.tenant=? AND r.subject=? AND r.read_at IS NULL AND r.dismissed_at IS NULL AND (n.expires_at IS NULL OR n.expires_at>?)`).get(user.tenant,user.sub,this.now()).count; }
  public(r) {
    const {tenant,event_id,...safe}=r;
    const source=this.sources[r.source];
    // Routes are configured by operators, never accepted from event payloads.
    return {...safe,href:source ? `${source.route}${encodeURIComponent(r.target)}&notification=${encodeURIComponent(r.id)}` : null};
  }
  read(user,id,receipt) {
    const n=this.owned(user,id); const source=this.sources[n.source];
    requireValue(source?.receiptKey && typeof receipt === 'string',409,'Source confirmation required');
    const [payload,signature,...rest]=receipt.split('.');
    requireValue(payload && signature && !rest.length,400,'Invalid source confirmation');
    const expected=createHmac('sha256',source.receiptKey).update(payload).digest();
    const actual=Buffer.from(signature,'base64url');
    requireValue(actual.length===expected.length && timingSafeEqual(expected,actual),403,'Invalid source confirmation');
    let claims; try { claims=JSON.parse(Buffer.from(payload,'base64url').toString()); } catch { throw new Fault(400,'Invalid source confirmation'); }
    requireValue(claims.sub===user.sub && claims.tenant===user.tenant && claims.target===n.target && claims.notification===id
      && claims.source===n.source && Number.isFinite(claims.exp) && claims.exp*1000>this.clock() && claims.exp*1000<=this.clock()+300000,403,'Invalid source confirmation');
    this.db.prepare('UPDATE recipients SET read_at=COALESCE(read_at,?) WHERE notification_id=? AND subject=?').run(this.now(),id,user.sub);
    return {readAt:this.owned(user,id).read_at,unread:this.count(user)};
  }
  dismiss(user,id) {
    this.owned(user,id);
    this.db.prepare('UPDATE recipients SET dismissed_at=COALESCE(dismissed_at,?) WHERE notification_id=? AND subject=?').run(this.now(),id,user.sub);
    return {unread:this.count(user)};
  }
}
