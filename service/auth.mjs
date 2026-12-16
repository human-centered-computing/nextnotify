import { createPublicKey, verify } from 'node:crypto';
import { Fault } from './store.mjs';
export function authenticator({issuer,audience,jwksUrl}) {
  if (!issuer || !audience || !jwksUrl) throw new Error('Issuer, audience and JWKS URL are required');
  let keys = [], expires = 0;
  return async request => {
    const token=/^Bearer ([A-Za-z0-9_.-]+)$/.exec(request.headers.authorization ?? '')?.[1];
    if(!token || token.length>16000) throw new Fault(401,'Authentication required');
    try {
      const parts=token.split('.'); if(parts.length!==3) throw Error();
      const header=JSON.parse(Buffer.from(parts[0],'base64url'));
      const claims=JSON.parse(Buffer.from(parts[1],'base64url'));
      if(header.alg!=='RS256' || typeof header.kid!=='string') throw Error();
      if(Date.now()>expires) {
        const response=await fetch(jwksUrl,{signal:AbortSignal.timeout(5000),redirect:'error'});
        if(!response.ok) throw Error(); const data=await response.json();
        keys=data.keys; expires=Date.now()+60000;
      }
      const jwk=keys.find(k=>k.kid===header.kid && k.kty==='RSA' && (!k.use || k.use==='sig'));
      if(!jwk || !verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),createPublicKey({key:jwk,format:'jwk'}),Buffer.from(parts[2],'base64url'))) throw Error();
      const now=Date.now()/1000;
      // Both names carry the signed institution scope; reject disagreement.
      const institutionScopes = ['institution_id', 'tenant_id'].filter(name => Object.hasOwn(claims, name)).map(name => claims[name]);
      if (!institutionScopes.length || institutionScopes.some(value =>
        typeof value !== 'string' || !value.trim() || value !== institutionScopes[0])) throw Error();
      if(claims.iss!==issuer || !(Array.isArray(claims.aud)?claims.aud:[claims.aud]).includes(audience)
        || !Number.isFinite(claims.exp) || claims.exp<=now || (claims.nbf && claims.nbf>now)
        || !Array.isArray(claims.realm_access?.roles) || typeof claims.sub!=='string' || !claims.sub) throw Error();
      return {sub:claims.sub,tenant:institutionScopes[0],clientId:claims.azp,roles:claims.realm_access?.roles ?? []};
    } catch { throw new Fault(401,'Invalid or expired session'); }
  };
}
