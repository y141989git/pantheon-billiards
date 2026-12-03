import {MAX_POWER} from './physics-russian.js?v=153';
// Realistic mode models bounded execution/surface variability, not forced pocket misses.
// Same seed reproduces the same executed shot. The nominal physics is unchanged.
export function shotVariation(angle,power,vertical,side,seed,realistic=true){
 if(!realistic)return {angle,power,vertical,side,seed:null};
 let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const centered=()=>random()+random()-1,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 return {angle:angle+centered()*.32*Math.PI/180,power:clamp(power+centered()*.085,0,MAX_POWER),vertical:vertical+centered()*.018,side:side+centered()*.018,seed:seed>>>0};
}
export function aimFrameStep(heldMs,dtMs,fine=false){const t=Math.max(0,heldMs),dt=Math.max(0,Math.min(40,dtMs));return (fine?.10:.44)*(1+Math.min(3,t/650))*dt/1000;}
