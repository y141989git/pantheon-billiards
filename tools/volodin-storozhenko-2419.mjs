import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';

export function compareVolodinStorozhenko(){
 const d=JSON.parse(readFileSync(new URL('./fixtures/volodin-storozhenko-2419.json',import.meta.url)));
 const project=([t,x,y])=>[t,(x-d.fieldOriginPx[0])*d.tableM[0]/d.fieldSpanPx[0],(y-d.fieldOriginPx[1])*d.tableM[1]/d.fieldSpanPx[1]];
 const before=fitLinear(d.before.map(project)),after=fitLinear(d.after.map(project));
 const radians=before.direction*Math.PI/180,vx=before.speed*Math.cos(radians),vy=before.speed*Math.sin(radians);
 const y=project(d.nearContact)[2],cx=d.nearContact[0],times=d.after.map(([t])=>t-cx);
 const bySpin=[0,.5,1].map(roll=>{
  const equipment=equipmentPhysics(),x=equipment.width-equipment.radius-1e-6;
  const world=makeWorld([{id:'observed',x,y}],equipment),ball=world.balls[0];
  Object.assign(ball,{vx,vy,rx:roll*vx,ry:roll*vy});
  world.running=true;
  const trace=[[0,x,y]];
  while(world.running&&world.time<.8){step(world);trace.push([world.time,ball.x,ball.y]);}
  const hit=world.events[0];
  if(hit?.kind!=='rail'||hit.nx>-.999)throw new Error('expected separate right rail contact');
  return {roll,after:fitSamePhase(trace,times,hit.time,world.events[1]?.time??Infinity).fit};
 });
 return {source:d.source,timing:d.timing,before,after,bySpin};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareVolodinStorozhenko(),null,2));
