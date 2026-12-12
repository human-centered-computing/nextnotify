import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {generateKeyPairSync, sign, randomBytes, createHmac} from 'node:crypto';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

const directory = mkdtempSync(join(tmpdir(), 'synthetic-nextnotify-'));
const config = join(directory, 'sources.json');
const receiptKey = randomBytes(32).toString('hex');
const tenant = 'synthetic-tenant-a';
const recipient = 'synthetic-recipient';
const issuer = 'http://127.0.0.1:18990/realms/synthetic-nextnotify';
const appUrl = 'http://127.0.0.1:18991/api/nextnotify';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const kid = 'synthetic-only';
const jwk = {...publicKey.export({format:'jwk'}), kid, use:'sig'};
const jwks = createServer((req, res) => {
  if (req.url !== '/certs') { res.writeHead(404).end(); return; }
  res.writeHead(200, {'content-type':'application/json'}).end(JSON.stringify({keys:[jwk]}));
});
jwks.listen(18990, '127.0.0.1');
await once(jwks, 'listening');
writeFileSync(config,JSON.stringify({
  nextsupport:{clientId:'fixture-support-service',route:'/nextsupport?ticket=',receiptKeyEnv:'SYNTHETIC_RECEIPT_KEY'}
}), {mode:0o600});
const child = spawn(process.execPath, ['service/server.mjs'], {
  cwd:'/app', stdio:['ignore','inherit','inherit'],
  env:{...process.env, PORT:'18991', NEXTNOTIFY_SOURCES_FILE:config,
    NEXTNOTIFY_DATABASE:join(directory,'fixture.sqlite'), NEXTNOTIFY_ISSUER:issuer,
    NEXTNOTIFY_AUDIENCE:'nextnotify', NEXTNOTIFY_JWKS_URL:'http://127.0.0.1:18990/certs',
    SYNTHETIC_RECEIPT_KEY:receiptKey}
});
const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');
const clock = () => Math.floor(Date.now()/1000);
function jwt(sub, tenantId, roles, azp='fixture-browser') {
  const claims = encode({sub,tenant_id:tenantId,realm_access:{roles},aud:'nextnotify',
    iss:issuer,azp,exp:clock()+120});
  const payload = encode({alg:'RS256',kid})+'.'+claims;
  return payload+'.'+sign('RSA-SHA256',Buffer.from(payload),privateKey).toString('base64url');
}
async function request(path,token,body,expected) {
  const headers = {};
  if (token) headers.authorization = 'Bearer '+token;
  if (body !== undefined) headers['content-type']='application/json';
  const res = await fetch(appUrl+path,{method:body===undefined?'GET':'POST',headers,
    body:body===undefined?undefined:JSON.stringify(body),redirect:'error',
    signal:AbortSignal.timeout(4000)});
  assert.equal(res.status,expected,path+' status');
  return await res.json();
}
try {
  let ready = false;
  for (let i=0; i<30; i++) {
    try {
      const h=await request('/health',null,undefined,200);
      if (h.status==='ok' && h.service==='nextnotify') { ready=true; break; }
    } catch {}
    await new Promise(r=>setTimeout(r,300));
  }
  assert(ready,'exact NextNotify entrypoint health');
  const intended=jwt(recipient,tenant,['nextnotify.view']);
  const otherTenant=jwt(recipient,'synthetic-tenant-b',['nextnotify.view']);
  const otherSubject=jwt('synthetic-other',tenant,['nextnotify.view']);
  const producer=jwt('synthetic-source',tenant,['nextnotify.produce'],'fixture-support-service');
  const event={version:1,source:'nextsupport',eventId:'fixture-event-1',target:'SUP-FIXTURE',
    title:'Synthetic support update',preview:'Local acknowledgement fixture',category:'status',
    priority:'action',recipients:[recipient]};
  const queued=await request('/events',producer,event,202);
  assert.match(queued.id,/^[a-f0-9-]{36}$/);
  await request('/inbox',null,undefined,401);
  assert.equal((await request('/inbox',intended,undefined,200)).items[0].id,queued.id);
  for (const wrong of [otherTenant,otherSubject]) {
    assert.equal((await request('/inbox',wrong,undefined,200)).items.length,0);
  }
  await request('/notifications/'+queued.id+'/read',intended,{},409);
  const plain=encode({sub:recipient,tenant,target:event.target,source:event.source,
    notification:queued.id,exp:clock()+120});
  const receipt=plain+'.'+createHmac('sha256',receiptKey).update(plain).digest('base64url');
  const confirmed=await request('/notifications/'+queued.id+'/read',intended,{receipt},200);
  assert.equal(confirmed.unread,0);
  assert.equal((await request('/count',intended,undefined,200)).unread,0);
  const history=await request('/inbox?status=read',intended,undefined,200);
  assert.equal(history.items.length,1);
  assert.equal(history.items[0].id,queued.id);
  console.log('Real product entrypoint: health, signed tenant/subject scoped read, receipt acknowledgement and read history passed. Network isolated; no external provider.');
} finally {
  child.kill('SIGTERM');
  jwks.close();
}
