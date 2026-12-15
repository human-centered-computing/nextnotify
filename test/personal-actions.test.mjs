import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes,generateKeyPairSync,sign,createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { authenticator } from '../service/auth.mjs';
import { server } from '../service/server.mjs';
import { Store } from '../service/store.mjs';

test('Home unread action filter uses signed, personal and current source records',async()=>{
const pair=generateKeyPairSync('rsa',{modulusLength:2048});
const kid=randomBytes(12).toString('hex'), key=randomBytes(32).toString('hex');
const jwks=createServer((req,res)=>{if(req.url!=='/fixture-jwks'){res.writeHead(404).end();return;}res.setHeader('content-type','application/json');res.end(JSON.stringify({keys:[{...pair.publicKey.export({format:'jwk'}),use:'sig',kid}]}));});
async function bind(app){app.listen(0,'127.0.0.1');await once(app,'listening');return 'http://127.0.0.1:'+app.address().port;}
const issuer=await bind(jwks), aud='nextnotify';
const scope={nextsynthetic:{clientId:'fixture-sender',route:'/nextsynthetic?ticket=',receiptKey:key}};
let now=Date.now();
const store=new Store(':memory:',scope,()=>now);
const svc=server(store,authenticator({issuer,audience:aud,jwksUrl:issuer+'/fixture-jwks'}));
const url=(await bind(svc))+'/api/nextnotify';
const checked=[];
const enc=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url');
function token(sub,tenant,roles,client='fixture-portal'){const s=enc({alg:'RS256',kid})+'.'+enc({iss:issuer,aud,exp:Date.now()/1000+120,sub,tenant_id:tenant,azp:client,realm_access:{roles}});return s+'.'+sign('RSA-SHA256',Buffer.from(s),pair.privateKey).toString('base64url');}
const alice=token('alice','institution-a',['nextnotify.view']), bob=token('bob','institution-a',['nextnotify.view']), other=token('alice','institution-b',['nextnotify.view']), sender=token('producer','institution-a',['nextnotify.produce'],'fixture-sender');
const list='/inbox?status=unread&priority=action&size=3';
async function req(label,path,t,method='GET',data,expect=200){
 const res=await fetch(url+path,{method,headers:{authorization:'Bearer '+t,...(data?{'content-type':'application/json'}:{})},body:data?JSON.stringify(data):undefined});
 assert.equal(res.status,expect,label);assert.match(res.headers.get('content-type'),/^application\/json/);
 const obj=await res.json();checked.push(label);return obj;
}
async function event(label,kind,recipients,extra={}){return req(label,'/events',sender,'POST',{version:1,source:'nextsynthetic',eventId:label,target:'EXAMPLE-'+label,title:'Synthetic '+label,preview:'No user data',category:'status',priority:kind,recipients,...extra},202);}
function ack(target,id,actor='alice'){
 const s=enc({sub:actor,tenant:'institution-a',target,source:'nextsynthetic',notification:id,exp:Date.now()/1000+120});
 return s+'.'+createHmac('sha256',key).update(s).digest('base64url');
}
try{
 assert.equal((await req('fresh recipient has zero actions',list,alice)).total,0);
 const a=await event('one','action',['alice','bob']); now+=10;
 const b=await event('two','action',['alice']); now+=10;
 const c=await event('three','action',['alice']); now+=10;
 const d=await event('four','action',['alice']); now+=10;
 await event('routine','routine',['alice']); now+=10;
 await event('critical','critical',['alice']); now+=10;
 await event('expiredAction','action',['alice'],{expiresAt:new Date(now+20).toISOString()});
 now+=21;
 const page=await req('home sees only unread action and total across pages',list,alice);
 assert.equal(page.total,4);assert.equal(page.items.length,3);assert.deepEqual(page.items.map(x=>x.id),[d.id,c.id,b.id]);
 assert.equal((await req('second page contains only fourth action',list+'&page=1',alice)).items[0].id,a.id);
 assert.deepEqual((await req('bob sees only own recipient projection',list,bob)).items.map(x=>x.id),[a.id]);
 assert.equal((await req('same subject in other tenant has no records',list,other)).total,0);
 await req('approved source receipt clears own action','/notifications/'+a.id+'/read',alice,'POST',{receipt:ack('EXAMPLE-one',a.id)});
 assert.equal((await req('read action leaves alice queue',list,alice)).total,3);
 assert.equal((await req('read action does not clear bob queue',list,bob)).total,1);
 await req('dismiss removes own action only','/notifications/'+b.id+'/dismiss',alice,'POST',{});
 assert.deepEqual((await req('remaining actions measured exactly',list,alice)).items.map(x=>x.id),[d.id,c.id]);
 assert.equal(checked.length,17);
} finally {await Promise.all([new Promise(resolve=>svc.close(resolve)),new Promise(resolve=>jwks.close(resolve))]);store.db.close();}

});
