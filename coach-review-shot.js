import {MAX_POWER,accessibleTip,compensateCueHeading,makeWorld,pocketAim,pocketGeometry,run,strike} from './physics-russian.js?v=271-mouth';
const pockets=new Set(['TL','TM','TR','BL','BM','BR']);
const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,80}$/i.test(x);
const n=(a,lo,hi)=>Number.isFinite(a)&&a>=lo&&a<=hi;
export function coachReviewShot(s){
 if(!s||!['self','object','safety'].includes(s.kind)||!id(s.striker)||!id(s.target)||s.striker===s.target||
  !n(s.angle,-2*Math.PI,2*Math.PI)||!n(s.power,.05,MAX_POWER)||!n(s.side,-.65,.65)||!n(s.vertical,-.65,.65)||
  Math.hypot(s.side,s.vertical)>.650001||(s.kind==='safety'?!!s.pocket:!pockets.has(s.pocket)))return null;
 return {kind:s.kind,striker:s.striker,target:s.target,pocket:s.pocket??null,
  angle:s.angle,power:s.power,side:s.side,vertical:s.vertical};
}
function simulate(balls,c,s){
 const world=makeWorld(balls,{...c,recordVisuals:false,recordTrails:false,recordSpeed:false});
 const cue=world.balls.find(b=>b.id===s.striker);
 if(!cue||!world.balls.some(b=>b.id===s.target))return null;
 const offset=accessibleTip(cue,s.angle,s.side,s.vertical,world.c);
 const shot={...s,...{side:offset.side,vertical:offset.vertical}};
 if(!strike(world,shot.striker,shot.angle,shot.power,shot.vertical,shot.side))return null;
 run(world);
 if(world.termination!=='rest')return null;
 const contact=world.events.find(e=>e.kind==='ball'&&e.ids.includes(shot.striker));
 if(!contact?.ids.includes(shot.target))return null;
 const takes=world.events.filter(e=>e.kind==='pocket');
 const wanted=shot.kind==='self'?shot.striker:shot.target;
 return {shot,world,takes,success:shot.kind==='safety'?!takes.length:
  takes.length===1&&takes[0].ids[0]===wanted&&takes[0].pocket===shot.pocket};
}
export function prepareCoachReview(balls,config,{proposal,attack}){
 const primary=coachReviewShot(proposal),asked=coachReviewShot(attack);
 const main=primary?simulate(balls,config,primary):null;
 if(!main?.success)return null;
 const risk=asked&&asked.kind!=='safety'?asked:primary.kind!=='safety'?primary:null;
 const base=risk?simulate(balls,config,risk):null;
 const relative=base?.success?'intent':'none';
 return {main,risk:base?.success?base.shot:null,riskOf:relative==='none'?null:asked&&asked.kind!=='safety'?'user':'coach'};
}
export function findCoachReviewMiss(balls,config,plan){
 // Intentionally perturb one control at a time, starting with small offsets.
 // Stop at the first same-pair hit that leaves all balls on the table.
 for(const [degrees,powerScale] of [[.15,1],[-.15,1],[.3,1],[-.3,1],[0,.94],[0,1.06],
  [.55,1],[-.55,1],[0,.88],[0,1.12],[.8,1],[-.8,1],[1.2,1],[-1.2,1],[0,.8],[1.8,1],[-1.8,1],[2.4,1],[-2.4,1]]){
  const p=Math.max(.05,Math.min(MAX_POWER,plan.power*powerScale)),a=plan.angle+degrees*Math.PI/180;
  const tried=simulate(balls,config,{...plan,power:p,angle:a});
  if(tried&&!tried.success&&!tried.takes.length)return {...tried,deltaAngle:degrees,deltaPower:p-plan.power};
 }
 return null;
}
export function coachReviewOpenPot(world,originalStriker,rules){
 const active=world.balls.filter(b=>!b.potted),c=world.c;
 const layout=Object.fromEntries(active.map(b=>[b.id,[b.x,b.y]]));
 const radii=Object.fromEntries(active.map(b=>[b.id,b.radius]));
 const candidates=[];
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 for(const a of active){
  if(rules==='moscow'&&a.id!==originalStriker)continue;
  for(const b of active)if(a!==b)for(const p of pocketGeometry(c)){
   const aim=pocketAim(layout,a.id,b.id,[p.x,p.y],c.radius,radii);
   if(aim.error||Math.abs(aim.offset)>.65)continue;
   candidates.push({a,b,p,aim,score:distance(a,b)*.8+distance(b,p)*1.2+Math.abs(aim.offset)*1.2});
  }
 }
 candidates.sort((a,b)=>a.score-b.score);
 for(const {a,b,p,aim} of candidates.slice(0,6))for(const power of [1.5,2.5,3.25]){
  const angle=compensateCueHeading(a,aim.angle,distance(a,b),power,.1,0,c);
  const shot={kind:'object',striker:a.id,target:b.id,pocket:p.id,angle,power,side:0,vertical:.1};
  if(simulate(active,c,shot)?.success)return shot;
 }
 return null;
}
