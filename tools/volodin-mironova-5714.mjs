import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step,cushionResponse,ballEnergy} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/volodin-mironova-5714.json',import.meta.url)));
const [x0,y0,x1,y1]=d.fieldPx,[w,h]=d.tableM;
const project=([x,y])=>[(x-x0)*w/(x1-x0),(y-y0)*h/(y1-y0)];
const fit=pts=>fitLinear(pts.map(([t,...px])=>[t,...project(px)]));
const [t0]=d.contacts[0],[t1]=d.contacts[1];
const observed={before:fit(d.before),after:fit(d.after),secondTime:t1-t0,
 intermediateSpeed:d.independentIntermediateSpeed};
function replay(relief,roll,side){
 const c={...equipmentPhysics(),railFastLossRelief:relief};
 const x=project(d.contacts[0].slice(1))[0],y=c.height-c.radius-1e-6;
 const world=makeWorld([{id:'white',x,y}],c),b=world.balls[0];
 const v=observed.before.speed,r=observed.before.direction*Math.PI/180,vx=v*Math.cos(r),vy=v*Math.sin(r);
 Object.assign(b,{vx,vy,rx:roll*vx,ry:roll*vy,wz:side*v});
 const inputEnergy=ballEnergy(b,world.c);
 Object.assign(b,cushionResponse(b,0,-1,world.c));world.running=true;
 const trace=[[0,x,y]];
 while(world.running&&world.time<.3){step(world);trace.push([world.time,b.x,b.y]);}
 const hit=world.events[0];if(hit?.kind!=='rail'||hit.nx>-.999)return null;
 const fit=fitSamePhase(trace,d.after.map(([t])=>t-t1),hit.time,world.events[1]?.time??Infinity).fit;
 return fit?{relief,roll,side,secondTime:hit.time,secondY:hit.y,fit,remainingEnergy:ballEnergy(b,world.c)/inputEnergy}:null;
}
export function compareFastDoubleRail(){
 const cases=[0,.5].flatMap(relief=>[0,.5,1].flatMap(roll=>[-1,-.5,0,.5,1].map(side=>replay(relief,roll,side)))).filter(Boolean);
 return {observed,cases};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareFastDoubleRail(),null,2));
