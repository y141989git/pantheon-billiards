import {pathToFileURL} from 'node:url';
import {cushionCases,trialCushion} from './oblique-cushion-trial.mjs';
const speed=a=>Math.hypot(...a);
const absoluteError=(x,y)=>Math.abs(x-y);
function cameraSensitivity(d,relief){
 const v=speed(d.incoming),a=Math.atan2(d.incoming[1],d.incoming[0]),fits=[];
 for(const dv of [-.18,0,.18])for(const da of [-2,0,2])for(const dt of [-1/60,0,1/60]){
  const r=a+da*Math.PI/180;
  const f=trialCushion({...d,incoming:[(v+dv)*Math.cos(r),(v+dv)*Math.sin(r)],
    times:d.times.map(t=>t+dt)},undefined,1,0,{railFastLossRelief:relief});
  if(f)fits.push(f);
 }
 const range=k=>[Math.min(...fits.map(f=>f[k])),Math.max(...fits.map(f=>f[k]))];
 return {admissible:fits.length,speed:range('speed'),angleError:range('angleError')};
}
export function compareFastCushionCap(){
 const rows=cushionCases.map(d=>{
  const run=(railFastLossRelief,roll=1,side=0)=>trialCushion(d,undefined,roll,side,{railFastLossRelief});
  const baseline=run(0),halfRelief=run(.5);
  // Deliberately wide grid: these extrema cannot be assumed to be the actual spin.
  const spinEnvelope=[0,.5,1].map(relief=>{
   const fits=[];
   for(let i=0;i<=4;i++)for(let j=-10;j<=10;j++){
    const roll=i/4,side=j/10,r=run(relief,roll,side);
    if(r)fits.push({roll,side,...r});
   }
   fits.sort((a,b)=>a.vectorError-b.vectorError);
   return {relief,admissible:fits.length,bestVector:fits[0]};
  });
  return {id:d.id,incoming:speed(d.incoming),observed:speed(d.after),baseline,halfRelief,
    errorDelta:absoluteError(halfRelief.speed,speed(d.after))-absoluteError(baseline.speed,speed(d.after)),
    spinEnvelope,cameraSensitivity:speed(d.incoming)>3?[0,.5].map(r=>cameraSensitivity(d,r)):null};
 });
 return {status:'retention gains on two moderate fast angles, no validated angle correction',rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareFastCushionCap(),null,2));
