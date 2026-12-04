// Motor assistance changes the user's input smoothly, not the simulated stroke.
export const POCKET_ASSIST_SPAN=.013; // radians, slightly under one degree
export const POCKET_ASSIST_NEAR_SPAN=.0145;
export const POCKET_ASSIST_NEAR_DISTANCE=.60; // m, start of the intended ball to the pocket
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function easePocketHeading(raw,center,span=POCKET_ASSIST_SPAN,strength=.68){
 const delta=turn(raw-center),t=Math.abs(delta)/span;
 if(!Number.isFinite(t)||t>=1)return turn(raw);
 return turn(center+delta*(1-strength*(1-t)**2));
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
const spanFor=report=>report?.near?POCKET_ASSIST_NEAR_SPAN:POCKET_ASSIST_SPAN;
export function guidedPocketHeading(raw,gesture,report,key){
 if(gesture.anchor?.key!==key)gesture.anchor=null;
 if(report?.key===key){
  // A nominal miss is evidence against the previous anchor, not permission
  // to steer the pointer to a previously successful angle.
  if(!report.pocket)gesture.anchor=null;
  else if(Math.abs(turn(raw-report.heading))<spanFor(report)){
   const was=gesture.anchor;
   if(!was||was.pocket!==report.pocket&&Math.abs(turn(raw-was.heading))>=spanFor(was))
    gesture.anchor=report;
  }
 }
 const anchor=gesture.anchor;
 return anchor?easePocketHeading(raw,anchor.heading,spanFor(anchor),anchor.near?.72:.68):turn(raw);
}
