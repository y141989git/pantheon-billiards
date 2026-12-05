// Match-derived source snippets are deliberately a private, loopback-only pack.
// A missing pack does not affect the original procedural/recorded fallback.
import {decodeImpactWav} from './personal-impact-bank.js?v=157';
const roles=new Set(['ballSoft','ballHard','rail','iron','ironSoft']);
export async function loadLocalMatchImpacts({
 hostname=globalThis.location?.hostname,fetch:request=globalThis.fetch,
 base=new URL('./assets/local-impacts/',import.meta.url)
}={}){
 if(!['127.0.0.1','localhost','[::1]'].includes(hostname)||typeof request!=='function')return null;
 const options={cache:'no-store',mode:'same-origin',redirect:'error'};
 try {
  const manifest=await request(new URL('manifest.json',base),options);
  if(!manifest.ok)return null;
  const data=await manifest.json();
  if(!data||typeof data!=='object'||Array.isArray(data))return null;
  const entries=await Promise.all(Object.entries(data).filter(([k,v])=>roles.has(k)&&Array.isArray(v)).map(async([key,files])=>{
   const valid=[...new Set(files.filter(v=>typeof v==='string'&&/^[a-z][a-z0-9-]{1,48}\.wav$/.test(v)))].slice(0,6);
   const clips=await Promise.all(valid.map(async name=>{
    try{
     const response=await request(new URL(name,base),options);
     if(!response.ok)return null;
     return decodeImpactWav(new Uint8Array(await response.arrayBuffer()));
    }catch{return null;}
   }));
   return [key,clips.filter(Boolean)];
  }));
  const result=Object.fromEntries(entries.filter(([,values])=>values.length));
  return Object.keys(result).length?result:null;
 }catch{return null;}
}
