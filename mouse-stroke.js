import {sideBallProjection,formatSideDistance} from './side-projection.js?v=distance-units';
import {railBridgeSideMarkup,upperBridgeSideMarkup} from './rail-bridge.js?v=knuckles';
import {MAX_POWER} from './physics-russian.js?v=155';
import {burgundyGradient,wornBurgundyGradient} from './ball-finish.js?v=263';
// Physical distance in metres, screen input measured by SVG coordinates and time.
import {BRIDGE_MM,MAX_BRIDGE_MM,manualBridgeMM,strokeGeometry,gripRelease,cueImpactFlex} from './cue-stroke.js?v=knuckles';
export const STROKE_SCALE=360,BRIDGE_M=BRIDGE_MM/1000,MAX_GAP=.24,INITIAL_GAP=.005,BALL_Y=159.28;
export const BALL_R=12.24;
export function sideTargetX(m){const x=BALL_Y-m*STROKE_SCALE;return Number.isFinite(m)&&m>=2*BALL_R/STROKE_SCALE-1e-9&&x>=BALL_R+4?x:null;}

// One-way visual exit from the narrow stroke panel, independent of subsequent rebounds on the table.
export function strokeBallFlight(speed,time,previous=0,forward=null){const distance=Math.max(previous,Number.isFinite(forward)?Math.max(0,forward):Math.max(0,Number(speed)||0)*Math.max(0,Number(time)||0)),y=BALL_Y-distance*STROKE_SCALE;return {distance,y,departed:y+BALL_R<=0};}
// Rear intersection of the tilted cue line with the projected ball (pixels).
// The cue body extends to the right along the unit vector (ux, -uy).
export function sideCueRearEdge(cx,cy,ux,uy,ballX,ballY,r){
 const dx=ballX-cx,dy=ballY-cy,normal=dx*uy+dy*ux;
 if(Math.abs(normal)>=r)return null;
 return dx*ux-dy*uy+Math.sqrt(r*r-normal*normal);
}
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
 const target=clamp(cueSpeed*transfer,0,speedForPower(MAX_POWER,scale));let lo=0,hi=MAX_POWER;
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
export function cueSideProfile(w,vertical=0,elevation=0,side=0,radius=.034,cueLength=1.55){
 const cueM=Number.isFinite(cueLength)&&cueLength>.175?cueLength:1.55;
 // Reserve the right lane for the selected cue, maximum automatic backstroke
 // (0.435 m), ball radius and a small border. Keep one metric scale along x.
 const ballX=w*.34,ballY=57,scale=Math.min(430,(w-ballX-12)/(cueM+MAX_BRIDGE_MM/1000+Math.max(.034,radius))),r=radius*scale;
 const v=clamp(Number(vertical)||0,-.65,.65),h=clamp(Number(side)||0,-.65,.65);
 const elevationDeg=clamp(Number(elevation)||0,0,45),rad=elevationDeg*Math.PI/180;
 const cy=ballY-v*r,gripM=cueM-.175,gripDistance=gripM*scale,fullDistance=(cueM+MAX_BRIDGE_MM/1000)*scale;
 const visibleSlope=Math.tan(rad+1.6*Math.PI/180);
 const neutralAngle=Math.atan(visibleSlope/(1+visibleSlope/((ballY-9)/fullDistance)));
 // Hold the neutral rear hand's height while setting the tip above or below
 // centre. More explicit cue elevation still raises the whole rear setting.
 // Reapply the strip's height limit for the longest supported backstroke.
 const rearY=ballY-gripDistance*Math.sin(neutralAngle);
 const rise=clamp((cy-rearY)/gripDistance,-.035,(cy-9)/fullDistance);
 const angle=Math.asin(rise);
 return {scale,r,ballX,ballY,bedY:ballY+r,cx:ballX+r*Math.sqrt(1-v*v-h*h),cy,angle,elevationDeg,vertical:v,cueM,gripM};
}
export function sidePointerTravel(x,p,bridge=BRIDGE_M){
 const d=(x-p.cx)/p.scale;
 return d>=0?bridge*clamp(d/.66,0,1):-MAX_FOLLOW*clamp(-d/.30,0,1);
}
export function mountMouseStroke({svg,enabled,readout,readoutPanel,bridgeInput,bridgeValue,onBridge,canStart,onHit,getBall,getProfile,paintBall,onGrab,onMotion,getMotion}){
 svg.querySelector('defs').insertAdjacentHTML('beforeend',burgundyGradient('mouseBallBurgundy')+wornBurgundyGradient('mouseBallWornBurgundy'));
 const tip=svg.querySelector('[data-cue-motion]'),ball=svg.querySelector('[data-cue-ball]'),marker=svg.querySelector('[data-cue-mark]'),contactLine=svg.querySelector('[data-contact-line]'),ghost=svg.querySelector('[data-cue-origin]'),dust=svg.querySelector('[data-cue-dust]'),hand=svg.querySelector('[data-cue-bridge]');
 const grip=document.createElementNS('http://www.w3.org/2000/svg','g');
 grip.setAttribute('data-cue-grip','');grip.setAttribute('pointer-events','none');
 grip.innerHTML='<g stroke="#775041" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M-23 -4 Q-20 -9 -12 -11 L-5 -12 Q0 -15 5 -11 L14 -9 Q22 -8 25 -4 L25 4 L17 7 L7 6 L-5 5 L-18 2Z" fill="#c69b7f"/><path d="M-20 -5 Q-11 -9 -5 -8 L0 -6" fill="none" stroke="#f0c9a9"/><g data-side-grip-fingers><path d="M-10 -4 Q-13 -2 -12 3 L-9 9 Q-5 13 -2 9 L-1 6 Q1 12 4 11 Q7 10 8 7 Q10 12 13 9 L17 5 Q21 6 21 2 L21 -3 L14 -6 L5 -6 L-4 -5Z" fill="#e1b99a"/><path d="M-4 0 L-1 6 M3 -1 L8 7 M10 -1 L15 5" stroke="#9e6d55" fill="none"/></g></g>';
 tip.after(grip);const fingers=grip.querySelector('[data-side-grip-fingers]');
 const bridgeHint=document.createElementNS(svg.namespaceURI,'g');
 bridgeHint.setAttribute('data-side-bridge-hint','');
 bridgeHint.setAttribute('pointer-events','none');
 bridgeHint.innerHTML='<rect x="-68" width="136" height="19" rx="4" fill="#153d32" stroke="#77a095"/><text x="0" y="13" fill="#f3fff5" font-size="10" text-anchor="middle"></text>';
 bridgeHint.style.display='none';svg.append(bridgeHint);
 let bridgeDrag=null,bridgeHover=false;
 hand.style.cursor='ew-resize';
 const railShelf=document.createElementNS(svg.namespaceURI,'path');
 railShelf.setAttribute('data-side-rail-bridge-rim','');railShelf.setAttribute('pointer-events','none');
 railShelf.setAttribute('fill','#633c28');railShelf.setAttribute('stroke','#bb895c');
 railShelf.style.display='none';hand.before(railShelf);
 let closed=false,rail=null,artKey;
 function updateBridgeArt(){
  const kind=rail?.kind??(closed?'closed':'open'),key=(rail?.tight?'rail-tight-':rail?'rail-':'')+kind;
  if(key===artKey)return;
  artKey=key;hand.toggleAttribute('data-tight-rail-bridge',!!rail?.tight);if(rail?.tight)tip.before(hand);else railShelf.after(hand);hand.dataset.bridgeType=kind;hand.dataset.bridgeSurface=kind==='upper'?'upper':rail?'rail':'cloth';
  const handShape=kind==='upper'?upperBridgeSideMarkup():rail?railBridgeSideMarkup(kind,rail.tight):closed?'<path d="M-49 14 Q-45 11 -36 11 L-26 8 Q-20 1 -12 1 L-3 2 L8 5 Q14 6 17 10 L31 13 Q36 15 33 18 H-42 Q-48 18 -49 14Z" fill="#bf9479"/><path d="M-34 12 L-25 9 Q-18 5 -11 5 Q-7 5 -5 9 L3 13 L22 14 Q27 14 29 17 L-24 17" fill="#d9aa8b"/><path d="M-6 10 Q1 9 10 12 L25 13 M-3 12 L12 15 M-15 10 L-9 13" fill="none" stroke="#986957"/><path d="M-12 9 Q-15 5 -11 0 Q-8 -5 -3 -5 Q4 -6 7 -2 Q11 3 6 6 L3 5 Q4 1 1 0 Q-3 -1 -4 3 L-6 8Z" fill="#e3b697"/>':
   // The side projection shoots to the left. Keep the finger pads level
   // with the cloth and the thumb-index saddle at the existing pivot.
   '<g data-open-side-bridge-art>'+
   '<path d="M-52 17 Q-43 14 -25 14 H32 Q40 16 37 18 H-49 Q-54 18 -52 17Z" fill="#64392d" opacity=".26" stroke="none"/>'+
   '<path d="M-42 14 Q-40 12 -32 12 L-20 11 Q-14 9 -10 7 Q-5 4 0 6 L7 10 Q17 12 29 12 Q35 13 35 15 Q35 17 30 17 H-37 Q-43 16 -42 14Z" fill="#bc896e"/>'+
   '<path d="M-49 16 Q-48 14 -42 14 L-26 12 Q-21 11 -17 8 Q-12 5 -8 6 Q-4 7 1 10 L6 12 L17 13 Q22 13 23 15 Q23 17 19 17 L8 17 L-3 15 L-22 17 H-43 Q-49 18 -49 16Z" fill="#d4a185"/>'+
   '<path d="M34 13 Q30 11 22 11 Q15 10 9 8 Q5 7 3 4 Q1 1 0 1 Q-1 2 -3 2 Q-5 2 -9 6 L-16 11 Q-21 12 -27 12 L-39 13 Q-45 13 -47 15 Q-47 17 -42 17 L-28 17 Q-21 17 -15 14 L-9 12 Q-5 11 -2 13 L6 16 Q10 18 17 18 H32 Q39 18 39 16 Q38 14 34 13Z" fill="#dfad8f"/>'+
   '<path d="M4 8 Q11 11 20 12 L30 13 Q35 13 37 15 M-6 7 Q-12 11 -20 13 L-27 14 M-25 15 L-20 14 M13 15 L21 16" fill="none" stroke="#f2c7ab" stroke-width=".85"/>'+
   '<path d="M-32 14 L-28 14 M-20 13 L-16 11 M-8 11 Q-5 10 -3 11 M1 13 Q7 16 12 16" fill="none" stroke="#a7755e" stroke-width=".72"/>'+
   '<path d="M-44 14.4 Q-41 14 -39 14.4 L-39 15.7 Q-42 16.3 -45 15.8Z M-50 15.7 Q-47 15.3 -45 15.7 L-45 16.7 Q-48 17 -50 16.6Z" fill="#f1c2ae" stroke="#bd8b74" stroke-width=".55"/>'+
   '</g>';
  hand.innerHTML='<rect data-side-bridge-base="" x="-48" y="5" width="82" height="19" fill="transparent" pointer-events="all"/><g stroke="#775746" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+handShape+'</g><g data-side-support-point pointer-events="none" transform="translate(0 1.6)"><circle r="3.3" fill="#624e2f" fill-opacity=".72" stroke="#fff1a7" stroke-width="1.1"/><circle r="1.1" fill="#ffdf72"/></g>';
 }
 function setClosed(value){closed=!!value;updateBridgeArt();}
 function setRailBridge(value){
  if((rail?.kind??null)===(value?.kind??null)&&(rail?.setback??null)===(value?.setback??null)&&(rail?.faceDistance??null)===(value?.faceDistance??null)&&rail?.tight===value?.tight)return;
  rail=value;updateBridgeArt();if(!impact){travel=Math.min(travel,strokeLimit());if(autoTravel!==null)autoTravel=Math.min(autoTravel,strokeLimit());}paint();
 }
 setClosed(false);let gesture=null,travel=INITIAL_GAP,impact=null,departed=false,frame=0,lastFrame=0,bridge=BRIDGE_M,baseBridge=BRIDGE_M,selectedPower=0,backMax=0,followMax=0,hitSpeed=0,autoTravel=null;
 let replayBridge=null,visualBridge=bridge,bridgeFrame=0,bridgeTick=0,bridgeReady=false,targetM=null,targetId=null,targetDiameters=null,nextM=null,nextKind=null,nextDiameters=null;
 const targetBall=svg.querySelector('[data-side-target]'),targetLabel=svg.querySelector('[data-side-distance]'),nextLabel=svg.querySelector('[data-side-next]'),bridgeLabel=svg.querySelector('[data-side-bridge]');
 const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const strokeLimit=()=>Math.min(replayBridge??bridge,rail?.maxBackswing??Infinity);
 const setupGap=()=>Math.min(strokeLimit(),INITIAL_GAP+.25*Math.max(0,visualBridge-baseBridge));
 const cm=x=>(Math.max(0,x)*100).toFixed(1);
 function pose(time=0){
  const flex=impact?cueImpactFlex(impact.power,impact.profile?.vertical??0,time,reducedMotion?.matches===true):0;
  if(impact?.manual)return {gap:0,follow:Math.max(0,-travel),following:!!gesture||!!frame||!!flex,flex};
  if(gesture||settleTarget!==null)return {gap:Math.max(0,travel),follow:0,following:false,flex:0};
  if(impact)return {gap:0,follow:followThrough(impact.cueSpeed??impact.speed,time,impact.power),following:time*1000<FOLLOW_MS,flex};
  return null;
 }
 let width=760;
 const bed=svg.querySelector('[data-side-bed]'),axis=svg.querySelector('[data-side-axis]'),profileLabel=svg.querySelector('[data-side-profile]');
 function profile(){const p=impact?.profile??getProfile()??{};return cueSideProfile(width,p.vertical,p.elevation,p.side,p.radius,p.cueLength);}
 function paint(){
  const motion=getMotion?.(targetId),p=pose(motion?.time??0),g=profile(),displayBridge=rail?.setback??replayBridge??visualBridge;
  const {scale:s,r,ballX,ballY,cx,cy,angle}=g,ux=Math.cos(angle),uy=Math.sin(angle);
  // Project measured world motion on the side axis when available. It is
  // signed: a real draw can reverse before the ball leaves this view.
  const age=motion?.time??0,speed=impact?.ballSpeed??impact?.speed??0;
  const cueFrame=sideBallProjection(motion?.cue,ballX,s,width);
  const objectFrame=sideBallProjection(motion?.object,ballX,s,width);
  const distance=impact?strokeBallFlight(speed,age,impact.distance??0).distance:0;
  const sideBallX=cueFrame?.x??ballX-distance*s;
  if(cueFrame)departed=!cueFrame.visible;
  else if(impact){impact.distance=distance;departed=departed||sideBallX+r<=0||sideBallX-r>=width;}
  else departed=false;
  const liveFlight=replayBridge===null&&(!!impact||!!motion);
  let showCue=!liveFlight||!!impact&&!departed&&age*1000<FOLLOW_MS;
  let t=Math.min(strokeLimit(),p?p.gap-p.follow:autoTravel!==null?autoTravel:departed?-followMax:setupGap());
  // At contact the model can compress/advance the cue before the physics
  // moves the ball another frame. On this orthographic close-up, never draw
  // the tip inside the ball. Hide the old stroke if a rebound passes behind it.
  if(liveFlight&&showCue){
   const rear=sideCueRearEdge(cx,cy,ux,uy,sideBallX,ballY,r);
   if(rear!==null&&rear>t*s){
    if(rear>setupGap()*s+.5)showCue=false;
    else t=rear/s;
   }
  }
  const k=s/STROKE_SCALE;
  for(const el of [tip,grip,hand])el.style.display=showCue?'':'none';
  tip.dataset.cueBackswingMm=(Math.max(0,t)*1000).toFixed(2);
  const ex=cx+t*s*ux,ey=cy-t*s*uy;
  const lengthScale=g.cueM/1.55;
  const flex=p?.flex??0,pivot=(displayBridge-t)*STROKE_SCALE/lengthScale;
  tip.setAttribute('transform','matrix('+[uy*k*1.22,ux*k*1.22,ux*k*lengthScale,-uy*k*lengthScale,ex,ey].join(' ')+')'+
   (flex?' matrix(1 0 '+flex+' 1 '+(-flex*pivot)+' 0)':''));
  if(flex)tip.dataset.cueFlex=String(flex);else delete tip.dataset.cueFlex;
  tip.dataset.tipX=String(ex);tip.dataset.tipY=String(ey);
  const gx=ex+g.gripM*s*ux,gy=ey-g.gripM*s*uy;
  grip.setAttribute('transform','translate('+gx+' '+gy+') rotate('+(-g.angle*180/Math.PI)+') scale('+k+')');
  fingers.setAttribute('transform','rotate('+gripRelease(t*1000,displayBridge*1000)+' -10 3)');
  const bx=cx+displayBridge*s*ux,by=cy-displayBridge*s*uy;
  const boardRail=rail&&rail.kind!=='upper';
  const railHeight=boardRail?Math.min(g.bedY-5,by+12*k):g.bedY;
  railShelf.style.display=boardRail&&showCue?'':'none';
  if(boardRail){
   const edgeX=cx+rail.faceDistance*s*ux;
   railShelf.setAttribute('d','M'+edgeX+' '+g.bedY+' l'+(4*k)+' '+(railHeight-g.bedY)+' h'+Math.max(14*k,bx-edgeX+40*k)+' V'+(g.bedY+7)+' H'+edgeX+'Z');
  }
  const handHeight=rail?.kind==='upper'?Math.max(.5,(g.bedY-by)/39):Math.max(.35,(railHeight-by)/18);
  hand.setAttribute('transform','translate('+bx+' '+by+') scale('+k+' '+handHeight+')');
  const support=hand.querySelector('[data-side-support-point]');
  // Counteract the palm-height scaling so the support marker stays circular;
  // keep it just below the shaft, at the same bridge x/y anchor.
  support?.setAttribute('transform','translate(0 '+(2/handHeight)+') scale('+1/k+' '+1/handHeight+')');
  const hint=showCue&&(!!bridgeDrag||bridgeHover&&canStart()&&!gesture&&!impact);
  bridgeHint.style.display=hint?'':'none';
  if(hint){
   bridgeHint.setAttribute('transform','translate('+clamp(bx,70,width-70)+' '+Math.max(2,by-25)+')');
   bridgeHint.querySelector('text').textContent=bridgeDrag?'Мост: '+cm(baseBridge)+' см':'Перетащите мост';
  }
  ball.setAttribute('fill','url(#mouseBall'+({yellow:'Gold',white:'Ivory',burgundy:'Burgundy',wornBurgundy:'WornBurgundy'}[getBall()]??'Ivory')+')');
  for(const [el,x] of [[ball,sideBallX],[ghost,ballX]]){el.setAttribute('cx',x);el.setAttribute('cy',ballY);el.setAttribute('r',r);}
  ball.style.display=departed?'none':'';ghost.style.display=!liveFlight&&(impact||departed)?'':'none';
  paintBall?.(ball,'striker',motion?.cue?.id??null,sideBallX,ballY,r,!departed);
  marker.setAttribute('cx',cx);marker.setAttribute('cy',cy);marker.style.display=impact||departed||liveFlight?'none':'';contactLine.style.display=liveFlight?'none':'';
  contactLine.setAttribute('x1',cx);contactLine.setAttribute('x2',cx);contactLine.setAttribute('y1',cy);contactLine.setAttribute('y2',g.bedY);
  bed.setAttribute('d','M7 '+g.bedY+'H'+(width-7));axis.setAttribute('d','M'+(ballX-r*2.7)+' '+ballY+'h'+(r*4.8));
  const showDust=!!impact&&age<.17;dust.style.display=showDust?'':'none';
  if(showDust){const strength=Math.min(1,(impact.ballSpeed??impact.speed)/3),u=age/.17;dust.setAttribute('transform','translate('+cx+' '+cy+')');dust.setAttribute('opacity',String((1-u)**2*(.20+.55*strength)));for(const [i,n] of Array.from(dust.children).entries()){const a=i*2.399963,dr=(2+i%3)+(10+16*strength)*u;n.setAttribute('cx',Math.cos(a)*dr);n.setAttribute('cy',Math.sin(a)*dr*.7);}}
  svg.classList.toggle('stroke-grabbed',!!gesture);if(impact&&!impact.manual)followMax=Math.max(followMax,p?.follow??0);
  readout.textContent='Замах '+cm(backMax)+' см · Сопр. '+cm(followMax)+' см · До моста '+cm(departed&&!impact?bridge+followMax:(replayBridge??bridge)-t)+' см'+(hitSpeed?' · '+hitSpeed.toFixed(2)+' м/с':'')+(g.elevationDeg?' · Наклон показан со сжатием по высоте.':'');
  paintMeasures(g);
  const startX=ballX-targetM*s;
  const show=objectFrame?objectFrame.visible:!motion&&!impact&&targetM!==null&&startX+r>0&&startX-r<width;
  const tx=objectFrame?.x??startX;
  targetBall.style.display=show?'':'none';targetBall.setAttribute('cx',tx);targetBall.setAttribute('cy',ballY);targetBall.setAttribute('r',objectFrame?.r??r);
  paintBall?.(targetBall,'target',motion?.object?.id??targetId,tx,ballY,r,show);
 }
 function paintMeasures(g=profile()){
  const x=g.ballX-targetM*g.scale,show=Number.isFinite(targetM)&&targetM>=2*g.r/g.scale-1e-8&&x-g.r>=6;
  const targetText=targetM===null?'Биток → чужой: —':'Биток → чужой: '+formatSideDistance(targetM,targetDiameters),
   nextText=nextM===null?'':(nextKind==='pocket'?'Чужой → луза: ':'До объекта: ')+formatSideDistance(nextM,nextDiameters);
  if(targetLabel.textContent!==targetText)targetLabel.textContent=targetText;
  if(nextLabel&&nextLabel.textContent!==nextText)nextLabel.textContent=nextText;
  const baseline=89,labelFont=width<900?15:16;
  for(const label of [targetLabel,nextLabel].filter(Boolean)){
   label.setAttribute('font-size',labelFont);label.setAttribute('text-anchor','start');label.setAttribute('y',baseline);
  }
  const spanA=targetText.length*labelFont*.57, spanB=nextText.length*labelFont*.57;
  const nextRightLimit=show?x-g.r-6:0,firstBetween=show?Math.max(12,(x+g.ballX-spanA)/2):12;
  let nextX=nextRightLimit>=spanB+12?(nextRightLimit-spanB+12)/2:12,firstX=firstBetween;
  if(nextText){
   firstX=Math.max(firstX,nextX+spanB+9);
   if(firstX+spanA>width*.62){
    firstX=firstBetween;nextX=12;nextLabel?.setAttribute('y',Math.max(g.bedY+10,baseline-12));
   }
  }
  targetLabel.setAttribute('x',Math.min(firstX,Math.max(12,width-178-spanA)));
  if(nextLabel){nextLabel.setAttribute('x',nextX);nextLabel.style.display=nextText?'':'none';}
  bridgeLabel.setAttribute('font-size',labelFont);bridgeLabel.setAttribute('y',baseline);
  profileLabel.setAttribute('font-size',labelFont);profileLabel.setAttribute('x',62);profileLabel.setAttribute('y',19);
  bridgeLabel.textContent='Мост → биток: '+cm((rail?.setback??replayBridge??visualBridge)+(g.cx-g.ballX)/g.scale)+' см';
  const mm=g.vertical*g.r/g.scale*1000;
  profileLabel.textContent='Сбоку · '+(Math.abs(mm)<.05?'центр':(mm>0?'+':'')+mm.toFixed(1)+' мм')+' · '+g.elevationDeg+'°';
 }
 function resize(){if(!svg.clientWidth||!svg.clientHeight)return;width=Math.max(760,94*svg.clientWidth/svg.clientHeight);svg.setAttribute('viewBox','0 0 '+width+' 94');svg.querySelector('[data-side-bg]')?.setAttribute('width',width-2);bridgeLabel.setAttribute('x',width-12);paint();}
 function setTargetDistance(m,id=null,next=null,diameters=null){
  const distance=Number.isFinite(next?.distance)&&next.distance>=0?next.distance:null,kind=next?.kind??null,d=next?.diameters??null;
  if(targetM===m&&targetId===id&&nextM===distance&&targetDiameters===diameters&&nextKind===kind&&nextDiameters===d)return;
  targetM=m;targetId=id;targetDiameters=diameters;nextM=distance;nextKind=kind;nextDiameters=d;paint();
 }
 function bridgeStep(now){bridgeFrame=0;const dt=Math.max(.001,Math.min(.04,(now-bridgeTick)/1000));bridgeTick=now;visualBridge+=(bridge-visualBridge)*(1-Math.exp(-dt/.055));if(Math.abs(bridge-visualBridge)<.00025)visualBridge=bridge;paint();onBridge?.(visualBridge*1000,setupGap());if(visualBridge!==bridge)bridgeFrame=requestAnimationFrame(bridgeStep);}
 function syncBridge(){if(!bridgeReady||matchMedia('(prefers-reduced-motion: reduce)').matches){if(bridgeFrame)cancelAnimationFrame(bridgeFrame);bridgeFrame=0;visualBridge=bridge;onBridge?.(visualBridge*1000);return;}if(!bridgeFrame&&visualBridge!==bridge){bridgeTick=performance.now();bridgeFrame=requestAnimationFrame(bridgeStep);}}
 function release(){if(gesture){const id=gesture.id;gesture=null;try{if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);}catch(_){}}}
 function halt(){if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0;settleTarget=null;}
 function cancel(notify=true){if(bridgeDrag)endBridgeDrag({pointerId:bridgeDrag.id});release();halt();if(!notify){impact=null;departed=false;autoTravel=null;backMax=followMax=hitSpeed=0;}if(!impact)travel=Math.min(INITIAL_GAP,strokeLimit());paint();if(notify)onMotion?.(null);}
 function startFlight(cueSpeed,ballSpeed=cueSpeed,power=null,showCueSpeed=true){if(!impact){impact={speed:cueSpeed,manual:false};travel=0;hitSpeed=showCueSpeed?cueSpeed:0;}impact.cueSpeed=cueSpeed;impact.ballSpeed=ballSpeed;impact.power=power;impact.profile=getProfile();autoTravel=null;departed=false;paint();}
 function setAutoTravel(metres=null){if(impact||gesture||settleTarget!==null)return;const next=metres===null?null:clamp(metres,0,strokeLimit());if(next!==null&&autoTravel===null){departed=false;backMax=followMax=hitSpeed=0;}autoTravel=next;if(next!==null)backMax=Math.max(backMax,next);paint();}
 function finish(){release();halt();if(impact?.manual)followMax=Math.max(followMax,-travel);autoTravel=null;impact=null;departed=false;travel=Math.min(INITIAL_GAP,strokeLimit());paint();}
 function local(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());}
 let settleTarget=null;
 function schedule(){if(!frame){lastFrame=performance.now();frame=requestAnimationFrame(tick);}}
 function tick(now){frame=0;const g=gesture;if(!g&&settleTarget===null){paint();return;}if((g||settleTarget!==null)&&!impact&&!canStart()){cancel();return;}const target=Math.min(g?g.target:settleTarget,strokeLimit()),dt=clamp((now-lastFrame)/1000,.001,.05);lastFrame=now;const prev=travel;let next=smoothCueTravel(prev,target,dt);if(Math.abs(next-target)<.00015)next=target;
 if(!impact&&(g||settleTarget!==null)){if((g?.armed||!g&&settleTarget!==null)&&prev>0&&next<=0){const speed=clamp((prev-next)/dt,0,6);travel=0;hitSpeed=speed;impact={speed,manual:true,distance:0,profile:getProfile()};backMax=Math.max(backMax,prev);paint();onHit(speed);next=Math.min(0,next);}else next=Math.max(.001,next);}
 travel=next;if(!impact)backMax=Math.max(backMax,travel);else if(impact.manual)followMax=Math.max(followMax,-travel);
 if(g||Math.abs(travel-target)>.00015)frame=requestAnimationFrame(tick);else settleTarget=null;paint();onMotion?.(pose(getMotion?.()?.time??0));}
 function setTarget(e){const limit=strokeLimit(),t=Math.min(limit,sidePointerTravel(local(e).x,profile(),bridge));if(t>=Math.min(.025,limit*.6))gesture.armed=true;gesture.target=impact?Math.min(0,t):gesture.armed?t:Math.max(Math.min(INITIAL_GAP,limit),t);if(!impact)settleTarget=null;}
 function beginExternal(id,metres){
  if(gesture||bridgeDrag||!canStart())return false;
  halt();onGrab();impact=null;autoTravel=null;departed=false;
  travel=Math.min(INITIAL_GAP,strokeLimit());backMax=followMax=hitSpeed=0;
  gesture={id,target:clamp(metres,.001,strokeLimit()),armed:true,external:true};
  paint();onMotion?.(pose());schedule();return true;
 }
 function moveExternal(id,metres){
  if(gesture?.id!==id||!gesture.external)return;
  gesture.target=impact?Math.min(0,metres):clamp(metres,-MAX_FOLLOW,strokeLimit());schedule();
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
 svg.addEventListener('pointerdown',e=>{if(!enabled.checked||!canStart()||gesture||bridgeDrag||e.button!==0||e.target.closest('[data-cue-bridge]'))return;e.preventDefault();halt();settleTarget=null;onGrab();impact=null;autoTravel=null;departed=false;travel=Math.min(INITIAL_GAP,strokeLimit());backMax=0;followMax=hitSpeed=0;gesture={id:e.pointerId,target:travel,armed:false};svg.setPointerCapture(e.pointerId);paint();onMotion?.(pose());schedule();});
 svg.addEventListener('pointermove',e=>{if(!gesture||e.pointerId!==gesture.id)return;e.preventDefault();setTarget(e);schedule();});
 function endGesture(e){if(gesture?.id!==e.pointerId)return;const target=gesture.target;if(impact?.manual||gesture.armed&&target<0&&e.type==='pointerup'){settleTarget=Math.min(0,target);release();schedule();}else{settleTarget=null;cancel();}}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,endGesture);
 function updateBridge(){const effective=strokeGeometry(selectedPower,baseBridge*1000).bridgeMM;
  bridge=effective/1000;const mm=Math.round(effective),manual=Math.round(baseBridge*100);
  bridgeValue.textContent=mm===manual*10?manual+' см':(mm/10).toLocaleString('ru-RU',{maximumFractionDigits:1})+' см · авто';
  bridgeValue.title=mm===manual*10?'Ручная настройка':'Для сильного удара; ручная настройка '+manual+' см';
  if(!impact)travel=Math.min(travel,strokeLimit());syncBridge();paint();
 }
 function setBridge(v){baseBridge=manualBridgeMM(Number(v)*10)/1000;bridgeInput.value=String(Math.round(baseBridge*100));updateBridge();}
 function setPower(power){power=Number(power)||0;if(power===selectedPower)return;selectedPower=power;updateBridge();}
 try{baseBridge=manualBridgeMM(Number(localStorage.getItem('pantheon-bridge-cm-v1')||25)*10)/1000;}catch(_){}setBridge(baseBridge*100);
 bridgeInput.addEventListener('change',()=>{if(gesture||impact){bridgeInput.value=String(Math.round(baseBridge*100));return;}setBridge(bridgeInput.value);try{localStorage.setItem('pantheon-bridge-cm-v1',bridgeInput.value);}catch(_){}onMotion?.(null);});
 function visibility(){svg.closest('#labPanel').classList.toggle('labMouseStrokeOn',enabled.checked);svg.hidden=!enabled.checked;(readoutPanel??readout).hidden=!enabled.checked;bridgeInput.closest('label').hidden=!enabled.checked;}
 enabled.onchange=()=>{if(bridgeDrag)endBridgeDrag({pointerId:bridgeDrag.id});settleTarget=null;cancel();visibility();try{localStorage.setItem('pantheon-mouse-stroke-v1',enabled.checked?'on':'off');}catch(_){}};
 try{enabled.checked=localStorage.getItem('pantheon-mouse-stroke-v1')!=='off';}catch(_){}visibility();resize();new ResizeObserver(resize).observe(svg);bridgeReady=true;paint();
 return {beginExternal,moveExternal,releaseExternalDraw,endExternal,setClosed,setRailBridge,setupGap,setTargetDistance,paint,cancel,pose,startFlight,finish,setAutoTravel,setSessionBridgeMM(mm){setBridge(mm/10);},setReplayBridge(mm){replayBridge=Number.isFinite(mm)?mm/1000:null;paint();},setPower,bridgeMM:()=>bridge*1000,visualBridgeMM:()=>visualBridge*1000,strokeLimitMM:()=>strokeLimit()*1000,tightBackswingMM:()=>rail?.maxBackswing==null?Infinity:rail.maxBackswing*1000,manualBridgeMM:()=>baseBridge*1000,active:()=>!!bridgeDrag||!!gesture||settleTarget!==null&&!impact};
}
