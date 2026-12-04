// A presentation-only camera. It reads the replay's actual event stream and
// does not predict a collision or change the simulated shot.
export const REPLAY_ZOOM_KEY='onbill-replay-zoom-v1';
export function initialReplayZoom(storage){
 try{return storage?.getItem(REPLAY_ZOOM_KEY)!=='off';}catch(_){return true;}
}
export function saveReplayZoom(storage,enabled){
 try{storage?.setItem(REPLAY_ZOOM_KEY,enabled?'on':'off');}catch(_){}
}
const contactHold=.31,pocketHold=.44,jawHold=.62,maxNearDistance=.29;
const finitePoint=([x,y]=[])=>Number.isFinite(x)&&Number.isFinite(y);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const idOf=e=>e.ids?.[0],pos=e=>[e.x,e.y],mouth=p=>[p.x,p.y];
const lookup=(world,id)=>world.pockets?.find(p=>p.id===id);
const eventPocket=(e,world)=>{
 const p=lookup(world,e.pocket);
 return p&&finitePoint(mouth(p))&&(e.kind==='pocket'||finitePoint(pos(e))&&dist(pos(e),mouth(p))<=.22)?p:null;
};
function nearbyImpact(event,id,center){
 if(event.kind!=='ball'||!event.ids?.includes(id)||!finitePoint(pos(event))||dist(pos(event),center)>maxNearDistance)return null;
 const centers=event.ids.map(k=>event.centers?.[k]).filter(finitePoint);
 return {time:event.time,points:[pos(event),...centers]};
}
function pointsTowardPocket(position,velocity,p,radius,extent){
 if(!finitePoint(position)||!Number.isFinite(velocity?.vx)||!Number.isFinite(velocity?.vy))return false;
 const [dx,dy]=[p.x-position[0],p.y-position[1]],distance=Math.hypot(dx,dy),speed=Math.hypot(velocity.vx,velocity.vy);
 if(distance>extent||speed<.055||distance<1e-9)return false;
 return dx*velocity.vx+dy*velocity.vy>0&&Math.abs(dx*velocity.vy-dy*velocity.vx)/speed<=Math.max(p.m??0,2.1*radius);
}
function orderBall(e,shot){
 if(shot?.goalPocket===e.pocket&&shot.goalTarget&&idOf(e)===(shot.goalKind==='self'?shot.striker:shot.goalTarget))return 0;
 return idOf(e)===shot?.target?1:idOf(e)===shot?.striker?3:2;
}
function plannedRoute(events,world,review,shot,required=null){
 const valid=events.filter(e=>(e.kind==='pocket'||e.kind==='jaw')&&Number.isFinite(e.time)&&eventPocket(e,world)
  &&(!required||e.pocket===required.pocket&&idOf(e)===required.id));

 const pots=valid.filter(e=>e.kind==='pocket').sort((a,b)=>orderBall(a,shot)-orderBall(b,shot)||a.time-b.time);
 // Prefer the reviewed target when a different ball fell by chance.
 const reviewedJaw=review&&valid.find(e=>e.kind==='jaw'&&idOf(e)===review.id&&e.pocket===review.pocket);
 const terminal=(review&&(!pots[0]||idOf(pots[0])!==review.id)?reviewedJaw:null)??pots[0]
  ??valid.filter(e=>e.kind==='jaw').sort((a,b)=>orderBall(a,shot)-orderBall(b,shot)||a.time-b.time)[0];
 if(!terminal)return null;
 const id=idOf(terminal),p=eventPocket(terminal,world),center=mouth(p);
 const jaws=valid.filter(e=>e.kind==='jaw'&&idOf(e)===id&&e.pocket===p.id&&e.time>=terminal.time-.85&&e.time<=terminal.time+(terminal.kind==='jaw'?.50:0));
 const firstJaw=jaws[0]?.time??Infinity,lastJaw=jaws.at(-1)?.time??-Infinity;
 const near=events.filter(e=>Number.isFinite(e.time)&&e.time<=Math.min(firstJaw,terminal.time)&&e.time>=terminal.time-2.20)
  .map(e=>nearbyImpact(e,id,center)).findLast(Boolean);
 const start=Math.min(terminal.time-(terminal.kind==='pocket'?.32:.20),firstJaw-.17,near?.time??Infinity);
 const end=Math.max(terminal.time+(terminal.kind==='pocket'?pocketHold:jawHold),lastJaw+jawHold);
 return {id,pocket:p.id,center,near,start,end,jaws,terminal};
}
function routeFocus(route,time,dropping){
 if(time<Math.max(0,route.start)||time>route.end&&!dropping)return null;
 const {near,terminal,jaws}=route;
 const potted=terminal.kind==='pocket'&&time>=terminal.time;
 const jawReached=jaws.some(e=>time>=e.time);
 const kind=potted?'pocket':jawReached?'jaw':near&&time>=near.time&&time<=near.time+.20?'near-contact':'approach';
 return {kind,center:route.center,points:near?.points??[],time:terminal.time,id:route.id,pocket:route.pocket};
}
// Aim the lens at the mouth, shifting only enough to include both contact
// centers when the same fixed 2× crop can fit them. Small/phone crops keep
// the mouth centered if there simply isn't room for the full collision.
export function replayZoomCenter(focus,width,height,radius){
 if(!focus.points?.length)return focus.center;
 return focus.center.map((v,i)=>{
  const points=[v,...focus.points.map(p=>p[i])];
  const half=(i?height:width)/2-radius*1.17;
  const lo=Math.max(...points)-half,hi=Math.min(...points)+half;
  return lo<=hi?Math.max(lo,Math.min(hi,v)):v;
 });
}
export function replayZoomCamera(){
 let activeWorld=null,cursor=0,contact=null,local=null,jaw=null,pocket=null,plan=null,hasTrace=false,nearImpacts=[];
 return (world,review=null,hasDrop=()=>false,{events=null,shot=null,required=null}={})=>{
  if(activeWorld!==world||cursor>(world?.events.length??0)){
   activeWorld=world;cursor=0;contact=local=jaw=pocket=null;nearImpacts=[];
   hasTrace=Array.isArray(events);plan=hasTrace&&world?plannedRoute(events,world,review,shot,required):null;
  }
  if(!world)return null;
  const time=world.time;
  if(plan){
   // Prior live shot supplied the exact engine event track. By keeping this
   // one scene, remote cue and unrelated balls cannot pull the lens away.
   const drop=plan.terminal.kind==='pocket'&&time>=plan.terminal.time&&hasDrop(plan.id);
   return routeFocus(plan,time,drop);
  }
  const radius=world.c?.radius??.0335;
  for(;cursor<world.events.length;cursor++){
   const e=world.events[cursor];
   if(!Number.isFinite(e.time))continue;
   if(e.kind==='ball'&&finitePoint(pos(e))){
    if(!contact||e.time-contact.time>=contactHold)contact={kind:'contact',center:pos(e),time:e.time};
    // A historical shot without a prior event track still starts near a
    // pocket only from a real local collision and its measured exit vector.
    for(const p of world.pockets??[])for(const id of e.ids??[]){
     const center=mouth(p),near=nearbyImpact(e,id,center);
     if(!near)continue;
     nearImpacts.push({id,pocket:p.id,near});
     if(pointsTowardPocket(e.centers?.[id]??pos(e),e.after?.[id],p,radius,maxNearDistance)){
      local={kind:'near-contact',center,points:near.points,time:e.time,id,pocket:p.id};
     }
    }
    continue;
   }
   if(e.kind!=='jaw'&&e.kind!=='pocket')continue;
   const p=eventPocket(e,world);if(!p)continue;
   const id=idOf(e);if(required&&(p.id!==required.pocket||id!==required.id))continue;
   const previous=nearImpacts.findLast(x=>x.id===id&&x.pocket===p.id&&e.time-x.near.time<=2.20);
   const focus={kind:e.kind,center:mouth(p),points:previous?.near.points??[],time:e.time,id,pocket:p.id};
   if(e.kind==='jaw')jaw=focus;else pocket=focus;
  }
  if(pocket&&time>=pocket.time&&(time-pocket.time<=pocketHold||hasDrop(pocket.id)))return pocket;
  if(jaw&&time>=jaw.time&&time-jaw.time<=jawHold)return jaw;
  if(local&&time>=local.time&&time-local.time<=contactHold)return local;
  if(review&&finitePoint(review.center)){
   const ball=world.balls?.find(b=>b.id===review.id),near=ball&&dist([ball.x,ball.y],review.center)<.43;
   const incident=Number.isFinite(review.time)&&time>=Math.max(0,review.time-.32)&&time<=review.time+.85;
   if(time>=Math.max(0,review.contactTime-.02)&&(incident||near||!world.running))return {kind:'miss',center:review.center};
  }
  if(!hasTrace){
   // An ordinary replay loaded from history has no finished track. Follow
   // the real approaching ball near a mouth, rather than cutting to a
   // speculative distant collision before we know where the play goes.
   let best=null,gap=Infinity;
   for(const p of world.pockets??[])for(const b of world.balls??[]){
    if(required&&(p.id!==required.pocket||b.id!==required.id))continue;
    const center=mouth(p),position=[b.x,b.y],d=dist(center,position);
    if(b.potted||d>=gap||!pointsTowardPocket(position,b,p,radius,.19))continue;
    const prior=nearImpacts.findLast(x=>x.id===b.id&&x.pocket===p.id&&time-x.near.time<=2.20);
    best={kind:'approach',center,points:prior?.near.points??[],time,id:b.id,pocket:p.id};gap=d;
   }
   if(best)return best;
   return null;
  }
  return contact&&time>=contact.time&&time-contact.time<=contactHold?contact:null;
 };
}

