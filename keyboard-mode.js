export function isMacKeyboard(){return /^mac/i.test(globalThis.navigator?.userAgentData?.platform??globalThis.navigator?.platform??'');}
const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};

// Modifier priority is explicit: power and tip editing never dispatch aiming arrows.
export function keyboardEditMode(e,released=false,mac=isMacKeyboard()){
 const alt=!!e.altKey&&!(released&&e.key==='Alt'),meta=!!e.metaKey&&!(released&&e.key==='Meta'),ctrl=!!e.ctrlKey&&!(released&&e.key==='Control');
 if(meta)return 'native';
 if(mac&&ctrl&&!alt)return 'cue-move';
 return ctrl?(alt?'blocked':'power'):alt?'tip':'aim';
}
export function keyboardArrowAction(e,mac=isMacKeyboard()){
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return null;
 const mode=keyboardEditMode(e,false,mac);
 if(mode==='cue-move')return {mode,vector:arrows[e.key],delta:0};
 if(mode==='blocked'||mode==='native')return {mode,delta:0};
 if(mode==='power')return {mode,delta:(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*(e.shiftKey?.01:.10)};
 if(mode==='aim'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
  const direction=e.key==='ArrowUp'?1:-1;
  return {mode:'power',continuous:true,direction,delta:direction*(e.shiftKey?.01:.05)};
 }
 return {mode,delta:0};
}

// Track charge in milliseconds of equivalent forward travel. Clamp at each
// reversal, so time spent at either endpoint never delays moving off it.
export function keyboardChargeElapsed(phase,now,limit){
 return Math.max(0,Math.min(limit,phase.elapsed+(phase.reversing?-1:1)*Math.max(0,now-phase.at)));
}
export function reverseKeyboardCharge(phase,now,reversing,limit){
 if(phase.reversing===reversing)return phase;
 const at=Math.max(phase.at,now);
 return {at,elapsed:keyboardChargeElapsed(phase,at,limit),reversing};
}

// A key hold ramps up after a short tap window and then stays below one unit/s.
export function powerHoldTravel(elapsedMs,fine=false){
 const t=Math.max(0,(elapsedMs-135)/1000),ramp=Math.min(t,.72);
 return (.24*ramp+.5*1.02*ramp*ramp+(.24+1.02*.72)*(t-ramp))*(fine?.25:1);
}


// Metres per second. Cap the timestep so a stalled tab cannot teleport a ball.
export function cueBallHoldTravel(elapsedMs,deltaMs){
 const speed=.080+.64*Math.min(1,Math.max(0,(elapsedMs-140)/900))**1.5;
 return speed*Math.max(0,Math.min(35,deltaMs))/1000;
}

export function cueBallKeyboardPosition(origin,vector,distance,field,radius,others){
 const [x,y]=origin;
 const next=[
  Math.max(field.x+radius,Math.min(field.x+field.w-radius,x+vector[0]*distance)),
  Math.max(field.y+radius,Math.min(field.y+field.h-radius,y+vector[1]*distance))
 ];
 if(next[0]===x&&next[1]===y)return null;
 // Check the whole step against the exclusion circle, not only its endpoint.
 const dx=next[0]-x,dy=next[1]-y,d2=dx*dx+dy*dy;
 if(others.some(([ox,oy])=>{
  const t=Math.max(0,Math.min(1,((ox-x)*dx+(oy-y)*dy)/d2));
  const initial=Math.hypot(ox-x,oy-y);
  const closest=Math.hypot(ox-x-t*dx,oy-y-t*dy);
  return closest<2*radius-1e-7&&closest<initial+1e-7
   &&(initial>=2*radius-1e-7||t>1e-7);
 }))return null;
 return next;
}

// The signed perpendicular miss distance is two radii times the cut offset.
// Preserve the geometric cut exactly, including valid near-grazing shots.
export function headingForLockedCut(origin,target,radius,offset){
 const dx=target[0]-origin[0],dy=target[1]-origin[1],distance=Math.hypot(dx,dy);
 if(!Number.isFinite(offset)||Math.abs(offset)>=1||radius<=0||distance<2*radius-1e-8)return null;
 return Math.atan2(dy,dx)+Math.asin(2*radius*offset/distance);
}
