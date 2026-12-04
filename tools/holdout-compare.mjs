import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {MAX_POWER,MATCH_FAST_POWER_PROFILE,makeWorld,strike,step,speedForPower,cueDeflection} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {DEFAULT_POCKET_PROFILE,pocketProfileParams} from '../pocket-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const base={...equipmentPhysics(),...pocketProfileParams(DEFAULT_POCKET_PROFILE)};
const exp={...base,powerProfile:MATCH_FAST_POWER_PROFILE};
const norm=a=>Math.hypot(...a);
const deg=a=>a*180/Math.PI;
const speed=(row,id)=>row?.[id]?norm([row[id].vx,row[id].vy]):null;
const phases=['contact','firstRail','rail','launch'];
const outcomeKinds=['ball','rail','jaw','pocket'];

export function compareHoldout(d,{sensitivityDeg=[],tipHypotheses=[],fitLaunchWindow=false}={}){
 const early=fitLinear(d.early);
 if(!early)throw new Error('need at least two increasing pre-contact timestamps in seconds');
 const heading=early.direction*Math.PI/180;
 const meta=d.meta??{}, windows=d.windows??{};
 const midpoint=span=>Array.isArray(span)&&span.length===2&&span.every(Number.isFinite)?(span[0]+span[1])/2:null;
 const railS=midpoint(meta.firstRailS), contactS=meta.pinAfterContactAnchorS;
 const legacyRailOffset=railS!==null&&Number.isFinite(contactS)?railS-contactS:null;
 const inputs=Object.fromEntries(Object.entries(windows).map(([k,w])=>{
  const phase=w.phase??(k==='cueAfterRail'?'firstRail':'contact');
  if(!phases.includes(phase))throw new Error(`unrecognised phase for ${k}`);
  const observed=fitLinear(w.points);
  if(!observed)throw new Error(`invalid timestamped points for ${k}`);
  const offsetFix=k==='cueAfterRail'&&!w.phase?legacyRailOffset:0;
  if(offsetFix===null)throw new Error(`missing observed first rail anchor for ${k}`);
  return [k,{...w,phase,observed,offsets:w.points.map(p=>p[0]-offsetFix)}];
 }));
 const pAt=target=>{
  let lo=0,hi=MAX_POWER;for(let i=0;i<36;i++){const m=(lo+hi)/2;if(speedForPower(m,1,exp)<target)lo=m;else hi=m;}
  return (lo+hi)/2;
 };
 function simulate(params,power,angleOffsetDeg=0,{vertical=0,side=0}={}){
  const world=makeWorld(d.layout,params);
  // The measured early direction belongs to the moving ball, not the shaft.
  // Compensate initial squirt here so varying spin never re-aims the launch.
  const angle=heading+angleOffsetDeg*Math.PI/180-cueDeflection(side,world.c);
  const launch=strike(world,'cue',angle,power,vertical,side);
  const cue=world.balls.find(b=>b.id==='cue');
  const initial={heading:deg(Math.atan2(cue.vy,cue.vx)),wz:cue.wz,vertical,side};
  const traces=Object.fromEntries(world.balls.map(b=>[b.id,[[world.time,b.x,b.y]]]));
  while(world.running&&world.time<(d.limit??6)){
   step(world);
   for(const b of world.balls)if(!b.potted)traces[b.id].push([world.time,b.x,b.y]);
  }
  const hit=world.events.find(e=>e.kind==='ball'&&e.ids.includes('cue'));
  const rail=hit&&world.events.find(e=>e.kind==='rail'&&e.ids.includes('cue')&&e.time>hit.time);
  const sameRail=(normal,e)=>!normal||e&&e.nx*normal[0]+e.ny*normal[1]>.99;
  const comparisons=Object.fromEntries(Object.entries(inputs).map(([k,{id,phase,offsets,normal,requireDirect=false,oneBasedRail=1,throughNormals}])=>{
   const isRail=phase==='firstRail'||phase==='rail';
   const follows=hit?world.events.filter(e=>e.time>hit.time&&e.ids.includes(id)):[];
   const rails=follows.filter(e=>e.kind==='rail');
   const anchor=isRail?rails[oneBasedRail-1]:hit;
   if(isRail&&!anchor)return [k,{fit:null,reason:'phase-not-reached'}];
   if(isRail&&(!sameRail(normal,anchor)||throughNormals?.some((n,i)=>!sameRail(n,rails[i]))))
    return [k,{fit:null,reason:'different-cushion'}];
   if(isRail&&requireDirect&&follows.some(e=>e.time<anchor.time&&e.kind!=='rail'&&outcomeKinds.includes(e.kind)))
    return [k,{fit:null,reason:'changed-event-order'}];
   const start=phase==='launch'?0:anchor?.time;
   const end=world.events.find(e=>e.time>start+1e-10&&outcomeKinds.includes(e.kind)&&e.ids.includes(id))?.time??Infinity;
   return [k,fitSamePhase(traces[id]??[],offsets,start,end)];
  }));
  const events=world.events.filter(e=>['rail','jaw','pocket'].includes(e.kind)).slice(0,12).map(e=>[e.kind,e.ids[0],e.pocket]);
  const out=rail?.after?.cue?deg(Math.atan2(rail.after.cue.vy,rail.after.cue.vx)):null;
  const railCue=rail?{timeAfterBall:rail.time-hit.time,speedBefore:rail.speedBefore,speedAfter:rail.speedAfter,out}:null;
  return {power,launch,initial,railCue,hitTime:hit?.time,hitBall:hit?.ids?.find(i=>i!=='cue'),pre:speed(hit?.before,'cue'),
    postCue:speed(hit?.after,'cue'),windows:comparisons,events,potted:world.potted,
    physicalEvents:world.events.filter(e=>outcomeKinds.includes(e.kind)).slice(0,20).map(e=>({
     kind:e.kind,ids:e.ids,time:e.time,pocket:e.pocket,iron:e.iron,railNormal:e.kind==='rail'?[e.nx,e.ny]:undefined,
     beforeMps:Object.fromEntries(e.ids.map(id=>[id,speed(e.before,id)])),
     afterMps:Object.fromEntries(e.ids.map(id=>[id,speed(e.after,id)]))
    }))};
 }
 if(tipHypotheses.some(t=>!Number.isFinite(t.vertical)||!Number.isFinite(t.side)||Math.hypot(t.vertical,t.side)>.65))
  throw new Error('tip hypotheses must be finite normalized offsets within .65 ball radii');
 const initPower=pAt(early.speed);
 // Match only a designated early video window; never use downstream rebounds
 // or pot outcomes to fit launch. Null fits across contact stay invalid.
 const launchKey=Object.keys(inputs).find(k=>inputs[k].phase==='launch');
 let estimate=initPower, launchFit=null;
 if(fitLaunchWindow&&launchKey){
  const observed=inputs[launchKey].observed.speed;
  function measure(power){
   const v=simulate(exp,power).windows[launchKey]?.fit?.speed;
   return Number.isFinite(v)?v:null;
  }
  let best=null;
  const sample=power=>{
   const v=measure(power);
   if(v!==null&&(!best||Math.abs(v-observed)<best.error))best={power,observed,simulated:v,error:Math.abs(v-observed)};
  };
  for(let n=0;n<=24;n++)sample(Math.max(.01,Math.min(MAX_POWER,initPower+(n-12)*.025)));
  if(best){
   const near=best.power;
   for(let n=-5;n<=5;n++)sample(Math.max(.01,Math.min(MAX_POWER,near+n*.005)));
   if(best.error<=.08){estimate=best.power;launchFit={phase:'launch',window:launchKey,...best};}
  }
 }
 return {early,earlyUse:'measured pre-contact average, used as an initial speed proxy, not a direct launch measurement',
  observed:Object.fromEntries(Object.entries(inputs).map(([k,{observed,phase}])=>[k,{...observed,phase}])),
  baseline:simulate(base,MAX_POWER),experimental:simulate(exp,estimate),
  ...(fitLaunchWindow?{launchFit}:{}),
  ...(sensitivityDeg.length?{aimSensitivity:sensitivityDeg.map(offsetDeg=>({
   offsetDeg,...simulate(exp,estimate,offsetDeg)
  }))}:{}),
  ...(tipHypotheses.length?{tipHypotheses:tipHypotheses.map(t=>({
   status:'hypothesis, not observed',...simulate(exp,estimate,0,t)
  }))}:{})};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const d=JSON.parse(readFileSync(process.argv[2],'utf8'));
 const options=process.argv.slice(3);
 const sensitivityDeg=options.filter(x=>!['--tip-grid','--fit-launch-window'].includes(x)).map(Number);
 const tipHypotheses=options.includes('--tip-grid')?[-.25,0,.25].flatMap(vertical=>[-.25,0,.25].map(side=>({vertical,side}))):[];
 if(sensitivityDeg.some(x=>!Number.isFinite(x)))throw new Error('provide finite aim offsets in degrees');
 console.log(JSON.stringify(compareHoldout(d,{sensitivityDeg,tipHypotheses,fitLaunchWindow:options.includes('--fit-launch-window')}),null,2));
}