// A prior completed run or a saved shot stores only this small scene marker.
export const CONTACT_LEAD=.25, CONTACT_FREEZE_MS=720;
export const CONTACT_SPARK_MS=520;
// This small shift is drawing-only: the solver separates overlapping spheres
// within its last integration step. Keep a previously stationary target at
// its exact display centre, and translate both touching balls as one pair.
export function pinnedContactFrame(marker,anchor,radius){
 const point=marker.centers?.[anchor?.id];
 if(!point||!anchor.point||!(Number.isFinite(marker.targetSpeed)&&marker.targetSpeed<.005)||dist(point,anchor.point)>radius*.35)return marker;
 const dx=anchor.point[0]-point[0],dy=anchor.point[1]-point[1];
 const shift=([x,y])=>[x+dx,y+dy];
 return {...marker,center:shift(marker.center),centers:Object.fromEntries(Object.entries(marker.centers).map(([id,p])=>[id,shift(p)]))};
}

export function firstReplayImpact(events,striker,radius=.0335,start=0,radii=null){
 for(let i=start;i<(events?.length??0);i++){
  const e=events[i];
  if(e.kind!=='ball'||!Number.isFinite(e.time)||!finitePoint(pos(e)))continue;
  const ids=e.ids??[];
  if(striker&&ids.length&&!ids.includes(striker))continue;
  const target=ids.find(id=>id!==striker),a=e.centers?.[striker],b=e.centers?.[target],v=e.before?.[striker];
  const speed=v&&Math.hypot(v.vx,v.vy),touch=(radii?.[striker]??radius)+(radii?.[target]??radius);
  const fraction=finitePoint(a)&&finitePoint(b)&&speed>.01&&touch>0?
   Math.max(0,1-Math.abs(v.vx*(b[1]-a[1])-v.vy*(b[0]-a[0]))/(speed*touch)):null;
  const centers=Object.fromEntries(ids.filter(id=>finitePoint(e.centers?.[id])).map(id=>[id,[...e.centers[id]]]));
  return {kind:'contact',center:pos(e),points:Object.values(centers),centers,time:e.time,
   target,targetSpeed:e.before?.[target]?Math.hypot(e.before[target].vx,e.before[target].vy):null,
   percent:fraction===null?null:Math.round(fraction*100)};
 }
 return null;
}

