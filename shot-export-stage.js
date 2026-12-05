/* Isolated rendering tab created by the local page. No browser storage writes. */
(() => {
 const key=new URLSearchParams(location.search).get('onbillVideoFrame');
 if(window===window.parent||!key||!/^[a-f0-9]{32}$/.test(key))return;
 let sameOrigin=false;try{sameOrigin=window.parent.location.origin===location.origin;}catch{}
 if(!sameOrigin)return;
 window.__onbillOfflineRenderer=true;window.__onbillExportStageKey=key;
 function ephemeral(){
  const data=new Map();
  return {get length(){return data.size;},key:i=>[...data.keys()][i]??null,getItem:k=>data.get(String(k))??null,setItem:(k,v)=>data.set(String(k),String(v)),removeItem:k=>data.delete(String(k)),clear:()=>data.clear()};
 }
 for(const name of ['localStorage','sessionStorage'])Object.defineProperty(window,name,{value:ephemeral()});
 const appearance=window.parent.__onbillVideoAppearance?.get(key);
 const keys=['pantheon-theme-v1','onbill-interface-palette-v1','pantheon-lamp-v1','onbill-lamp-style-v1','onbill-lamp-tint-v1','onbill-table-model','pantheon-rail-theme-v1','onbill-match-tv-felt','onbill-legend-corona-felt'];
 for(const key of keys){
  const value=appearance?.[key];
  if(typeof value==='string'&&/^[#a-zA-Z0-9_-]{1,32}$/.test(value))localStorage.setItem(key,value);
 }
 Object.defineProperty(window,'indexedDB',{value:undefined});
 let time=0,next=0;
 const jobs=new Map();
 Object.defineProperty(performance,'now',{value:()=>time});
 window.requestAnimationFrame=callback=>{jobs.set(++next,callback);return next;};
 window.cancelAnimationFrame=id=>jobs.delete(id);
 window.onbillAdvanceFrame=ms=>{
  if(!Number.isFinite(ms)||ms<time)throw RangeError('Invalid export frame time');
  time=ms;const ids=[...jobs.keys()];
  for(const id of ids){const fn=jobs.get(id);jobs.delete(id);if(fn)fn(time);}
  return time;
 };
})();
