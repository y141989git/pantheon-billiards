import {CUE_FINISHES} from './ball-finish.js?v=263';
import {BALL_SETS,EQUIPMENT_SCALE} from './equipment-profiles.js?v=133';

export const POOL_TRAINING_BALL='pool-57';
const create=(id,name,diameterMm,massG)=>{
 const radius=diameterMm/2000,mass=massG/1000;
 return Object.freeze({id,name,diameterMm,massG,radius,mass,inertia:.4*mass*radius**2});
};
// WPA specifies an interval (156–170 g), not a single prescribed mass.
// Use a documented representative 165 g for trials, not a measured brand value.
export const MIXED_PROFILES=Object.freeze({
 ...Object.fromEntries(Object.values(BALL_SETS).map(b=>[b.id,create(b.id,'Русский',b.diameterMm,b.massG)])),
 [POOL_TRAINING_BALL]:create(POOL_TRAINING_BALL,'Пул',57.15,165)
});
export function safeMixedBall(value){
 if(!value||typeof value!=='object'||!Object.hasOwn(MIXED_PROFILES,value.profile))return null;
 const n=Number(value.number);
 return value.profile===POOL_TRAINING_BALL
  ?Number.isInteger(n)&&n>=0&&n<=15?{profile:value.profile,number:n}:null
  :typeof value.cue==='boolean'?{profile:value.profile,cue:value.cue,
   ...(value.cue&&Object.hasOwn(CUE_FINISHES,value.finish)?{finish:value.finish}:{})}:null;
}
export function normalizeMixedBalls(saved,positions){
 if(!saved||typeof saved!=='object')return {};
 return Object.fromEntries(Object.keys(positions??{}).flatMap(id=>{
  const item=safeMixedBall(saved[id]);return item?[[id,item]]:[];
 }));
}
export function mixedBallPatch(value){
 const item=safeMixedBall(value);if(!item)return {};
 const p=MIXED_PROFILES[item.profile];
 return {ballSet:p.id,radius:p.radius,mass:p.mass};
}
export function mixedBallRadiusPx(value,fallback){
 const item=safeMixedBall(value);
 return item?MIXED_PROFILES[item.profile].radius*EQUIPMENT_SCALE:fallback;
}
export function mixedPosition(field,r,positions,radiusOf,preferred,random=Math.random){
 const {x,y,w,h}=field;
 const check=(px,py)=>px>=x+r&&px<=x+w-r&&py>=y+r&&py<=y+h-r&&Object.entries(positions).every(([id,[a,b]])=>Math.hypot(a-px,b-py)>=r+radiusOf(id)+.12);
 if(preferred)return check(preferred.x,preferred.y)?preferred:null;
 for(let i=0;i<80;i++){
  const px=x+r+(w-2*r)*random(),py=y+r+(h-2*r)*random();
  if(check(px,py))return {x:px,y:py};
 }
 for(let py=y+r;py<=y+h-r;py+=r)for(let px=x+r;px<=x+w-r;px+=r)if(check(px,py))return {x:px,y:py};
 return null;
}
