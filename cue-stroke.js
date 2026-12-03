// Animation only: the engine still applies its calibrated impulse at tip contact.
export const BRIDGE_MM=250,GRIP_FROM_BUTT_MM=175;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// The slider is the player's baseline. A selected strong stroke moves the visual
// bridge temporarily; it does not change the stored preference or the impulse.
export function manualBridgeMM(value){return clamp(Number(value)||BRIDGE_MM,150,350);}
export function strokeGeometry(power,baseBridge=BRIDGE_MM){
 const force=clamp(Number(power)||0,0,4),manual=manualBridgeMM(baseBridge);
 const strong=force>=3.5,extra=strong?50+80*(force-3.5):0;
 const bridgeMM=manual+extra,normalTravel=clamp(24+48*force,24,198);
 const backswingMM=Math.min(normalTravel+(strong?35+74*(force-3.5):0),bridgeMM-5);
 return {manualBridgeMM:manual,bridgeMM,backswingMM};
}
export function chargeDistance(power,baseBridge=BRIDGE_MM){return strokeGeometry(power,baseBridge).backswingMM;}
export function chargeTravel(power,elapsed,idle=0,baseBridge=BRIDGE_MM){const t=clamp(elapsed/260,0,1);return idle+(chargeDistance(power,baseBridge)-idle)*(.5-.5*Math.cos(Math.PI*t));}
export function strokePlan(power,speed,heldDistance=0,baseBridge=BRIDGE_MM){const travel=chargeDistance(power,baseBridge),from=clamp(Number(heldDistance)||0,0,travel),remain=travel-from;return {travel,from,backMs:remain<1e-8?0:Math.max(85,(210+power*45)*Math.sqrt(remain/travel)),forwardMs:clamp(2.35*travel/Math.max(.3,speed),145,340)};}
export function strokeDistance(plan,elapsed){if(elapsed>=plan.backMs+plan.forwardMs)return 0;if(elapsed<plan.backMs){const t=clamp(elapsed/plan.backMs,0,1);return plan.from+(plan.travel-plan.from)*(.5-.5*Math.cos(Math.PI*t));}const t=clamp((elapsed-plan.backMs)/plan.forwardMs,0,1);return plan.travel*(1-t*t*(.65+.35*t));}
// Top-view cue axis is parallel to the nominal heading and offset by the actual side contact.
export function cuePose(p,angle,r,side,travel=0){const h=Math.max(-.65,Math.min(.65,side)),gap=r*Math.sqrt(1-h*h)+Math.max(0,travel),ux=Math.cos(angle),uy=Math.sin(angle);return [p[0]-ux*gap-uy*r*h,p[1]-uy*gap+ux*r*h];}

export function cueHandPose(p,angle,r,side,travel,scale,cueLengthMM=1550,bridgeMM=BRIDGE_MM){const tip=cuePose(p,angle,r,side,travel),contact=cuePose(p,angle,r,side),ux=Math.cos(angle),uy=Math.sin(angle),bridge=bridgeMM*scale,grip=(cueLengthMM-GRIP_FROM_BUTT_MM)*scale;return {tip,bridge:[contact[0]-ux*bridge,contact[1]-uy*bridge],grip:[tip[0]-ux*grip,tip[1]-uy*grip]};}
// Left open bridge: groove at local origin, cue points along +x; palm lies on negative local y. All geometry in millimetres.
export function bridgeHandMarkup(scale){return '<g transform="scale('+scale+' '+(-scale)+')" stroke="#805f4d" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M-118 75 Q-129 63 -117 45 L-96 24 Q-83 10 -61 12 L-38 16 Q-24 4 -5 -7 Q7 -13 13 -5 Q18 3 7 11 L-16 28 L38 18 Q51 16 54 25 Q57 34 44 39 L-10 51 L36 47 Q49 46 50 56 Q49 64 37 67 L-11 72 L18 74 Q30 76 28 85 Q26 92 13 92 L-46 91 Q-76 102 -104 86 Z" fill="#cda487"/><path d="M-73 23 Q-55 5 -35 1 Q-17 -4 -9 4 Q-4 11 -14 17 L-34 23 L-45 40" fill="#e0b99c"/><path d="M-95 58 Q-73 47 -52 50 M-82 73 Q-61 63 -44 66 M-5 49 L8 46 M-8 71 L5 70" fill="none" stroke="#a87860" stroke-width="2"/><path d="M-103 42 Q-92 25 -77 21" fill="none" stroke="#edcbb0" stroke-width="2.5"/></g>';}
// Schematic top-view hands; dimensions in millimetres, no hit-testing or physics.
export function mountCueHands(svg,stick,scale){const ns='http://www.w3.org/2000/svg',bridge=document.createElementNS(ns,'g'),grip=document.createElementNS(ns,'g');for(const el of [bridge,grip]){el.setAttribute('pointer-events','none');el.setAttribute('aria-hidden','true');el.style.display='none';}bridge.setAttribute('data-cue-hand','bridge');grip.setAttribute('data-cue-hand','grip');bridge.innerHTML=bridgeHandMarkup(scale);grip.innerHTML='<g transform="scale('+scale+')" stroke="#805748" stroke-width="3" stroke-linejoin="round"><path d="M-49 79 Q-66 68 -63 48 L-55 7 Q-51 -19 -30 -24 L-2 -24 Q15 -24 24 -10 L30 11 Q29 24 17 28 L6 26 Q13 38 7 48 L-2 61 L-5 79Z" fill="#c69b7f"/><path d="M-46 -7 Q-41 -25 -23 -25 L8 -24 Q20 -22 22 -12 Q23 -2 10 1 L-17 2" fill="#dfb89a"/><path d="M-38 9Q-18 3 3 9 M-38 23Q-15 16 7 22 M-34 38Q-14 31 5 37" fill="none" stroke="#9f725d" stroke-width="2.5"/></g>';stick.before(bridge);stick.after(grip);const tr=(p,a)=>'translate('+p.join(' ')+') rotate('+(a*180/Math.PI)+')';let bridgeMM=BRIDGE_MM;return {setBridgeMM(v){bridgeMM=clamp(Number(v)||BRIDGE_MM,150,440);},paint(p,a,r,side,travel,visible,showBridge=true,follow=0){const ok=visible&&p&&[...p,a,r,side,travel].every(Number.isFinite);bridge.style.display=ok&&showBridge?'':'none';grip.style.display=ok?'':'none';if(!ok)return;const h=cueHandPose(p,a,r,side,Math.min(travel,bridgeMM*scale),scale,1550,bridgeMM);if(follow>0){const x=Math.cos(a)*follow,y=Math.sin(a)*follow;h.tip[0]+=x;h.tip[1]+=y;h.grip[0]+=x;h.grip[1]+=y;}bridge.setAttribute('transform',tr(h.bridge,a));grip.setAttribute('transform',tr(h.grip,a));stick.setAttribute('transform',tr(h.tip,a));}};}

// Positions use the table's SVG units; the metric scale and rendered diameter
// are injected, so this never depends on viewport size or the side-view artwork.
export function aimedBallDistance(striker,target,unitsPerMetre,diameter){
 if(!striker||!target||![...striker,...target,unitsPerMetre,diameter].every(Number.isFinite)||unitsPerMetre<=0||diameter<=0)return null;
 const units=Math.hypot(target[0]-striker[0],target[1]-striker[1]);
 return {centimetres:units/unitsPerMetre*100,diameters:units/diameter};
}
