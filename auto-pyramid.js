import {coachShotPreferences} from './coach-shot-preferences.js?v=288';
import {objectShotStrength} from './cue-equipment.js?v=285-coach';
import {MODEL,MAX_POWER,pocketGeometry,pocketAim,firstAimContact,
 cutAim,compensateCueHeading,makeWorld,strike,step,resolveBallEquipment,tipOffset} from './physics-russian.js?v=224';
import {tightRailPower} from './rail-bridge.js?v=224';
import {sampleExecution} from './risk-model.js?v=155';
import {insideMoscowHouse,moscowContact} from './moscow-pyramid.mjs?v=274-ai';

import {planPocketSelfModes,pocketSpinSide} from './pocket-shot-planner.js?v=285';

// Check natural close in-offs before a long direct pot on a photographed
// table. This is a bounded candidate search, not recognition of player intent.
export function planPhotoPyramid([balls,options={},rules='free',striker='cue']){
 const a=balls.find(b=>b.id===striker),c={...MODEL,...options};
 if(a){
  const lp=pocketGeometry(c);
  const routes=balls.filter(b=>b!==a&&Math.hypot(b.x-a.x,b.y-a.y)<.23).flatMap(b=>
   lp.filter(p=>Math.hypot(p.x-b.x,p.y-b.y)<.85).map(p=>({b,p,length:Math.hypot(p.x-b.x,p.y-b.y)})));
  routes.sort((a,b)=>a.length-b.length);
  for(const {b,p} of routes.slice(0,2)){
   const result=planPocketSelfModes({balls,strikerId:striker,targetId:b.id,pocketId:p.id,gameKey:'russian',
    force:2.5,tip:{side:0,vertical:0},aim:Math.atan2(b.y-a.y,b.x-a.x),physicsOptions:options});
   const q=Object.values(result).filter(v=>v?.toleranceHits>=2).sort((a,b)=>a.jaws-b.jaws||b.toleranceHits-a.toleranceHits||a.force-b.force)[0];
   if(q)return {striker,target:b.id,kind:'self',pocket:p.id,angle:q.aim,power:q.force,side:q.tip.side,vertical:q.tip.vertical};
  }
 }
 return planAutoPyramid([balls,options,0,rules,null,striker]);
}

