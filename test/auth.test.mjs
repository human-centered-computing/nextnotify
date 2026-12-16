import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {authenticator} from '../service/auth.mjs';
test('real RS256 verification enforces issuer, audience, tenant, expiry and signature',async()=>{
  const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
  const jwk={...publicKey.export({format:'jwk'}),kid:'test',use:'sig'};
  const original=globalThis.fetch;globalThis.fetch=async()=>({ok:true,json:async()=>({keys:[jwk]})});
  const authenticate=authenticator({issuer:'https://nextid.test/realm',audience:'nextnotify',jwksUrl:'https://nextid.test/certs'});
  const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
  const token=(changes={},alg='RS256')=>{
    const data=encode({alg,kid:'test'})+'.'+encode({iss:'https://nextid.test/realm',aud:'nextnotify',sub:'alice',tenant_id:'institution-a',exp:Date.now()/1000+120,realm_access:{roles:['nextnotify.view']},...changes});
    return data+'.'+sign('RSA-SHA256',Buffer.from(data),privateKey).toString('base64url');
  };
  const request=t=>({headers:{authorization:'Bearer '+t}});
  try{
    assert.equal((await authenticate(request(token()))).tenant,'institution-a');
    assert.equal((await authenticate(request(token({tenant_id:undefined,institution_id:'institution-a'})))).tenant,'institution-a');
    assert.equal((await authenticate(request(token({institution_id:'institution-a'})))).tenant,'institution-a');
    for(const changes of [{aud:'other'},{iss:'other'},{tenant_id:null},{tenant_id:undefined},{tenant_id:undefined,institution_id:' '},{institution_id:'institution-b'},{institution_id:null},{exp:0},{nbf:Date.now()/1000+500}])await assert.rejects(authenticate(request(token(changes))));
    await assert.rejects(authenticate(request(token({},'none'))));
    const t=token();await assert.rejects(authenticate(request(t.slice(0,-10)+'invalid')));
  }finally{globalThis.fetch=original;}
});
