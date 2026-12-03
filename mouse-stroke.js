import {burgundyGradient} from './ball-finish.js?v=117';
// Physical distance in metres, screen input measured by SVG coordinates and time.
import {BRIDGE_MM,bridgeHandMarkup,bridgeLoopMarkup,manualBridgeMM,strokeGeometry} from './cue-stroke.js?v=119';
export const STROKE_SCALE=360,BRIDGE_M=BRIDGE_MM/1000,MAX_GAP=.24,INITIAL_GAP=.005,BALL_Y=159.28;
export const BALL_R=12.24;
export function sideTargetX(m){const x=BALL_Y-m*STROKE_SCALE;return Number.isFinite(m)&&m>=2*BALL_R/STROKE_SCALE-1e-9&&x>=BALL_R+4?x:null;}

// One-way visual exit from the narrow stroke panel, independent of subsequent rebounds on the table.
export function strokeBallFlight(speed,time,previous=0,forward=null){const distance=Math.max(previous,Number.isFinite(forward)?Math.max(0,forward):Math.max(0,Number(speed)||0)*Math.max(0,Number(time)||0)),y=BALL_Y-distance*STROKE_SCALE;return {distance,y,departed:y+BALL_R<=0};}
export function strokePanelGeometry(side=0,bridge=BRIDGE_M){const h=Math.max(-.65,Math.min(.65,side)),x=56+h*BALL_R,y=BALL_Y+Math.sqrt(BALL_R**2-(h*BALL_R)**2);return {x,y,bridgeY:y+bridge*STROKE_SCALE};}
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
export const FOLLOW_MS=260;
export function followLimit(power){const p=clamp(Number(power)||0,0,4);return .30*(p/4)**1.12;}
export function followThrough(speed,elapsed,power=null){const t=clamp(elapsed*1000/FOLLOW_MS,0,1),limit=power===null?Math.min(.30,Math.max(0,speed)*.09):followLimit(power);return limit*(1-(1-t)**3);}
// A control scale, not a uniform spatial drawing. Lower edge = bridge length, upper edge = maximum follow.
export const MAX_FOLLOW=.30,STROKE_TOP=24,STROKE_BOTTOM=456;
export function pointerTravel(y,contactY,bridge=BRIDGE_M){return y>=contactY?bridge*clamp((y-contactY)/(STROKE_BOTTOM-contactY),0,1):-MAX_FOLLOW*clamp((contactY-y)/(contactY-STROKE_TOP),0,1);}
export function travelPointer(travel,contactY,bridge=BRIDGE_M){return travel>=0?contactY+(STROKE_BOTTOM-contactY)*clamp(travel/bridge,0,1):contactY+(contactY-STROKE_TOP)*clamp(travel/MAX_FOLLOW,-1,0);}
export function smoothCueTravel(current,target,dt){const tau=target>current?.095:.060;return current+(target-current)*(1-Math.exp(-clamp(dt,0,.05)/tau));}
export function mountMouseStroke({svg,enabled,readout,readoutPanel,bridgeInput,bridgeValue,onBridge,canStart,onHit,getBall,getSide,onGrab,onMotion,getMotion}){
 svg.querySelector('defs').insertAdjacentHTML('beforeend',burgundyGradient('mouseBallBurgundy'));
 const tip=svg.querySelector('[data-cue-motion]'),ball=svg.querySelector('[data-cue-ball]'),marker=svg.querySelector('[data-cue-mark]'),contactLine=svg.querySelector('[data-contact-line]'),ghost=svg.querySelector('[data-cue-origin]'),dust=svg.querySelector('[data-cue-dust]'),hand=svg.querySelector('[data-cue-bridge]');const loop=document.createElementNS('http://www.w3.org/2000/svg','g');loop.setAttribute('pointer-events','none');hand.parentNode.append(loop);loop.innerHTML=bridgeLoopMarkup(STROKE_SCALE/1000);
 let closed=false;
 function setClosed(value){closed=!!value;hand.dataset.bridgeType=closed?'closed':'open';hand.innerHTML=bridgeHandMarkup(STROKE_SCALE/1000,closed);loop.style.display=closed?'':'none';}
 setClosed(false);let gesture=null,travel=INITIAL_GAP,impact=null,departed=false,frame=0,lastFrame=0,bridge=BRIDGE_M,baseBridge=BRIDGE_M,selectedPower=0,backMax=0,followMax=0,hitSpeed=0,autoTravel=null;
 let visualBridge=bridge,bridgeFrame=0,bridgeTick=0,bridgeReady=false,targetM=null;
 const targetBall=svg.querySelector('[data-side-target]'),targetLabel=svg.querySelector('[data-side-distance]'),bridgeLabel=svg.querySelector('[data-side-bridge]');
 const setupGap=()=>INITIAL_GAP+.25*Math.max(0,visualBridge-baseBridge);
 const cm=x=>(Math.max(0,x)*100).toFixed(1);
 function pose(time=0){if(impact?.manual)return {gap:0,follow:Math.max(0,-travel),following:!!gesture||!!frame};if(gesture||settleTarget!==null)return {gap:Math.max(0,travel),follow:0,following:false};if(impact)return {gap:0,follow:followThrough(impact.cueSpeed??impact.speed,time,impact.power),following:time*1000<FOLLOW_MS};return null;}
 function paint(){const motion=getMotion?.(),p=pose(motion?.time??0),{x,y}=strokePanelGeometry(impact?.side??getSide(),bridge),flight=impact?strokeBallFlight(impact.ballSpeed??impact.speed,motion?.time??0,impact.distance??0,motion?.forward??null):null;if(flight){impact.distance=flight.distance;departed=departed||flight.departed||!!motion?.potted;}const t=p?p.gap-p.follow:autoTravel!==null?autoTravel:departed?-followMax:setupGap();tip.setAttribute('transform','translate('+x+' '+(y+t*STROKE_SCALE)+')');const arm='translate('+x+' '+(y+visualBridge*STROKE_SCALE)+') rotate(-90)';hand.setAttribute('transform',arm);loop.setAttribute('transform',arm);ball.setAttribute('fill','url(#mouseBall'+({yellow:'Gold',white:'Ivory',burgundy:'Burgundy'}[getBall()]??'Ivory')+')');ball.setAttribute('cy',flight?.y??BALL_Y);ball.style.display=departed?'none':'';ghost.style.display=impact||departed?'':'none';const age=motion?.time??0,showDust=!!impact&&age<.17;dust.style.display=showDust?'':'none';if(showDust){const strength=Math.min(1,(impact.ballSpeed??impact.speed)/3),u=age/.17;dust.setAttribute('transform','translate('+x+' '+y+')');dust.setAttribute('opacity',String((1-u)**2*(.20+.55*strength)));for(const [i,n] of Array.from(dust.children).entries()){const a=i*2.399963,r=(2+i%3)+(10+16*strength)*u;n.setAttribute('cx',Math.cos(a)*r);n.setAttribute('cy',Math.sin(a)*r*.7);}}marker.setAttribute('cx',x);marker.setAttribute('cy',y);marker.style.display=impact||departed?'none':'';contactLine?.setAttribute('y1',y);contactLine?.setAttribute('y2',y);svg.classList.toggle('stroke-grabbed',!!gesture);if(impact&&!impact.manual)followMax=Math.max(followMax,p?.follow??0);readout.textContent='Замах '+cm(backMax)+' см · Сопр. '+cm(followMax)+' см · До моста '+cm(departed&&!impact?bridge+followMax:bridge-t)+' см'+(hitSpeed?' · '+hitSpeed.toFixed(2)+' м/с':'');paintMeasures();}
 function paintMeasures(){const x=sideTargetX(targetM);targetBall.style.display=x!==null&&!impact&&!departed?'':'none';if(x!==null)targetBall.setAttribute('cx',x);targetLabel.textContent=targetM===null?'Биток → чужой: —':'Биток → чужой: '+cm(targetM)+' см';const {y}=strokePanelGeometry(impact?.side??getSide(),visualBridge);bridgeLabel.textContent='Мост → биток: '+cm(visualBridge+(y-BALL_Y)/STROKE_SCALE)+' см';}
 function resize(){if(!svg.clientWidth||!svg.clientHeight)return;const w=Math.max(480,112*svg.clientWidth/svg.clientHeight);svg.setAttribute('viewBox','0 0 '+w+' 112');svg.querySelector('[data-side-bg]')?.setAttribute('width',w-2);bridgeLabel.setAttribute('x',w-12);}
 function setTargetDistance(m){if(targetM===m)return;targetM=m;paintMeasures();}
 function bridgeStep(now){bridgeFrame=0;const dt=Math.max(.001,Math.min(.04,(now-bridgeTick)/1000));bridgeTick=now;visualBridge+=(bridge-visualBridge)*(1-Math.exp(-dt/.055));if(Math.abs(bridge-visualBridge)<.00025)visualBridge=bridge;paint();onBridge?.(visualBridge*1000,setupGap());if(visualBridge!==bridge)bridgeFrame=requestAnimationFrame(bridgeStep);}
 function syncBridge(){if(!bridgeReady||matchMedia('(prefers-reduced-motion: reduce)').matches){if(bridgeFrame)cancelAnimationFrame(bridgeFrame);bridgeFrame=0;visualBridge=bridge;onBridge?.(visualBridge*1000);return;}if(!bridgeFrame&&visualBridge!==bridge){bridgeTick=performance.now();bridgeFrame=requestAnimationFrame(bridgeStep);}}
 function release(){if(gesture){const id=gesture.id;gesture=null;try{if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);}catch(_){}}}
 function halt(){if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0;settleTarget=null;}
 function cancel(notify=true){release();halt();if(!notify){impact=null;departed=false;autoTravel=null;backMax=followMax=hitSpeed=0;}if(!impact)travel=Math.min(INITIAL_GAP,bridge);paint();if(notify)onMotion?.(null);}
 function startFlight(cueSpeed,ballSpeed=cueSpeed,power=null){if(!impact){impact={speed:cueSpeed,manual:false};travel=0;hitSpeed=cueSpeed;}impact.cueSpeed=cueSpeed;impact.ballSpeed=ballSpeed;impact.power=power;impact.side=getSide();autoTravel=null;departed=false;paint();}
 function setAutoTravel(metres=null){if(impact||gesture||settleTarget!==null)return;const next=metres===null?null:clamp(metres,0,bridge);if(next!==null&&autoTravel===null){departed=false;backMax=followMax=hitSpeed=0;}autoTravel=next;if(next!==null)backMax=Math.max(backMax,next);paint();}
 function finish(){release();halt();if(impact?.manual)followMax=Math.max(followMax,-travel);autoTravel=null;impact=null;departed=true;travel=Math.min(INITIAL_GAP,bridge);paint();}
 function local(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());}
 let settleTarget=null;
 function schedule(){if(!frame){lastFrame=performance.now();frame=requestAnimationFrame(tick);}}
 function tick(now){frame=0;const g=gesture;if(!g&&settleTarget===null){paint();return;}if((g||settleTarget!==null)&&!impact&&!canStart()){cancel();return;}const target=g?g.target:settleTarget,dt=clamp((now-lastFrame)/1000,.001,.05);lastFrame=now;const prev=travel;let next=smoothCueTravel(prev,target,dt);if(Math.abs(next-target)<.00015)next=target;
 if(!impact&&(g||settleTarget!==null)){if((g?.armed||!g&&settleTarget!==null)&&prev>0&&next<=0){const speed=clamp((prev-next)/dt,0,6);travel=0;hitSpeed=speed;impact={speed,manual:true,distance:0,side:getSide()};backMax=Math.max(backMax,prev);paint();onHit(speed);next=Math.min(0,next);}else next=Math.max(.001,next);}
 travel=next;if(!impact)backMax=Math.max(backMax,travel);else if(impact.manual)followMax=Math.max(followMax,-travel);
 if(g||Math.abs(travel-target)>.00015)frame=requestAnimationFrame(tick);else settleTarget=null;paint();onMotion?.(pose(getMotion?.()?.time??0));}
 function setTarget(e){const {y}=strokePanelGeometry(getSide(),bridge),t=pointerTravel(local(e).x,y,bridge);if(t>=.025)gesture.armed=true;gesture.target=impact?Math.min(0,t):gesture.armed?t:Math.max(INITIAL_GAP,t);if(!impact)settleTarget=null;}
 svg.addEventListener('pointerdown',e=>{if(!enabled.checked||!canStart()||gesture||e.button!==0||e.target.closest('[data-cue-bridge]'))return;e.preventDefault();halt();settleTarget=null;onGrab();impact=null;autoTravel=null;departed=false;travel=Math.min(INITIAL_GAP,bridge);backMax=0;followMax=hitSpeed=0;gesture={id:e.pointerId,target:travel,armed:false};svg.setPointerCapture(e.pointerId);paint();onMotion?.(pose());schedule();});
 svg.addEventListener('pointermove',e=>{if(!gesture||e.pointerId!==gesture.id)return;e.preventDefault();setTarget(e);schedule();});
 function endGesture(e){if(gesture?.id!==e.pointerId)return;const target=gesture.target;if(impact?.manual||gesture.armed&&target<0&&e.type==='pointerup'){settleTarget=Math.min(0,target);release();schedule();}else{settleTarget=null;cancel();}}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,endGesture);
 function updateBridge(){const effective=strokeGeometry(selectedPower,baseBridge*1000).bridgeMM;
  bridge=effective/1000;const mm=Math.round(effective),manual=Math.round(baseBridge*100);
  bridgeValue.textContent=mm===manual*10?manual+' см':(mm/10).toLocaleString('ru-RU',{maximumFractionDigits:1})+' см · авто';
  bridgeValue.title=mm===manual*10?'Ручная настройка':'Для сильного удара; ручная настройка '+manual+' см';
  if(!impact)travel=Math.min(travel,bridge);syncBridge();paint();
 }
 function setBridge(v){baseBridge=manualBridgeMM(Number(v)*10)/1000;bridgeInput.value=String(Math.round(baseBridge*100));updateBridge();}
 function setPower(power){power=Number(power)||0;if(power===selectedPower)return;selectedPower=power;updateBridge();}
 try{baseBridge=manualBridgeMM(Number(localStorage.getItem('pantheon-bridge-cm-v1')||25)*10)/1000;}catch(_){}setBridge(baseBridge*100);
 bridgeInput.addEventListener('change',()=>{if(gesture||impact){bridgeInput.value=String(Math.round(baseBridge*100));return;}setBridge(bridgeInput.value);try{localStorage.setItem('pantheon-bridge-cm-v1',bridgeInput.value);}catch(_){}onMotion?.(null);});
 function visibility(){svg.closest('#labPanel').classList.toggle('labMouseStrokeOn',enabled.checked);svg.hidden=!enabled.checked;(readoutPanel??readout).hidden=!enabled.checked;bridgeInput.closest('label').hidden=!enabled.checked;}
 enabled.onchange=()=>{settleTarget=null;cancel();visibility();try{localStorage.setItem('pantheon-mouse-stroke-v1',enabled.checked?'on':'off');}catch(_){}};
 try{enabled.checked=localStorage.getItem('pantheon-mouse-stroke-v1')!=='off';}catch(_){}visibility();resize();new ResizeObserver(resize).observe(svg);bridgeReady=true;paint();
 return {setClosed,setupGap,setTargetDistance,paint,cancel,pose,startFlight,finish,setAutoTravel,setPower,bridgeMM:()=>bridge*1000,manualBridgeMM:()=>baseBridge*1000,active:()=>!!gesture||settleTarget!==null&&!impact};
}
