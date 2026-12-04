import {readFileSync} from 'node:fs';
import {makeWorld,step,strikeAtSpeed} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/grankin-averyanov-4327.json',import.meta.url)));
const fit=(id,ns)=>fitLinear(ns.map(n=>[n/d.fps,...d[id][n]]));
const early=fit('cue',[19,22,25]),late=fit('cue',[37,40,43]),cueToPocket=fit('cue',[45,48,51]);
const post=fit('object',[45,48]),after=fit('object',[54,57,60,63]);
const direction=early.direction*Math.PI/180;
const layout=[d.cue[18],d.object[18],...d.other].map(([x,y],i)=>({id:i===0?'cue':i===1?'object':'ball'+i,x,y}));
function replay(speed,bridge,elevation){
 const w=makeWorld(layout,{...equipmentPhysics(),...pocketProfileParams('normal'),railCueAssist:bridge,cueElevation:elevation});
 strikeAtSpeed(w,'cue',direction,speed);
 const traces=Object.fromEntries(w.balls.map(b=>[b.id,[[0,b.x,b.y]]]));
 while(w.running&&w.time<5){
  step(w);for(const b of w.balls)if(!b.potted)traces[b.id].push([w.time,b.x,b.y]);
 }
 const hit=w.events.find(e=>e.kind==='ball'&&e.ids.includes('cue'));
 const rail=w.events.find(e=>e.kind==='rail'&&e.ids.includes('object')&&e.ny<-.999);
 const next=rail&&w.events.find(e=>e.time>rail.time&&e.ids.includes('object'));
 const postRail=rail?fitSamePhase(traces.object,[54,57,60,63].map(n=>(n-51.5)/d.fps),rail.time,next?.time??Infinity):null;
 const speedAt=(e,id,k)=>e?.[k]?.[id]?Math.hypot(e[k][id].vx,e[k][id].vy):null;
 return {speed,bridge,elevation,contactS:hit?.time,cueBefore:speedAt(hit,'cue','before'),
  cueAfter:speedAt(hit,'cue','after'),objectAfter:speedAt(hit,'object','after'),postRail,
  potted:w.events.filter(e=>e.kind==='pocket').map(e=>[...e.ids,e.pocket])}
}
console.log(JSON.stringify({observed:{early,late,cueToPocket,post,after},trials:[2.25,2.35].flatMap(s=>[[false,0],[true,0],[true,8]].map(([b,e])=>replay(s,b,e)))},null,2));