// Each pane follows the same replay clock. Look ahead only in known actual
// events from this shot (never use the aim guide as a collision measurement).
export function replayZoomCameras(){
 let activeWorld=null,impact=null,planned=null,cursor=0;
 const pocketCamera=replayZoomCamera();
 const empty={contact:null,pocket:null};
 return (world,review=null,hasDrop=()=>false,options={})=>{
  if(activeWorld!==world||cursor>(world?.events.length??0)){
   activeWorld=world;impact=null;planned=null;cursor=0;pocketCamera(null);
   if(world)planned=options.firstContact??firstReplayImpact(options.events,options.shot?.striker,world.c?.radius,0,options.radii);
  }
  if(!world)return empty;
  const shot=options.shot;
  if(!impact&&cursor<world.events.length){
   impact=firstReplayImpact(world.events,shot?.striker,world.c?.radius,cursor,options.radii);
   cursor=world.events.length;
  }
  const time=world.time;
  const approaching=!impact&&planned&&time<planned.time&&time>=Math.max(0,planned.time-CONTACT_LEAD);
  const called=shot?.intent?.pocket?shot.intent:shot?.goalPocket?{pocket:shot.goalPocket,ball:shot.goalKind==='self'?shot.striker:shot.goalTarget}:null;
  const required=options.required??(called?.ball?{id:called.ball,pocket:called.pocket}:null);
  const p=pocketCamera(world,review,hasDrop,{...options,required});
  return {
   contact:approaching?{...planned,kind:'contact-approach'}:
    impact&&time>=impact.time&&time-impact.time<=.48?impact:null,
   pocket:p&&p.kind!=='contact'&&p.kind!=='miss'&&(!required||p.pocket===required.pocket&&p.id===required.id)?{...p,points:[]}:null,
  };
 };
}

