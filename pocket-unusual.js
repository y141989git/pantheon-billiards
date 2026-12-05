import {MODEL, MAX_POWER, makeWorld, strike, step, pocketGeometry, firstAimContact,
  resolveBallEquipment, cutAim, compensateCueHeading} from './physics-russian.js?v=224';
import {tightRailPower} from './rail-bridge.js?v=224';

const POINT = Object.freeze({side:0, vertical:0});
const MAX_STEPS = 20000;
const FLIGHT_LIMIT = 7.5;
// Deterministic work limits: inexpensive cue/object rehearsals are separated
// from expensive complete-board certifications and spin counterexamples.
const SEARCH_BUDGET = 560;
const FULL_BUDGET = 24;
const STRONG_SIDE = .46;
const SPIN_CUTS = [-.67,.67,-.44,.44,-.86,.86,-.25,.25,-.53,.53,-.94,.94,-.13,.13];
const SPIN_TIPS = [
  {side:.62,vertical:0},{side:-.62,vertical:0},
  {side:.53,vertical:-.30},{side:-.53,vertical:-.30},
  {side:.53,vertical:.30},{side:-.53,vertical:.30},
  {side:.36,vertical:.46},{side:-.36,vertical:.46}
];
const RAILS = [0,1,2,3]; // left, right, top, bottom
const DELTAS = [0,.006,-.006,.012,-.012,.021,-.021,.034,-.034,.051,-.051];

// First seed is the virtual (mirrored) pocket. A second seed approximates
// the reduction of tangential speed on the cushions; neither certifies a pot.
function seeds(ball, radius, pocket, config, count) {
  function ray(angle, sequence, contraction) {
    const limits = [radius,config.width-radius,radius,config.height-radius];
    const x = [ball.x,ball.y], v = [Math.cos(angle),Math.sin(angle)];
    let distance = 0;
    for (const rail of sequence) {
      const axis = rail >> 1;
      const t = (limits[rail]-x[axis])/v[axis];
      if (!(t > .02) || !Number.isFinite(t)) return null;
      x[0] += t*v[0]; x[1] += t*v[1];
      const other = 1-axis;
      const limit = other===0 ? config.width : config.height;
      if (x[other]<radius+.025 || x[other]>limit-radius-.025) return null;
      if (axis===1 && Math.abs(x[0]-config.width/2)<config.middle/2+.014) return null;
      distance += t*Math.hypot(...v);
      v[axis] *= -1;
      v[other] *= contraction;
    }
    const dx = pocket.x-x[0], dy = pocket.y-x[1];
    if (dx*v[0]+dy*v[1]<=0 || pocket.nx*v[0]+pocket.ny*v[1]<=0) return null;
    return {miss:(dx*v[1]-dy*v[0])/Math.hypot(...v), distance:distance+Math.hypot(dx,dy)};
  }
  const limits = [radius,config.width-radius,radius,config.height-radius];
  let routes=RAILS.map(a=>[a]);
  for(let n=1;n<count;n++)routes=routes.flatMap(route=>RAILS.filter(b=>b!==route.at(-1)).map(b=>[...route,b]));
  const result = [];
  for (const sequence of routes) {
    const image = [pocket.x,pocket.y];
    for (const rail of sequence.slice().reverse()) image[rail>>1]=2*limits[rail]-image[rail>>1];
    const mirror = Math.atan2(image[1]-ball.y,image[0]-ball.x);
    const angles = [];
    for (const contract of [.82,.93,1]) {
      let previous = null;
      for (let i=-16;i<=16;i++) {
        const angle = mirror+i*.0175, q = ray(angle,sequence,contract);
        if (!q) { previous = null; continue; }
        if (previous && previous.miss*q.miss<=0) {
          const mix = Math.abs(previous.miss)/(Math.abs(previous.miss)+Math.abs(q.miss)||1);
          const base = previous.angle+mix*(angle-previous.angle);
          if (!angles.some(a=>Math.abs(a.angle-base)<.002)) angles.push({angle:base, distance:q.distance});
        }
        previous={...q,angle};
      }
    }
    if (angles.length) result.push({angles, distance:Math.min(...angles.map(a=>a.distance))});
  }
  return result;
}

