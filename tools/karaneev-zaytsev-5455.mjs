import {readFileSync} from 'node:fs';
import {makeWorld,step,ballEnergy} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/karaneev-zaytsev-5455.json',import.meta.url)));
const to=([x,y])=>[(x-159)*3.5/641,(y-107)*1.75/322];
const beforePts=[3296.967,3297.167,3297.367],afterPts=[3297.433,3297.633,3297.833];
const measured=ns=>fitLinear(ns.map(t=>[t,...to(d.objectPx[t])]));
const before=measured(beforePts),after=measured(afterPts),railAt=d.contactAndRailPts.rail.reduce((a,b)=>a+b,0)/2;
const v=before.speed,theta=before.direction*Math.PI/180;
const vx=v*Math.cos(theta),vy=v*Math.sin(theta);
const [x,y]=to(d.objectPx[3297.367]);
function simulate(roll,side,rail={}){
 const w=makeWorld([{id:'object',x,y}],{...equipmentPhysics(),...rail}),b=w.balls[0];
 Object.assign(b,{vx,vy,rx:roll*vx,ry:roll*vy,wz:side*v});
 const E=ballEnergy(b,w.c),path=[[0,x,y]];
 w.running=true;
 while(w.running&&w.time<.6){step(w);path.push([w.time,b.x,b.y]);}
 const event=w.events[0],next=w.events[1];
 if(event?.kind!=='rail'||event.nx>-.999)return {roll,side,status:'no matching right cushion'};
 return {roll,side,coefficients:rail,railSecondsFromSeed:event.time,immediate:event.speedAfter,post:fitSamePhase(path,afterPts.map(t=>t-railAt),event.time,next?.time??Infinity),energyRatio:ballEnergy(b,w.c)/E};
}
const coefficients=[.68,.74,.82].flatMap(railRestitution=>[.035,.08,.20].map(railFriction=>simulate(1,0,{railRestitution,railFriction})));
console.log(JSON.stringify({before,after,hypotheses:[0,.5,1].flatMap(r=>[-1,-.60,-.30,0,.30,.60,1].map(s=>simulate(r,s))),coefficientSensitivity:coefficients},null,2));