// Work in the board's unrotated CSS-pixel coordinates. Keep the two panes in
// disjoint lanes; prefer nearby central slots that don't lie over play.
export function positionReplayLenses(width,height,panes,obstacles=[],previous={}){
 const margin=6,mid=width/2,gap=5;
 const cueOverlap=(a,b,x,y,w,h,r)=>{
  let low=0,high=1;
  for(const [u,v,min,max] of [[a.x,b.x,x-r,x+w+r],[a.y,b.y,y-r,y+h+r]]){
   const d=v-u;
   if(Math.abs(d)<1e-8){if(u<min||u>max)return false;continue;}
   const l=(min-u)/d,h=(max-u)/d;
   low=Math.max(low,Math.min(l,h));high=Math.min(high,Math.max(l,h));
   if(high<low)return false;
  }
  return true;
 };
 const obstacleCost=(x,y,w,h)=>obstacles.reduce((sum,o)=>{
  if(o.a&&o.b)return sum+(cueOverlap(o.a,o.b,x,y,w,h,o.r)?o.weight??1:0);
  const dx=Math.max(x-o.x,0,o.x-x-w),dy=Math.max(y-o.y,0,o.y-y-h);
  const overlap=Math.max(0,1-Math.hypot(dx,dy)/o.r);
  return sum+overlap*(o.weight??1);
 },0);
 const result={};
 for(const [role,pane] of Object.entries(panes)){
  if(!pane.width||!pane.height)continue;
  const w=pane.width,h=pane.height;
  const sides=panes.contact&&panes.pocket?(role==='contact'?[0]:[1]):[0,1];
  const maxY=Math.max(margin,height-h-margin);
  let best=null,score=Infinity,old=previous[role];
  for(const side of sides){
   const minX=side?mid+gap:margin,maxX=Math.max(minX,(side?width-margin:mid-gap)-w);
   const prefer=role==='contact'?0:1;
   const xs=[.5,.06,.94].map(t=>minX+(maxX-minX)*t),ys=new Set([.48,.24,.72,0,1].map(t=>margin+(maxY-margin)*t));
   for(const o of obstacles){
    const ymin=o.a&&o.b?Math.min(o.a.y,o.b.y):o.y,ymax=o.a&&o.b?Math.max(o.a.y,o.b.y):o.y;
    for(const edge of [ymin-o.r-h-2,ymax+o.r+2])if(edge>=margin&&edge<=maxY)ys.add(edge);
   }
   if(old&&old.x>=minX-.1&&old.x<=maxX+.1&&old.y>=margin-.1&&old.y<=maxY+.1){xs.push(old.x);ys.add(old.y);}
   for(const x of xs)for(const y of ys){
    const ux=Math.abs((y+h/2)/height-.49);
    const keep=old&&Math.abs(old.x-x)<.5&&Math.abs(old.y-y)<.5?.22:0;
    const value=obstacleCost(x,y,w,h)*10+ux+(side===prefer?0:.24)-keep;
    if(value<score){score=value;best={x,y};}
   }
  }
  if(best)result[role]=best;
 }
 return result;
}

