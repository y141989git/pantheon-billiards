import {readFileSync} from 'node:fs';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
import {makeWorld,step,strikeAtSpeed,triangleTemplate} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
const source=JSON.parse(readFileSync(new URL('./fixtures/mironova-break-0551.json',import.meta.url)));
const raw=source.rackRowsFromApexMeters.flat().map(([x,y],i)=>({id:i===14?'outer':'rack'+(i+1),x,y}));
const avg=points=>points.reduce(([x,y],b)=>[x+b.x/points.length,y+b.y/points.length],[0,0]);
const settings={...equipmentPhysics({ballSet:'super-pro-67'}),...pocketProfileParams('normal')};
const ideal=triangleTemplate(raw.map(b=>b.id),[0,0],0,settings);
const [ix,iy]=avg(ideal),[ox,oy]=avg(raw);
const corr=ideal.reduce(([a,b],q,i)=>{
 const x=q.x-ix,y=q.y-iy,u=raw[i].x-ox,v=raw[i].y-oy;
 return [a+x*u+y*v,b+x*v-y*u];
},[0,0]);
const rotation=Math.atan2(corr[1],corr[0]);
const rt=(x,y)=>[x*Math.cos(rotation)-y*Math.sin(rotation),x*Math.sin(rotation)+y*Math.cos(rotation)];
const [dx,dy]=rt(ix,iy);
const packed=triangleTemplate(raw.map(b=>b.id),[ox-dx,oy-dy],rotation,settings);
const errors=raw.map((b,i)=>Math.hypot(b.x-packed[i].x,b.y-packed[i].y));
const early=fitLinear([15,18,21,24].map(n=>[n/source.fps,...source.cue[n]]));
const read=(id,n)=>[n/source.fps,...source[id][n]];
const [cx,cy]=source.cue[11];
// Fit only the first cue-ball path, never mouth outcomes or other balls.
const observedEarly=[12,13,15,18,21,24].map(n=>[(n-source.rackFrame)/source.fps,...source.cue[n]]);
function startupFit(){
 let best=null;
 for(const vertical of [-.15,0,.1,.2,.25,.3,.35,.4])
  for(let speed=4.3;speed<5.2;speed+=.025)
   for(let delay=0;delay<=.0121;delay+=.002){
    const world=makeWorld([{id:'cue',x:cx,y:cy}],settings),b=world.balls[0];
    strikeAtSpeed(world,'cue',early.direction*Math.PI/180,speed,vertical);
    let sum=0;
    for(const [t,x,y] of observedEarly){
     while(world.time+world.c.dt/2<t-delay)step(world);
     sum+=(x-b.x)**2+(y-b.y)**2;
    }
    if(!best||sum<best.sum)best={vertical,speed,delay,sum,rmsMm:1000*Math.sqrt(sum/observedEarly.length)};
   }
 return best;
}
const earlyFit=startupFit();
const rackRuns=[];
const brackets=source.contactBracketFrames.map(n=>n/source.fps);
for(const [geometry,rack] of [['centers',raw],['packed',packed]]){
 for(const cueHigherMm of [-5,0,5])for(const candidate of [{speed:4.58,vertical:0,delay:0},earlyFit]){
  const world=makeWorld([{id:'cue',x:cx,y:cy+cueHigherMm/1000},...rack],settings);
  // Measured direction comes from the early free path. Input speed 4.58 only
  // corrects the first window to launch with nominal sliding, not a direct measurement.
  strikeAtSpeed(world,'cue',early.direction*Math.PI/180,candidate.speed,candidate.vertical);
  const traces=Object.fromEntries(world.balls.map(b=>[b.id,[[0,b.x,b.y]]]));
  while(world.running&&world.time<2.5){
   step(world);for(const b of world.balls)if(!b.potted)traces[b.id].push([world.time,b.x,b.y]);
  }
  const hit=world.events.find(e=>e.kind==='ball'&&e.ids.includes('cue'));
  function samePhase(id,ns){
   if(!hit)return null;
   const next=world.events.find(e=>e.time>hit.time+1e-8&&e.ids.includes(id));
   return fitSamePhase(traces[id],ns.map(n=>n/source.fps-(brackets[0]+brackets[1])/2),hit.time,next?.time??Infinity);
  }
  const by=(e,id)=>e?Math.hypot(e[id].vx,e[id].vy):null;
  rackRuns.push({geometry,cueHigherMm,verticalHypothesis:candidate.vertical,first:hit?.ids.find(i=>i!=='cue'),contactS:hit?.time===undefined?null:hit.time+candidate.delay,
   pre:by(hit?.before,'cue'),post:by(hit?.after,'cue'),cueAfter:samePhase('cue',[25,28]),
   outerAfter:samePhase('outer',[25,27,28]),potted:world.potted,contacts:world.contacts});
 }
}
console.log(JSON.stringify({reference:{cueAfter:fitLinear([25,28].map(n=>read('cue',n))),outerAfter:fitLinear([25,27,28].map(n=>read('outer',n)))},fit:{meanMm:errors.reduce((a,b)=>a+b,0)/15*1000,maxMm:Math.max(...errors)*1000,rackAngle:rotation},earlyFit,rackRuns},null,2));
