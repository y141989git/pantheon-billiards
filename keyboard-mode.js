// Modifier priority is explicit: power and tip editing never dispatch aiming arrows.
export function keyboardEditMode(e,released=false){
 const alt=!!e.altKey&&!(released&&e.key==='Alt'),meta=!!e.metaKey&&!(released&&e.key==='Meta'),ctrl=!!e.ctrlKey&&!(released&&e.key==='Control');
 return meta||ctrl?(alt?'blocked':'power'):alt?'tip':'aim';
}
export function keyboardArrowAction(e){
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return null;
 const mode=keyboardEditMode(e);
 if(mode==='blocked')return {mode,delta:0};
 if(mode==='power')return {mode,delta:(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*(e.shiftKey?.01:.10)};
 if(mode==='aim'&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
  const direction=e.key==='ArrowUp'?1:-1;
  return {mode:'power',continuous:true,direction,delta:direction*(e.shiftKey?.01:.05)};
 }
 return {mode,delta:0};
}

// A key hold ramps up after a short tap window and then stays below one unit/s.
export function powerHoldTravel(elapsedMs,fine=false){
 const t=Math.max(0,(elapsedMs-135)/1000),ramp=Math.min(t,.72);
 return (.24*ramp+.5*1.02*ramp*ramp+(.24+1.02*.72)*(t-ramp))*(fine?.25:1);
}