// Pick a decisive event from the *completed live* shot, never turn the first
// rebound into a verdict. In particular, a later pot wins over its earlier jaw.
export function replayPocketResolution(finished,shot,review=null){
 if(!finished||finished.running||finished.termination!=='rest')return null;
 const es=(finished.events??[]).filter(e=>Number.isFinite(e.time)&&idOf(e));
 const explicit=shot?.intent?.ball&&shot.intent.pocket?{id:shot.intent.ball,pocket:shot.intent.pocket}
   :shot?.goalPocket&&shot.goalTarget?{id:shot.goalKind==='self'?shot.striker:shot.goalTarget,pocket:shot.goalPocket}:null;
 const inferred=shot?.reviewIntent;
 const goal=explicit??(review?.id&&review.pocket?{id:review.id,pocket:review.pocket}:null)
   ??(inferred?.ball&&inferred.pocket?{id:inferred.ball,pocket:inferred.pocket}:null);
 const relevant=e=>goal?idOf(e)===goal.id:idOf(e)===shot?.target||idOf(e)===shot?.striker;
 const result=(e,p,kind=e.kind)=>({kind,pocket:p.id,id:idOf(e),time:e.time,center:mouth(p),points:[]});
 const reviewedPocket=lookup(finished,review?.pocket);
 if(reviewedPocket&&review?.kind==='near'&&Number.isFinite(review.time))
  return {kind:'near',pocket:review.pocket,id:review.id,time:review.time,center:mouth(reviewedPocket),points:[]};
 if(reviewedPocket&&review?.kind==='hang'){
  const jaw=es.findLast(e=>e.kind==='jaw'&&idOf(e)===review.id&&e.pocket===review.pocket);
  if(jaw)return {...result(jaw,reviewedPocket,'hang'),settled:review.center};
 }
 const pots=es.filter(e=>e.kind==='pocket'&&relevant(e)&&eventPocket(e,finished));
 const pot=(goal?pots.find(e=>e.pocket===goal.pocket):null)??pots.find(e=>idOf(e)===shot?.target)??pots[0];
 if(pot)return result(pot,eventPocket(pot,finished));
 // Use the last relevant pocket incident, not an early bounce in a complex shot.
 // A regular cushion is a near-pocket miss only for a known target and mouth,
 // with the ball actually approaching the mouth (not merely travelling along its rail).
 for(const e of es.slice().reverse()){
  if(!relevant(e))continue;
  if(e.kind==='jaw'){
   const p=eventPocket(e,finished);if(p&&(!goal||e.pocket===goal.pocket))return result(e,p);
  }else if(e.kind==='rail'&&goal){
   const p=lookup(finished,goal.pocket),v=e.before?.[idOf(e)];
   if(p&&dist(pos(e),mouth(p))<=.18&&v&&(p.x-e.x)*v.vx+(p.y-e.y)*v.vy>0){
    return result(e,p,'miss');
   }
  }
 }
 // An inferred aim or post-shot explanation is not an explicit pocket call.
 // If it found no event, a recorded jaw/pot of the two shot balls still counts.
 if(goal&&!explicit){
  const actual=e=>(idOf(e)===shot?.striker||idOf(e)===shot?.target)&&eventPocket(e,finished);
  const fallback=es.find(e=>e.kind==='pocket'&&actual(e))??es.findLast(e=>e.kind==='jaw'&&actual(e));
  if(fallback)return result(fallback,eventPocket(fallback,finished));
 }
 return null;
}

export function replayResolutionReached(incident,events){
 if(!incident)return false;
 if(incident.kind==='near')return true;
 const kind=incident.kind==='miss'?'rail':incident.kind==='hang'?'jaw':incident.kind;
 return events.some(e=>e.kind===kind&&idOf(e)===incident.id&&Math.abs(e.time-incident.time)<.001
   &&(kind==='rail'||e.pocket===incident.pocket));
}
