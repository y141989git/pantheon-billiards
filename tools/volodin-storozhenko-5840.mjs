import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step,strikeAtSpeed} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/volodin-storozhenko-5840.json',import.meta.url)));
const [x0,y0,x1,y1]=d.fieldPx,[w,h]=d.tableM;
const project=([x,y])=>[(x-x0)*w/(x1-x0),(y-y0)*h/(y1-y0)];
const fit=pts=>fitLinear(pts.map(([t,...xy])=>[t,...project(xy)]));
const zero=d.cueBefore[0][0],hitPts=d.contactPts.reduce((a,b)=>a+b,0)/2;
const coords=(id,xy)=>{const [x,y]=project(xy);return {id,x,y};};
export function compareMiddlePocket(){
 const observed={incoming:fit(d.cueBefore),target:fit(d.targetBeforePocket),cue:fit(d.cueAfter),lateCue:fit(d.cueLate),outcome:d.outcome};
 const cases=[-.4,-.2,0,.2,.4].map(tip=>{
  const c=equipmentPhysics(),world=makeWorld([coords('A',d.cueBefore[0].slice(1)),coords('C',d.targetRestPx)],c);
  const v=observed.incoming.speed+c.slide*9.81*observed.incoming.durationS/2;
  strikeAtSpeed(world,'A',observed.incoming.direction*Math.PI/180,v,tip);
  const trace=world.balls.map(b=>[[0,b.x,b.y]]);
  while(world.running&&world.time<2.5){step(world);world.balls.forEach((b,i)=>trace[i].push([world.time,b.x,b.y]));}
  const hit=world.events.find(e=>e.kind==='ball');
  const motion=(i,pts)=>fitSamePhase(trace[i],pts.map(([t])=>t-hitPts),hit.time,world.events.find(e=>e!==hit&&e.ids.includes(world.balls[i].id))?.time??Infinity);
  const pot=world.events.find(e=>e.kind==='pocket'&&e.ids.includes('C'));
  return {tip,contactPts:zero+hit.time,target:motion(1,d.targetBeforePocket),cue:motion(0,d.cueAfter),
    pot:pot?{pocket:pot.pocket,relativeToContactS:pot.time-hit.time}:null};
 });
 return {observed,cases};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareMiddlePocket(),null,2));
