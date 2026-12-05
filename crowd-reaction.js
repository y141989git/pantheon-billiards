// Judge the completed shot, not the callout text or a predicted result.
export function crowdReaction(world,shot,{foul=false,onlyPot=null}={}){
 if(foul||world?.cueFoul||world?.termination!=='rest'||!shot?.striker||shot.cancelled||shot.execution?.handThrow)return null;
 const events=world.events??[],striker=shot.striker,given=shot.intent?.ball&&shot.intent?.pocket?shot.intent:null;
 const goal=shot.goalPocket&&shot.goalTarget?{ball:shot.goalKind==='self'?striker:shot.goalTarget,pocket:shot.goalPocket}:null;
 const called=goal??given,nominal=Array.isArray(shot.intent?.nominal)?shot.intent.nominal:[],estimated=shot.reviewIntent??shot.crowdAim;
 if(events.some(e=>e.kind==='cueContact'))return null;
 const first=events.find(e=>e.kind==='ball'&&e.ids?.includes(striker));
 if(!first)return null;
 const firstTarget=first.ids.find(id=>id!==striker);
 const incomingRails=events.slice(0,events.indexOf(first)).filter(e=>e.kind==='rail'&&e.ids?.includes(striker)).length;
 const pots=events.filter(e=>e.kind==='pocket'&&e.ids?.[0]&&e.pocket);
 const intended=pot=>called?called.ball===pot.ids[0]&&called.pocket===pot.pocket:
  nominal.some(hit=>(hit.id??hit.ball)===pot.ids[0]&&hit.pocket===pot.pocket);
 // A later accidental cue pot cancels any earlier object-ball celebration.
 if(pots.some(pot=>pot.ids[0]===striker&&!intended(pot)))return null;
 const width=world.c?.width>0?world.c.width:3.5;
 const distance=id=>world.balls?.find(b=>b.id===id)?.distance??0;
 let reaction=null;
 for(const pot of pots){
  if(onlyPot&&pot!==onlyPot)continue;
  const id=pot.ids[0],proven=intended(pot);
  if(!proven){
   if(called||nominal.length||shot.pocketVariant?.id&&shot.pocketVariant.id!==pot.pocket||
      estimated?.pocket&&(estimated.pocket!==pot.pocket||estimated.ball&&estimated.ball!==id))continue;
   if(id!==firstTarget||shot.expectedTarget&&id!==shot.expectedTarget)continue;
  }
  const route=events.slice(0,events.indexOf(pot)).filter(e=>e.ids?.includes(id));
  const contact=route.findLastIndex(e=>e.kind==='ball');
  if(contact<0)continue;
  const lastLeg=route.slice(contact+1),rails=lastLeg.filter(e=>e.kind==='rail');
  const difficultLip=lastLeg.some(e=>e.kind==='jaw'||e.kind==='pocket-wall'&&e.surface!=='back');
  // If there's no evidence of an intended bank, silence is preferable to
  // celebrating a lucky rebound. A direct, correctly aimed target is enough for a snap.
  if(!proven&&rails.length)continue;
  let last=route[contact].centers?.[id],afterContact=0;
  for(const event of [...rails,pot]){
   const point=[event.x,event.y];
   if(!point.every(Number.isFinite)||!last?.every(Number.isFinite)){afterContact=0;break;}
   afterContact+=Math.hypot(point[0]-last[0],point[1]-last[1]);last=point;
  }
  const travel=distance(id),cueTravel=distance(striker);
  const calledBank=proven&&rails.length+incomingRails>=2;
  const cleanLongInOff=proven&&id===striker&&!difficultLip&&afterContact>=width*.56;
  const aimedDirect=!rails.length&&estimated?.ball===id&&estimated.pocket===pot.pocket;
  const longObject=(proven||aimedDirect)&&id!==striker&&!difficultLip&&(travel>=width*.72||
    travel>=width*.47&&travel+cueTravel>=width*1.27);
  if(calledBank||cleanLongInOff||longObject)return 'clap';
  reaction='snap';
 }
 return reaction;
}

// A real capture always gets a snap by default. Keep the stricter
// criteria above solely for replacing a snap with applause.
export function crowdReactionForCapture(world,shot,pot,{foul=false}={}){
 if(foul||!shot?.striker||shot.cancelled||shot.execution?.handThrow||pot?.kind!=='pocket'||!pot.ids?.[0])return null;
 return crowdReaction({...world,termination:'rest'},shot,{onlyPot:pot})??'snap';
}
