import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step,POCKET_INTERIORS_EXPERIMENTAL} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {fitLinear} from './contact-phase-fit.mjs';

export function compareFastCorner(){
 const d=JSON.parse(readFileSync(new URL('./fixtures/storozhenko-kryzhanovskiy-2340.json',import.meta.url)));
 const [x0,y0,x1,y1]=d.fieldPx,[w,h]=d.tableM;
 const measured=d.targetPts.map(([t,x,y])=>[t,(x-x0)*w/(x1-x0),(y-y0)*h/(y1-y0)]);
 const [,x,y]=measured[2];
 const fits={
  preMouth:fitLinear(measured.slice(0,3)),
  contactFrameExcluded:fitLinear(measured.slice(1,3)),
  includesMouth:fitLinear(measured.slice(0,4)),
 };
 const models=Object.entries(fits).flatMap(([phase,{speed,direction}])=>['normal','worn','strict'].map(profile=>{
  const c={...equipmentPhysics(),...pocketProfileParams(profile),pocketInterior:POCKET_INTERIORS_EXPERIMENTAL};
  const world=makeWorld([{id:'C',x,y}],c),ball=world.balls[0],r=direction*Math.PI/180;
  const vx=speed*Math.cos(r),vy=speed*Math.sin(r);
  Object.assign(ball,{vx,vy,rx:vx,ry:vy});world.running=true;
  while(world.running&&world.time<.20)step(world);
  return {phase,profile,outcome:world.events.find(e=>e.kind==='pocket')?.pocket??null,
    events:world.events.map(({kind,time,pocket,iron})=>({kind,time,pocket,iron}))};
 }));
 return {actual:d.visibleOutcome,fits,models};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareFastCorner(),null,2));
