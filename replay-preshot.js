import {matchBreakMotion} from './break-2615.js?v=158';
import {strokePlan,strokeDistance,preparedStrokePlan,preparedStrokeAt,strokeGeometry} from './cue-stroke.js?v=279';

// Presentation time is separate from the 1 ms physics clock. Manual replays
// reconstruct a smooth cue action; the stored execution is still applied once.
export function createReplayPreshot({power,speed,gap=5,bridgeMM,maxTravel=Infinity,series=false,rate=1,matchBreak=false,bridgePauseMs=0}){
 const plan=strokePlan(power,speed,0,bridgeMM,maxTravel);
 plan.from=Math.max(0,Math.min(gap,plan.travel));
 const hold=(series?255:420);
 const ease=series?.85:Math.min(1.35,1+.35*(1-rate));
 const special=matchBreak?matchBreakMotion(preparedStrokePlan(power,speed,gap,bridgeMM,maxTravel),Math.min(maxTravel,strokeGeometry(power,bridgeMM).bridgeMM)):bridgePauseMs>0?preparedStrokePlan(power,speed,gap,bridgeMM,maxTravel,bridgePauseMs):null;
 const duration=hold+(special?.contactMs??plan.backMs+plan.forwardMs)*ease;
 let elapsed=0,last=null;
 return {
  duration, get gap(){return elapsed<hold?(special?.from??plan.from):special?preparedStrokeAt(special,(elapsed-hold)/ease):strokeDistance(plan,(elapsed-hold)/ease);},
  get ready(){return elapsed>=duration;}, get elapsed(){return elapsed;},
  seek(ms){elapsed=Math.min(duration,Math.max(0,ms));last=null;},
  advance(now,manual=0){
   elapsed=Math.min(duration,elapsed+(manual>0?manual:last===null?0:Math.max(0,Math.min(75,now-last))));
   last=now;
   return elapsed>=duration;
  },
  pause(){last=null;}
 };
}
