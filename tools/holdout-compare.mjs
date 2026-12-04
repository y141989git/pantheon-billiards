import {readFileSync} from 'node:fs';
import {MAX_POWER,MATCH_FAST_POWER_PROFILE,makeWorld,strike,step,speedForPower} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {DEFAULT_POCKET_PROFILE,pocketProfileParams} from '../pocket-profiles.js';
const d=JSON.parse(readFileSync(process.argv[2],'utf8'));
const base={...equipmentPhysics(),...pocketProfileParams(DEFAULT_POCKET_PROFILE)};
const exp={...base,powerProfile:MATCH_FAST_POWER_PROFILE};
const norm=a=>Math.hypot(...a);
const deg=a=>a*180/Math.PI;
const observ=d.early;
function fit(a){
 if(a.length<2)return null;
 const t=a.reduce((s,p)=>s+p[0],0)/a.length;
 const det=a.reduce((s,p)=>s+(p[0]-t)**2,0);
 const [x,y]=[1,2].map(j=>a.reduce((s,p)=>s+p[j]*(p[0]-t),0)/det);
 return {speed:norm([x,y]),direction:deg(Math.atan2(y,x))};
}
function pAt(speed,profile){
 let lo=0,hi=MAX_POWER;for(let i=0;i<36;i++){const m=(lo+hi)/2;if(speedForPower(m,1,profile)<speed)lo=m;else hi=m;}
 return (lo+hi)/2;
}
const early=fit(observ),heading=early.direction*Math.PI/180;
function simulate(params,power){
 const world=makeWorld(d.layout,params),launch=strike(world,'cue',heading,power);
 let hit,rows=[];while(world.running&&world.time<(d.limit??6)){
   step(world);hit??=world.events.find(e=>e.kind==='ball'&&e.ids.includes('cue'));
   if(hit)rows.push([world.time-hit.time,Object.fromEntries(world.balls.map(b=>[b.id,b.potted?null:[b.x,b.y]]))]);
 }
 const windows=Object.fromEntries(Object.entries(d.windows??{}).map(([k,{id,points}])=>{
  const sampled=points.map(([t])=>{const p=rows.find(([s])=>s+1e-10>=t)?.[1]?.[id];return p?[t,...p]:null;});
  return [k,sampled.every(Boolean)?fit(sampled):null];
 }));
 const speed=(row,id)=>row?.[id]?norm([row[id].vx,row[id].vy]):null;
 const events=world.events.filter(e=>['rail','jaw','pocket'].includes(e.kind)).slice(0,12).map(e=>[e.kind,e.ids[0],e.pocket]);
 const rail=world.events.find(e=>e.kind==='rail'&&e.ids.includes('cue'));
 const headingAfter=rail?.after?.cue?deg(Math.atan2(rail.after.cue.vy,rail.after.cue.vx)):null;
 const railCue=rail?{timeAfterBall:rail.time-hit.time,speedBefore:rail.speedBefore,speedAfter:rail.speedAfter,out:headingAfter}:null;
 return {power,launch,railCue,hitTime:hit?.time,hitBall:hit?.ids?.find(i=>i!=='cue'),pre:speed(hit?.before,'cue'),postCue:speed(hit?.after,'cue'),windows,events,potted:world.potted};
}
console.log(JSON.stringify({early,observed:Object.fromEntries(Object.entries(d.windows??{}).map(([k,{points}])=>[k,fit(points)])),baseline:simulate(base,MAX_POWER),experimental:simulate(exp,pAt(early.speed,exp))},null,2));
