// Only deliberate, device-independent settings can leave the browser. The
// cloud transport never sees layouts, recordings, history, files or tokens.
const oneOf=(...allowed)=>value=>allowed.includes(value)?value:undefined;
const onOff=oneOf('on','off');
const json=fn=>value=>{try{
 const object=JSON.parse(value);
 if(!object||typeof object!=='object'||Array.isArray(object))return;
 const accepted=fn(object);
 if(accepted!==undefined)return JSON.stringify(accepted);
}catch{}};
const bool=value=>typeof value==='boolean';
const clothColor=oneOf('green','forest','emerald','lightblue','blue','deepblue','gray','black');
const hex=value=>typeof value==='string'&&/^#[a-f\d]{6}$/i.test(value)?value.toLowerCase():undefined;
const preferenceSpecs=Object.freeze({
 theme:['pantheon-theme-v1',oneOf('light','dark')],
 lamp:['pantheon-lamp-v1',onOff],
 lampStyle:['onbill-lamp-style-v1',oneOf('three','four','perimeter')],
 lampTint:['onbill-lamp-tint-v1',oneOf('white','warm')],
 cloth:['pantheon-cloth-v1',json(value=>{
  const cloth=clothColor(value.cloth),custom=value.custom==null?null:hex(value.custom);
  if(!cloth||custom===undefined||!bool(value.worn)||value.warm!==undefined&&!bool(value.warm))return;
  return {cloth:cloth==='black'?'gray':cloth,worn:value.worn,warm:value.warm===true,custom};
 })],
 tableModel:['onbill-table-model',oneOf('standard','liverpool-iii')],
 pocketProfile:['onbill-pocket-profile-v1',oneOf('strict','normal','worn')],
 pocketLabels:['onbill-pocket-labels-v1',oneOf('rim','inside','felt')],
 ballSet:['onbill-ball-set-v1',oneOf('premier-68','super-pro-67')],
 cueFinish:['onbill-cue-finish-v1',oneOf('current','burgundy')],
 cueSkin:['pantheon-cue-skin-v1',oneOf('vienna','crown','tulip','web','mars')],
 cueEquipment:['onbill-cue-equipment-v1',json(value=>{
  const {profile,massKg}=value;
  if(!['standard','terzyan'].includes(profile)||!Number.isFinite(massKg)||massKg<.600||massKg>.800)return;
  return {profile,massKg};
 })],
 railTheme:['pantheon-rail-theme-v1',oneOf('walnut','oak','mahogany','graphite','carbon')],
 font:['pantheon-font-v1',value=>/^\d{2,3}$/.test(value)&&Number(value)>=90&&Number(value)<=140?String(Number(value)):undefined],
 markings:['onbill-table-markings-v1',onOff],
 cueHands:['onbill-cue-hands-v1',onOff],
 bridge:['onbill-bridge-grip-v1',oneOf('open','closed')],
 spinEffect:['onbill-spin-effect-v1',onOff],
 motionTrail:['pantheon-motion-trail-v1',onOff],
 trainingMarks:['pantheon-training-marks-v1',onOff],
 effects:['pantheon-sound-v1',onOff],
 audio:['onbill-lab-audio-v1',json(value=>{
  const {track,volume,applause}=value;
  if(!['bar','beach','tournament'].includes(track)||!Number.isInteger(volume)||volume<0||volume>100||!bool(applause))return;
  return {track,volume,applause};
 })],
 reality:['pantheon-reality-v1',oneOf('exact','realistic')],
 speedMode:['onbill-speed-mode-v1',onOff],
 tableGesture:['onbill-table-stroke-v1',onOff],
 tableGestureMode:['onbill-table-stroke-mode-v1',oneOf('manual','release')]
});
export const PREFERENCE_NAMES=Object.freeze(Object.keys(preferenceSpecs));
const PREF_OWNER='onbill-preference-sync-owner-v1';
const META_PREFIX='onbill-preference-sync-v1:';
const autoDefaults=Object.freeze({cloth:'{"cloth":"green","worn":true,"warm":false,"custom":null}',tableModel:'standard',railTheme:'walnut',font:'110',cueSkin:'vienna'});
const valid=(name,value)=>Object.hasOwn(preferenceSpecs,name)&&typeof value==='string'&&value.length<=512?preferenceSpecs[name][1](value):undefined;
const entries=value=>Object.entries(value&&typeof value==='object'?value:{});
const sanitize=pairs=>Object.fromEntries(pairs.flatMap(([name,value])=>{
 const clean=valid(name,value);return clean===undefined?[]:[[name,clean]];
}));
export function readLocalPreferences(storage){
 return sanitize(PREFERENCE_NAMES.map(name=>{
  try{return [name,storage.getItem(preferenceSpecs[name][0])];}catch{return [name,null];}
 }));
}

