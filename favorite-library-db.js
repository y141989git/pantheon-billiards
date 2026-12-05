const DB='onbill-personal-library',STORE='collections',FAVORITES='favorite-shots';
const REV='onbill-favorite-shots-revision-v2';
export function createFavoriteLibrary(storage,key,indexed=globalThis.indexedDB){
 let opening=null;
 const open=()=>{
  if(!indexed)return Promise.resolve(null);
  if(!opening)opening=new Promise(resolve=>{
   let request;
   try{request=indexed.open(DB,1);}catch{resolve(null);return;}
   request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
   request.onsuccess=()=>{request.result.onversionchange=()=>{request.result.close();opening=null;};resolve(request.result);};
   request.onerror=request.onblocked=()=>resolve(null);
  });
  return opening;
 };
 const transaction=async(mode,run)=>{
  const db=await open();if(!db)return null;
  try{return await new Promise(resolve=>{
   const t=db.transaction(STORE,mode),request=run(t.objectStore(STORE));
   t.oncomplete=()=>resolve(mode==='readonly'?request.result:true);
   t.onabort=t.onerror=()=>resolve(null);
  });}catch{return null;}
 };
 function fromLegacy(){
  try{
   const data=JSON.parse(storage.getItem(key)??'null'),rev=Number(storage.getItem(REV))||0;
   return Array.isArray(data)?{entries:data,rev}:null;
  }catch{return null;}
 }
 let tail=Promise.resolve();
 let previous=fromLegacy()?.rev??0;
 return {
  async read(){
   const data=await transaction('readonly',store=>store.get(FAVORITES)),fallback=fromLegacy();
   const localFallback=fallback&&(fallback.rev>Number(data?.rev??-1)||!Array.isArray(data?.entries));
   const records=localFallback?fallback:data;
   previous=Math.max(previous,Number(records?.rev)||0);
   return {entries:Array.isArray(records?.entries)?records.entries:[],primary:!localFallback&&!!data};
  },
  save(entries){
   const rev=Math.max(Date.now(),previous+1);previous=rev;
   let mirror=false;
   try{
    storage.setItem(key,JSON.stringify(entries.map(({thumbnail,...entry})=>entry)));
    storage.setItem(REV,String(rev));mirror=true;
   }catch{}
   const written=tail.then(()=>transaction('readwrite',store=>store.put({rev,entries},FAVORITES)));
   tail=written.catch(()=>null);
   return written.then(ok=>!!ok||mirror);
  }
 };
}
