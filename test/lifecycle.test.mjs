import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { Store } from '../service/store.mjs';
import { server } from '../service/server.mjs';

const key='synthetic-key-for-source-receipts-123456789';
const sources={nextsupport:{clientId:'support-service',route:'/nextsupport?ticket=',receiptKey:key}};
const user={sub:'alice',tenant:'institution-a',roles:['nextnotify.view']};
const producer={...user,clientId:'support-service',roles:['nextnotify.produce']};
const event={version:1,source:'nextsupport',eventId:'evt-1',target:'SUP-123',title:'Support update',preview:'Open your support record',category:'status',priority:'action',recipients:['alice','bob']};
function receipt(id,overrides={}) {
  const p=Buffer.from(JSON.stringify({sub:user.sub,tenant:user.tenant,target:event.target,source:event.source,notification:id,exp:Date.now()/1000+120,...overrides})).toString('base64url');
  return p+'.'+createHmac('sha256',key).update(p).digest('base64url');
}
test('source-confirmed read is isolated, idempotent and retained in history',()=>{
  const s=new Store(':memory:',sources); const {id}=s.ingest(producer,event);
  assert.equal(s.count(user),1); assert.equal(s.list(user).items[0].href,`/nextsupport?ticket=SUP-123&notification=${id}`);
  assert.throws(()=>s.read(user,id,null)); assert.equal(s.count(user),1);
  assert.throws(()=>s.read(user,id,receipt(id,{target:'wrong'})));
  assert.throws(()=>s.read(user,id,receipt(id,{tenant:'institution-b'})));
  assert.throws(()=>s.read(user,id,receipt(id,{exp:0})));
  assert.throws(()=>s.read(user,id,receipt(id)+'.extra'));
  assert.throws(()=>s.read({...user,sub:'mallory'},id,receipt(id)));
  assert.throws(()=>s.read({...user,tenant:'institution-b'},id,receipt(id)));
  const first=s.read(user,id,receipt(id)); assert.equal(first.unread,0);
  assert.equal(s.read(user,id,receipt(id)).readAt,first.readAt);
  assert.equal(s.count({...user,sub:'bob'}),1);
  assert.equal(s.list(user,{status:'unread'}).items.length,0);
  assert.equal(s.list(user,{status:'read'}).items.length,1);
  s.db.close();
});
test('producer ownership, replay and external URLs cannot change the source contract',()=>{
  const s=new Store(':memory:',sources);
  assert.throws(()=>s.ingest({...producer,clientId:'another-module'},event));
  assert.throws(()=>s.ingest(user,event));
  assert.throws(()=>s.ingest(producer,{...event,target:'https://attacker.example'}));
  const result=s.ingest(producer,event);
  assert.deepEqual(s.ingest(producer,{...event,recipients:['mallory']}),{id:result.id,deduplicated:true});
  assert.equal(s.count({...user,sub:'mallory'}),0); assert.equal(s.count(user),1); s.db.close();
});
test('opt-out and preference isolation apply even to critical delivery',()=>{
  const s=new Store(':memory:',sources);
  s.savePreferences(user,{language:'tr',inApp:true,modules:{nextsupport:'off'},categories:{}});
  s.ingest(producer,{...event,priority:'critical'});
  assert.equal(s.count(user),0); assert.equal(s.count({...user,sub:'bob'}),1);
  assert.equal(s.preferences({...user,tenant:'institution-b'}).language,'en');
  assert.throws(()=>s.savePreferences(user,{language:'en',inApp:true,modules:{},categories:{status:'digest'}})); s.db.close();
});
test('restart, expiry, dismissal and filters preserve server truth',()=>{
  const dir=mkdtempSync(tmpdir()+'/notify-'); const file=dir+'/store.sqlite'; let now=Date.now();
  let s=new Store(file,sources,()=>now); const {id}=s.ingest(producer,{...event,expiresAt:new Date(now+1000).toISOString()}); s.db.close();
  s=new Store(file,sources,()=>now); assert.equal(s.count(user),1);
  assert.equal(s.list(user,{source:'other'}).total,0); assert.equal(s.list(user,{search:'Support',priority:'action'}).total,1);
  now+=1001; assert.equal(s.count(user),0); assert.equal(s.list(user).total,1);
  s.dismiss(user,id); assert.equal(s.list(user).items[0].read_at,null);
  s.db.close(); rmSync(dir,{recursive:true});
});
test('HTTP boundary rejects missing authentication and forged read acknowledgements',async()=>{
  const s=new Store(':memory:',sources); const {id}=s.ingest(producer,event);
  const app=server(s,async req=>{ if(req.headers.authorization!=='Bearer synthetic') {const {Fault}=await import('../service/store.mjs');throw new Fault(401,'Authentication required');} return user; });
  const { PassThrough }=await import('node:stream');
  async function call(path,method='GET',body='',authenticated=true) {
    const req=new PassThrough(); req.url='/api/nextnotify'+path;req.method=method;
    req.headers={'content-type':'application/json',...(authenticated?{authorization:'Bearer synthetic'}:{})};
    return new Promise(resolve=>{const res={writeHead(status){this.status=status;},end(raw){resolve({status:this.status,data:JSON.parse(raw)});}};app.emit('request',req,res);req.end(body);});
  }
  try {
    assert.equal((await call('/inbox','GET','',false)).status,401);
    assert.equal((await call(`/notifications/${id}/read`,'POST','{}')).status,409);
    assert.equal((await call(`/notifications/${id}/read`,'POST',JSON.stringify({receipt:receipt(id)}))).status,200);
    assert.equal((await call('/count')).data.unread,0);
  } finally {app.close();s.db.close();}
});
