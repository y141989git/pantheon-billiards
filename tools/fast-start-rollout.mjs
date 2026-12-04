import {pathToFileURL} from 'node:url';
import {MAX_POWER,makeWorld,step,strike,strikeAtSpeed,slipState} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';

export function fastStartRollout({ballSet='super-pro-67',launchMps=6.5,targetTraverses=4.5}={}) {
 if(!Number.isFinite(launchMps)||launchMps<=0||!Number.isFinite(targetTraverses)||targetTraverses<=0)
  throw new RangeError('Launch speed and target rollout must be positive');
 const params=equipmentPhysics({ballSet}), {radius,width,height}=params;
 const layout=[{id:'cue',x:radius+.0001,y:height/2}],traverseM=width-2*radius;
 const measure=(vertical,explicit=true)=>{
  const w=makeWorld(layout,params),ball=w.balls[0],speed=explicit?
   strikeAtSpeed(w,'cue',0,launchMps,vertical):strike(w,'cue',0,MAX_POWER,vertical);
  let sample100ms=null,firstRoll=null;
  while(w.running){
   step(w);
   const v=Math.hypot(ball.vx,ball.vy);
   if(sample100ms===null&&w.time>=.1-1e-10)sample100ms={s:w.time,speedMps:v,distanceM:ball.distance};
   if(!firstRoll&&slipState(ball)<=1e-5&&v>0)firstRoll={s:w.time,speedMps:v,distanceM:ball.distance};
  }
  return {launchMps:speed,tipOffsetMm:vertical*radius*1000,tipVertical:vertical,early:sample100ms,
   firstRoll,firstRail:w.events.find(e=>e.kind==='rail')?.speedBefore??null,
   firstRailExit:w.events.find(e=>e.kind==='rail')?.speedAfter??null,
   railHits:w.rails,rolloutM:ball.distance,traverses:ball.distance/traverseM,termination:w.termination};
 };
 const standard=measure(0,false),center=measure(0);
 let lo=-.65,hi=0,low=measure(lo),high=center,controlled=null;
 // This is an equipment-specific reference exercise, never a correction to
 // a player-controlled tip setting or to the global friction coefficients.
 if(low.traverses<=targetTraverses&&targetTraverses<=high.traverses){
  for(let i=0;i<20;i++){
   const m=(lo+hi)/2,r=measure(m);
   if(r.traverses<targetTraverses){lo=m;low=r;}else{hi=m;high=r;}
  }
  const estimate=Math.abs(low.traverses-targetTraverses)<=Math.abs(high.traverses-targetTraverses)?low:high;
  if(estimate.termination==='rest'&&Math.abs(estimate.traverses-targetTraverses)<.015)controlled=estimate;
 }
 return {ballSet:params.ballSet,traverseM,targetTraverses,standard,center,controlled};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(fastStartRollout(),null,2));