export const AUTO_PYRAMID_GOAL=15;
export const AUTO_PYRAMID_DRY_LIMIT=20;
// A planned opening must send the striker itself into the right corner
// after the nominated first contact, without a lucky kick or other contact.
function directInOff(balls,plan,c){
 const w=makeWorld(balls,c),cue=w.balls.find(b=>b.id===plan.striker);
 strike(w,plan.striker,plan.angle,plan.power,plan.vertical,plan.side);
 let cursor=0,hit=false;
 while(w.running&&w.time<5){
  step(w);
  for(;cursor<w.events.length;cursor++){
   const e=w.events[cursor];
   if(!e.ids.includes(plan.striker))continue;
   if(e.kind==='ball'){
    if(hit||!e.ids.includes(plan.target))return false;
    hit=true;
   }
   if(e.kind==='rail')return false;
   if(e.kind==='pocket')return hit&&e.pocket===plan.pocket;
  }
  if(hit&&!Math.hypot(cue.vx,cue.vy,cue.rx,cue.ry))return false;
 }
 return false;
}
export function autoPyramidBreak(balls,options={},realistic=false,factors){
 const cue=balls.find(b=>b.id==='cue'),rack=balls.filter(b=>b.id!=='cue');
 if(!cue||rack.length!==AUTO_PYRAMID_GOAL)return null;
 const c={...MODEL,...options,recordVisuals:false,recordTrails:false,recordSpeed:false};
 const radii=Object.fromEntries(balls.map(b=>[b.id,b.radius??c.radius]));
 const seeds=[
  [.65,-.52,4.25,.45,-.25],[.65,-.52,4.25,.45,0],
  [.65,-.50,4.25,.45,-.25],[.65,-.54,4.25,.45,-.25],
  [.63,-.52,4.25,.45,-.25],[.67,-.52,4.25,.45,-.25],
  [.65,-.52,4.25,.52,-.25],[.65,-.52,4.25,.39,-.25],
  [.65,-.52,4.5,.45,-.25],[.65,-.52,3.8,.45,-.25],
  [.62,-.48,4.25,.45,-.25],[.68,-.56,4.25,.45,-.25],
 ];
 let best=null,highest=-1,checks=0,winners=0;
 for(const [y0,cut,power,vertical,spin] of seeds)for(const mirror of [1,-1]){
  const y=c.height*(mirror===1?y0/1.75:1-y0/1.75),side=spin*mirror;
  const start={...cue,y},position=balls.map(b=>b===cue?start:b);
  const map=Object.fromEntries(position.map(b=>[b.id,[b.x,b.y]]));
  if(rack.some(b=>Math.hypot(b.x-start.x,b.y-start.y)<radii[b.id]+radii.cue))continue;
  const pocket=mirror===1?'TR':'BR';
  for(const on of rack){
   const geom=cutAim(map.cue,map[on.id],radii.cue,cut*mirror,radii[on.id]);
   const contact=firstAimContact(map,'cue',geom.angle,c.radius,radii);
   if(contact?.id!==on.id)continue;
   const angle=compensateCueHeading(start,geom.angle,contact.distance,power,vertical,side,c);
   if(c.railPowerLimit&&tightRailPower(start,angle,side,c,MAX_POWER)+1e-8<power)continue;
   const plan={striker:'cue',target:on.id,angle,power,vertical,side,kind:'break-self',pocket,pot:'cue',cueStart:[start.x,start.y]};
   if(++checks>52)return best;
   if(!directInOff([start,on],plan,c)||!directInOff(position,plan,c))continue;
   if(!realistic)return plan;
   // These seeded perturbations only rank nominally verified routes. Actual
   // realistic play still draws its own sample and may miss.
   let passes=0;
   for(const seed of [2245,7133,30876,58261,90017]){
    const exec=sampleExecution(angle,power,vertical,side,c,seed,true,factors);
    if(directInOff(position,{...plan,...exec},exec.params))passes++;
   }
   if(passes>highest){best=plan;highest=passes;}
   if(passes===5||++winners>=5)return best;
  }
 }
 return best;
}
export function autoPyramidProgress(score,potted){
 return Math.max(0,Math.min(AUTO_PYRAMID_GOAL,score+new Set(potted).size));
}

