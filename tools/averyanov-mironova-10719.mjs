import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step,cushionResponse} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/averyanov-mironova-10719.json',import.meta.url)));
const [x0,y0,x1,y1]=d.fieldPx,[w,h]=d.tableM;
const project=([x,y])=>[(x-x0)*w/(x1-x0),(y-y0)*h/(y1-y0)];
const fit=pts=>fitLinear(pts.map(([t,...px])=>[t,...project(px)]));
const t0=d.upperSeed[0],t1=d.lowerEvent.reduce((a,b)=>a+b,0)/2;
const x=project(d.upperSeed.slice(1))[0],p1=project(d.lowerPre.at(-1).slice(1));
const measured={upperPre:fit(d.upperPre),upperPost:fit(d.upperPost),lowerPre:fit(d.lowerPre),lowerPost:fit(d.lowerPost),
 lowerTime:t1-t0,lowerContactX:p1[0]};
const vector=f=>[f.speed*Math.cos(f.direction*Math.PI/180),f.speed*Math.sin(f.direction*Math.PI/180)];
const error=(a,b)=>{const [x,y]=vector(a),[u,v]=vector(b);return Math.hypot(x-u,y-v);};

function run(roll,side){
 const c=equipmentPhysics(),y=c.radius+1e-6,world=makeWorld([{id:'white',x,y}],c),b=world.balls[0];
 const [vx,vy]=vector(measured.upperPre);
 Object.assign(b,{vx,vy,rx:roll*vx,ry:roll*vy,wz:side*measured.upperPre.speed});
 Object.assign(b,cushionResponse(b,0,1,world.c));
 world.running=true;
 const trace=[[0,x,y]];
 while(world.running&&world.time<2.9){step(world);trace.push([world.time,b.x,b.y]);}
 const hit=world.events[0];if(hit?.kind!=='rail'||hit.ny>-.999)return null;
 const first=fitSamePhase(trace,d.upperPost.map(([t])=>t-t0),0,hit.time).fit;
 const second=fitSamePhase(trace,d.lowerPost.map(([t])=>t-t1),hit.time,world.events[1]?.time??Infinity).fit;
 if(!first||!second)return null;
 return {roll,side,upperPost:first,lowerPost:second,upperError:error(first,measured.upperPost),
  lowerError:error(second,measured.lowerPost),lowerTime:hit.time,lowerContactX:hit.x};
}
export function compareTwoRails(){
 const candidates=[];
 for(let r=0;r<=15;r++)for(let s=-10;s<=10;s++){const e=run(r/10,s/10);if(e)candidates.push(e);}
 candidates.sort((a,b)=>a.upperError-b.upperError);
 return {measured,baseline:run(1,0),firstPhaseOnly:candidates[0]};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(compareTwoRails(),null,2));
