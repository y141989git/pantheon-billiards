import {railBridgeHandMarkup,railBridgeLoopMarkup,upperBridgeTopMarkup} from './rail-bridge.js?v=knuckles';

import {MAX_POWER} from './physics-russian.js?v=155';
// Animation only: the engine still applies its calibrated impulse at tip contact.
export const BRIDGE_MM=250,MAX_BRIDGE_MM=480,GRIP_FROM_BUTT_MM=175;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// The slider is the player's baseline. A selected strong stroke moves the visual
// bridge temporarily; it does not change the stored preference or the impulse.
export function manualBridgeMM(value){return clamp(Number(value)||BRIDGE_MM,150,350);}
export function strokeGeometry(power,baseBridge=BRIDGE_MM){
 const force=clamp(Number(power)||0,0,MAX_POWER),manual=manualBridgeMM(baseBridge);
 const strong=force>=3.5,extra=strong?50+80*(force-3.5):0;
 const bridgeMM=manual+extra,normalTravel=clamp(24+48*force,24,198);
 const backswingMM=Math.min(normalTravel+(strong?35+74*(force-3.5):0),bridgeMM-5);
 return {manualBridgeMM:manual,bridgeMM,backswingMM};
}
export function chargeDistance(power,baseBridge=BRIDGE_MM,maxTravel=Infinity){return Math.max(1,Math.min(maxTravel,strokeGeometry(power,baseBridge).backswingMM));}
export function chargeTravel(power,elapsed,idle=0,baseBridge=BRIDGE_MM,maxTravel=Infinity){idle=Math.min(idle,maxTravel);const t=clamp(elapsed/(260+90*Math.max(0,power-3.5)),0,1);return idle+(chargeDistance(power,baseBridge,maxTravel)-idle)*(.5-.5*Math.cos(Math.PI*t));}
export function strokePlan(power,speed,heldDistance=0,baseBridge=BRIDGE_MM,maxTravel=Infinity){const travel=chargeDistance(power,baseBridge,maxTravel),from=clamp(Number(heldDistance)||0,0,travel),remain=travel-from;return {travel,from,backMs:remain<1e-8?0:Math.max(85,(210+power*45)*Math.sqrt(remain/travel)),forwardMs:clamp(2.35*travel/Math.max(.3,speed),145,340)};}
export function strokeDistance(plan,elapsed){if(elapsed>=plan.backMs+plan.forwardMs)return 0;if(elapsed<plan.backMs){const t=clamp(elapsed/plan.backMs,0,1);return plan.from+(plan.travel-plan.from)*(.5-.5*Math.cos(Math.PI*t));}const t=clamp((elapsed-plan.backMs)/plan.forwardMs,0,1);return plan.travel*(1-t*t*(.65+.35*t));}
export const IN_OFF_BRIDGE_PAUSE_MS=140;
export function bridgeSettlePause(ms=0){return Number.isFinite(ms)?clamp(ms,0,300):0;}
// Prepared automatic presentation, in millimetres and milliseconds. Physics
// still commits at contact. Real gestures and preloaded releases retain their
// own motion and should not receive these practice strokes.
export function preparedStrokePlan(force,actualLaunchSpeed,gap=5,bridgeMM=BRIDGE_MM,maxTravel=Infinity,bridgePauseMs=0){
 const power=clamp(Number(force)||0,0,MAX_POWER);
 const speed=Number.isFinite(actualLaunchSpeed)?Math.max(.3,actualLaunchSpeed):.3;
 const travel=chargeDistance(power,bridgeMM,maxTravel);
 const from=clamp(Number.isFinite(gap)?gap:5,1,travel);
 const preload=strokePlan(power,speed,from,bridgeMM,maxTravel);
 const featherDistanceMM=travel-from>=10?10:-Math.min(10,from-1);
 const featherMs=150,warmupMs=2*featherMs;
 const excess=Math.max(0,power-3.5);
 const backMs=preload.backMs?preload.backMs+155*excess:0,forwardMs=preload.forwardMs/(1+.22*excess);
 const holdMs=power>=3.5?100+130*excess:12;
 const setupPauseMs=bridgeSettlePause(bridgePauseMs);
 const contactMs=setupPauseMs+warmupMs+backMs+holdMs+forwardMs;
 return {from,travel,featherDistanceMM,featherMs,warmupMs,backMs,holdMs,forwardMs,setupPauseMs,contactMs,totalMs:contactMs};
}
// Only the automated player uses this presentation. The last draw and
// acceleration remain exactly the selected base stroke and never change
// the launch parameters. The existing bridge clearance also limits waggles.
export function aiPreparedStroke(plan){
 const range=Math.max(0,plan.travel-plan.from),longMM=Math.min(68,range*.8),shortMM=Math.min(25,longMM*.42);
 const setupPauseMs=Math.max(140,plan.setupPauseMs??0),tipPauseMs=175;
 const practiceWaggles=[
  {distance:longMM,ms:410},{distance:shortMM,ms:245},
  {distance:longMM*.9,ms:380},{distance:shortMM*.9,ms:225}
 ];
 const warmupMs=practiceWaggles.reduce((sum,w)=>sum+w.ms,0);
 const contactMs=setupPauseMs+warmupMs+tipPauseMs+plan.backMs+plan.holdMs+plan.forwardMs;
 return {...plan,setupPauseMs,tipPauseMs,practiceWaggles,warmupMs,contactMs,totalMs:contactMs};
}
export function preparedStrokeAt(plan,tMs){
 const elapsed=Math.max(0,Number(tMs)||0),setup=plan.setupPauseMs??0;
 if(elapsed>=plan.contactMs)return 0;
 if(elapsed<setup)return plan.from;
 const t=elapsed-setup;
 if(t<plan.warmupMs){
  if(plan.practiceWaggles){
   let local=t;
   for(const waggle of plan.practiceWaggles){
    if(local<waggle.ms)return plan.from+waggle.distance*(.5-.5*Math.cos(2*Math.PI*local/waggle.ms));
    local-=waggle.ms;
   }
   return plan.from;
  }
  const cycle=(t%plan.featherMs)/plan.featherMs;
  return plan.from+plan.featherDistanceMM*(.5-.5*Math.cos(2*Math.PI*cycle));
 }
 const afterWarmup=t-plan.warmupMs-(plan.tipPauseMs??0);
 if(afterWarmup<0)return plan.from;
 if(afterWarmup<plan.backMs){
  const u=afterWarmup/plan.backMs;
  return plan.from+(plan.travel-plan.from)*(.5-.5*Math.cos(Math.PI*u));
 }
 const afterHold=afterWarmup-plan.backMs-plan.holdMs;
 if(afterHold<=0)return plan.travel;
 const u=clamp(afterHold/plan.forwardMs,0,1);
 return Math.max(Number.EPSILON,plan.travel*(1-u*u*(.65+.35*u)));
}
// Presentation-only transverse cue deflection, measured from tip contact
// in simulation time so that live play and Slow Mo share identical phases.
export const CUE_FLEX_SECONDS=.225;
export function cueImpactFlex(power,vertical,time,reducedMotion=false){
 if(reducedMotion||![power,vertical,time].every(Number.isFinite)||power<3.45||time<=0||time>=CUE_FLEX_SECONDS)return 0;
 const force=clamp((power-3.45)/.55,0,1),draw=clamp(-vertical/.65,0,1);
 const phase=time/CUE_FLEX_SECONDS;
 return (.002+.006*force)*(1+.55*draw)*Math.sin(2*Math.PI*13*time)*Math.exp(-9*time)*(1-phase*phase);
}
// Top-view cue axis is parallel to the nominal heading and offset by the actual side contact.
export function cuePose(p,angle,r,side,travel=0){const h=Math.max(-.65,Math.min(.65,side)),gap=r*Math.sqrt(1-h*h)+Math.max(0,travel),ux=Math.cos(angle),uy=Math.sin(angle);return [p[0]-ux*gap-uy*r*h,p[1]-uy*gap+ux*r*h];}

