import {makeWorld,step,strike,strikeAtSpeed,triangleTemplate} from './physics-russian.js?v=155';

// Volodin–Mironova, local file #01: overhead before 26:17.4.
// Coordinates normalized onto OnBill's playable field, not the outer frame.
export const MATCH_BREAK=Object.freeze({
 launchSpeed:5.05, launchRange:[4.9,5.2], beforeRack:[4.6,4.8], afterRack:[1.9,2.2],
 observedHeading:176.5, modelHeading:176.475, modelSide:.345/2, modelVertical:.345*Math.sqrt(3)/2,
 bridgeMM:330, drawMM:325, backswingMs:650, forwardMs:280
});

export function matchBreakSetup(keys,c){
 const ball={id:'cue',x:c.width*490/648,y:c.height*109/326};
 const balls=[ball,...triangleTemplate(keys.filter(k=>k!=='cue'),[c.width*163/648,c.height/2],Math.PI,c)];
 return {family:'Разбой Володина · 26:15',balls,target:balls.at(-1).id,preset:{
  heading:MATCH_BREAK.modelHeading*Math.PI/180,side:MATCH_BREAK.modelSide,vertical:MATCH_BREAK.modelVertical,power:4.5
 }};
}

// User's training shot, not the outcome in the recording. Rotate the two
// starting positions by 180°; keep the whole rack and strike the far base edge.
export const BREAK_BR_POCKET='BR';
export function lowerRightBreakSetup(keys,c){
 const ref=matchBreakSetup(keys,c);
 const balls=ref.balls.map(({id,x,y})=>({id,x:c.width-x,y:c.height-y}));
 return {family:'Сильный разбой · свояк в №4',balls,target:ref.target,preset:{
  heading:(c.ballSet==='premier-68'?356.915:357)*Math.PI/180,side:.18,vertical:0,power:4.5
 }};
}
// Check the real integrator for the current equipment. Never override a miss.
export function probeLowerRightBreak(spec,c){
 const w=makeWorld(spec.balls,c),{heading,power,vertical,side}=spec.preset;
 const speed=strike(w,'cue',heading,power,vertical,side);
 while(w.running&&w.time<1.2&&!w.balls[0].potted)step(w);
 const events=w.events.filter(e=>e.ids.includes('cue'));
 const contact=events.find(e=>e.kind==='ball'),pot=events.find(e=>e.kind==='pocket');
 return {speed,contact,pot,events};
}

// Nominal shots and archive entries without a measured launch remain unchanged.
export function strikeExecution(world,id,execution){
 const {angle,power,vertical,side,recordedSpeed}=execution;
 return Number.isFinite(recordedSpeed)&&recordedSpeed>0
  ?strikeAtSpeed(world,id,angle,recordedSpeed,vertical,side)
  :strike(world,id,angle,power,vertical,side);
}

export function matchBreakMotion(plan,bridgeMM){
 const travel=Math.min(MATCH_BREAK.drawMM,bridgeMM-5);
 const from=Math.min(plan.from,travel);
 const backMs=MATCH_BREAK.backswingMs,holdMs=100,forwardMs=MATCH_BREAK.forwardMs;
 const contactMs=plan.warmupMs+backMs+holdMs+forwardMs;
 // The pause is illustrative; the side→top camera cut obscures its duration.
 // The 280 ms accelerating forward stroke is fitted for presentation; it
 // does not apply a second impulse or claim a measured peak tip speed.
 return {...plan,from,travel,backMs,holdMs,forwardMs,contactMs,totalMs:contactMs};
}
