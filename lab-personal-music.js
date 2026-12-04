// Local audio only. Store immutable Blobs in IndexedDB, never in settings payloads.
export const PERSONAL_MUSIC_DB='onbill-personal-music-v1';
export const PERSONAL_MUSIC_MAX_FILE=30*1024*1024;
export const PERSONAL_MUSIC_MAX_TOTAL=120*1024*1024;
export const PERSONAL_MUSIC_MAX_TRACKS=20;
const storeName='tracks';
const audioTypes=Object.freeze({
 mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',
 ogg:'audio/ogg',opus:'audio/opus',flac:'audio/flac',webm:'audio/webm'
});
export const personalMusicAccept=Object.keys(audioTypes).map(ext=>'.'+ext).join(',');
export const isPersonalTrack=id=>typeof id==='string'&&/^local\.[a-z0-9-]{8,100}$/i.test(id);

export function musicFileInfo(file){
 const filename=typeof file?.name==='string'?file.name.split(/[\\/]/).at(-1):'';
 const ext=filename.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase();
 if(!ext||!Object.hasOwn(audioTypes,ext)||!Number.isFinite(file.size)||file.size<=0)return {error:'format'};
 if(file.size>PERSONAL_MUSIC_MAX_FILE)return {error:'size'};
 const title=filename.slice(0,-ext.length-1).replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,'').trim().normalize('NFC').slice(0,100)||'Мой трек';
 return {title,filename,size:file.size,type:audioTypes[ext],modified:Number(file.lastModified)||0};
}

export function createPersonalMusicBank(indexedDb,createId=()=>globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random().toString(36).slice(2)){
 let connection=null;
 function open(){
  if(!connection){
   connection=new Promise((resolve,reject)=>{
    if(!indexedDb){reject(Error('IndexedDB unavailable'));return;}
    const r=indexedDb.open(PERSONAL_MUSIC_DB,1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(storeName))r.result.createObjectStore(storeName,{keyPath:'id'});};
    r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();connection=null;};resolve(r.result);};
    r.onerror=()=>reject(r.error??Error('IndexedDB unavailable'));
    r.onblocked=()=>reject(Error('IndexedDB is blocked'));
   }).catch(error=>{connection=null;throw error;});
  }
  return connection;
 }
 async function transaction(mode,action){
  const db=await open();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(storeName,mode);let value;
   tx.oncomplete=()=>resolve(value);
   tx.onerror=tx.onabort=()=>reject(tx.error??Error('IndexedDB unavailable'));
   action(tx.objectStore(storeName),result=>{value=result;});
  });
 }
 async function list(){
  const entries=await transaction('readonly',(store,done)=>{
   const r=store.getAll();r.onsuccess=()=>done(r.result);
  });
  return entries.filter(t=>isPersonalTrack(t.id)&&typeof t.title==='string'&&t.audio instanceof Blob)
    .sort((a,b)=>a.added-b.added);
 }
 async function add(files){
  // Validate and enforce quotas against existing entries inside one write
  // transaction, so two open tabs cannot race the limit.
  const entries=Array.from(files).slice(0,PERSONAL_MUSIC_MAX_TRACKS).map(file=>[file,musicFileInfo(file)]);
  const excess=Math.max(0,files.length-entries.length);
  return transaction('readwrite',(store,done)=>{
   const r=store.getAll();
   r.onsuccess=()=>{
    const old=r.result,errors={limit:excess},added=[];
    let used=old.reduce((n,t)=>n+(Number(t.size)||0),0);
    for(const [file,info] of entries){
     let error=info.error;
     if(!error&&old.some(t=>t.filename===info.filename&&t.size===info.size&&t.modified===info.modified))error='duplicate';
     if(!error&&(old.length>=PERSONAL_MUSIC_MAX_TRACKS||used+info.size>PERSONAL_MUSIC_MAX_TOTAL))error='limit';
     if(error){errors[error]=(errors[error]??0)+1;continue;}
     const item={...info,id:'local.'+createId(),audio:file.slice(0,file.size,info.type),added:Date.now()};
     store.add(item);old.push(item);used+=info.size;added.push(item);
    }
    done({added,errors});
   };
  });
 }
 async function remove(id){
  if(!isPersonalTrack(id))return false;
  return transaction('readwrite',(store,done)=>{
   const r=store.delete(id);r.onsuccess=()=>done(true);
  });
 }
 return {list,add,remove};
}
