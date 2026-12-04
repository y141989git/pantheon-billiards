import {readFileSync} from 'node:fs';
import {fitLinear} from './contact-phase-fit.mjs';
import {makeWorld,step,strikeAtSpeed,accessibleTip} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
const d=JSON.parse(readFileSync(new URL('./fixtures/grankin-averyanov-2400.json',import.meta.url)));
const dt=n=>(d.ptsMs[n]??Math.round(1439567+n*1000/30))/1000;
const view=(id,ns)=>fitLinear(ns.map(n=>[dt(n),...d[id][n]]));
const before=view('cue',[13,16]),obj=view('object',[17,20,23]);
const post=view('cue',[17,20]),later=view('cue',[29,32,36,38,40]);
const measurements={before,obj,post,later};
const angle=before.direction*Math.PI/180;
const prior=[d.cue[12],d.object[12],...d.other].map(([x,y],i)=>({id:i===0?'cue':i===1?'object':'other'+i,x,y}));
function replay(center,vertical,side,railCueAssist=false,cueElevation=0){
 const params={...equipmentPhysics(),railCueAssist,cueElevation},w=makeWorld(prior,params),b=w.balls[0];
 const applied=railCueAssist?accessibleTip(b,angle,side,vertical,params):{side,vertical};
 strikeAtSpeed(w,'cue',angle,center,vertical,side);
 while(w.running&&w.time<4)step(w);
 const hit=w.events.find(e=>e.kind==='ball'&&e.ids.includes('cue'));
 const speed=(objects,key)=>objects?.[key]&&Math.hypot(objects[key].vx,objects[key].vy);
 const short=w.events.find(e=>e.kind==='rail'&&e.nx>.999&&e.ids.includes('cue'));
 return {speed:center,vertical,side,railCueAssist,cueElevation,applied,postCue:speed(hit?.after,'cue'),postObject:speed(hit?.after,'object'),
  cueLeftRail:{time:short?.time,speedBefore:short?.speedBefore,speedAfter:short?.speedAfter},potted:w.potted};
}
// Check whether the observed curvature is even reproducible by unchanged
// cloth and vector spin. Only fit n20-29. Remaining samples held back.
const [x0,y0]=d.cue[20];
const initial=view('cue',[17,20,23]),theta=initial.direction*Math.PI/180;
function isolate(rx,ry){
 const w=makeWorld([{id:'cue',x:x0,y:y0}],equipmentPhysics()),b=w.balls[0];
 b.vx=initial.speed*Math.cos(theta);b.vy=initial.speed*Math.sin(theta);b.rx=rx;b.ry=ry;w.running=true;
 const points={20:[dt(20),b.x,b.y]};
 for(const n of [23,26,29,32,36,38,40]){
  while(w.running&&w.time+.0005<dt(n)-dt(20))step(w);
  if(w.events.length)return null;
  points[n]=[dt(n),b.x,b.y];
 }
 const rms=ns=>1000*Math.sqrt(ns.reduce((sum,n)=>sum+(d.cue[n][0]-points[n][1])**2+(d.cue[n][1]-points[n][2])**2,0)/ns.length);
 return {rx,ry,fitMm:rms([23,26,29]),holdoutMm:rms([32,36,38,40]),later:fitLinear([29,32,36,38,40].map(n=>points[n]))};
}
function spinGrid(){
 let best=null;
 for(let a=-4;a<=4.001;a+=.2)for(let b=-4;b<=4.001;b+=.2){
  const r=isolate(a,b);if(r&&(!best||r.fitMm<best.fitMm))best=r;
 }
 return best;
}
console.log(JSON.stringify({measurements,wholeShot:[replay(5.48,0,0),replay(5.48,.25,0),replay(5.48,0,.25),replay(5.48,0,-.25),replay(5.48,0,0,true),replay(5.48,0,0,true,10)],curve:{natural:isolate(initial.speed*Math.cos(theta),initial.speed*Math.sin(theta)),fitted:spinGrid()}},null,2));
