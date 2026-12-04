import {readFileSync} from 'node:fs';
import {makeWorld,step,strikeAtSpeed} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/zverev-volodin-3657.json',import.meta.url)));
const to=([x,y])=>[(x-159)*3.5/641,(y-107)*1.75/322];
const read=(key,ts)=>fitLinear(ts.map(t=>[t,...to(d[key][t]??d[key][t.toFixed(1)])]));
const approach=read('cuePx',[2217.833,2217.867,2217.9]);
const targetPts=[2217.967,2218,2218.033,2218.067],cuePts=[2218.1,2218.3,2218.5];
const target=read('objectPx',targetPts),cue=read('cuePx',cuePts);
const center=d.contactPts.reduce((a,b)=>a+b)/2;
const layout=Object.entries(d.still).map(([id,p])=>{const [x,y]=to(p);return {id,x,y};});
function trial(launch,off,vertical=0){
 const w=makeWorld(layout,equipmentPhysics());
 strikeAtSpeed(w,'A',(approach.direction+off)*Math.PI/180,launch,vertical);
 const path=Object.fromEntries(w.balls.map(b=>[b.id,[[0,b.x,b.y]]]));
 while(w.running&&w.time<5){
  step(w);
  for(const b of w.balls)if(!b.potted)path[b.id].push([w.time,b.x,b.y]);
 }
 const hit=w.events.find(e=>e.kind==='ball'&&e.ids.includes('A')&&e.ids.includes('B'));
 function phase(id,times){
  if(!hit)return null;
  return fitSamePhase(path[id],times.map(t=>t-center),hit.time,w.events.find(e=>e.time>hit.time&&e.ids.includes(id))?.time??Infinity);
 }
 return {launch,off,vertical,contact:hit?.time,target:phase('B',targetPts),cue:phase('A',cuePts),potted:w.events.filter(e=>e.kind==='pocket').map(e=>[...e.ids,e.pocket])};
}
console.log(JSON.stringify({approach,target,cue,trials:[4.9,5.24,5.45].flatMap(v=>[-.5,-.25,-.15,0,.15,.25,.5].flatMap(a=>[0,.25].map(p=>trial(v,a,p))))},null,2));
