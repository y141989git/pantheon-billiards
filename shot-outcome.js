// A fluke is an unexpected pot, not any ball that falls in realistic mode.
// Use a called goal when available; otherwise require an exact nominal preview.
export function flukePots(events, shot) {
  if (shot?.reality !== 'realistic' || !shot.intent) return [];
  const {ball, pocket, nominal} = shot.intent;
  if (!(ball && pocket) && !Array.isArray(nominal)) return [];
  return events.filter(event => {
    const id = event.ids?.[0];
    if (event.kind !== 'pocket' || !id || !event.pocket) return false;
    if (ball && pocket) return id !== ball || event.pocket !== pocket;
    return !nominal.some(pot => pot.id === id && pot.pocket === event.pocket);
  });
}

// Classify measured rest, never turn a jaw hit into an artificial stop or pot.
// The planar model has a short supporting shelf before the capture plane;
// it does not simulate a ball mechanically pinched between vertical jaws.
export function hangingBalls(world) {
  if (world?.termination !== 'rest') return [];
  const lastJaw = new Map();
  for (const event of world.events ?? []) {
    if (event.kind === 'jaw') lastJaw.set(event.ids[0], event);
  }
  return (world.balls ?? []).flatMap(ball => {
    const jaw = lastJaw.get(ball.id);
    if (ball.potted || !jaw) return [];
    const p = world.pockets?.find(pocket => pocket.id === jaw.pocket);
    if (!p) return [];
    const dx = ball.x - p.x, dy = ball.y - p.y;
    const depth = dx*p.nx + dy*p.ny, across = dx*p.tx + dy*p.ty;
    const width = p.m + p.flare*Math.min(1, depth/p.depth);
    if (!(depth >= 0 && depth < p.supportDepth && Math.abs(across) <= width - world.c.radius + 1e-5)) return [];
    return [{id:ball.id, pocket:p.id, x:ball.x, y:ball.y, jaw}];
  });
}

// A duplet is a true one-cushion bank of an object ball, not a jaw rattle
// or a scratch. A subsequent ball collision starts a new path for the object.
export function dupletBank(events,pot,striker){
 const id=pot?.ids?.[0],end=events.indexOf(pot);
 if(pot?.kind!=='pocket'||!id||!striker||id===striker||!pot.pocket||end<0)return null;
 let bounce=null;
 for(let i=end-1;i>=0;i--){
  const event=events[i];
  if(!event.ids?.includes(id))continue;
  if(event.kind==='ball')return bounce;
  if(event.kind==='rail'){if(bounce)return null;bounce=event;}
 }
 return null;
}

// Exactly two real cushions after the last ball-to-ball contact on the
// potted ball's path. Jaws do not count. A cue ball may be a valid in-off,
// but a cushion-only scratch without any ball contact is not a triplet.
export function tripletBank(events,pot,striker){
 const id=pot?.ids?.[0],end=events.indexOf(pot);
 if(pot?.kind!=='pocket'||!id||!striker||!pot.pocket||end<0)return null;
 let count=0,last=null;
 for(let i=end-1;i>=0;i--){
  const event=events[i];
  if(!event.ids?.includes(id))continue;
  if(event.kind==='ball')return count===2&&event.ids.some(other=>other!==id)?last:null;
  if(event.kind==='rail'){if(++count>2)return null;last??=event;}
 }
 return null;
}

// The phrase describes a wrong pocket, not a wrong ball in the right pocket.
// An explicit selection beats a forecast. When there is no evidence about
// the intended pocket, don't call an otherwise valid pot accidental.
export function unintendedPocketPot(pot,shot){
 if(pot?.kind!=='pocket'||!pot.pocket||!shot)return false;
 const named=shot.pocketVariant?.id??shot.goalPocket??shot.intent?.pocket;
 if(named)return named!==pot.pocket;
 const nominal=(shot.intent?.nominal??[]).map(hit=>hit?.pocket).filter(Boolean);
 if(nominal.length)return !nominal.includes(pot.pocket);
 return !!shot.reviewIntent?.pocket&&shot.reviewIntent.pocket!==pot.pocket;
}


// This is the actual lip on the scoring ball's final route, not a miss,
// a different ball's lip, or the back wall («под железо»).
export function scoringJaw(events,pot){
 const id=pot?.ids?.[0],end=events.indexOf(pot);
 if(pot?.kind!=='pocket'||!id||!pot.pocket||end<0)return null;
 for(let i=end-1;i>=0;i--){
  const e=events[i];
  if(!e.ids?.includes(id))continue;
  if(e.kind==='ball'||e.kind==='rail'||e.kind==='pocket')return null;
  if(e.kind==='jaw'&&e.pocket===pot.pocket&&Number.isFinite(e.time)&&pot.time>=e.time&&pot.time-e.time<=.85)return e;
 }
 return null;
}

// Label OnBill's rail-side French pattern, not every successful jaw shot.
// The first cue contact runs along a cushion towards the corner. A later
// kiss between the same two balls is allowed, but an actual jaw pot is required.
export function frenchJawPot(world,pot,shot){
 if(!/^[TB][LR]$/.test(pot?.pocket??''))return null;
 const striker=shot?.striker,side=shot?.execution?.side??shot?.side;
 const {width,height}=world?.c??{};
 if(!striker||!Number.isFinite(side)||Math.abs(side)<.10||!(width>0&&height>0))return null;
 const events=world.events??[],jaw=scoringJaw(events,pot),id=pot.ids?.[0];
 if(!jaw)return null;
 const e=events.find(e=>e.kind==='ball'&&e.ids?.includes(striker));
 if(!e||!e.ids.includes(id)||!(e.time<=jaw.time))return null;
 const target=e.ids.find(k=>k!==striker),a=e.centers?.[striker],b=e.centers?.[target],motion=e.before?.[striker];
 if(!a||!b||!Number.isFinite(motion?.vx)||!Number.isFinite(motion?.vy))return null;
 const bottom=pot.pocket[0]==='B',right=pot.pocket[1]==='R';
 const speed=Math.hypot(motion.vx,motion.vy),r=world.c?.radius??.034;
 const near=(axis,edge)=>Math.abs(a[axis]-edge)<=r+.055&&Math.abs(b[axis]-edge)<=r+.055;
 const short=motion.vy*(bottom?1:-1)>=speed*.95&&near(0,right?width:0);
 const long=motion.vx*(right?1:-1)>=speed*.95&&near(1,bottom?height:0);
 return speed>.08&&(short||long)?jaw:null;
}
