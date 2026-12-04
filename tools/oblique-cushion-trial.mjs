import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {makeWorld,step,cushionResponse,ballEnergy} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {fitLinear} from './contact-phase-fit.mjs';

const fitBranch=(d,pts)=>{
 const {origin,span}=d.playfieldPx,[w,h]=d.tableM;
 const {speed,direction}=fitLinear(pts.map(([t,x,y])=>[t,(x-origin[0])*w/span[0],(y-origin[1])*h/span[1]]));
 const a=direction*Math.PI/180;
 return [speed*Math.cos(a),speed*Math.sin(a)];
};
function fastObservedCushion(id){
 const d=JSON.parse(readFileSync(new URL('./fixtures/'+id+'.json',import.meta.url)));
 const contact=d.railContactPt??d.lowerRailContactPts.reduce((a,b)=>a+b,0)/2;
 const normal=d.normal??[0,-1];
 const position=d.contactCenterPx?[3.466499,(d.contactCenterPx[1]-d.playfieldPx.origin[1])*d.tableM[1]/d.playfieldPx.span[1]]:[d.contactXApproxM,1.716499];
 return {id,role:'holdout',normal,position,
  incoming:fitBranch(d,d.beforePtsPx),after:fitBranch(d,d.afterPtsPx),
  times:d.afterPtsPx.map(([t])=>t-contact)};
}
export const cushionCases=[
 // Direction ordering is inward normal component, tangent component in table SI.
 {id:'karaneev-zaytsev-5455',role:'fit',normal:[-1,0],position:[3.466499,1.04],incoming:[1.453,1.024],after:[-.892,.958],times:[.0495,.2495,.4495]},
 {id:'grankin-averyanov-4327',role:'holdout',normal:[0,-1],position:[2.18,1.716499],incoming:[1.59,.875],after:[.913,-.427],times:[.083333,.183333,.283333,.383333]},
 {id:'zverev-volodin-2034-A',role:'holdout',normal:[-1,0],position:[3.466499,1.0],incoming:[1.481,1.370],after:[-1.058,.593],times:[1,2,3,4,5,6].map(n=>n/30)},
 fastObservedCushion('zverev-volodin-2033-B'),
 fastObservedCushion('volodin-grankin-2242'),
 fastObservedCushion('volodin-mironova-11554'),
 {id:'zverev-volodin-0954',role:'holdout',normal:[0,1],position:[1.54,.033501],incoming:[-1.34,-1.35],after:[-.91,.82],times:[.1165,.2165,.3165]}
];
const hypot=a=>Math.hypot(...a);
const deg=a=>a*180/Math.PI;
const clip=(x,a,b)=>Math.max(a,Math.min(x,b));
const angle=(a,b)=>deg(Math.acos(clip((a[0]*b[0]+a[1]*b[1])/hypot(a)/hypot(b),-1,1)));
export function trialCushion(d,coeff={normal:1,tangent:1},roll=1,side=0,settings={}){
 const [nx,ny]=d.normal,[tx,ty]=[-ny,nx],[x,y]=d.position,[vx,vy]=d.incoming;
 const w=makeWorld([{id:'ball',x,y}],{...equipmentPhysics(),...settings}),b=w.balls[0];
 Object.assign(b,{vx,vy,rx:roll*vx,ry:roll*vy,wz:side*hypot([vx,vy])});
 const e0=ballEnergy(b,w.c),hit=cushionResponse(b,nx,ny,w.c);
 const vn=(hit.vx*nx+hit.vy*ny)*coeff.normal,vt=(hit.vx*tx+hit.vy*ty)*coeff.tangent;
 Object.assign(b,hit,{vx:vn*nx+vt*tx,vy:vn*ny+vt*ty});
 const energy=ballEnergy(b,w.c),s=Math.min(1,Math.sqrt(.98*e0/energy));
 for(const k of ['vx','vy','rx','ry','wz'])b[k]*=s;
 const postEnergy=ballEnergy(b,w.c)/e0;
 w.running=true;
 const trace=d.times.map(t=>{
  while(w.running&&w.time+.0005<t)step(w);
  return [t,b.x,b.y];
 });
 if(w.events.length)return null;
 const fit=fitLinear(trace),theta=fit.direction*Math.PI/180;
 const vec=[fit.speed*Math.cos(theta),fit.speed*Math.sin(theta)];
 return {speed:fit.speed,angle:fit.direction,angleError:angle(vec,d.after),
  vectorError:Math.hypot(vec[0]-d.after[0],vec[1]-d.after[1]),postEnergy};
}
export function fastCushionSpinSensitivity(){
 const d=cushionCases.find(c=>c.id==='zverev-volodin-2033-B');
 const samples=[];
 // This is a stress test of the unknown initial state, not recovered spin.
 for(let roll=-1;roll<=1.51;roll+=.25)for(let side=-1;side<=1.01;side+=.10){
  const r=trialCushion(d,undefined,roll,side);
  if(r)samples.push({roll,side,...r});
 }
 const maxSpeed=samples.reduce((a,b)=>b.speed>a.speed?b:a);
 const bestVector=samples.reduce((a,b)=>b.vectorError<a.vectorError?b:a);
 return {count:samples.length,observedSpeed:hypot(d.after),maxSpeed,bestVector};
}
export function report(){
const fitInput=cushionCases[0];
let best=null;
for(let a=70;a<=110;a+=2)for(let b=90;b<=140;b+=2){
 const coeff={normal:a/100,tangent:b/100},r=trialCushion(fitInput,coeff);
 if(r&&(!best||r.vectorError<best.result.vectorError))best={coeff,result:r};
}
return {fit:best,fastSpinSensitivity:fastCushionSpinSensitivity(),report:cushionCases.map(d=>({id:d.id,role:d.role,observedSpeed:hypot(d.after),
 observedAngle:deg(Math.atan2(d.after[1],d.after[0])),baseline:trialCushion(d),trial:trialCushion(d,best.coeff)}))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(report(),null,2));
