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

// Use only the first straight leg off the object. A deep or distant
// cut can miss the nominal corner by more than half the home zone, but
// the rim-adjacent corridor still produces only a candidate, not a pot.
export function inferEnterPocket(object,ghost,bounds,middleHint=null,variantHint=false){
 if(!object||!ghost)return null;
 const [x,y]=object,dx=x-ghost[0],dy=y-ghost[1];
 if(Math.hypot(dx,dy)<=1e-8)return null;
 const {x:left,y:top,w,h}=bounds,right=left+w,bottom=top+h;
 const tx=Math.abs(dx)>1e-8?((dx<0?left:right)-x)/dx:Infinity;
 const ty=Math.abs(dy)>1e-8?((dy<0?top:bottom)-y)/dy:Infinity;
 const shortCorridor=w*5/32,longCorridor=w*(variantHint?.26:1/8);
 if(tx>=0&&tx<=ty){
  const at=y+tx*dy,edge=dx<0?'L':'R';
  if(at-top<=shortCorridor)return 'T'+edge;
  if(bottom-at<=shortCorridor)return 'B'+edge;
 }else if(ty>=0&&ty<tx){
  const at=x+ty*dx,edge=dy<0?'T':'B';
  if(at-left<=longCorridor)return edge+'L';
  if(right-at<=longCorridor)return edge+'R';
  if(middleHint===edge+'M')return edge+'M';
 }
 return null;
}

// Slow the control as its object ray approaches a physical mouth. The
// runway straddles both lips: it does not select a winning angle or outcome.
export function pocketMouthBrake(origin,direction,pockets,radius){
 const n=Math.hypot(...direction);
 if(!(n>1e-10)||!(radius>0))return 1;
 const [ux,uy]=direction.map(v=>v/n);
 let factor=1;
 for(const p of pockets){
  const [x,y]=[origin[0]-p.x,origin[1]-p.y],forward=ux*p.nx+uy*p.ny;
  const depth=x*p.nx+y*p.ny;
  if(forward<=.06||depth>=0)continue;
  const distance=-depth/forward;
  if(distance<radius*.15||distance>4.5)continue;
  const across=Math.abs((x+ux*distance)*p.tx+(y+uy*distance)*p.ty);
  const lip=Math.max(.006,p.m-radius*.67);
  const t=Math.max(0,Math.min(1,(across-lip)/Math.max(.025,radius*1.35)));
  factor=Math.min(factor,1-.86*(1-t*t*(3-2*t)));
 }
 return factor;
}

// Treat a tap or an animation frame as a distance budget. Sampling the
// interval prevents a larger tap from skipping a narrow throat entirely.
export function brakeKeyboardPocketStep(from,to,factorAt){
 const delta=turn(to-from),distance=Math.abs(delta);
 if(distance<1e-9)return turn(to);
 const n=Math.min(192,Math.max(1,Math.ceil(distance/.00035))),inc=delta/n;
 let remaining=distance;
 for(let i=0;i<n;i++){
  const factor=factorAt(from+(i+.5)*inc),cost=Math.abs(inc)/Math.max(.12,Math.min(1,Number.isFinite(factor)?factor:1));
  if(cost>remaining)return turn(from+inc*(i+remaining/cost));
  remaining-=cost;
 }
 return turn(to);
}

export function pocketEntryLabel(hit){
 if(!hit)return '';
 const relation=hit.jawContact?.relation;
 if(relation==='near')return 'Через ближнюю губку';
 if(relation==='far')return 'Через дальнюю губку';
 if(hit.entry==='jaw')return 'С касанием губки';
 return hit.iron?'Под железо, без губок':'Чистый вход';
}