// Search aims are hypotheses only. A candidate is returned only after the
// production integrator pots the intended ball in the called pocket, with
// the locked ball as the first object and no additional potted ball.
export function planUnusualPocketShot({balls,strikerId,targetId,pocketId,gameKey,
  force,physicsOptions={},onlyTarget=false}={}) {
  if(gameKey==='pool'||!Array.isArray(balls))return null;
  const config={...MODEL,...physicsOptions,recordTrails:false,recordSpeed:false,recordVisuals:false};
  const pocket=pocketGeometry(config).find(p=>p.id===pocketId);
  const active=balls.filter(b=>!b.potted);
  const cue=active.find(b=>b.id===strikerId);
  if(!cue||!pocket||active.length<2||active.length>22||active.some(b=>!Number.isFinite(b.x)||!Number.isFinite(b.y)))return null;
  const layout=Object.fromEntries(active.map(b=>[b.id,[b.x,b.y]]));
  const radii=Object.fromEntries(active.map(b=>[b.id,resolveBallEquipment(b,config).radius]));
  const locked=targetId!==null&&targetId!==undefined;
  const candidates=active.filter(b=>b.id!==strikerId&&(!locked||b.id===targetId))
    .sort((a,b)=>Math.hypot(a.x-pocket.x,a.y-pocket.y)-Math.hypot(b.x-pocket.x,b.y-pocket.y)).slice(0,4);
  if((onlyTarget&&!locked)||!candidates.length)return null;
  const powers=[...new Set([3.65,4.35,2.85,...(force>.5&&force<=MAX_POWER?[force]:[])])];
  const visited=new Set(), near=[];
  let attempts=0, fullAttempts=0, best=null;

  function velocityRest(ball) {
    return Math.hypot(ball.vx,ball.vy,ball.rx,ball.ry)<.002;
  }

  function probe(entry,{full=false,allowSpin=false,acceptOrdinary=false,trace=false}={}) {
    const {target,aim,power,tip,kind}=entry;
    const world=makeWorld(full?active:[cue,target],config),mainId=kind==='object'?target.id:strikerId;
    const main=world.balls.find(b=>b.id===mainId);
    strike(world,strikerId,aim,power,tip.vertical,tip.side);
    let cursor=0, first=false, rails=0, result=null, startHeading=null, bend=0, touchedJaw=false;
    const distance=[Infinity,Infinity,Infinity,Infinity];
    const fail=()=>({result:null,distance});
    for(let i=0;i<MAX_STEPS&&world.running;i++) {
      if(!result&&world.time>=FLIGHT_LIMIT)return fail();
      step(world);
      for(;cursor<world.events.length;cursor++) {
        const e=world.events[cursor],cueHit=e.ids.includes(strikerId),mainHit=e.ids.includes(mainId);
        if(e.kind==='ball') {
          if(!first) {
            if(!cueHit||!e.ids.includes(target.id))return fail();
            first=true;
            const after=e.after?.[mainId];
            if(after&&Math.hypot(after.vx,after.vy)>.02)startHeading=Math.atan2(after.vy,after.vx);
          }else if(!result)return fail(); // no caroms or second contacts before the called ball falls
        }
        if((e.kind==='rail'||e.kind==='jaw')&&cueHit&&!first)return fail();
        if(e.kind==='pocket') {
          if(!mainHit||!first||e.pocket!==pocketId||result||!rails&&!acceptOrdinary&&(!allowSpin||Math.abs(tip.side)<STRONG_SIDE||bend<.13))return fail();
          result={aim,force:power,tip:{...tip},targetId:target.id,kind,rails,pottedBallId:mainId,...(!rails&&!acceptOrdinary?{unusualKind:'spin'}:{})};
          continue;
        }
        if(!mainHit||!first||result)continue;
        if(e.kind==='jaw') {
          if(e.pocket!==pocketId)return fail();
          touchedJaw=true;
        }
        if(e.kind==='rail') {
          if(Math.min(Math.abs(e.nx),Math.abs(e.ny))>.001||e.impact<.065||++rails>3)return fail();
          if(entry.expected&&rails>entry.expected)return fail();
        }
      }
      if(first&&!result) {
        if(trace)distance[rails]=Math.min(distance[rails],(main.x-pocket.x)**2+(main.y-pocket.y)**2);
        if(allowSpin&&!rails&&!touchedJaw&&startHeading!==null&&Math.hypot(main.vx,main.vy)>.23){
          const angle=Math.atan2(main.vy,main.vx)-startHeading;
          bend=Math.max(bend,Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle))));
        }
        if(velocityRest(main))return fail();
      }
    }
    if(!world.running&&result&&world.potted.length===1&&(!entry.expected||result.rails===entry.expected))return {result,distance};
    return fail();
  }

  const priority=result=>result?.rails>=2?20+(Math.abs(result.tip.side)>=STRONG_SIDE?5:0):
    result?.rails===1?10+(Math.abs(result.tip.side)>=STRONG_SIDE?5:0):result?.unusualKind==='spin'?11:-1;

  function prepare(target, desired, power, tip, kind, expected, offset) {
    if(!Number.isFinite(desired)||firstAimContact(layout,strikerId,desired,config.radius,radii)?.id!==target.id)return null;
    const distance=Math.max(0,Math.hypot(target.x-cue.x,target.y-cue.y)-radii[strikerId]-radii[target.id]);
    const ball={...cue,radius:radii[strikerId]};
    const aim=tip.side&&config.squirtDegrees?compensateCueHeading(ball,desired,distance,power,tip.vertical,tip.side,config):desired;
    if(config.railPowerLimit)power=Math.min(power,tightRailPower(ball,aim,tip.side,config,MAX_POWER));
    // The simulator applies the value via a range input with hundredth precision.
    power=Math.floor((power+1e-8)*100)/100;
    return power>0?{target,aim,power,tip,kind,expected,offset}:null;
  }

  function attempt(entry,{trace=false,allowSpin=false}={}) {
    if(!entry||attempts>=SEARCH_BUDGET)return;
    const {target,kind,aim,power,tip}=entry;
    const key=[target.id,kind,entry.expected,aim.toFixed(7),power,tip.side,tip.vertical,Boolean(allowSpin)].join('/');
    if(visited.has(key))return;
    visited.add(key);attempts++;
    const info=probe(entry,{trace,allowSpin});
    if(trace&&entry.offset!==undefined) {
      // Retain distinct near misses for each route complexity. These guide
      // local refinement, never qualify as a potential plan by themselves.
      for(let rails=1;rails<=3;rails++)if(info.distance[rails]<.20**2)near.push({entry,rails,metric:info.distance[rails]});
      if(allowSpin&&info.distance[0]<.11**2)near.push({entry,rails:0,metric:info.distance[0]});
    }
    const scored=info.result;
    if(!scored||entry.expected&&scored.rails!==entry.expected||priority(scored)<=priority(best))return;
    if(active.length>2&&fullAttempts>=FULL_BUDGET)return;
    const actual=active.length===2?scored:(fullAttempts++,probe(entry,{full:true,allowSpin}).result);
    if(!actual||entry.expected&&actual.rails!==entry.expected||priority(actual)<=priority(best))return;
    if(actual.unusualKind==='spin') {
      // At the same aim, power and vertical offset, ordinary rolling must
      // fail to put the same ball into the requested pocket.
      if(fullAttempts>=FULL_BUDGET)return;
      fullAttempts++;
      if(probe({...entry,tip:{...tip,side:0}},{full:true,acceptOrdinary:true}).result)return;
    }
    best=actual;
  }

  const routesByCount=new Map();
  function* objectEntries(pass,power,tip,delta){
    if(!routesByCount.has(pass))routesByCount.set(pass,candidates.flatMap(target=>seeds(target,radii[target.id],pocket,config,pass)
      .flatMap(route=>route.angles.map(seed=>({...seed,target}))))
      .sort((a,b)=>a.distance-b.distance).slice(0,pass>=2?14:12));
    for(const {target,angle} of routesByCount.get(pass)){
      const nx=Math.cos(angle+delta),ny=Math.sin(angle+delta),D=radii[strikerId]+radii[target.id],
        dx=target.x-D*nx-cue.x,dy=target.y-D*ny-cue.y;
      if((nx*dx+ny*dy)/Math.hypot(dx,dy)<.23)continue;
      yield prepare(target,Math.atan2(dy,dx),power,tip,'object',pass);
    }
  }
  function objectStage(pass,budget,tips,deltas,powerChoices=powers){
    const limit=Math.min(SEARCH_BUDGET,attempts+budget);
    for(const delta of deltas)for(const power of powerChoices)for(const tip of tips){
      for(const entry of objectEntries(pass,power,tip,delta)){
        if(attempts>=limit||priority(best)>=25)return;
        attempt(entry);
      }
    }
  }
  function self(target,offset,power,tip) {
    if(Math.abs(offset)>.975)return null;
    const from=layout[strikerId],to=layout[target.id];
    if(Math.hypot(to[0]-from[0],to[1]-from[1])<radii[strikerId]+radii[target.id])return null;
    const desired=cutAim(from,to,radii[strikerId],offset,radii[target.id]).angle;
    return prepare(target,desired,power,tip,'self',0,offset);
  }

  // First establish the legacy two-rail object fallback. Then look for a
  // stronger option without sacrificing it, interleaving cut/spin and players.
  objectStage(2,94,[POINT],DELTAS);
  objectStage(3,30,[POINT,...SPIN_TIPS.slice(0,2)],DELTAS.slice(0,5),powers.slice(0,2));
  if(priority(best)>=25)return best;

  const coarseEnd=attempts+144;
  coarse: for(const offset of SPIN_CUTS)for(const power of powers)for(const tip of SPIN_TIPS.slice(0,6))for(const target of candidates){
    if(attempts>=coarseEnd||priority(best)>=25)break coarse;
    attempt(self(target,offset,power,tip),{trace:true,allowSpin:true});
  }
  // Score misses by actual simulated proximity; refine aim and power around a
  // few distinct rays. Every refinement is independently stepped as well.
  near.sort((a,b)=>(b.rails>=2)-(a.rails>=2)||a.metric-b.metric);
  const beam=[],families=new Set();
  for(const sample of near) {
    const e=sample.entry,f=[e.target.id,e.tip.side,e.tip.vertical,Math.round(e.offset*10),e.power.toFixed(1),sample.rails].join('/');
    if(families.has(f))continue;
    families.add(f);beam.push(sample);
    if(beam.length>=11)break;
  }
  for(const delta of [.016,-.016,.036,-.036,.006,-.006,.064,-.064])for(const {entry:e} of beam){
    if(priority(best)>=25)return best;
    attempt(self(e.target,e.offset+delta,e.power,e.tip),{trace:true,allowSpin:true});
  }
  for(const tweak of [-.20,.20,-.38,.38])for(const {entry:e} of beam.slice(0,6)) {
    if(priority(best)>=25)return best;
    const power=e.power+tweak;
    if(power>.5&&power<=MAX_POWER)attempt(self(e.target,e.offset,power,e.tip),{trace:true,allowSpin:true});
  }
  objectStage(2,36,SPIN_TIPS.slice(0,2),DELTAS.slice(0,5),powers.slice(0,2));
  if(priority(best)<20){
    objectStage(1,34,SPIN_TIPS.slice(0,2),DELTAS.slice(0,5),powers.slice(0,2));
    if(priority(best)<10)objectStage(1,128,[POINT],DELTAS);
  }
  return best;
}