export function makePreferenceApi(client){
 return {
  async read(userId){
   const {data,error}=await client.from('onbill_preferences').select('name,value').eq('user_id',userId);
   if(error)throw error;
   if(!Array.isArray(data))throw new Error('Invalid preference response');
   return data;
  },
  async write(userId,values,{onlyIfMissing=false}={}){
   const rows=entries(sanitize(entries(values))).map(([name,value])=>({user_id:userId,name,value}));
   if(!rows.length)return;
   const {error}=await client.from('onbill_preferences').upsert(rows,{onConflict:'user_id,name',ignoreDuplicates:onlyIfMissing});
   if(error)throw error;
  }
 };
}
const asError=error=>error instanceof Error?error:new Error(error?.message||String(error));
const sorted=keys=>keys.sort((a,b)=>a.localeCompare(b));

export function createPreferenceSync({storage,userId,api}){
 if(!storage||typeof userId!=='string'||!userId||userId.length>128||!api?.read||!api?.write)throw new TypeError('Preference storage, userId and API are required');
 const metaKey=META_PREFIX+userId;
 let observed=null,pending={},stopped=false,chain=Promise.resolve();
 let ownerEstablished=false;
 function readMeta(){
  try{
   const state=JSON.parse(storage.getItem(metaKey)||'null');
   if(state){observed=sanitize(entries(state.observed));pending=sanitize(entries(state.pending));}
  }catch{}
 }
 const current=()=>readLocalPreferences(storage);
 const persist=()=>{
  try{storage.setItem(metaKey,JSON.stringify({observed,pending}));}catch{}
 };
 const owner=()=>{
  try{return storage.getItem(PREF_OWNER);}catch{return null;}
 };
 function establish(){
  const previousOwner=owner();
  readMeta();
  if(previousOwner!==userId||!observed)observed=current();
  try{storage.setItem(PREF_OWNER,userId);}catch{}
  ownerEstablished=true;persist();
 }
 const owns=()=>!stopped&&(!ownerEstablished||owner()===userId);
 function track(){
  const local=current();
  if(!owns())return local;
  if(!ownerEstablished)establish();
  // Same-account tabs share the observed snapshot. A value just pulled from
  // the server elsewhere in this browser must not echo as a fresh edit here.
  readMeta();
  for(const name of PREFERENCE_NAMES){
   const value=local[name];
   if(value===undefined||value===observed[name])continue;
   if(!Object.hasOwn(observed,name)&&autoDefaults[name]===value)continue;
   pending[name]=value;
  }
  // Existing reset actions write concrete defaults. A missing key (e.g.
  // browser data cleared) must not act as a cloud delete or remote reset.
  observed=local;persist();
  return local;
 }
 function pull(data){
  if(!Array.isArray(data))throw new Error('Invalid preference response');
  return sanitize(data.map(row=>[row?.name,row?.value]));
 }
 const result=(applied=[],{deferred=false,error=null}={})=>({ok:!error&&!stopped,applied,pending:Object.keys(pending).length,deferred,error});
 async function run({publishLocal=false,canApply=()=>true}={}){
  if(!owns())return result([], {error:new Error('Preference account is no longer active')});
  const applied=[];
  try{
   track();
   let remote=pull(await api.read(userId));
   if(!owns())return result([], {error:new Error('Preference account is no longer active')});
   let local=track();
   const changes={...pending};
   if(Object.keys(changes).length){
    // If already present remotely, the acknowledged change needs no rewrite.
    const writes=Object.fromEntries(entries(changes).filter(([key,value])=>remote[key]!==value));
    if(Object.keys(writes).length)await api.write(userId,writes);
    if(!owns())return result([], {error:new Error('Preference account is no longer active')});
    local=track();
    for(const [name,value] of entries(changes)){
     if(pending[name]===value)delete pending[name];
     remote[name]=value;
    }
    persist();
   }
   if(publishLocal){
    const missing=Object.fromEntries(entries(local).filter(([name])=>!Object.hasOwn(remote,name)&&!Object.hasOwn(pending,name)));
    if(Object.keys(missing).length){
     await api.write(userId,missing,{onlyIfMissing:true});
     // If the other device created a row concurrently, its value wins.
     remote=pull(await api.read(userId));
     if(!owns())return result([], {error:new Error('Preference account is no longer active')});
     local=track();
    }
   }
   const proposed=sorted(Object.keys(remote)).filter(k=>!Object.hasOwn(pending,k)&&local[k]!==remote[k]);
   if(proposed.length&&!canApply())return result([], {deferred:true});
   for(const name of proposed){
    storage.setItem(preferenceSpecs[name][0],remote[name]);
    observed[name]=remote[name];
    applied.push(name);
   }
   persist();
   return result(applied);
  }catch(error){persist();return result(applied,{error:asError(error)});}
 }
 return {
  track,
  sync(options){const next=chain.then(()=>run(options));chain=next;return next;},
  stop(){stopped=true;}
 };
}
