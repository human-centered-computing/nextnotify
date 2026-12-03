import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Store, Fault } from './store.mjs';
import { authenticator } from './auth.mjs';
export function server(store, authenticate) {
  return createServer(async(req,res)=>{
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
    try {
      const url=new URL(req.url,'http://localhost'); const path=url.pathname.replace(/\/$/,'');
      if(req.method==='GET' && path==='/api/nextnotify/health') return send(200,{status:'ok',service:'nextnotify'});
      const user=await authenticate(req);
      if(!user.roles.includes('nextnotify.view') && !user.roles.includes('nextnotify.produce')) throw new Fault(403,'NextNotify permission required');
      let body={};
      if(['POST','PUT'].includes(req.method)) {
        if(!(req.headers['content-type']??'').startsWith('application/json')) throw new Fault(415,'JSON required');
        let raw=''; for await(const chunk of req) { raw+=chunk; if(Buffer.byteLength(raw)>65536) throw new Fault(413,'Request too large'); }
        try {body=JSON.parse(raw);} catch {throw new Fault(400,'Invalid JSON');}
      }
      if(req.method==='POST' && path==='/api/nextnotify/events') return send(202,store.ingest(user,body));
      if(!user.roles.includes('nextnotify.view')) throw new Fault(403,'Inbox permission required');
      if(req.method==='GET' && path==='/api/nextnotify/inbox') return send(200,store.list(user,Object.fromEntries(url.searchParams)));
      if(req.method==='GET' && path==='/api/nextnotify/count') return send(200,{unread:store.count(user)});
      if(path==='/api/nextnotify/preferences') {
        if(req.method==='GET') return send(200,store.preferences(user));
        if(req.method==='PUT') return send(200,store.savePreferences(user,body));
      }
      const match=/^\/api\/nextnotify\/notifications\/([a-f0-9-]{36})\/(read|dismiss)$/.exec(path);
      if(req.method==='POST' && match) return send(200,match[2]==='read'?store.read(user,match[1],body.receipt):store.dismiss(user,match[1]));
      throw new Fault(404,'Endpoint unavailable');
    } catch(e) {send(e instanceof Fault ? e.status : 500,{detail:e instanceof Fault ? e.message : 'Service unavailable'});}
  });
}
if(import.meta.url===pathToFileURL(process.argv[1]).href) {
  const config=JSON.parse(readFileSync(process.env.NEXTNOTIFY_SOURCES_FILE ?? '/config/sources.json','utf8'));
  for(const source of Object.values(config)) {
    source.receiptKey=process.env[source.receiptKeyEnv];
    if(!source.clientId || !source.receiptKey || source.receiptKey.length<32 || !/^\/[a-z0-9]+\?ticket=$/.test(source.route)) throw Error('Invalid source contract');
  }
  const file=process.env.NEXTNOTIFY_DATABASE ?? '/data/notifications.sqlite'; mkdirSync(dirname(file),{recursive:true});
  const auth=authenticator({issuer:process.env.NEXTNOTIFY_ISSUER,audience:process.env.NEXTNOTIFY_AUDIENCE,jwksUrl:process.env.NEXTNOTIFY_JWKS_URL});
  server(new Store(file,config),auth).listen(Number(process.env.PORT ?? 8098),'0.0.0.0');
}
