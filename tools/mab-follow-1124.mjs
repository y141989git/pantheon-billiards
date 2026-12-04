import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step,strikeAtSpeed} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {fitLinear,fitSamePhase} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/mab-follow-1124.json',import.meta.url)));
const windows={early:[14,15,16,17],cueSlow:[19,20,21,22],cueAfter:[23,24,25,26],cueLater:[30,34,39,42],objectAfter:[19,20,21,22]};
const points=(id,ns,anchor=18)=>ns.map(n=>[(n-anchor)/d.fps,...d[id][n]]);
const observed=Object.fromEntries(Object.entries(windows).map(([k,ns])=>[k,fitLinear(points(k.startsWith('object')?'object':'cue',ns,k==='early'?12.5:18))]));
const layout=['cue','object'].map(id=>({id,x:d[id][12][0],y:d[id][12][1]}));
const heading=observed.early.direction*Math.PI/180;
export function run(ballSet, vertical, aimShiftDeg=0, roll){
 const w=makeWorld(layout,{...equipmentPhysics({ballSet}),...pocketProfileParams('normal'),...(Number.isFinite(roll)?{roll}:{})});
 const speed=observed.early.speed;
 strikeAtSpeed(w,'cue',heading+aimShiftDeg*Math.PI/180,speed,vertical);
 const traces=Object.fromEntries(w.balls.map(b=>[b.id,[[0,b.x,b.y]]]));
 while(w.running&&w.time<9){
  step(w);
  for(const b of w.balls)if(!b.potted)traces[b.id].push([w.time,b.x,b.y]);
 }
 const contact=w.events.find(e=>e.kind==='ball');
 const result=Object.fromEntries(Object.entries(windows).map(([k,ns])=>{
  const id=k.startsWith('object')?'object':'cue', launch=k==='early';
  const start=launch?0:contact?.time,end=w.events.find(e=>e.ids.includes(id)&&e.time>start)?.time??Infinity;
  return [k,fitSamePhase(traces[id],ns.map(n=>(n-(launch?12.5:18))/d.fps),start,end)];
 }));
 return {ballSet,vertical,aimShiftDeg,roll:w.c.roll,contact:contact?.time,windows:result,potted:w.events.filter(e=>e.kind==='pocket').map(e=>[[...e.ids],e.pocket]),
  cueEnd:w.balls.find(b=>b.id==='cue')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const presets=['super-pro-67','premier-68'].flatMap(b=>[-.2,0,.25,.35,.45].map(v=>run(b,v)));
console.log(JSON.stringify({observed,presets,aimSensitivity:[-.25,-.1,.1,.25].map(a=>run('super-pro-67',.25,a)),clothSensitivity:[.01,.0105,.011,.0115,.012,.013,.016,.018].map(r=>run('super-pro-67',.25,-.1,r))},null,2));
}
