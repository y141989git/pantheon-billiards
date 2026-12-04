// Motor assistance changes the user's input smoothly, not the simulated stroke.
export const POCKET_ASSIST_SPAN=.012; // radians, slightly under one degree
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function easePocketHeading(raw,center,span=POCKET_ASSIST_SPAN){
 const delta=turn(raw-center),t=Math.abs(delta)/span;
 if(!Number.isFinite(t)||t>=1)return turn(raw);
 return turn(center+delta*(1-.63*(1-t)**2));
}
export function relevantPocketPots(hits,striker,firstContact){
 const relevant=new Map();
 for(const hit of hits??[]){
  if(!hit?.pocket||!hit.id||hit.id!==striker&&hit.id!==firstContact||relevant.has(hit.id))continue;
  relevant.set(hit.id,hit);
 }
 return relevant;
}
// One anchor per pocket per gesture. Frequent worker results must not walk a
// detent along with the player's pointer and defeat the smooth exit.
export function guidedPocketHeading(raw,gesture,report,key){
 if(gesture.anchor?.key!==key)gesture.anchor=null;
 if(report?.key===key&&Math.abs(turn(raw-report.heading))<POCKET_ASSIST_SPAN){
  const was=gesture.anchor;
  if(!was||was.pocket!==report.pocket&&Math.abs(turn(raw-was.heading))>=POCKET_ASSIST_SPAN)
   gesture.anchor=report;
 }
 return gesture.anchor?easePocketHeading(raw,gesture.anchor.heading):turn(raw);
}
