import {makeWorld,step,strikeAtSpeed,speedForPower,MATCH_FAST_POWER_PROFILE} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear} from './contact-phase-fit.mjs';

const xy=([x,y])=>[(x-144)*3.5/671,(y-98)*1.75/345];
const initial=[['cue',[314.2,306.8]],['target',[320.7,269.1]],['neighbor',[322.3,254.1]]].map(([id,p])=>{const [x,y]=xy(p);return{id,x,y}});
const observed=entries=>fitLinear(entries.map(([t,x,y])=>[t,...xy([x,y])]));
const before=observed([[2624.900,316.1,302.8],[2625.000,321.6,291.1],[2625.100,326.7,280]]);
const after=observed([[2625.200,334.5,274.4],[2625.600,363.7,251]]);
const angle=before.direction*Math.PI/180,base=equipmentPhysics(),exp={...base,powerProfile:MATCH_FAST_POWER_PROFILE};
const profiles=[.1,.2,.5,1,2,3,3.5].map(power=>[power,speedForPower(power,1,base),speedForPower(power,1,exp)]);
const variants=[.64,.74,.8].flatMap(speed=>[0,.25].map(vertical=>{
 const w=makeWorld(initial,base);strikeAtSpeed(w,'cue',angle,speed,vertical);
 while(w.running&&w.time<5)step(w);
 const x=w.events.find(e=>e.ids.includes('cue')&&e.kind==='ball'),v=x?.after?.cue;
 return {speed,vertical,events:w.events.slice(0,4).map(e=>[e.kind,e.ids,e.time]),cueAfter:v&&Math.hypot(v.vx,v.vy)};
}));
console.log(JSON.stringify({before,after,profiles,variants},null,2));