export function cueHandPose(p,angle,r,side,travel,scale,cueLengthMM=1550,bridgeMM=BRIDGE_MM){const tip=cuePose(p,angle,r,side,travel),contact=cuePose(p,angle,r,side),ux=Math.cos(angle),uy=Math.sin(angle),bridge=bridgeMM*scale,grip=(cueLengthMM-GRIP_FROM_BUTT_MM)*scale;return {tip,bridge:[contact[0]-ux*bridge,contact[1]-uy*bridge],grip:[tip[0]-ux*grip,tip[1]-uy*grip]};}
// Local origin is the cue axis in the V (or in the centre of the index-finger loop).
// These drawings do not affect the strike, collision geometry or stored bridge length.
export function bridgeHandMarkup(scale,closed=false){
 if(!closed)return '<g data-open-bridge-art transform="scale('+scale+' '+(-scale)+')" stroke="#8c6251" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">'+
 // x points down the cue toward the ball. The saddle between the thumb
 // and index remains at the origin; the low wrist lies off the cue line.
 '<path d="M-112 78 C-81 68 -69 45 -46 28 Q-33 19 -18 17 Q-10 10 -2 2 Q5 -3 13 4 L21 13 Q25 21 19 27 Q17 29 12 31 Q24 32 34 40 L59 54 Q67 59 65 65 Q63 70 55 68 L24 57 Q16 54 9 53 Q17 61 22 71 L29 85 Q33 93 27 96 Q20 99 15 91 L1 72 Q-6 66 -13 65 Q-10 74 -10 83 L-7 101 Q-7 108 -13 108 Q-19 108 -22 101 L-32 81 Q-36 74 -43 76 Q-62 93 -83 103 Q-98 97 -112 78Z" fill="#ae7962" stroke="none" opacity=".23" transform="translate(1 3)"/>'+
 '<path d="M-112 77 C-91 70 -80 56 -68 43 C-55 28 -38 20 -22 17 Q-13 13 -9 4 L-7 -9 Q-6 -19 0 -22 Q6 -23 7 -16 Q8 -10 4 -4 Q2 -1 0 0 Q8 3 13 -3 Q22 -15 37 -22 L62 -30 Q72 -33 75 -27 Q78 -21 68 -17 L43 -7 Q30 0 24 11 Q23 14 27 15 L62 12 Q77 12 84 15 Q91 18 89 24 Q87 30 77 29 L53 28 Q36 30 23 35 Q21 37 28 40 L57 55 Q67 60 64 66 Q61 72 54 69 L30 59 Q15 53 7 54 Q15 63 20 74 L26 86 Q30 94 24 97 Q18 100 13 92 L-1 73 Q-7 68 -13 67 Q-19 67 -30 76 C-46 92 -64 102 -84 108 Q-101 97 -112 77Z" fill="#d4a181"/>'+
 '<path d="M-105 77 Q-83 64 -69 46 Q-56 30 -35 25 Q-18 21 -10 13 Q-6 8 -4 2 Q0 -2 3 1 Q4 7 -4 15 Q-12 24 -27 28 Q-46 33 -51 45 Q-47 48 -32 43 Q-15 38 -9 34 Q2 28 14 26 Q22 24 27 20 Q29 23 23 27 Q12 34 -3 39 Q-21 47 -33 58 Q-57 78 -79 95Z" fill="#e8b799" stroke="none"/>'+
 '<path d="M-76 58 Q-65 42 -51 37 Q-44 34 -35 33 M-73 72 Q-57 60 -46 57 M-54 75 Q-40 61 -26 56 M-14 30 Q-7 24 -5 19 M12 16 Q18 14 22 9 M36 25 Q40 24 45 23 M34 50 Q40 51 44 54 M6 67 Q8 72 10 73" fill="none" stroke="#ad765e" stroke-width="1.18"/>'+
 '<path d="M28 -6 Q34 -12 45 -15 L60 -21 M50 20 Q64 17 78 20 M39 49 L53 57 M3 69 Q10 78 13 84" fill="none" stroke="#f3c5a6" stroke-width="2.4"/>'+
 '<path d="M-2 -18 Q1 -20 4 -17 L3 -12 Q0 -10 -3 -12Z M65 -27 Q71 -28 72 -25 Q73 -23 67 -21 L62 -20 L61 -24Z M80 18 Q86 19 86 22 Q85 25 79 25 L76 24 L76 19Z M56 57 Q62 60 62 63 Q61 67 56 65 L51 62 L53 58Z M17 86 Q21 86 24 91 Q23 95 20 94 L16 90Z" fill="#f2c4b1" stroke="#bc876f" stroke-width=".85"/></g>';
 const index='M-42 17 Q-26 4 -14 -8 Q-1 -24 13 -15 Q19 -9 14 -1 Q10 5 5 1 Q2 -2 -1 3 L-8 12 Q-20 25 -34 31Z';
 return '<g transform="scale('+scale+' '+(-scale)+')" stroke="#805f4d" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M-116 53 Q-117 32 -98 20 Q-77 9 -52 14 L-34 19 L-15 13 L25 13 Q38 12 41 22 Q44 30 31 34 L5 38 L29 45 Q40 48 36 57 Q32 64 21 62 L-5 56 L11 69 Q18 74 12 81 Q5 87 -5 82 L-29 65 L-42 75 Q-66 89 -103 72 Z" fill="#cda487"/><path d="M-77 23 Q-63 7 -47 1 L-31 -5 Q-16 -9 -12 -3 Q-9 4 -19 8 L-36 17 L-47 32" fill="#e0b99c"/><path d="'+index+'" fill="#d9ae90"/><path d="M-88 47 Q-69 36 -56 41 M-82 60 Q-63 54 -52 56 M8 35 L18 33 M3 54 L11 57" fill="none" stroke="#a87860" stroke-width="2"/><path d="M-105 50 Q-101 32 -90 27" fill="none" stroke="#edcbb0" stroke-width="2.5"/></g>';
}
export function bridgeLoopMarkup(scale){
 return '<g transform="scale('+scale+' '+(-scale)+')"><path d="M-15 11 Q-9 5 -6 -3 Q-2 -12 6 -10 Q13 -8 12 -2" fill="none" stroke="#805f4d" stroke-width="10" stroke-linecap="round"/><path d="M-15 11 Q-9 5 -6 -3 Q-2 -12 6 -10 Q13 -8 12 -2" fill="none" stroke="#deb598" stroke-width="7" stroke-linecap="round"/></g>';
}
const gripMarkup=scale=>'<g transform="scale('+scale+')" stroke="#805748" stroke-width="2.6" stroke-linejoin="round"><path d="M-48 69 Q-62 56 -60 34 L-55 12 Q-52 -7 -29 -9 L4 -9 Q22 -9 27 7 L31 19 Q33 33 20 39 L10 41 L-3 69Z" fill="#c69b7f"/><path d="M-54 18 Q-45 3 -32 1 L-14 3 Q-5 6 -9 13 Q-12 17 -18 15 L-31 13 L-43 27" fill="#edc7a6"/><g data-grip-fingers><path d="M-38 15 Q-43 12 -43 4 L-42 -12 Q-41 -20 -34 -19 Q-28 -18 -29 -10 L-30 2 L-25 -14 Q-23 -22 -16 -20 Q-10 -18 -12 -10 L-16 5 L-9 -12 Q-6 -19 0 -16 Q6 -13 3 -6 L-2 8 L6 -5 Q10 -11 15 -7 Q19 -3 15 4 L8 17 Q3 25 -10 26 L-24 23Z" fill="#dfb89a"/><path d="M-32 8L-26 12 M-19 10L-14 14 M-6 13L-2 17" fill="none" stroke="#a6745b" stroke-width="1.8"/></g></g>';
export function gripRelease(travelMM,bridgeMM){
 const progress=clamp((travelMM-5)/Math.max(1,bridgeMM-5),0,1);
 return (progress*progress*(3-2*progress))*18;
}
export function mountCueHands(svg,stick,scale){
 const ns='http://www.w3.org/2000/svg',bridge=document.createElementNS(ns,'g'),grip=document.createElementNS(ns,'g'),loop=document.createElementNS(ns,'g');
 for(const el of [bridge,grip,loop]){el.setAttribute('pointer-events','none');el.setAttribute('aria-hidden','true');el.style.display='none';}
 bridge.setAttribute('data-cue-hand','bridge');grip.setAttribute('data-cue-hand','grip');bridge.setAttribute('pointer-events','visiblePainted');
 loop.setAttribute('data-cue-hand','bridge-loop');grip.innerHTML=gripMarkup(scale);
 const fingers=grip.querySelector('[data-grip-fingers]');
 stick.before(bridge);stick.after(loop,grip);
 const tr=(p,a)=>'translate('+p.join(' ')+') rotate('+(a*180/Math.PI)+')';
 let bridgeMM=BRIDGE_MM,closed=false,rail=null,artKey;
 function updateArt(){
  const kind=rail?.kind??(closed?'closed':'open'),key=(rail?.tight?'rail-tight-':rail?'rail-':'')+kind;
  if(key===artKey)return;
  artKey=key;bridge.dataset.bridgeType=kind;bridge.dataset.bridgeSurface=kind==='upper'?'upper':rail?'rail':'cloth';
  bridge.innerHTML=kind==='upper'?upperBridgeTopMarkup(scale):rail?railBridgeHandMarkup(scale,kind,rail.tight):bridgeHandMarkup(scale,closed);
  loop.innerHTML=rail?railBridgeLoopMarkup(scale):bridgeLoopMarkup(scale);
 }
 function setClosed(value){closed=!!value;updateArt();}
 function setRailBridge(value){rail=value;updateArt();bridge.toggleAttribute('data-tight-rail-bridge',!!rail?.tight);if(value)bridge.dataset.bridgeEdge=value.edge;else delete bridge.dataset.bridgeEdge;}
 setClosed(false);
 return {bridge,setClosed,setRailBridge,setBridgeMM(v){bridgeMM=clamp(Number(v)||BRIDGE_MM,150,MAX_BRIDGE_MM);},
 paint(p,a,r,side,travel,visible,showBridge=true,follow=0,flex=0){
  const ok=visible&&p&&[...p,a,r,side,travel].every(Number.isFinite);
  bridge.style.display=ok&&showBridge?'':'none';loop.style.display=ok&&showBridge&&(rail?rail.kind==='closed':closed)?'':'none';grip.style.display=ok?'':'none';if(!ok){delete stick.dataset.cueFlex;return;}
  const effectiveTravel=Math.min(travel,(rail?.maxBackswing==null?bridgeMM:rail.maxBackswing*1000)*scale);
  const h=cueHandPose(p,a,r,side,effectiveTravel,scale,1550,bridgeMM);
  if(follow>0){const x=Math.cos(a)*follow,y=Math.sin(a)*follow;h.tip[0]+=x;h.tip[1]+=y;h.grip[0]+=x;h.grip[1]+=y;}
  const point=rail?.point??h.bridge;
  let handPoint=point;
  if(rail?.fingerPoint){
   // Seat the bridge on the wood, but let its thumb track the shaft even
   // when the shaft crosses the rail at an angle. This is purely visual.
   const origin=cuePose(p,a,r,side),ux=Math.cos(a),uy=Math.sin(a);
   const nx=Math.cos(rail.angle),ny=Math.sin(rail.angle),rim=rail.fingerPoint;
   const t=((rim[0]-origin[0])*nx+(rim[1]-origin[1])*ny)/(ux*nx+uy*ny);
   if(Number.isFinite(t))handPoint=[origin[0]+t*ux,origin[1]+t*uy];
  }
  bridge.setAttribute('transform',tr(handPoint,rail?.angle??a));
  loop.setAttribute('transform',tr(rail?handPoint:point,a));
  grip.setAttribute('transform',tr(h.grip,a));fingers.setAttribute('transform','rotate('+gripRelease(effectiveTravel/scale,bridgeMM)+' -30 16)');
  const swing=flex*.75,pivot=(rail?.setback??bridgeMM)*scale+follow;
  stick.setAttribute('transform',tr(h.tip,a)+(swing?' matrix(1 '+swing+' 0 1 0 '+swing*pivot+')':''));
  if(swing)stick.dataset.cueFlex=String(swing);else delete stick.dataset.cueFlex;
 }};
}

// Positions use the table's SVG units; the metric scale and rendered diameter
// are injected, so this never depends on viewport size or the side-view artwork.
export function aimedBallDistance(striker,target,unitsPerMetre,diameter){
 if(!striker||!target||![...striker,...target,unitsPerMetre,diameter].every(Number.isFinite)||unitsPerMetre<=0||diameter<=0)return null;
 const units=Math.hypot(target[0]-striker[0],target[1]-striker[1]);
 return {centimetres:units/unitsPerMetre*100,diameters:units/diameter};
}
