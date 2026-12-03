import {MAX_POWER} from './physics-russian.js?v=153';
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
export function chargeDistance(power,baseBridge=BRIDGE_MM){return strokeGeometry(power,baseBridge).backswingMM;}
export function chargeTravel(power,elapsed,idle=0,baseBridge=BRIDGE_MM){const t=clamp(elapsed/(260+90*Math.max(0,power-3.5)),0,1);return idle+(chargeDistance(power,baseBridge)-idle)*(.5-.5*Math.cos(Math.PI*t));}
export function strokePlan(power,speed,heldDistance=0,baseBridge=BRIDGE_MM){const travel=chargeDistance(power,baseBridge),from=clamp(Number(heldDistance)||0,0,travel),remain=travel-from;return {travel,from,backMs:remain<1e-8?0:Math.max(85,(210+power*45)*Math.sqrt(remain/travel)),forwardMs:clamp(2.35*travel/Math.max(.3,speed),145,340)};}
export function strokeDistance(plan,elapsed){if(elapsed>=plan.backMs+plan.forwardMs)return 0;if(elapsed<plan.backMs){const t=clamp(elapsed/plan.backMs,0,1);return plan.from+(plan.travel-plan.from)*(.5-.5*Math.cos(Math.PI*t));}const t=clamp((elapsed-plan.backMs)/plan.forwardMs,0,1);return plan.travel*(1-t*t*(.65+.35*t));}
// Prepared automatic presentation, in millimetres and milliseconds. Physics
// still commits at contact. Real gestures and preloaded releases retain their
// own motion and should not receive these practice strokes.
export function preparedStrokePlan(force,actualLaunchSpeed,gap=5,bridgeMM=BRIDGE_MM){
 const power=clamp(Number(force)||0,0,MAX_POWER);
 const speed=Number.isFinite(actualLaunchSpeed)?Math.max(.3,actualLaunchSpeed):.3;
 const travel=chargeDistance(power,bridgeMM);
 const from=clamp(Number.isFinite(gap)?gap:5,1,travel);
 const preload=strokePlan(power,speed,from,bridgeMM);
 const featherDistanceMM=travel-from>=10?10:-Math.min(10,from-1);
 const featherMs=150,warmupMs=2*featherMs;
 const excess=Math.max(0,power-3.5);
 const backMs=preload.backMs?preload.backMs+155*excess:0,forwardMs=preload.forwardMs/(1+.22*excess);
 const holdMs=power>=3.5?100+130*excess:12;
 const contactMs=warmupMs+backMs+holdMs+forwardMs;
 return {from,travel,featherDistanceMM,featherMs,warmupMs,backMs,holdMs,forwardMs,contactMs,totalMs:contactMs};
}
export function preparedStrokeAt(plan,tMs){
 const t=Math.max(0,Number(tMs)||0);
 if(t>=plan.contactMs)return 0;
 if(t<plan.warmupMs){
  const cycle=(t%plan.featherMs)/plan.featherMs;
  return plan.from+plan.featherDistanceMM*(.5-.5*Math.cos(2*Math.PI*cycle));
 }
 const afterWarmup=t-plan.warmupMs;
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
 if(!closed)return '<g transform="scale('+scale+' '+(-scale)+')" stroke="#775746" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">'+
 // A low wrist and five splayed digits; the two upper ridges leave the
 // cuing channel at local y=0. The shaft is painted over this hand.
 '<path d="M-94 78 C-83 70 -80 62 -73 53 C-65 41 -56 31 -44 24 L-21 11 Q-11 5 -8 -4 L-7 -19 Q-8 -29 -2 -30 Q4 -30 5 -22 L8 -7 Q10 -2 14 -2 Q20 -8 22 -17 L29 -35 Q32 -44 38 -42 Q45 -40 43 -33 L36 -13 Q34 -2 27 9 Q39 4 50 4 L69 7 Q78 8 77 14 Q76 21 68 21 L47 18 Q38 20 32 26 Q43 30 53 36 L67 46 Q73 51 69 56 Q65 62 57 57 L46 49 Q36 44 28 44 Q30 51 39 61 L44 71 Q48 78 42 81 Q36 83 32 76 L22 64 Q15 57 7 59 C-5 67 -20 74 -31 81 L-54 101 Q-76 99 -94 78Z" fill="#cfa286"/>'+
 '<path d="M-84 78 Q-68 65 -55 48 Q-42 33 -21 21 Q-4 12 0 -2 L5 1 Q2 18 -11 25 Q-32 35 -44 50 Q-58 69 -72 84" fill="#e2b99b" stroke="none"/>'+
 '<path d="M-51 67 Q-36 48 -19 43 M-36 70 Q-26 59 -13 57 M15 13 Q20 10 24 6 M17 31 Q20 28 25 27 M13 46 Q17 47 23 49" fill="none" stroke="#a6755a" stroke-width="1.8"/>'+
 '<path d="M32 -36 Q36 -40 39 -37 M68 12 L72 13 M60 49 L65 53 M34 69 L39 75" fill="none" stroke="#efc8a9" stroke-width="2.6"/></g>';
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
 loop.setAttribute('data-cue-hand','bridge-loop');loop.innerHTML=bridgeLoopMarkup(scale);grip.innerHTML=gripMarkup(scale);
 const fingers=grip.querySelector('[data-grip-fingers]');
 stick.before(bridge);stick.after(loop,grip);
 const tr=(p,a)=>'translate('+p.join(' ')+') rotate('+(a*180/Math.PI)+')';
 let bridgeMM=BRIDGE_MM,closed=false;
 function setClosed(value){closed=!!value;bridge.dataset.bridgeType=closed?'closed':'open';bridge.innerHTML=bridgeHandMarkup(scale,closed);}
 setClosed(false);
 return {bridge,setClosed,setBridgeMM(v){bridgeMM=clamp(Number(v)||BRIDGE_MM,150,MAX_BRIDGE_MM);},
 paint(p,a,r,side,travel,visible,showBridge=true,follow=0,flex=0){
  const ok=visible&&p&&[...p,a,r,side,travel].every(Number.isFinite);
  bridge.style.display=ok&&showBridge?'':'none';loop.style.display=ok&&showBridge&&closed?'':'none';grip.style.display=ok?'':'none';if(!ok){delete stick.dataset.cueFlex;return;}
  const h=cueHandPose(p,a,r,side,Math.min(travel,bridgeMM*scale),scale,1550,bridgeMM);
  if(follow>0){const x=Math.cos(a)*follow,y=Math.sin(a)*follow;h.tip[0]+=x;h.tip[1]+=y;h.grip[0]+=x;h.grip[1]+=y;}
  const pose=tr(h.bridge,a);bridge.setAttribute('transform',pose);loop.setAttribute('transform',pose);
  grip.setAttribute('transform',tr(h.grip,a));fingers.setAttribute('transform','rotate('+gripRelease(travel/scale,bridgeMM)+' -30 16)');
  const swing=flex*.75,pivot=bridgeMM*scale+follow;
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
