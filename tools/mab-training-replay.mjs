import {readFileSync} from 'node:fs';
import {makeWorld,strike,strikeAtSpeed,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {DEFAULT_POCKET_PROFILE,pocketProfileParams} from '../pocket-profiles.js';

const file=process.argv[2]??new URL('../docs/match-analysis/reference-observations/mab-training-replay.json',import.meta.url);
const data=JSON.parse(readFileSync(file,'utf8'));
if(data.schema!=='onbill-observed-shot'||data.schemaVersion!==1||data.coordinateUnit!=='m'||data.timestampUnit!=='s')throw Error('Неизвестный формат наблюдаемого удара');
const params={...equipmentPhysics(),...pocketProfileParams(DEFAULT_POCKET_PROFILE)};
const fit=a=>{
 if(a.length<2||a.some(p=>!p?.every(Number.isFinite)))return null;
 const t=a.reduce((s,p)=>s+p[0],0)/a.length;
 const v=a.reduce((s,p)=>s+(p[0]-t)**2,0);
 const [x,y]=[1,2].map(j=>a.reduce((s,p)=>s+p[j]*(p[0]-t),0)/v);
 return {speed:Math.hypot(x,y),headingDeg:Math.atan2(y,x)*180/Math.PI};
};

function simulate(shot,heading,tip,mode,input,windows){
 const world=makeWorld(shot.layout,params);
 const launch=(mode==='scale'?strike:strikeAtSpeed)(world,shot.striker,heading,input,tip);
 const anchor=(shot.contactPTS[0]+shot.contactPTS[1])/2;
 let contact;const frames=[];
 while(world.running&&world.time<5){
  step(world);contact??=world.events.find(e=>e.kind==='ball');
  if(contact)frames.push([world.time-contact.time,Object.fromEntries(world.balls.map(b=>[b.id,b.potted?null:[b.x,b.y]]))]);
 }
 const metrics=Object.fromEntries(Object.entries(windows).map(([label,{id,points}])=>[label,fit(points.map(([t])=>{
  const xy=frames.find(([s])=>s>=t-anchor-1e-10)?.[1]?.[id];
  return xy?[t,...xy]:null;
 }))]));
 return {mode,input,launch,tip,hitAfterStartS:contact?.time,metrics,pockets:world.events.filter(e=>e.kind==='pocket').map(e=>[e.ids[0],e.pocket])};
}

for(const shot of data.shots){
 const {earlyCue,postCue,postObject}=shot.tracks,early=fit(earlyCue),heading=early.headingDeg*Math.PI/180;
 const draw=shot.id==='mab-1046';
 const windows={cue:{id:'cue',points:draw?postCue.slice(7,10):postCue},object:{id:'one',points:draw?postObject.slice(0,7):postObject},
  ...(draw?{cueHoldout:{id:'cue',points:postCue.slice(-2)}}:{})};
 const video=Object.fromEntries(Object.entries(windows).map(([label,w])=>[label,fit(w.points)]));
 let tip=0;
 if(draw){
  const trials=Array.from({length:46},(_,i)=>simulate(shot,heading,-i/100,'speed-hypothesis',early.speed,windows));
  // Tune only the first backwards window. The hold-out and pot are not used to fit.
  tip=trials.reduce((a,b)=>Math.abs(a.metrics.cue?.speed-video.cue.speed)<Math.abs(b.metrics.cue?.speed-video.cue.speed)?a:b).tip;
 }
 console.log(JSON.stringify({id:shot.id,caption:shot.observed.caption,video:{early,windows:video,pocket:shot.observed.pocket},
  nominal:simulate(shot,heading,tip,'scale',shot.observed.caption.value,windows),candidate:simulate(shot,heading,tip,'speed-hypothesis',early.speed,windows)},null,2));
}
