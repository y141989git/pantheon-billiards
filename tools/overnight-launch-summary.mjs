import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {compareHoldout} from './holdout-compare.mjs';
const ids=['01-2354','03-1022','05-10855','06-2907','07-11941','07-1402','07'];
const diffAngle=(a,b)=>Math.abs(Math.atan2(Math.sin((a-b)*Math.PI/180),Math.cos((a-b)*Math.PI/180))*180/Math.PI);
const pct=(v,target)=>100*Math.abs(v-target)/target;
const mean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:null;

export function summarize(){
 const cases=ids.map(id=>{
  const data=JSON.parse(readFileSync(new URL('./fixtures/match-fast-holdout-'+id+'.json',import.meta.url)));
  // Match each previously selected early average to the engine's launch
  // proxy. Do not force the measured window itself: that would hide its error.
  const r=compareHoldout(data), early=Object.entries(r.observed).find(([,v])=>v.phase==='launch');
  const windows=Object.entries(r.observed).filter(([,v])=>v.phase!=='launch').map(([key,v])=>{
   const measure=name=>{const row=r[name].windows[key],fit=row?.fit;
    return fit?{speed:fit.speed,speedErrPct:pct(fit.speed,v.speed),angleErrDeg:diffAngle(fit.direction,v.direction)}
       :{noComparison:row?.reason??'missing-window'};
   };
   return {key,phase:v.phase,observedSpeed:v.speed,baseline:measure('baseline'),profile:measure('experimental')};
  });
  return {id,launchWindow:early?{
    observed:early[1].speed,baseline:r.baseline.windows[early[0]].fit?.speed??null,
    profile:r.experimental.windows[early[0]].fit?.speed??null
  }:null,windows};
 });
 const matched=cases.filter(e=>e.launchWindow?.observed>=6&&[e.launchWindow.baseline,e.launchWindow.profile].every(Number.isFinite));
 return {method:'phase-matched measured early averages (not a direct instantaneous cue-tip speed, not fit-to-window results)',
      fastAtLeast6Mps: {count:matched.length,baselineMeanAbsPct:mean(matched.map(e=>pct(e.launchWindow.baseline,e.launchWindow.observed))),
        profileMeanAbsPct:mean(matched.map(e=>pct(e.launchWindow.profile,e.launchWindow.observed)))},
      cases};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(summarize(),null,2));
