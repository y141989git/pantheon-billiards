import {strike,strikeAtSpeed,triangleTemplate} from './physics-russian.js?v=155';

// Volodin–Mironova, local file #01: overhead before 26:17.4.
// Coordinates normalized onto OnBill's playable field, not the outer frame.
export const MATCH_BREAK=Object.freeze({
 launchSpeed:5.05, launchRange:[4.9,5.2], beforeRack:[4.6,4.8], afterRack:[1.9,2.2],
 observedHeading:176.5, modelHeading:176.475, modelSide:.345/2, modelVertical:.345*Math.sqrt(3)/2,
 bridgeMM:330, drawMM:325, backswingMs:650, forwardMs:210
});

export function matchBreakSetup(keys,c){
 const ball={id:'cue',x:c.width*490/648,y:c.height*109/326};
 const balls=[ball,...triangleTemplate(keys.filter(k=>k!=='cue'),[c.width*163/648,c.height/2],Math.PI,c)];
 return {family:'Разбой Володина · 26:15',balls,target:balls.at(-1).id,preset:{
  heading:MATCH_BREAK.modelHeading*Math.PI/180,side:MATCH_BREAK.modelSide,vertical:MATCH_BREAK.modelVertical,power:4.5
 }};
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
 return {...plan,from,travel,backMs,holdMs,forwardMs,contactMs,totalMs:contactMs};
}
