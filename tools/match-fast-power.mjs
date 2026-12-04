import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {MAX_POWER,MATCH_FAST_POWER_PROFILE,makeWorld,speedForPower,strike,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {DEFAULT_POCKET_PROFILE,pocketProfileParams} from '../pocket-profiles.js';

const {volodin:v,karaneev:k}=JSON.parse(readFileSync(new URL('./fixtures/match-fast-video.json',import.meta.url)));
function fit(points){
 const t=points.reduce((a,p)=>a+p[0],0)/points.length;
 const d=points.reduce((a,p)=>a+(p[0]-t)**2,0);
 const [x,y]=[1,2].map(i=>points.reduce((a,p)=>a+(p[0]-t)*p[i],0)/d);
 return {speed:Math.hypot(x,y),heading:Math.atan2(y,x)*180/Math.PI};
}
const rect=([[x,y],[X,Y],[U,V],[u,v]])=>{
 const dx=X-U,dy=Y-V,ex=u-U,ey=v-V,sx=x-X+U-u,sy=y-Y+V-v,det=dx*ey-ex*dy,g=(sx*ey-ex*sy)/det,h=(dx*sy-sx*dy)/det;
 return ([t,px,py])=>{
  const a=X-x+g*(X-px),b=u-x+h*(u-px),c=Y-y+g*(Y-py),d=v-y+h*(v-py),P=px-x,Q=py-y,r=a*d-b*c;
  return [t/1000,3.5*(P*d-b*Q)/r,1.75*(a*Q-P*c)/r];
 };
};
const map=rect(k.corners),ob=k.B.map(map),cb=k.A.map(map),k0=k.angle.contactPtsMs/1000;
const windows=(pts,offset,id)=>({id,points:pts.map(([t,x,y])=>[t-offset,x,y])});
const samples={
 'volodin-grankin':{layout:[{id:'cue',x:v.initial.striker[0],y:v.initial.striker[1]},{id:'object',x:v.initial.target[0],y:v.initial.target[1]}],angle:v.angle,pre:fit(v.preCue).speed,
   windows:{objectEarly:windows(v.postObject.slice(0,3),v.contactPtsS,'object'),cueResidual:windows(v.postCue.slice(0,11),v.contactPtsS,'cue')}},
 'karaneev-zaytsev':{layout:k.layout,angle:k.angle.degrees*Math.PI/180,
   windows:{objectEarly:windows(ob.slice(0,6),k0,'object'),objectLater:windows(ob.slice(5),k0,'object'),cueResidual:windows(cb.slice(0,7),k0,'cue')}}
};
export function compare(powerProfile,shot,power){
 const w=makeWorld(shot.layout,{...equipmentPhysics(),...pocketProfileParams(DEFAULT_POCKET_PROFILE),railCueAssist:true,railPowerLimit:true,squirtDegrees:1.8,swerveElevation:3.2,powerProfile});
 const launch=strike(w,'cue',shot.angle,power);
 let hit; const trace=[];
 while(w.running&&w.time<2){
  step(w);hit??=w.events.find(e=>e.kind==='ball');
  if(hit&&w.time-hit.time<=.65)trace.push([w.time-hit.time,Object.fromEntries(w.balls.map(({id,x,y,potted})=>[id,{x,y,potted}]))]);
 }
 const windows=Object.fromEntries(Object.entries(shot.windows).map(([label,{id,points}])=>{
  const data=points.map(([t])=>{const b=trace.find(p=>p[0]+1e-9>=t)?.[1]?.[id];return b&&!b.potted?[t,b.x,b.y]:null;});
  return [label,data.every(Boolean)?fit(data):null];
 }));
 const pre=hit?Math.hypot(hit.before.cue.vx,hit.before.cue.vy):null;
 return {power,launch,pre,windows,events:w.events.filter(e=>['pocket','jaw','rail'].includes(e.kind)).slice(0,6).map(e=>[e.kind,e.ids[0],e.pocket]),potted:w.potted};
}
export function calibrationReport(){
 return Object.fromEntries(Object.entries(samples).map(([id,shot])=>{
  const observed={pre:shot.pre,windows:Object.fromEntries(Object.entries(shot.windows).map(([name,w])=>[name,fit(w.points)]))};
  const standard=compare(undefined,shot,MAX_POWER),maximum=compare(MATCH_FAST_POWER_PROFILE,shot,MAX_POWER);
  const error=q=>Math.abs(shot.pre?(q.pre??Infinity)-shot.pre:(q.windows.objectEarly?.speed??Infinity)-observed.windows.objectEarly.speed);
  // The window may end after potting; search real simulated values, not an
  // assumed monotone inverse. Match a speed metric, not pot or spin.
  let adjusted=maximum;
  for(let i=0;i<=100;i++){
   const q=compare(MATCH_FAST_POWER_PROFILE,shot,3.5+i/100);
   if(error(q)<error(adjusted))adjusted=q;
  }
  return [id,{observed,standard,adjusted,maximum}];
 }));
}
export function independentReplay(){
 const shot=JSON.parse(readFileSync(new URL('../docs/match-analysis/reference-observations/volodin-mironova-040.json',import.meta.url)));
 const {cue_launch_early_fit:early,cue_after_collision_fit:after}=shot;
 const start=early.window_official_s[0];
 const layout=shot.combined_centroids.find(([t])=>t===start)[1].map(([name,,,,x,y])=>({id:name==='white'?'cue':'object',x,y}));
 const angle=Math.atan2(early.velocity_m_s[1],early.velocity_m_s[0]);
 const params={...equipmentPhysics(),...pocketProfileParams(DEFAULT_POCKET_PROFILE)};
 const curve={...params,powerProfile:MATCH_FAST_POWER_PROFILE};
 let lo=0,hi=MAX_POWER;
 for(let i=0;i<36;i++){const m=(lo+hi)/2;if(speedForPower(m,1,curve)<early.speed_m_s)lo=m;else hi=m;}
 function replay(profile,power){
  const w=makeWorld(layout,profile),launch=strike(w,'cue',angle,power);
  while(w.running&&w.time<1)step(w);
  const hit=w.events.find(e=>e.kind==='ball');
  return {power,launch,contactTime:hit?.time,potted:w.potted};
 }
 return {expectedContactS:shot.ball_contact_s.map(t=>t-start),expectedPocket:shot.target_pocket,observedEarlySpeed:early.speed_m_s,observedLaterCue:after.speed_m_s,
  standard:replay(params,MAX_POWER),adjusted:replay(curve,(lo+hi)/2)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify({...calibrationReport(),independent:independentReplay()},null,2));
