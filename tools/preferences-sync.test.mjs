import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPreferenceSync,makePreferenceApi,readLocalPreferences,PREFERENCE_NAMES} from '../preferences-sync.js';

function memoryStorage(initial={}){
 const data=new Map(Object.entries(initial));
 return {getItem:(key)=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value))};
}
function transport(initial={}){
 const users=structuredClone(initial),writes=[];
 let offline=false,readHook=null;
 return {users,writes,goOffline(v){offline=v;},onRead(fn){readHook=fn;},
  async read(id){
   if(offline)throw new Error('offline');
   await readHook?.(id);
   return Object.entries(users[id]??{}).map(([name,value])=>({name,value}));
  },
  async write(id,values,{onlyIfMissing=false}={}){
   if(offline)throw new Error('offline');
   writes.push({id,values:{...values},onlyIfMissing});
   const target=users[id]??={};
   for(const [name,value] of Object.entries(values))if(!onlyIfMissing||!Object.hasOwn(target,name))target[name]=value;
  }
 };
}
const theme='pantheon-theme-v1',lamp='pantheon-lamp-v1',cloth='pantheon-cloth-v1',model='onbill-table-model',pocket='onbill-pocket-profile-v1';
test('first join is remote-first; preference updates travel independently across devices',async()=>{
 const api=transport({alice:{theme:'dark',pocketProfile:'strict'}}),storageA=memoryStorage({[theme]:'light',[lamp]:'on'}),storageB=memoryStorage();
 const a=createPreferenceSync({userId:'alice',storage:storageA,api}),b=createPreferenceSync({userId:'alice',storage:storageB,api});
 const initial=await a.sync();
 assert.ok(initial.ok);
 assert.deepEqual(initial.applied,['pocketProfile','theme']);
 assert.equal(storageA.getItem(theme),'dark');
 assert.equal(storageA.getItem(lamp),'on'); // the server has no lamp preference yet
 assert.deepEqual(api.writes,[]);
 assert.equal((await b.sync()).applied.length,2);
 storageA.setItem(pocket,'worn');
 storageB.setItem(theme,'light');
 await a.sync();await b.sync();await a.sync();
 assert.equal(storageA.getItem(theme),'light');
 assert.equal(storageB.getItem(pocket),'worn');
 assert.deepEqual(api.writes.map(row=>row.values),[{pocketProfile:'worn'},{theme:'light'}]);
});
test('offline changes survive controller recreation; a stale pull defers until safe',async()=>{
 const storage=memoryStorage(),api=transport({alice:{theme:'dark',pocketProfile:'strict'}});
 const a=createPreferenceSync({userId:'alice',storage,api});
 await a.sync();
 api.goOffline(true);storage.setItem(theme,'light');
 const failure=await a.sync();
 assert.equal(failure.ok,false);assert.equal(failure.pending,1);assert.match(failure.error.message,/offline/);
 assert.equal(storage.getItem(theme),'light');
 a.stop();
 const b=createPreferenceSync({userId:'alice',storage,api});
 api.goOffline(false);api.users.alice.pocketProfile='worn';
 const deferred=await b.sync({canApply:()=>false});
 assert.equal(deferred.ok,true);assert.equal(deferred.deferred,true);assert.deepEqual(deferred.applied,[]);
 assert.equal(storage.getItem(pocket),'strict');
 assert.deepEqual((await b.sync()).applied,['pocketProfile']);
 assert.equal(storage.getItem(pocket),'worn');
 assert.deepEqual(api.writes.map(row=>row.values),[{theme:'light'}]);
});
test('explicit seed only adds valid missing settings, not data buried in JSON',async()=>{
 const storage=memoryStorage({[theme]:'light',[pocket]:'nope',
  [cloth]:JSON.stringify({cloth:'blue',worn:true,custom:'#12A0DE',extraPrivate:'words'}),
  'pantheon-shots-v1':'private','pantheon-free-table-v1':'private','onbill-personal-impact-v1':'private','sb-tests-auth-token':'private'
 });
 const api=transport({alice:{theme:'dark'}});
 const a=createPreferenceSync({userId:'alice',storage,api});
 assert.deepEqual(await a.sync({publishLocal:true}),{ok:true,applied:['theme'],pending:0,deferred:false,error:null});
 const canonical='{"cloth":"blue","worn":true,"warm":false,"custom":"#12a0de"}';
 assert.deepEqual(api.users.alice,{theme:'dark',cloth:canonical});
 assert.deepEqual(api.writes,[{id:'alice',values:{cloth:canonical},onlyIfMissing:true}]);
 assert.deepEqual(readLocalPreferences(storage),{theme:'dark',cloth:canonical});
});
test('invalid remote columns and account switches do not upload another user or overwrite safe settings',async()=>{
 const storage=memoryStorage({[theme]:'light'}),api=transport({alice:{theme:'dark',lamp:'on'},bob:{theme:'invalid',history:'private',cloth:'syntax'}});
 let done;
 const a=createPreferenceSync({userId:'alice',storage,api});
 await a.sync();
 api.onRead(id=>id==='alice'?new Promise(resolve=>{done=resolve;}):undefined);
 const pending=a.sync();await new Promise(resolve=>setImmediate(resolve));
 a.stop();
 const b=createPreferenceSync({userId:'bob',storage,api});
 assert.deepEqual((await b.sync()).applied,[]);
 done();
 assert.equal((await pending).ok,false);
 assert.equal(storage.getItem(theme),'dark');
 assert.equal(storage.getItem(cloth),null);
 assert.deepEqual(api.writes,[]);
 storage.setItem(model,'liverpool-iii');await b.sync();
 assert.deepEqual(api.writes.map(row=>row.values),[{tableModel:'liverpool-iii'}]);
});
test('known storage defaults appearing on reload do not upload to a blank account',async()=>{
 const storage=memoryStorage(),api=transport(),a=createPreferenceSync({userId:'alice',storage,api});
 await a.sync();
 storage.setItem(model,'standard');
 storage.setItem(cloth,'{"cloth":"green","worn":true,"warm":false,"custom":null}');
 await a.sync();
 assert.deepEqual(api.writes,[]);
});
test('the Supabase client uses only explicit user rows and allowlisted values',async()=>{
 const calls=[];
 const api=makePreferenceApi({from(table){calls.push(table);return {
  select(cols){calls.push(cols);return {eq(col,id){calls.push(col,id);return {data:[],error:null};}};},
  upsert(rows,opts){calls.push(rows,opts);return {error:null};}
 };}});
 assert.deepEqual(await api.read('alice'),[]);
 await api.write('alice',{theme:'dark',lamp:'x',forbidden:'private'},{onlyIfMissing:true});
 assert.deepEqual(calls,['onbill_preferences','name,value','user_id','alice','onbill_preferences',
  [{user_id:'alice',name:'theme',value:'dark'}],{onConflict:'user_id,name',ignoreDuplicates:true}]);
});
test('migration allowlist matches client and constrains all authenticated mutations to owner',()=>{
 const sql=readFileSync(new URL('../supabase/migrations/20261204060000_onbill_preferences.sql',import.meta.url),'utf8');
 const names=[...sql.match(/check \(name in \(([\s\S]*?)\)\)/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
 assert.deepEqual(names.sort(),[...PREFERENCE_NAMES].sort());
 assert.match(sql,/primary key \(user_id, name\)/);
 assert.match(sql,/enable row level security/i);
 assert.match(sql,/revoke all[\s\S]+from public, anon, authenticated/i);
 assert.match(sql,/grant select, insert, update[\s\S]+to authenticated/i);
 assert.equal([...sql.matchAll(/\(\(select auth\.uid\(\)\) = user_id\)/g)].length,4);
 assert.doesNotMatch(sql,/create policy\s+\w+\s+on.*for delete/i);
});
test('a same-account tab does not echo another tab’s remote pull as a local edit',async()=>{
 const api=transport({alice:{theme:'dark'}});
 const storage=memoryStorage();
 const a=createPreferenceSync({userId:'alice',storage,api}),b=createPreferenceSync({userId:'alice',storage,api});
 await a.sync();await b.sync();
 api.users.alice.theme='light';
 await a.sync();
 api.users.alice.theme='dark';
 await b.sync();
 assert.equal(storage.getItem(theme),'dark');
 assert.deepEqual(api.writes,[]);
});
