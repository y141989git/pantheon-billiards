import {burgundyGradient} from './ball-finish.js?v=117';
// Physical distance in metres, screen input measured by SVG coordinates and time.
import {BRIDGE_MM,manualBridgeMM,strokeGeometry,gripRelease} from './cue-stroke.js?v=125';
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
export function powerForCueSpeed(cueSpeed,speedForPower,scale=1,transfer=1.10){
 // Conditional transfer coefficient for a ~550 g cue and 281 g ball; not empirically calibrated.
 const target=clamp(cueSpeed*transfer,0,speedForPower(4,scale));let lo=0,hi=4;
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
// True longitudinal side profile: vertical tip offset in ball radii. The
// height of a very long tilted cue is compressed independently for the strip.
export function cueSideProfile(w,vertical=0,elevation=0,side=0,radius=.034){
 // Reserve the right lane for the 1.55 m cue, maximum automatic backstroke
 // (0.435 m), ball radius and a small border. Keep one metric scale along x.
 const ballX=w*.34,ballY=57,scale=Math.min(430,(w-ballX-12)/(1.55+.435+Math.max(.034,radius))),r=radius*scale;
 const v=clamp(Number(vertical)||0,-.65,.65),h=clamp(Number(side)||0,-.65,.65);
 const elevationDeg=clamp(Number(elevation)||0,0,45),rad=elevationDeg*Math.PI/180;
 const slope=Math.tan(rad+1.6*Math.PI/180),verticalRoom=(ballY-v*r-9)/((1.55+.44)*scale),visibleSlope=slope/(1+slope/verticalRoom),angle=Math.atan(visibleSlope);
 return {scale,r,ballX,ballY,bedY:ballY+r,cx:ballX+r*Math.sqrt(1-v*v-h*h),cy:ballY-v*r,angle,elevationDeg,vertical:v};
}
export function sidePointerTravel(x,p,bridge=BRIDGE_M){
 const d=(x-p.cx)/p.scale;
 return d>=0?bridge*clamp(d/.66,0,1):-MAX_FOLLOW*clamp(-d/.30,0,1);
}
export function mountMouseStroke({svg,enabled,readout,readoutPanel,bridgeInput,bridgeValue,onBridge,canStart,onHit,getBall,getProfile,paintBall,onGrab,onMotion,getMotion}){
 svg.querySelector('defs').insertAdjacentHTML('beforeend',burgundyGradient('mouseBallBurgundy'));
 const tip=svg.querySelector('[data-cue-motion]'),ball=svg.querySelector('[data-cue-ball]'),marker=svg.querySelector('[data-cue-mark]'),contactLine=svg.querySelector('[data-contact-line]'),ghost=svg.querySelector('[data-cue-origin]'),dust=svg.querySelector('[data-cue-dust]'),hand=svg.querySelector('[data-cue-bridge]');
 const grip=document.createElementNS('http://www.w3.org/2000/svg','g');
 grip.setAttribute('data-cue-grip','');grip.setAttribute('pointer-events','none');
 grip.innerHTML='<path d="M-15 -9 Q-17 -12 -10 -14 L13 -14 Q21 -14 22 -6 L19 7 L8 11 L-10 8Z" fill="#c69b7f" stroke="#805748"/><g data-side-grip-fingers><path d="M-10 -4 Q-14 -1 -11 4 L-6 10 Q-2 14 2 10 L3 7 Q7 13 11 8 L14 4 Q19 7 19 2 L16 -5Z" fill="#dfb89a" stroke="#805748"/><path d="M-2 1L4 7 M6 1L11 7" stroke="#a6745b" fill="none"/></g>';
 tip.after(grip);const fingers=grip.querySelector('[data-side-grip-fingers]');
 const bridgeHint=document.createElementNS(svg.namespaceURI,'g');
 bridgeHint.setAttribute('data-side-bridge-hint','');
 bridgeHint.setAttribute('pointer-events','none');
 bridgeHint.innerHTML='<rect x="-68" width="136" height="19" rx="4" fill="#153d32" stroke="#77a095"/><text x="0" y="13" fill="#f3fff5" font-size="10" text-anchor="middle"></text>';
 bridgeHint.style.display='none';svg.append(bridgeHint);
 let bridgeDrag=null,bridgeHover=false;
 hand.style.cursor='ew-resize';
 let closed=false;
 function setClosed(value){
  closed=!!value;hand.dataset.bridgeType=closed?'closed':'open';
  hand.innerHTML='<rect data-side-bridge-base="" x="-48" y="5" width="80" height="19" fill="transparent" pointer-events="all"/><path d="M-46 17 Q-49 14 -44 11 L-24 6 Q-21 2 -12 1 L6 2 Q11 3 12 7 L28 14 Q32 17 26 18 H-42Z" fill="#cda487" stroke="#805f4d" stroke-width="1"/><path d="M-20 8 Q-9 5 -1 8 L14 14" stroke="#a87860" fill="none"/>'+(closed?'<path d="M-8 5 Q-11 -7 -2 -8 Q7 -8 8 0 Q7 5 4 5" fill="none" stroke="#e0b99c" stroke-width="3"/>':'<path d="M-12 5 Q-9 -2 -3 0 Q0 3 5 4" fill="none" stroke="#e0b99c" stroke-width="3"/>');
 }
 setClosed(false);let gesture=null,travel=INITIAL_GAP,impact=null,departed=false,frame=0,lastFrame=0,bridge=BRIDGE_M,baseBridge=BRIDGE_M,selectedPower=0,backMax=0,followMax=0,hitSpeed=0,autoTravel=null;
 let visualBridge=bridge,bridgeFrame=0,bridgeTick=0,bridgeReady=false,targetM=null,targetId=null;
 const targetBall=svg.querySelector('[data-side-target]'),targetLabel=svg.querySelector('[data-side-distance]'),bridgeLabel=svg.querySelector('[data-side-bridge]');
 const setupGap=()=>INITIAL_GAP+.25*Math.max(0,visualBridge-baseBridge);
 const cm=x=>(Math.max(0,x)*100).toFixed(1);
 function pose(time=0){if(impact?.manual)return {gap:0,follow:Math.max(0,-travel),following:!!gesture||!!frame};if(gesture||settleTarget!==null)return {gap:Math.max(0,travel),follow:0,following:false};if(impact)return {gap:0,follow:followThrough(impact.cueSpeed??impact.speed,time,impact.power),following:time*1000<FOLLOW_MS};return null;}
 let width=760;
 const bed=svg.querySelector('[data-side-bed]'),axis=svg.querySelector('[data-side-axis]'),profileLabel=svg.querySelector('[data-side-profile]');
 function profile(){const p=impact?.profile??getProfile()??{};return cueSideProfile(width,p.vertical,p.elevation,p.side,p.radius);}
 function paint(){
  const motion=getMotion?.(),p=pose(motion?.time??0),g=profile();
  const {scale:s,r,ballX,ballY,cx,cy,angle}=g,ux=Math.cos(angle),uy=Math.sin(angle);
  // This is an instructional view of the cue launch only. A quick
  // collision/rebound on the table must not strand or bring back a solid ball
  // under the cue in the side view.
  const age=motion?.time??0,speed=impact?.ballSpeed??impact?.speed??0;
  const forward=Math.max(motion?.forward??0,Math.max(0,speed)*age);
  const flight=impact?strokeBallFlight(speed,age,impact.distance??0,forward):null;
  if(flight){impact.distance=flight.distance;departed=departed||ballX-flight.distance*s+r<=0||!!motion?.potted;}
  const t=p?p.gap-p.follow:autoTravel!==null?autoTravel:departed?-followMax:setupGap(),k=s/STROKE_SCALE;
  const ex=cx+t*s*ux,ey=cy-t*s*uy;
  tip.setAttribute('transform','matrix('+[uy*k*1.22,ux*k*1.22,ux*k,-uy*k,ex,ey].join(' ')+')');
  tip.dataset.tipX=String(ex);tip.dataset.tipY=String(ey);
  const gx=ex+1.375*s*ux,gy=ey-1.375*s*uy;
  grip.setAttribute('transform','translate('+gx+' '+gy+') rotate('+(-g.angle*180/Math.PI)+') scale('+k+')');
  fingers.setAttribute('transform','rotate('+gripRelease(t*1000,visualBridge*1000)+' -10 3)');
  const bx=cx+visualBridge*s*ux,by=cy-visualBridge*s*uy;
  hand.setAttribute('transform','translate('+bx+' '+by+') scale('+k+' '+Math.max(.35,(g.bedY-by)/18)+')');
  const hint=!!bridgeDrag||bridgeHover&&canStart()&&!gesture&&!impact;
  bridgeHint.style.display=hint?'':'none';
  if(hint){
   bridgeHint.setAttribute('transform','translate('+clamp(bx,70,width-70)+' '+Math.max(2,by-25)+')');
   bridgeHint.querySelector('text').textContent=bridgeDrag?'Мост: '+cm(baseBridge)+' см':'Перетащите мост';
  }
  ball.setAttribute('fill','url(#mouseBall'+({yellow:'Gold',white:'Ivory',burgundy:'Burgundy'}[getBall()]??'Ivory')+')');
  for(const [el,x] of [[ball,ballX-(flight?.distance??0)*s],[ghost,ballX]]){el.setAttribute('cx',x);el.setAttribute('cy',ballY);el.setAttribute('r',r);}
  ball.style.display=departed?'none':'';ghost.style.display=impact||departed?'':'none';
  paintBall?.(ball,'striker',null,ballX-(flight?.distance??0)*s,ballY,r,!departed);
  marker.setAttribute('cx',cx);marker.setAttribute('cy',cy);marker.style.display=impact||departed?'none':'';
  contactLine.setAttribute('x1',cx);contactLine.setAttribute('x2',cx);contactLine.setAttribute('y1',cy);contactLine.setAttribute('y2',g.bedY);
  bed.setAttribute('d','M7 '+g.bedY+'H'+(width-7));axis.setAttribute('d','M'+(ballX-r*2.7)+' '+ballY+'h'+(r*4.8));
  const showDust=!!impact&&age<.17;dust.style.display=showDust?'':'none';
  if(showDust){const strength=Math.min(1,(impact.ballSpeed??impact.speed)/3),u=age/.17;dust.setAttribute('transform','translate('+cx+' '+cy+')');dust.setAttribute('opacity',String((1-u)**2*(.20+.55*strength)));for(const [i,n] of Array.from(dust.children).entries()){const a=i*2.399963,dr=(2+i%3)+(10+16*strength)*u;n.setAttribute('cx',Math.cos(a)*dr);n.setAttribute('cy',Math.sin(a)*dr*.7);}}
  svg.classList.toggle('stroke-grabbed',!!gesture);if(impact&&!impact.manual)followMax=Math.max(followMax,p?.follow??0);
  readout.textContent='Замах '+cm(backMax)+' см · Сопр. '+cm(followMax)+' см · До моста '+cm(departed&&!impact?bridge+followMax:bridge-t)+' см'+(hitSpeed?' · '+hitSpeed.toFixed(2)+' м/с':'')+(g.elevationDeg?' · Наклон показан со сжатием по высоте.':'');
  paintMeasures(g);
 }
 function paintMeasures(g=profile()){
  const x=g.ballX-targetM*g.scale,show=Number.isFinite(targetM)&&targetM>=2*g.r/g.scale-1e-8&&x-g.r>=6;
  targetBall.style.display=show&&!impact&&!departed?'':'none';if(show)targetBall.setAttribute('cx',x);
  targetBall.setAttribute('cy',g.ballY);targetBall.setAttribute('r',g.r);
  paintBall?.(targetBall,'target',targetId,x,g.ballY,g.r,show&&!impact&&!departed);
  targetLabel.textContent=targetM===null?'Биток → чужой: —':'Биток → чужой: '+cm(targetM)+' см';
  bridgeLabel.textContent='Мост → биток: '+cm(visualBridge+(g.cx-g.ballX)/g.scale)+' см';
  const mm=g.vertical*g.r/g.scale*1000;
  profileLabel.textContent='Сбоку · '+(Math.abs(mm)<.05?'центр':(mm>0?'+':'')+mm.toFixed(1)+' мм')+' · '+g.elevationDeg+'°';
 }
 function resize(){if(!svg.clientWidth||!svg.clientHeight)return;width=Math.max(760,94*svg.clientWidth/svg.clientHeight);svg.setAttribute('viewBox','0 0 '+width+' 94');svg.querySelector('[data-side-bg]')?.setAttribute('width',width-2);bridgeLabel.setAttribute('x',width-12);paint();}
 function setTargetDistance(m,id=null){if(targetM===m&&targetId===id)return;targetM=m;targetId=id;paintMeasures();}
 function bridgeStep(now){bridgeFrame=0;const dt=Math.max(.001,Math.min(.04,(now-bridgeTick)/1000));bridgeTick=now;visualBridge+=(bridge-visualBridge)*(1-Math.exp(-dt/.055));if(Math.abs(bridge-visualBridge)<.00025)visualBridge=bridge;paint();onBridge?.(visualBridge*1000,setupGap());if(visualBridge!==bridge)bridgeFrame=requestAnimationFrame(bridgeStep);}
 function syncBridge(){if(!bridgeReady||matchMedia('(prefers-reduced-motion: reduce)').matches){if(bridgeFrame)cancelAnimationFrame(bridgeFrame);bridgeFrame=0;visualBridge=bridge;onBridge?.(visualBridge*1000);return;}if(!bridgeFrame&&visualBridge!==bridge){bridgeTick=performance.now();bridgeFrame=requestAnimationFrame(bridgeStep);}}
 function release(){if(gesture){const id=gesture.id;gesture=null;try{if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);}catch(_){}}}
 function halt(){if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0;settleTarget=null;}
 function cancel(notify=true){if(bridgeDrag)endBridgeDrag({pointerId:bridgeDrag.id});release();halt();if(!notify){impact=null;departed=false;autoTravel=null;backMax=followMax=hitSpeed=0;}if(!impact)travel=Math.min(INITIAL_GAP,bridge);paint();if(notify)onMotion?.(null);}
 function startFlight(cueSpeed,ballSpeed=cueSpeed,power=null){if(!impact){impact={speed:cueSpeed,manual:false};travel=0;hitSpeed=cueSpeed;}impact.cueSpeed=cueSpeed;impact.ballSpeed=ballSpeed;impact.power=power;impact.profile=getProfile();autoTravel=null;departed=false;paint();}
 function setAutoTravel(metres=null){if(impact||gesture||settleTarget!==null)return;const next=metres===null?null:clamp(metres,0,bridge);if(next!==null&&autoTravel===null){departed=false;backMax=followMax=hitSpeed=0;}autoTravel=next;if(next!==null)backMax=Math.max(backMax,next);paint();}
 function finish(){release();halt();if(impact?.manual)followMax=Math.max(followMax,-travel);autoTravel=null;impact=null;departed=false;travel=Math.min(INITIAL_GAP,bridge);paint();}
 function local(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());}
 let settleTarget=null;
 function schedule(){if(!frame){lastFrame=performance.now();frame=requestAnimationFrame(tick);}}
 function tick(now){frame=0;const g=gesture;if(!g&&settleTarget===null){paint();return;}if((g||settleTarget!==null)&&!impact&&!canStart()){cancel();return;}const target=g?g.target:settleTarget,dt=clamp((now-lastFrame)/1000,.001,.05);lastFrame=now;const prev=travel;let next=smoothCueTravel(prev,target,dt);if(Math.abs(next-target)<.00015)next=target;
 if(!impact&&(g||settleTarget!==null)){if((g?.armed||!g&&settleTarget!==null)&&prev>0&&next<=0){const speed=clamp((prev-next)/dt,0,6);travel=0;hitSpeed=speed;impact={speed,manual:true,distance:0,profile:getProfile()};backMax=Math.max(backMax,prev);paint();onHit(speed);next=Math.min(0,next);}else next=Math.max(.001,next);}
 travel=next;if(!impact)backMax=Math.max(backMax,travel);else if(impact.manual)followMax=Math.max(followMax,-travel);
 if(g||Math.abs(travel-target)>.00015)frame=requestAnimationFrame(tick);else settleTarget=null;paint();onMotion?.(pose(getMotion?.()?.time??0));}
 function setTarget(e){const t=sidePointerTravel(local(e).x,profile(),bridge);if(t>=.025)gesture.armed=true;gesture.target=impact?Math.min(0,t):gesture.armed?t:Math.max(INITIAL_GAP,t);if(!impact)settleTarget=null;}
 function beginExternal(id,metres){
  if(gesture||bridgeDrag||!canStart())return false;
  halt();onGrab();impact=null;autoTravel=null;departed=false;
  travel=Math.min(INITIAL_GAP,bridge);backMax=followMax=hitSpeed=0;
  gesture={id,target:clamp(metres,.001,bridge),armed:true,external:true};
  paint();onMotion?.(pose());schedule();return true;
 }
 function moveExternal(id,metres){
  if(gesture?.id!==id||!gesture.external)return;
  gesture.target=impact?Math.min(0,metres):clamp(metres,-MAX_FOLLOW,bridge);schedule();
 }
 function releaseExternalDraw(id){
  if(gesture?.id!==id||!gesture.external||impact)return null;
  const gap=Math.max(.001,travel);release();halt();autoTravel=gap;paint();
  return gap;
 }
 function endExternal(id,commit){if(gesture?.id===id&&gesture.external)endGesture({pointerId:id,type:commit?'pointerup':'pointercancel'});}
 hand.addEventListener('pointerenter',()=>{bridgeHover=true;paint();});
 hand.addEventListener('pointerleave',()=>{bridgeHover=false;paint();});
 function endBridgeDrag(e){
  if(bridgeDrag?.id!==e.pointerId)return;
  bridgeDrag=null;
  try{if(hand.hasPointerCapture(e.pointerId))hand.releasePointerCapture(e.pointerId);}catch(_){}
  try{localStorage.setItem('pantheon-bridge-cm-v1',bridgeInput.value);}catch(_){}
  paint();onMotion?.(null);
 }
 hand.addEventListener('pointerdown',e=>{
  e.stopPropagation();
  if(!enabled.checked||gesture||impact||bridgeDrag||!canStart()||e.button!==0)return;
  const g=profile(),point=local(e);
  bridgeDrag={id:e.pointerId,x:point.x,y:point.y,base:baseBridge,scale:g.scale,ux:Math.cos(g.angle),uy:Math.sin(g.angle)};
  e.preventDefault();hand.setPointerCapture(e.pointerId);paint();
 });
 svg.addEventListener('pointermove',e=>{
  if(!bridgeDrag||bridgeDrag.id!==e.pointerId)return;
  const d=bridgeDrag,q=local(e),delta=((q.x-d.x)*d.ux-(q.y-d.y)*d.uy)/d.scale;
  e.preventDefault();setBridge(Math.round((d.base+delta)*100));paint();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,endBridgeDrag);
 svg.addEventListener('pointerdown',e=>{if(!enabled.checked||!canStart()||gesture||bridgeDrag||e.button!==0||e.target.closest('[data-cue-bridge]'))return;e.preventDefault();halt();settleTarget=null;onGrab();impact=null;autoTravel=null;departed=false;travel=Math.min(INITIAL_GAP,bridge);backMax=0;followMax=hitSpeed=0;gesture={id:e.pointerId,target:travel,armed:false};svg.setPointerCapture(e.pointerId);paint();onMotion?.(pose());schedule();});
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
 enabled.onchange=()=>{if(bridgeDrag)endBridgeDrag({pointerId:bridgeDrag.id});settleTarget=null;cancel();visibility();try{localStorage.setItem('pantheon-mouse-stroke-v1',enabled.checked?'on':'off');}catch(_){}};
 try{enabled.checked=localStorage.getItem('pantheon-mouse-stroke-v1')!=='off';}catch(_){}visibility();resize();new ResizeObserver(resize).observe(svg);bridgeReady=true;paint();
 return {beginExternal,moveExternal,releaseExternalDraw,endExternal,setClosed,setupGap,setTargetDistance,paint,cancel,pose,startFlight,finish,setAutoTravel,setPower,bridgeMM:()=>bridge*1000,manualBridgeMM:()=>baseBridge*1000,active:()=>!!bridgeDrag||!!gesture||settleTarget!==null&&!impact};
}
