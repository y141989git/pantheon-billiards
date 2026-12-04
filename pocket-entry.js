// Nominal outcomes only, not probabilities. Associate a jaw with the ball
// and its final approach so previous rails or other balls cannot tint the pot.
export function pocketEntryPredictions(events){
 const jaws=new Map(),pots=[];
 for(const e of events){
  if(e.kind==='jaw'){
   const [id]=e.ids;if(e.pocket)jaws.set(id,e.pocket);else jaws.delete(id);
  }else if(e.kind==='rail'||e.kind==='ball'){
   for(const id of e.ids)jaws.delete(id);
  }else if(e.kind==='pocket'){
   const [id]=e.ids,entry=jaws.get(id)===e.pocket?'jaw':'clean';
   pots.push({id,pocket:e.pocket,entry,iron:!!e.iron});
   jaws.delete(id);
  }
 }
 return pots;
}
export function entryTints(hits){
 const colors=new Map();
 for(const h of hits)if(h.entry==='clean'||!colors.has(h.pocket))
  colors.set(h.pocket,h.entry==='clean'?'clean':'jaw');
 return colors;
}

// Physical nominal preview only. A geometric guide, unfinished world, or
// irrelevant third-ball contact cannot manufacture a pocket-miss reason.
export function nearPocketPreviewMisses(world,striker,recordedRoutes=null){
 if(world?.termination!=='rest'||!striker||!world.pockets?.length)return [];
 const events=world.events??[],first=events.findIndex(e=>e.kind==='ball'&&e.ids?.includes(striker));
 const direct=first<0?null:events[first].ids.find(id=>id!==striker);
 const pots=new Set(events.filter(e=>e.kind==='pocket').flatMap(e=>e.ids));
 const radius=world.c?.radius??.034, result=[];
 for(const id of [striker,direct].filter(Boolean)){
  const ball=world.balls?.find(b=>b.id===id);
  if(!ball||ball.potted||pots.has(id)||!(ball.distance>radius*.5))continue;
  const near=events.slice(Math.max(first+1,0)).filter(e=>e.ids?.[0]===id&&(e.kind==='jaw'||e.kind==='rail'));
  const jaw=near.findLast(e=>e.kind==='jaw'&&world.pockets.some(p=>p.id===e.pocket));
  if(jaw){
   const p=world.pockets.find(p=>p.id===jaw.pocket),dx=ball.x-p.x,dy=ball.y-p.y;
   const depth=dx*p.nx+dy*p.ny,across=dx*p.tx+dy*p.ty;
   const half=p.m+p.flare*Math.max(0,Math.min(1,depth/p.depth));
   const hanging=depth>=0&&depth<p.supportDepth&&Math.abs(across)<=half-radius+1e-5;
   result.push({id,pocket:jaw.pocket,kind:hanging?'hang':'jaw',time:jaw.time??0});continue;
  }
  // An ordinary distant bank is not a miss. Only count a rail hit close
  // enough to a pocket mouth and with incoming motion toward the nearby lip.
  for(let i=near.length-1;i>=0;i--){
   const e=near[i],motion=e.before?.[id];
   const p=world.pockets.map(p=>({p,d:Math.hypot(e.x-p.x,e.y-p.y)}))
                        .sort((a,b)=>a.d-b.d)[0];
   if(e.kind==='rail'&&p?.d<radius*3.4&&motion&&motion.vx*p.p.nx+motion.vy*p.p.ny>.01){
    result.push({id,pocket:p.p.id,kind:'rail',time:e.time??0});break;
   }
  }
  if(result.some(r=>r.id===id)||ball.distance<radius*3)continue;
  const points=recordedRoutes?.[id]??world.trails?.[id]?.flatMap(l=>l.points)??[];
  const previous=points.findLast(p=>Math.hypot(ball.x-p[0],ball.y-p[1])>=radius*.5);
  if(!previous)continue;
  const vx=ball.x-previous[0],vy=ball.y-previous[1],speed=Math.hypot(vx,vy);
  for(const p of world.pockets){
   const dx=p.x-ball.x,dy=p.y-ball.y,d=Math.hypot(dx,dy);
   if(d>.003&&d<radius*3.4&&(vx*dx+vy*dy)>speed*d*.9){
    result.push({id,pocket:p.id,kind:'short',time:world.time??0});break;
   }
  }
 }
 const rank={hang:3,jaw:2,rail:1,short:0};
 return result.sort((a,b)=>rank[b.kind]-rank[a.kind]||a.time-b.time);
}

export function previewMissReason(misses,pots,goal=null,pair=[]){
 // Without a called pocket the simulator cannot guess which of two moving
 // balls was intended to fall. Prefer a confirmed pot over an unrelated miss.
 if(goal?.id&&goal.pocket)return misses.find(x=>x.id===goal.id&&x.pocket===goal.pocket)??null;
 return pots.some(pot=>!pair.length||pair.includes(pot.id))?null:misses[0]??null;
}
