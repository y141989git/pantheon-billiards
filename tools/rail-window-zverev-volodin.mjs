import { makeWorld, step, ballEnergy } from '../physics-russian.js';
import { equipmentPhysics } from '../equipment-profiles.js';

// Optional diagnostic. Not part of npm test; not an equipment fit.
const episodes=[
 {id:'A', match:'#02 20:34.73', px:[753.33,132.99], incoming:[1.481,1.370], outgoing:[-1.058,.593]},
 {id:'B', match:'#02 20:35.33', px:[756.47,163.59], incoming:[1.377,.182], outgoing:[-.937,.123]}
];
const sample=(frames,start)=>Array.from({length:frames},(_,i)=>(start+i)/30);
const pre=sample(5,0), post=sample(6,1);
const tablePoint=([x,y])=>[(x-156)*3.5/645,(y-107)*1.75/324];
function slopes(times,point){
 const tMean=times.reduce((a,b)=>a+b,0)/times.length;
 const denom=times.reduce((a,t)=>a+(t-tMean)**2,0);
 const xy=times.map(point);
 return [0,1].map(j=>times.reduce((a,t,i)=>a+(t-tMean)*xy[i][j],0)/denom);
}
function view([vx,vy],direction){
 return {vx,vy,speed:Math.hypot(vx,vy),angle:Math.atan2(vy,direction*vx)*180/Math.PI};
}
export function compare(row,{roll=1,side=0,contact={}}={}){
 const [x,y]=tablePoint(row.px);
 const w=makeWorld([{id:'tracked',x,y}],{...equipmentPhysics(),...contact,squirtDegrees:0});
 const b=w.balls[0];
 [b.vx,b.vy]=row.incoming;
 b.rx=roll*b.vx; b.ry=roll*b.vy;
 b.wz=side*Math.hypot(b.vx,b.vy);
 w.running=true;
 const h=[[x,y]];
 let rail;
 let energyJump;
 while(w.running&&w.time<.6&&(!rail||w.time<rail.time+post.at(-1)+w.c.dt)){
  const e=ballEnergy(b,w.c);
  const n=w.events.length;
  step(w);
  h.push([b.x,b.y]);
  if(w.events.length!==n){
   if(rail||w.events.length!==n+1) return null;
   rail=w.events[n];
   // Reject a jaw/long/left contact instead of matching the wrong event.
   if(rail.kind!=='rail'||rail.nx>-.999||Math.abs(rail.ny)>.01||rail.x<w.c.width-2*w.c.radius||rail.time<=pre.at(-1)) return null;
   energyJump=ballEnergy(b,w.c)-e;
  }
 }
 if(!rail||energyJump>1e-8||w.time<rail.time+post.at(-1))return null;
 const point=t=>{
  const a=t/w.c.dt, lo=Math.floor(a+1e-8), hi=Math.min(lo+1,h.length-1), f=Math.max(0,a-lo);
  return h[lo].map((v,i)=>v+(h[hi][i]-v)*f);
 };
 const before=view(slopes(pre,point),1), after=view(slopes(post.map(t=>rail.time+t),point),-1);
 const observed=view(row.outgoing,-1);
 return {before,after,normalResidual:after.vx-observed.vx,tangentResidual:after.vy-observed.vy,
  speedResidual:after.speed-observed.speed,angleResidual:after.angle-observed.angle,time:rail.time, energyJump};
}
const profiles=[
 ['rolling 0',{}], ['rolling -15%',{side:-.15}], ['rolling +15%',{side:.15}],
 ['stun 0',{roll:0}], ['stun -15%',{roll:0,side:-.15}], ['stun +15%',{roll:0,side:.15}]
];
const report=episodes.map(row=>({id:row.id,match:row.match,group:'same source shot',observed:{
 before:view(row.incoming,1),after:view(row.outgoing,-1)
},profiles:Object.fromEntries(profiles.map(([id,params])=>[id,compare(row,params)]))}));
console.log(JSON.stringify(report,null,2));
