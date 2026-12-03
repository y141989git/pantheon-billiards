// A presentation-only camera. It reads the replay's actual event stream and
// does not predict a collision or change the simulated shot.
export const REPLAY_ZOOM_KEY='onbill-replay-zoom-v1';
export function initialReplayZoom(storage){
 try{return storage?.getItem(REPLAY_ZOOM_KEY)!=='off';}catch(_){return true;}
}
export function saveReplayZoom(storage,enabled){
 try{storage?.setItem(REPLAY_ZOOM_KEY,enabled?'on':'off');}catch(_){}
}
const contactHold=.31, pocketHold=.44;
const finitePoint=([x,y]=[])=>Number.isFinite(x)&&Number.isFinite(y);
function location(event,world){
 if(event.kind==='pocket'){
  const p=world.pockets?.find(p=>p.id===event.pocket);
  if(p&&finitePoint([p.x,p.y]))return [p.x,p.y];
 }
 const center=[event.x,event.y];
 return finitePoint(center)?center:null;
}
export function replayZoomCamera(){
 let activeWorld=null,cursor=0,contact=null,pocket=null;
 return (world,review=null,hasDrop=()=>false)=>{
  if(activeWorld!==world||cursor>(world?.events.length??0)){
   activeWorld=world;cursor=0;contact=pocket=null;
  }
  if(!world)return null;
  for(;cursor<world.events.length;cursor++){
   const e=world.events[cursor];
   if(e.kind!=='ball'&&e.kind!=='pocket')continue;
   const center=location(e,world);
   if(!center||!Number.isFinite(e.time))continue;
   if(e.kind==='ball'){
    // Keep one steady view through a rack break's cluster of impacts.
    if(!contact||e.time-contact.time>=contactHold)contact={kind:'contact',center,time:e.time};
   }else pocket={kind:'pocket',center,time:e.time,id:e.ids?.[0]};
  }
  const time=world.time;
  if(pocket&&time>=pocket.time&&(time-pocket.time<=pocketHold||hasDrop(pocket.id)))return pocket;
  if(review&&finitePoint(review.center)){
   const ball=world.balls?.find(b=>b.id===review.id),near=ball&&Math.hypot(ball.x-review.center[0],ball.y-review.center[1])<.43;
   const incident=Number.isFinite(review.time)&&time>=Math.max(0,review.time-.32)&&time<=review.time+.85;
   if(time>=Math.max(0,review.contactTime-.02)&&(incident||near||!world.running))return {kind:'miss',center:review.center};
  }
  return contact&&time>=contact.time&&time-contact.time<=contactHold?contact:null;
 };
}
