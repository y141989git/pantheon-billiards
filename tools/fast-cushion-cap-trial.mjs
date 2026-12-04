import {pathToFileURL} from 'node:url';
import {cushionCases,trialCushion} from './oblique-cushion-trial.mjs';
const speed=a=>Math.hypot(...a);
const absoluteError=(x,y)=>Math.abs(x-y);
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
    spinEnvelope};
 });
 return {status:'partially improves fit case; independent case insufficient to enable',rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareFastCushionCap(),null,2));