export function planAutoPyramid([balls,options={},dry=0,rules='free',house=null,lockedStriker=null,excluded=[]]){
 if(balls.length<2)return null;
 const c={...MODEL,...options,recordVisuals:false,recordTrails:false,recordSpeed:false};
 const pockets=pocketGeometry(c),map=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
 const moscow=rules==='moscow';
 const notRatedBad=(a,b,p,k)=>!excluded.some(([striker,target,pocket,kind])=>striker===a&&target===b&&pocket===(p??'')&&kind===k);
 const allowedPair=(a,b)=>a!==b&&(!lockedStriker||a.id===lockedStriker)&&(!moscow||a.id==='cue'&&(!house||!insideMoscowHouse(b.x,house,c.width)));
 function angles(a,b,offset,power,vertical=0,side=0){
  const geom=cutAim(map[a.id],map[b.id],c.radius,offset),hit=firstAimContact(map,a.id,geom.angle,c.radius);
  if(hit?.id!==b.id)return null;
  let angle=compensateCueHeading(a,geom.angle,hit.distance,power,vertical,side,c);
  if(c.railPowerLimit){
   power=Math.min(power,Math.floor(tightRailPower(a,angle,side,c,MAX_POWER)*100+1e-8)/100);
   angle=compensateCueHeading(a,geom.angle,hit.distance,power,vertical,side,c);
  }
  return power>.09?{striker:a.id,target:b.id,angle,power,vertical,side}:null;
 }
 function simulate(plan,wanted=null,pocket=null){
  if(!plan)return null;
  const w=makeWorld(balls,c);
  strike(w,plan.striker,plan.angle,plan.power,plan.vertical,plan.side);
  let cursor=0,contact=false,firstContact=null;
  while(w.running){
   step(w);
   for(;cursor<w.events.length;cursor++){
    const e=w.events[cursor];
    if(e.kind==='ball'&&e.ids.includes(plan.striker)&&!contact){
     contact=true;firstContact=e;
     if(e.ids.every(id=>id!==plan.target))return null;
    }
    if(!contact&&e.kind==='pocket'&&e.ids.includes(plan.striker))return null;
    if(wanted&&e.ids.includes(wanted)&&(e.kind==='rail'||(e.kind==='ball'&&!(e.ids.includes(plan.striker)&&plan.target===wanted&&contact&&e===firstContact))))return null;
    if(contact&&wanted&&e.kind==='pocket'&&e.ids.includes(wanted)&&e.pocket===pocket)
     return !moscow||moscowContact(w.events,house,c.width).index>=0?plan:null;
   }
   if(!contact&&w.time>4.5)return null;
  }
  return !wanted&&contact&&(!moscow||moscowContact(w.events,house,c.width).index>=0)?w:null;
 }
 // Lower is easier. Separate cue approach from the actual route into the
 // pocket; a gentle shot across the table can still have almost no margin.
 // These are tactical preferences, not video-calibrated probabilities.
 function routeCost(approach,travel,offset,power,banks=0,jaws=0){
  return .8*approach+1.15*travel+1.35*Math.abs(offset)**1.6+
   .20*Math.abs(power-2.45)+.70*Math.max(0,1.9-power)*Math.min(1.7,travel)+
   .66*banks+.20*jaws;
 }
 let verified=null,lowest=Infinity,marginChecks=0;
 function consider(plan,score){
  if(score>=lowest||!notRatedBad(plan.striker,plan.target,plan.pocket,plan.kind))return;
  // A small deterministic angle probe breaks ties against very narrow pots.
  // It's deliberately bounded and is not a probability estimate.
  if(marginChecks<12){
   marginChecks++;
   for(const delta of [-.001,.001]){
    const variant={...plan,angle:plan.angle+delta};
    const survives=plan.kind==='object'?simulate(variant,plan.target,plan.pocket):
     simulate(variant)?.events.some(e=>e.kind==='pocket'&&e.pocket===plan.pocket&&e.ids.includes(plan.striker));
    if(!survives)score+=.35;
   }
  }
  if(score<lowest){lowest=score;verified=plan;}
 }
 function nominateInOff(w,plan,offset){
  const first=w.events.find(e=>e.kind==='ball'&&e.ids.includes(plan.striker));
  const e=w.events.find(e=>e.kind==='pocket'&&e.ids.includes(plan.striker));
  if(!first||!e)return false;
  const entry=pockets.find(p=>p.id===e.pocket);
  if(!entry)return false;
  const from=map[plan.striker],hit=first.centers[plan.striker];
  const approach=Math.hypot(hit[0]-from[0],hit[1]-from[1]);
  const between=w.events.filter(k=>k!==first&&k.time>=first.time&&k.time<=e.time&&k.ids.includes(plan.striker)&&
   (k.kind==='rail'||k.kind==='jaw'||k.kind==='ball'));
  if(between.some(k=>k.kind==='ball'))return false; // combinations are fallback, not easy self
  let xy=hit,travel=0;
  for(const k of between){if(!Number.isFinite(k.x)||!Number.isFinite(k.y))continue;travel+=Math.hypot(k.x-xy[0],k.y-xy[1]);xy=[k.x,k.y];}
  travel+=Math.hypot(entry.x-xy[0],entry.y-xy[1]);
  const banks=between.filter(k=>k.kind==='rail').length,jaws=between.filter(k=>k.kind==='jaw').length;
  const score=routeCost(approach,travel,offset,plan.power,banks,jaws)-(house?.95:.65);
  consider({...plan,pot:plan.striker,pocket:e.pocket,kind:'self'},score);
  return true;
 }
 const candidates=[];
 for(const a of balls)for(const b of balls){
  if(!allowedPair(a,b))continue;
  for(const p of pockets){
   const geom=pocketAim(map,a.id,b.id,[p.x,p.y],c.radius);
   if(geom.error||!notRatedBad(a.id,b.id,p.id,'object'))continue;
   const dest=Math.hypot(p.x-b.x,p.y-b.y);
   // pocketAim already rejects intervening balls on both legs.
   candidates.push({a,b,p,geom,score:geom.distance+.85*dest+2.7*geom.cutAngle*Math.PI/180});
  }
 }
 candidates.sort((a,b)=>a.score-b.score);
 // Check several exact routes, across either ball role. The physics must
 // actually put the intended ball in the intended pocket in the nominal shot.
 for(const {a,b,p,geom} of candidates.slice(0,moscow?10:24)){
  const strength=objectShotStrength(a,b,p),powers=strength.powers;
  direct: for(const power of powers)for(const delta of [0,.007,-.007,.021,-.021,.053,-.053]){
   const off=geom.offset+delta;if(Math.abs(off)>=.994)continue;
   const plan=angles(a,b,off,power,strength.type==='roll'?.20:0);
   if(plan&&plan.power>=strength.min&&simulate(plan,b.id,p.id)){
    const shot={...plan,pocket:p.id,kind:'object'};
    if(!moscow)return shot;
    consider(shot,routeCost(geom.distance,Math.hypot(p.x-b.x,p.y-b.y),off,plan.power));
    break direct;
   }
  }
 }

 // If pockets are blocked or the direct cut doesn't work, try natural
 // in-offs, banks and position changes. Bounded and varied after dry shots.
 const pairs=[];
 for(const a of balls)for(const b of balls){
  if(!allowedPair(a,b))continue;
  const d=Math.hypot(a.x-b.x,a.y-b.y);
  if(d<2*c.radius-1e-7)continue;
  pairs.push({a,b,score:d+.3*Math.min(...pockets.map(p=>Math.hypot(p.x-b.x,p.y-b.y)))});
 }
 pairs.sort((a,b)=>a.score-b.score);
 const n=Math.min(moscow?6:9,pairs.length),start=pairs.length>n?Math.min(pairs.length-n,(dry%4)*4):0;
 let best=null,high=-Infinity;
 const offsets=moscow?[.50,-.50,.36,-.36,.63,-.63,.74,-.74,.22,-.22,.86,-.86,0]:dry%3===0?[0,.36,-.36,.74,-.74,.91,-.91]:dry%3===1?[.15,-.15,.49,-.49,.62,-.62,.955,-.955]:[0,.21,-.21,.57,-.57,.82,-.82];
 const powers=moscow?[2.25,2.75,1.65]:dry%3===0?[1.65,2.75,3.65]:dry%3===1?[1.1,2.25,4]:[1.35,2.45,3.45];
 // Always check natural in-offs even after a direct object pot is found.
 // Cap the first pass; a subsequent dry shot varies the pairs and tip point.
 let creative=null;
 for(const {a,b} of pairs.slice(start,start+n))for(const offset of offsets)for(const force of powers){
  const spinIndex=(dry+Math.abs(Math.round(offset*10)))%3;
  const plan=angles(a,b,offset,force,moscow&&dry%3===0?.37:spinIndex===0?.37:spinIndex===1?-.3:0);
  const w=simulate(plan);if(!w)continue;
  if(w.potted.length){
   const event=w.events.find(e=>e.kind==='pocket'),pot=event.ids[0];
   const shot={...plan,pot,pocket:event.pocket,kind:pot===plan.striker?'self':'creative'};
   if(!notRatedBad(plan.striker,plan.target,shot.pocket,shot.kind))continue;
   if(!moscow)return shot;
   if(!nominateInOff(w,plan,offset))creative??=shot;
   continue;
  }
  const motion=w.balls.map(b=>Math.hypot(b.x-map[b.id][0],b.y-map[b.id][1]));
  const near=Math.min(...w.balls.flatMap(b=>pockets.map(p=>Math.hypot(p.x-b.x,p.y-b.y))));
  const score=Math.min(...motion.map((d,i)=>w.balls[i].id===plan.target?d:Infinity))+
     motion.filter(d=>d>.13).length*.30-near*.6+Math.min(w.contacts,8)*.04;
  if(score>high&&notRatedBad(plan.striker,plan.target,null,'safety')){high=score;best={...plan,kind:'safety'};}
 }
 return verified??creative??best;
}

