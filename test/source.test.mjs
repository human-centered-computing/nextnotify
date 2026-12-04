import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {Store} from '../service/store.mjs';
test('Python source receipt interoperates with Node and binds the loaded ticket',()=>{
  const key='synthetic-shared-source-key-123456789012345';
  const s=new Store(':memory:',{nextsupport:{clientId:'source',route:'/nextsupport?ticket=',receiptKey:key}});
  const user={sub:'alice',tenant:'institution-a'};
  const {id}=s.ingest({...user,clientId:'source',roles:['nextnotify.produce']},{version:1,source:'nextsupport',eventId:'test',target:'SUP-123',title:'Update',preview:'',category:'status',priority:'routine',recipients:['alice']});
  const code="from integrations.nextsupport_receipt import source_receipt;import sys;print(source_receipt(*sys.argv[1:]))";
  const receipt=execFileSync('python3',['-c',code,key,user.sub,user.tenant,'SUP-123',id],{encoding:'utf8'}).trim();
  assert.equal(s.read(user,id,receipt).unread,0);s.db.close();
});
