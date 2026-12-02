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
 return {mode,delta:0};
}