// Coach choices are nominally verified against the complete cloth, not just
// generated from the aiming line. A score ranks maintainable shots, not odds.
export function planCoachPyramid([entries,options={},rules='free',house=null,excluded=[],lockedStriker=null,feedback=[]]){
 const balls=entries.filter(b=>!b.potted);
 if(balls.length<2)return [];
 const c={...MODEL,...options,recordVisuals:false,recordTrails:false,recordSpeed:false};
 const pockets=pocketGeometry(c),map=Object.fromEntries(balls.map(b=>[b.id,[b.x,b.y]]));
 const preference=coachShotPreferences(feedback,pockets,rules);
 const radii=Object.fromEntries(balls.map(b=>[b.id,resolveBallEquipment(b,c).radius]));
 const pairs=balls.filter(a=>!lockedStriker||a.id===lockedStriker).flatMap(a=>balls.filter(b=>a!==b&&Math.hypot(a.x-b.x,a.y-b.y)>=radii[a.id]+radii[b.id]-1e-8&&
  (rules!=='moscow'||a.id==='cue'&&(!house||!insideMoscowHouse(b.x,house,c.width)))).map(b=>[a,b]));
 const excludedPlan=(a,b,p,k)=>excluded.some(([s,t,l,kind])=>s===a.id&&t===b.id&&l===p.id&&kind===k);
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const keyFor=q=>[q.striker,q.target].sort().join('/')+'/'+q.pocket;
 const touch=(plan,offset,power,vertical=0,side=0)=>{
  const {a,b}=plan,[h,v]=tipOffset(side,vertical);
  const geo=cutAim(map[a.id],map[b.id],radii[a.id],offset,radii[b.id]);
  const hit=firstAimContact(map,a.id,geo.angle,c.radius,radii);
  if(hit?.id!==b.id)return null;
  let angle=compensateCueHeading(a,geo.angle,hit.distance,power,v,h,c);
  if(c.railPowerLimit){
   const cap=tightRailPower({...a,radius:radii[a.id]},angle,h,{...c,radius:radii[a.id]},MAX_POWER);
   if(cap+1e-8<power)return null;
  }
  return {striker:a.id,target:b.id,kind:plan.kind,pocket:plan.p.id,angle,power,side:h,vertical:v};
 };
 function verify(plan,layout=balls,short=false,arc=false){
  if(!plan)return null;
  const w=makeWorld(layout,c),wanted=plan.kind==='self'?plan.striker:plan.target;
  const moving=w.balls.find(b=>b.id===wanted);
  strike(w,plan.striker,plan.angle,plan.power,plan.vertical,plan.side);
  let count=0,touched=false,potted=null,jaws=0,hitAt=0,kiss=false,targetRail=false;
  while(w.running){
   step(w);
   for(;count<w.events.length;count++){
    const e=w.events[count];
    if(e.kind==='ball'){
     if(potted)continue;
     if(!touched){
      if(!(e.ids.includes(plan.striker)&&e.ids.includes(plan.target)))return null;
      touched=true;hitAt=e.time;continue;
     }
     if(e.ids.includes(wanted)){
      if(!(arc&&plan.kind==='self'&&targetRail&&!kiss&&e.time-hitAt<=.17&&e.ids.includes(plan.target)))return null;
      kiss=true;
     }
    }
    if(arc&&touched&&e.kind==='rail'&&e.ids.includes(plan.target)&&e.time-hitAt<=.10&&
       Math.abs(e.ny)>.98&&Math.sign(e.ny)===(plan.pocket[0]==='T'?1:-1))targetRail=true;
    if(!touched&&(e.kind==='rail'||e.kind==='jaw')&&e.ids.includes(plan.striker))return null;
    if(!potted&&e.ids.includes(wanted)){
     if(e.kind==='rail')return null;
     if(e.kind==='jaw'&&++jaws>2)return null;
    }
    if(e.kind==='pocket'){
     if(!touched||e.ids[0]!==wanted||e.pocket!==plan.pocket)return null;
     potted=e;
     if(short)return {event:potted,jaws,kiss};
    }
   }
   if(!potted&&((touched&&!Math.hypot(moving.vx,moving.vy,moving.rx,moving.ry))||w.time>7))return null;
  }
  return potted&&w.termination==='rest'?{event:potted,jaws,kiss}:null;
 }
 const entryCost=(b,p)=>{const d=distance(b,p),x=p.x-b.x,y=p.y-b.y;
  return Math.atan2(Math.abs(x*p.tx+y*p.ty),x*p.nx+y*p.ny)*(p.id[1]==='M'?1.85:.95)+1.85*d;};
 const objectSeeds=[],selfSeeds=[];
 for(const [a,b] of pairs)for(const p of pockets){
  const approach=distance(a,b),travel=distance(b,p),score=approach*.70+entryCost(b,p);
  if(!excludedPlan(a,b,p,'object')){
   const prior=preference(a,b,p,'object');
   const g=pocketAim(map,a.id,b.id,[p.x,p.y],c.radius,radii);
   if(!g.error&&(!lockedStriker||prior.explicit||(approach<=1.55&&travel<=1.2&&Math.abs(g.offset)<=.50)))
    objectSeeds.push({a,b,p,g,kind:'object',score:score+(lockedStriker?2.3:.8)*Math.abs(g.offset),travel,approach,prior});
  }
  if(travel<1.6&&approach<2.1&&!excludedPlan(a,b,p,'self')){
   const ux=(b.x-a.x)/approach,uy=(b.y-a.y)/approach,vx=(p.x-b.x)/travel,vy=(p.y-b.y)/travel;
   const dot=ux*vx+uy*vy;
   const side=pocketSpinSide(a,b,p);
   // A congested first contact is a poor teaching example, even when a
   // tiny numerically valid window exists on the exact placement.
   const crowd=balls.filter(q=>q!==a&&q!==b&&distance(q,b)<.16).length;
   if(side&&dot>-.24&&dot<.86)selfSeeds.push({a,b,p,kind:'self',score:score+Math.abs(dot-.33)*1.35+crowd*.20,
    prior:preference(a,b,p,'self'),natural:approach*.50+travel*1.6+Math.abs(dot-.42)*.55+crowd*.50,travel,approach,dot,side,
    railArc:p.id[1]!=='M'&&Math.abs(p.y-b.y)<.38&&Math.abs(p.x-b.x)>.35&&Math.abs(vy)<.44});
  }
 }
 const ranks=(a,b)=>(a.score-(a.prior?.weight??0))-(b.score-(b.prior?.weight??0));
 objectSeeds.sort(ranks);selfSeeds.sort(ranks);
 const winners=[];
 function nominate(seed,shot,trial){
  if(!shot||!trial)return;
  const misses=[-.0012,.0012].reduce((n,d)=>n+(verify({...shot,angle:shot.angle+d},balls,true)?0:1),0);
  // Treat pinched/grazing pots as secondary, especially by the middle.
  const risk=trial.jaws*.24+misses*.6+(shot.power>3.1?.21*(shot.power-3.1):0)+
   (seed.travel>.75&&shot.power<1.9?.7*(seed.travel-.75):0);
  winners.push({...shot,prior:seed.prior,score:seed.score+risk,...(seed.prior?.reason?{reason:seed.prior.reason}:{})});
 }
 for(const seed of objectSeeds.slice(0,20)){
  const strength=objectShotStrength(seed.a,seed.b,seed.p),powers=strength.powers;
  const detunes=[0,.006,-.006,.014,-.014,.028,-.028];
  let accepted=null;
  search:for(const power of powers)for(const d of detunes){
   if(Math.abs(seed.g.offset+d)>=.994)continue;
   const shot=touch(seed,seed.g.offset+d,power,strength.type==='roll'?.20:lockedStriker?-.14:0,0);
   const preview=verify(shot,[seed.a,seed.b],true);
   if(!preview)continue;
   const v=verify(shot);
   if(v){accepted=[shot,v];break search;}
  }
  if(accepted)nominate(seed,...accepted);
  if(winners.length>=5)break;
 }
 // Compare a second tactical route. Probe close, natural in-offs first;
 // do not search banks or combos for a recommendation meant to be readable.
 const objectFirst=winners.sort(ranks)[0];
 // A distinct lesson is to use the intended object itself as the next
 // cue ball when the format allows it. Try a short, clean alternative
 // from that ball before proposing two variants of the same direct pot.
 // Along a long cushion, try active follow with side before draw or
 // centre. Test both sides; do not treat right spin as universal.
 const arcs=lockedStriker?selfSeeds.filter(x=>x.railArc).slice(0,4):[];
 for(const seed of arcs){
  const stable=[];
  for(const sign of [-seed.side,seed.side]){
   let best=null,quality=Infinity;
   searchArc:for(const [h,v] of [[.35,.39],[.24,.46],[.47,.39],[.12,.52],[.46,.34],[.12,.25],[.35,.55]])for(const power of [3.25,3.55,3.85,4.15,4.45]){
    const center=Math.max(.15,Math.min(.94,seed.dot));
    const offsets=[...new Set([center,...Array.from({length:39},(_,i)=>(i+2)/42),...Array.from({length:51},(_,i)=>(64+i)/400)])]
     .sort((a,b)=>Math.abs(a-center)-Math.abs(b-center));
    for(const offset of offsets){
     const shot=touch(seed,offset*seed.side,power,v,h*sign);
     if(!verify(shot,[seed.a,seed.b],true,true))continue;
     const trial=verify(shot,balls,false,true);
     if(!trial)continue;
     const misses=[-.0012,.0012].reduce((n,d)=>n+(verify({...shot,angle:shot.angle+d},balls,true,true)?0:1),0);
     const score=trial.jaws*.24+misses*.6+(power-3.25)*.21+(trial.kiss?.16:0);
     if(score<quality){quality=score;best={...shot,prior:seed.prior,score:seed.score-.42+score,railArc:true,
      reason:'Активный свояк вдоль длинного борта'+(trial.kiss?' · повторное касание после отскока прицельного':'')+(misses===2?' · узкое окно':'')};}
     if(!trial.jaws&&!misses)break searchArc;
    }
   }
   if(best){stable.push(best);if(sign===-seed.side)break;}
  }
  if(stable.length){winners.push(stable.sort(ranks)[0]);break;}
 }
 const swap=rules==='free'&&objectFirst?selfSeeds.filter(q=>q.a.id===objectFirst.target&&q.p.id!==objectFirst.pocket&&q.natural<2.1)
  .sort((a,b)=>a.natural-b.natural).slice(0,2):[];
 let verifiedSwap=null;
 if(winners.length<2||swap.length||selfSeeds[0]?.prior?.weight>.45||selfSeeds[0]?.score<(winners[0]?.score??Infinity)+1.1){
  const searchSeeds=[...new Set([...selfSeeds.filter(x=>x.prior?.explicit).slice(0,3),...swap,...selfSeeds.slice(0,winners.length?4:8)])].filter(s=>!winners.some(w=>w.striker===s.a.id&&w.target===s.b.id&&w.pocket===s.p.id&&w.kind===s.kind));
  for(const seed of searchSeeds){
   const off=Math.max(.15,Math.min(.94,seed.dot));
   const offsets=[off,.428,.36,.57,.72,.28,.84,.17,.94,.06];
   const swapCandidate=swap.includes(seed);
   const points=swapCandidate?[[-.35,.52],[.35,.52],[-.35,.37],[.35,.37],[.24,.46],[0,.37],[0,0]]:
    [[.35,.37], [.24,.46],[0,.37],[0,0],[-.35,.37],[.35,0]];
   const powers=[2.5,2.15,2.85,1.8,3.4];
   let accepted=null,attempts=0;
   // Begin close to half-ball, with both signs of side spin. A marginal
   // half-ball is not preferable to a fallback with a wider contact window.
   const halfPoints=swapCandidate?points.slice(0,2):[points[0],points[4]];
   const halves=[.50,.46,.54];
   searchHalf:for(const cut of halves)for(const [h,v] of halfPoints)for(const power of powers){
    const shot=touch(seed,cut*seed.side,power,v,h*seed.side);
    if(!verify(shot,[seed.a,seed.b],true))continue;
    const trial=verify(shot);
    if(!trial)continue;
    if(verify({...shot,angle:shot.angle-.0012},balls,true)&&verify({...shot,angle:shot.angle+.0012},balls,true)){
     accepted=[shot,trial];break searchHalf;
    }
   }
   if(!accepted)searchSelf:for(const [h,v] of points)for(const cut of [.5,...offsets])for(const power of powers){
    if(++attempts>215)break searchSelf;
    const shot=touch(seed,cut*seed.side,power,v,h*seed.side);
    if(!verify(shot,[seed.a,seed.b],true))continue;
    const trial=verify(shot);
    if(trial){accepted=[shot,trial];break searchSelf;}
   }
   if(accepted){
    nominate({...seed,score:seed.score+.25},...accepted);
    if(swapCandidate){verifiedSwap=winners.at(-1);break;}
    if(winners.length>=3)break;
   }
  }
 }
 // Free pyramid should open with a reasonable object shot before a self,
 // but do not claim a shot exists when even the model cannot verify one.
 winners.sort((a,b)=>ranks(a,b));
 const first=winners[0]?.prior?.weight>.75?winners[0]:
  rules==='free'?(winners.find(q=>q.kind==='object')??winners.find(q=>q.railArc)??winners[0]):winners[0];
 const alternatives=first?winners.filter(x=>keyFor(x)!==keyFor(first)&&!(x.target===first.target&&x.pocket===first.pocket&&x.kind===first.kind)):[];
 const second=(verifiedSwap&&alternatives.includes(verifiedSwap)?verifiedSwap:null)??
  alternatives.find(x=>lockedStriker&&x.railArc)??
  alternatives.find(x=>x.kind!==first.kind&&x.score<=first.score+1.15)??alternatives[0];
 const choices=[first,second].filter(Boolean).map(({score,prior,...plan})=>plan);
 if(choices.length<2){
  // Contacts are again verified on the full table. Rail proximity alone
  // is not a guarantee of safety in a format with a free choice of cue ball.
  const railGap=b=>Math.min(b.x,c.width-b.x,b.y,c.height-b.y)-b.radius;
  const pocketGap=b=>Math.min(...pockets.map(p=>distance(b,p)));
  const safetyPairs=pairs.filter(([a,b])=>distance(a,b)<1.9&&!choices.some(p=>p.striker===a.id&&p.target===b.id)&&
   !excluded.some(([s,t,p,k])=>s===a.id&&t===b.id&&!p&&k==='safety'))
   .sort(([a,b],[x,y])=>distance(a,b)-distance(x,y)).slice(0,5);
  const candidates=[];
  for(const [a,b] of safetyPairs){
   let best=null,high=-Infinity;
   for(const off of [0,.45,-.45,.76,-.76])for(const power of [1.2,1.7]){
    const shot=touch({a,b,p:{id:null},kind:'safety'},off,power);
    if(!shot)continue;
    const w=makeWorld(balls,c);
    strike(w,shot.striker,shot.angle,power,shot.vertical,shot.side);
    let cursor=0,hit=false,bad=false,rail=false;
    while(w.running&&!bad&&w.time<12){
     step(w);
     for(;cursor<w.events.length;cursor++){
      const e=w.events[cursor];
      if(e.kind==='pocket'||e.kind==='cueContact'){bad=true;break;}
      if(e.kind==='ball'){
       if(hit||!e.ids.includes(a.id)||!e.ids.includes(b.id)){bad=true;break;}
       hit=true;
      }
      if(e.kind==='rail'&&hit)rail=true;
     }
    }
    if(!hit||bad||w.termination!=='rest'||rules==='moscow'&&!rail)continue;
    const [cue,object]=[a,b].map(({id})=>w.balls.find(q=>q.id===id));
    const gap=distance(cue,object),moved=distance(b,object),clear=pocketGap(object)-pocketGap(b);
    if(gap<.48||moved<.12||pocketGap(object)<.22||pocketGap(cue)<.22)continue;
    if(railGap(cue)>.15&&clear<.18)continue;
    const score=Math.min(gap,1.8)*.55+Math.min(clear,.45)*.5+(railGap(cue)<.15?.3:0);
    if(score>high){
     high=score;
     best={...shot,reason:railGap(cue)<.15?'Биток у борта':'Прицельный уходит от лузы'};
    }
   }
   if(best)candidates.push({score:high,plan:best});
  }
  candidates.sort((a,b)=>b.score-a.score);
  for(const {plan} of candidates){
   if(choices.some(q=>keyFor(q)===keyFor(plan)))continue;
   choices.push(plan);
   if(choices.length===2)break;
  }
 }
 return choices;
}
