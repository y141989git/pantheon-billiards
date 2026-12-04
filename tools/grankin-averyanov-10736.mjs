import {readFileSync} from 'node:fs';
import {makeWorld,step,strikeAtSpeed} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {fitLinear} from './contact-phase-fit.mjs';
const d=JSON.parse(readFileSync(new URL('./fixtures/grankin-averyanov-10736.json',import.meta.url)));
const fit=(id,ns)=>fitLinear(ns.map(n=>[n/d.fps,...d[id][n]]));
const early=fit('cue',[12,15,18]),post=fit('cue',[31,34,37,40]),after=fit('object',[31,34]),rail=fit('object',[37,40,44,47]);
const a=early.direction*Math.PI/180;
const layout=[d.cue[10],d.object[10],...d.other].map(([x,y],i)=>({id:i===0?'cue':i===1?'object':'ball'+i,x,y}));
const params={...equipmentPhysics(),...pocketProfileParams('normal')};
function trial(speed,vertical,side){
 const w=makeWorld(layout,params);
 strikeAtSpeed(w,'cue',a,speed,vertical,side);
 while(w.running&&w.time<8)step(w);
 const h=w.events.find(e=>e.kind==='ball'&&e.ids.includes('cue')),r=w.events.find(e=>e.kind==='rail'&&e.ids.includes('object')&&e.ny>.999);
 const v=(e,id)=>e?.after?.[id]?Math.hypot(e.after[id].vx,e.after[id].vy):null;
 return {speed,vertical,side,contactS:h?.time,postCue:v(h,'cue'),postObject:v(h,'object'),railObject:v(r,'object'),pot:w.events.filter(e=>e.kind==='pocket').map(e=>[e.ids[0],e.pocket])};
}
console.log(JSON.stringify({observed:{early,post,after,rail},trials:[2.168,2.30,2.38].flatMap(s=>[-.15,0,.15,.25,.35].map(v=>trial(s,v,0)))},null,2));
