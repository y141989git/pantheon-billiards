// Physical distance in metres, screen input measured by SVG coordinates and time.
export const STROKE_SCALE=360,BRIDGE_M=.225,MAX_GAP=.24,INITIAL_GAP=.065;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function strokeAdvance(state,deltaM,time){
 const dt=Math.max(.001,(time-state.time)/1000),gap=clamp(state.gap+deltaM,0,MAX_GAP),forward=clamp(-deltaM/dt,0,6);
 // The last segment dominates at impact; a preceding segment helps with coarse pointer events.
 const speed=forward>0?dt>.08?forward:forward*.75+(state.speed??0)*.25:0;
 return {gap,time,speed,contact:state.gap>0&&state.gap+deltaM<=0&&deltaM<0};
}
export function powerForCueSpeed(cueSpeed,speedForPower,scale=1){
 // Conditional transfer coefficient for a ~550 g cue and 281 g ball; not empirically calibrated.
 const target=clamp(cueSpeed*1.10,0,speedForPower(4,scale));let lo=0,hi=4;
 for(let i=0;i<40;i++){const m=(lo+hi)/2;if(speedForPower(m,scale)<target)lo=m;else hi=m;}
 return target>0?(lo+hi)/2:0;
}
export const FOLLOW_MS=140;
export function followThrough(speed,elapsed){const t=clamp(elapsed*1000/FOLLOW_MS,0,1);return Math.min(.135,Math.max(0,speed)*.09)*(1-(1-t)**3);}
export function mountMouseStroke({svg,enabled,readout,canStart,onHit,getBall,getSide,onGrab,onMotion,getMotion}){
 const tip=svg.querySelector('[data-cue-motion]'),ball=svg.querySelector('[data-cue-ball]'),marker=svg.querySelector('[data-cue-mark]');let gesture=null,gap=INITIAL_GAP,impact=null;
 function pose(time=0){return gesture?{gap,follow:0,following:false}:impact?{gap:0,follow:followThrough(impact.speed,time),following:time*1000<FOLLOW_MS}:null;}
 function paint(){const motion=getMotion?.(),p=pose(motion?.time??0),side=getSide(),x=56+side*12.24,y=288+Math.sqrt(Math.max(0,12.24**2-(side*12.24)**2)),shift=impact&&motion?motion.forward*STROKE_SCALE:0;tip.setAttribute('transform','translate('+x+' '+(y+(p?.gap??gap)*STROKE_SCALE-(p?.follow??0)*STROKE_SCALE)+')');ball.setAttribute('fill',getBall()==='cue'?'url(#mouseBallGold)':'url(#mouseBallIvory)');ball.setAttribute('cy',288-shift);ball.style.display=impact&&motion?.potted?'none':'';marker.setAttribute('cx',x);marker.setAttribute('cy',y);marker.style.display=impact?'none':'';svg.classList.toggle('stroke-grabbed',!!gesture);}
 function release(){if(gesture){const id=gesture.id;gesture=null;try{if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);}catch(_){}}}
 function cancel(notify=true){release();impact=null;gap=INITIAL_GAP;paint();if(notify)onMotion?.(null);}
 function local(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());}
 svg.addEventListener('pointerdown',e=>{if(!enabled.checked||!canStart()||gesture||e.button!==0)return;e.preventDefault();onGrab();impact=null;const y=local(e).y;gap=INITIAL_GAP;gesture={id:e.pointerId,y,gap,time:e.timeStamp,speed:0};svg.setPointerCapture(e.pointerId);readout.textContent='Махи ↑↓';paint();onMotion?.(pose());});
 svg.addEventListener('pointermove',e=>{if(!gesture||e.pointerId!==gesture.id)return;e.preventDefault();if(!canStart()){cancel();return;}const list=e.getCoalescedEvents?.()??[],events=list.length?list:[e];for(const ev of events){if(!gesture)break;const y=local(ev).y,delta=(y-gesture.y)/STROKE_SCALE,next=strokeAdvance(gesture,delta,ev.timeStamp);gesture={...gesture,...next,y};gap=next.gap;paint();onMotion?.(pose());readout.textContent=(gap*100).toFixed(1)+' см · '+next.speed.toFixed(2)+' м/с';if(next.contact){const speed=next.speed;release();impact={speed};gap=0;paint();readout.textContent=(speed<.25?'Касание':'Удар')+' · '+speed.toFixed(2)+' м/с';onHit(speed);break;}}});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,e=>{if(gesture?.id===e.pointerId)cancel();});
 enabled.onchange=()=>{cancel();svg.closest('#labPanel').classList.toggle('labMouseStrokeOn',enabled.checked);svg.hidden=!enabled.checked;readout.hidden=!enabled.checked;try{localStorage.setItem('pantheon-mouse-stroke-v1',enabled.checked?'on':'off');}catch(_){}};
 try{enabled.checked=localStorage.getItem('pantheon-mouse-stroke-v1')!=='off';}catch(_){}svg.closest('#labPanel').classList.toggle('labMouseStrokeOn',enabled.checked);svg.hidden=!enabled.checked;readout.hidden=!enabled.checked;paint();
 return {paint,cancel,pose,active:()=>!!gesture};
}
