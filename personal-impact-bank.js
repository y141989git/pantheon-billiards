// A private browser-only bank. No service, network requests, or source clips in Git.
export const IMPACT_BANK_KEY='onbill-impact-bank-v1';
export const BANK_KINDS=['cue','ball','rack'];
const maxBytes=65536,maxPerKind=8;
const blank=()=>({cue:[],ball:[],rack:[]});
export function classifyImpactFile(name){
 const n=String(name??'').toLowerCase();
 if(!n.endsWith('.wav'))return null;
 if(/(?:cue[-_ ]?tip|наклейк|^cue[-_])/.test(n))return 'cue';
 if(/(?:ball[-_ ]?contact|соударен|^ball[-_])/.test(n))return 'ball';
 if(/(?:rack[-_ ]?cluster|пирамид|^rack[-_])/.test(n))return 'rack';
 return null;
}
export function decodeImpactWav(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<44||bytes.length>maxBytes)return null;
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.length),str=(at,n)=>String.fromCharCode(...bytes.subarray(at,at+n));
 if(str(0,4)!=='RIFF'||str(8,4)!=='WAVE')return null;
 let fmt=null,body=null;
 for(let off=12;off+8<=bytes.length;){
  const n=d.getUint32(off+4,true),at=off+8,id=str(off,4);
  if(at+n>bytes.length)return null;
  if(id==='fmt '&&n>=16)fmt={format:d.getUint16(at,true),channels:d.getUint16(at+2,true),rate:d.getUint32(at+4,true),width:d.getUint16(at+14,true),stride:d.getUint16(at+12,true)};
  if(id==='data'&&!body)body={at,n};
  off=at+n+(n&1);
 }
 if(!fmt||!body||fmt.format!==1||fmt.width!==16||![1,2].includes(fmt.channels)||fmt.rate<16000||fmt.rate>96000||fmt.stride!==2*fmt.channels||body.n%fmt.stride)return null;
 const count=body.n/fmt.stride;if(count/fmt.rate<.012||count/fmt.rate>.4)return null;
 const data=new Float32Array(count);let mean=0;
 for(let i=0;i<count;i++){let s=0;for(let ch=0;ch<fmt.channels;ch++)s+=d.getInt16(body.at+i*fmt.stride+ch*2,true);data[i]=s/(fmt.channels*32768);mean+=data[i];}
 mean/=count;let peak=0;
 for(let i=0;i<count;i++){data[i]-=mean;peak=Math.max(peak,Math.abs(data[i]));}
 if(peak<.008)return null;
 const gain=Math.min(5,.78/peak),fade=Math.min(count/10,fmt.rate*.004);
 for(let i=0;i<count;i++)data[i]*=gain*Math.min(1,(count-1-i)/fade);
 return {rate:fmt.rate,data};
}
const encode=bytes=>{let s='';for(let i=0;i<bytes.length;i+=4096)s+=String.fromCharCode(...bytes.subarray(i,i+4096));return btoa(s);};
const decode=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
export function restoreImpactBank(storage){
 const current={enabled:false,clips:blank()};try{
  const x=JSON.parse(storage.getItem(IMPACT_BANK_KEY)||'null');if(!x||typeof x!=='object')return current;
  for(const kind of BANK_KINDS){
   if(!Array.isArray(x.clips?.[kind]))continue;
   for(const b64 of x.clips[kind].slice(0,maxPerKind)){
    if(typeof b64!=='string'||b64.length>90000)continue;
    try{const pcm=decodeImpactWav(decode(b64));if(pcm)current.clips[kind].push({...pcm,b64});}catch(_){}
   }
  }
  current.enabled=!!x.enabled;
 }catch(_){}
 return current;
}
export function persistImpactBank(storage,state){
 const clips=Object.fromEntries(BANK_KINDS.map(k=>[k,state.clips[k].map(c=>c.b64)]));
 storage.setItem(IMPACT_BANK_KEY,JSON.stringify({enabled:state.enabled,clips}));
}
export async function collectImpactFiles(files){
 const clips=blank();let skipped=0;
 for(const file of files){
  const kind=classifyImpactFile(file.name);
  if(!kind||file.size>maxBytes||clips[kind].length>=maxPerKind){skipped++;continue;}
  try{
   const bytes=new Uint8Array(await file.arrayBuffer()),pcm=decodeImpactWav(bytes);
   if(!pcm){skipped++;continue;}
   clips[kind].push({...pcm,b64:encode(bytes)});
  }catch(_){skipped++;}
 }
 return {clips,skipped,count:BANK_KINDS.reduce((n,k)=>n+clips[k].length,0)};
}
export function mountPersonalImpactBank({input,custom,clear,status,audio,storage}){
 let state=restoreImpactBank(storage);
 const render=(note='')=>{
  const counts=BANK_KINDS.map(k=>state.clips[k].length),n=counts.reduce((a,b)=>a+b,0);
  custom.disabled=!n;custom.checked=n>0&&state.enabled;clear.disabled=!n;
  status.textContent=n?'Наклейка: '+counts[0]+' · Шары: '+counts[1]+' · Разбой: '+counts[2]+'.':'Личных звуков пока нет.';
  if(note)status.textContent+=' '+note;
  audio.setPersonal(state.enabled?state.clips:null);
 };
 const save=note=>{
  try{persistImpactBank(storage,state);}catch(_){note+=' Браузер не смог сохранить набор после перезагрузки.';}
  render(note);
 };
 input.onchange=async()=>{
  const files=[...input.files];input.value='';if(!files.length)return;
  input.disabled=true;
  try{
   const {clips,count,skipped}=await collectImpactFiles(files);
   if(!count){render('Не найдено подходящих коротких WAV.');return;}
   for(const k of BANK_KINDS)if(clips[k].length)state.clips[k]=clips[k];
   state.enabled=true;save(skipped?'Добавлено '+count+'; пропущено '+skipped+'.':'Добавлено '+count+'.');
  }finally{input.disabled=false;}
 };
 custom.onchange=()=>{state.enabled=custom.checked;save('');};
 clear.onclick=()=>{state={enabled:false,clips:blank()};save('Личный набор удалён. Встроенные звуки остаются.');};
 render();
}
