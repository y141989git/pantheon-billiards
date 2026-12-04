import {tightRailPower} from './rail-bridge.js?v=224';
import {MODEL,MAX_POWER, makeWorld, strike, step, pocketGeometry, cutAim, pocketAim,
  firstAimContact, compensateCueHeading, tipOffset} from './physics-russian.js?v=224';

// Positions in metres, aim in radians, tip in the simulator's side/vertical units.
// Call from a worker. A null result means the bounded search found no verified shot.
export function planPocketShots({balls, strikerId, targetId, pocketId, gameKey,
  force, tip, aim, physicsOptions = {}, onlyTarget = false, auto = false, autoKind = 'either'}, onObjectReady) {
  const plans = {object: null, inOffThick: null, inOffThin: null};
  if (gameKey === 'pool' || !Array.isArray(balls) || !Number.isFinite(aim)
      || !(force >= 0 && force <= MAX_POWER) || !Number.isFinite(tip?.side)
      || !Number.isFinite(tip?.vertical)) return plans;
  const active = balls.filter(b => !b.potted);
  const cue = active.find(b => b.id === strikerId);
  if (!cue || active.length < 2) return plans;
  const config = {...MODEL, ...physicsOptions, recordTrails: false, recordVisuals: false};
  const [horizontal, vertical] = tipOffset(tip.side, tip.vertical);
  tip = {side: horizontal, vertical};
  const pocket = pocketGeometry(config).find(p => p.id === pocketId);
  const layout = Object.fromEntries(active.map(b => [b.id, [b.x, b.y]]));
  const from = layout[strikerId];if(!pocket)return plans;
  const nearest=active.filter(b=>b.id!==strikerId&&Math.hypot(cue.x-b.x,cue.y-b.y)>=2*config.radius-1e-8)
    .sort((a,b)=>Math.hypot(a.x-pocket.x,a.y-pocket.y)-Math.hypot(b.x-pocket.x,b.y-pocket.y));
  const selected=nearest.find(b=>b.id===targetId);
  if((onlyTarget&&!selected)||!nearest.length)return plans;
  let target=selected??nearest[0],to=layout[target.id];
  const verifications = new Map();

  function verify(angle, power, point, kind, pairOnly=false) {
    if(config.railPowerLimit)power=Math.min(power,tightRailPower(cue,angle,point.side,config,MAX_POWER));
    const key=JSON.stringify([target.id,angle,power,point.side,point.vertical,kind,pairOnly]);
    if(verifications.has(key))return verifications.get(key);
    const plan=simulate(angle,power,point,kind,pairOnly);
    verifications.set(key,plan);
    return plan;
  }
  function simulate(angle, power, point, kind, pairOnly) {
    const world = makeWorld(pairOnly?[cue,target]:active, config);
    strike(world, strikerId, angle, power, point.vertical, point.side);
    const wanted = kind === 'object' ? target.id : strikerId;
    const moving = world.balls.find(b=>b.id===wanted);
    let contact = false, cursor = 0, jaws = 0;
    // A slow direct pot can spend most of four seconds reaching a distant
    // object ball, then still needs time to reach and clear the jaws.
    const maxSeconds = kind === 'object' ? 6.5 : 4;
    const maxSteps = Math.ceil(maxSeconds / MODEL.dt);
    for (let n = 0; n < maxSteps && world.running && world.time < maxSeconds; n++) {
      step(world);
      for (; cursor < world.events.length; cursor++) {
        const e = world.events[cursor];
        if (!e.ids.includes(strikerId) && !e.ids.includes(wanted)) continue;
        if (e.kind === 'jaw' && e.ids.includes(wanted)) jaws++;
        if (e.kind === 'pocket' && e.ids.includes(wanted))
          return contact && e.pocket === pocketId ? {aim: angle, force: power, tip: {...point}, targetId:target.id,jaws} : null;
        if (e.kind === 'rail' && (!contact || e.ids.includes(wanted))) return null;
        if (contact && kind === 'object' && !e.ids.includes(wanted)) continue;
        if (e.kind === 'ball') {
          if (contact || !e.ids.includes(strikerId) || !e.ids.includes(target.id)) return null;
          contact = true;
          const {vx, vy} = e.before[strikerId];
          const offset = Math.abs(vx*e.normal[1]-vy*e.normal[0])/Math.hypot(vx,vy);
          if ((kind === 'inOffThick' && offset > .60) || (kind === 'inOffThin' && offset < .72)) return null;
        }
      }
      // The selected ball already settled. Any later ball collision would
      // invalidate the direct route, so don't simulate unrelated rolling.
      if(contact && moving.vx===0 && moving.vy===0 && moving.rx===0 &&
         moving.ry===0 && moving.wz===0) return null;
    }
    return null;
  }

  function candidate(offset, power, point, kind) {
    if (Math.abs(offset) >= .995 || !(power > 0)) return null;
    const angle = cutAim(from,to,config.radius,offset).angle;
    const hit = firstAimContact(layout,strikerId,angle,config.radius);
    if (hit?.id !== target.id) return null;
    const heading = compensateCueHeading(cue,angle,hit.distance,power,point.vertical,point.side,config);
    // A direct in-off with no second contact can be rejected quickly using
    // the pair alone. A two-ball success still needs the entire layout.
    if(kind!=='object'&&active.length>2&&!verify(heading,power,point,kind,true))return null;
    return verify(heading,power,point,kind);
  }

  const clampPower=n=>Math.round(Math.max(.15,Math.min(MAX_POWER,n))*100)/100;
  const directTargets=autoKind==='self'?[]:onlyTarget?[selected]:selected?[selected,...nearest.filter(b=>b!==selected)]:nearest;
  const directOffsets=[0,.005,-.005,.01,-.01,.025,-.025,.05,-.05,.08,-.08];
  // Prefer the nearest viable object when there is no explicit selection,
  // trying current power first for each ball. Preserve the legacy ranked
  // search for callers passing a soft target; the UI now passes hard locks.
  const powers=[force,...(force>0?[force+.10,force+.20].map(clampPower):[]),...(auto?[1.6,2.1,2.7,3.3,4]:[])];
  const directs=directTargets.map(ball=>({ball,geometry:pocketAim(layout,strikerId,ball.id,[pocket.x,pocket.y],config.radius)}))
    .filter(({geometry})=>!geometry.error);
  const powerChoices=[...new Set(powers)],points=auto&&(tip.side!==0||tip.vertical!==0)?[{side:0,vertical:0},tip]:[tip];
  const directAttempts=selected&&!onlyTarget?powerChoices.flatMap(power=>directs.map(({ball,geometry})=>({ball,geometry,power}))):
    directs.flatMap(({ball,geometry})=>powerChoices.map(power=>({ball,geometry,power})));
  directSearch: for(const {ball,geometry,power} of directAttempts){
    target=ball;to=layout[target.id];
    for(const point of points)for(const delta of directOffsets){
      plans.object=candidate(geometry.offset+delta,power,point,'object');
      if(plans.object)break directSearch;
    }
  }
  if(plans.object){
    // If a direct option tolerates both small angular changes and avoids the
    // jaws, it is the simplest reliable route for this same selected ball.
    if(auto){
      target=selected;to=layout[target.id];
      const d=Math.hypot(target.x-cue.x,target.y-cue.y);
      plans.object.toleranceHits=[-.003,.003].filter(delta=>verify(plans.object.aim+2*config.radius/d*delta,
        plans.object.force,plans.object.tip,'object')).length;
      if(plans.object.toleranceHits===2&&!plans.object.jaws)return plans;
    }
    onObjectReady?.(plans.object);
  }

  if(autoKind==='object')return plans;

  // Limit an unlocked in-off scan to the three nearest balls to keep the
  // worker responsive. A geometric contact only seeds offsets, not the pair.
  const list=onlyTarget?[selected]:nearest.slice(0,3);
  if(selected&&!list.includes(selected))list.push(selected);
  const current=firstAimContact(layout,strikerId,aim,config.radius);
  if(selected&&!onlyTarget&&current&&nearest.some(b=>b.id===current.id)&&!list.some(b=>b.id===current.id))list.push(nearest.find(b=>b.id===current.id));
  for(const ball of list){
    if(plans.inOffThick&&plans.inOffThin)break;
    target=ball;to=layout[target.id];
    const cross=(target.x-cue.x)*(pocket.y-target.y)-(target.y-cue.y)*(pocket.x-target.x);
    const sign=Math.sign(cross)||1;
    const center=current?.id===target.id?current.offset:null;
    const speeds=[force,clampPower(force*.8),clampPower(force*.65),2.5];
    const tested=new Set();
    function check(offset,power,point,kind){
      const k=[kind,offset,power,point.side,point.vertical].map(x=>typeof x==='number'?x.toFixed(5):x).join('/');
      if(tested.has(k))return null;tested.add(k);
      return candidate(offset,power,point,kind);
    }
    const currentPoint={side:tip.side,vertical:tip.vertical};
    const oneTip = (config.cueTipDiameter ?? .0125) / config.radius;
    const oneAbove = {side:0,vertical:Math.min(.53,oneTip)};
    // Use real combined tip offsets. Left follow/draw are distinct from a
    // horizontal-only spin and are clamped to the same legal strike radius.
    const tipPoint=(side,vertical)=>{
      const [x,y]=tipOffset(side,vertical);return {side:x,vertical:y};
    };
    const followLeft=[tipPoint(-.35,oneAbove.vertical),tipPoint(-.48,.24),tipPoint(-.23,.47)];
    const drawLeft=[tipPoint(-.35,-oneAbove.vertical),tipPoint(-.34,-.42),tipPoint(-.41,-.49),tipPoint(-.21,-.57)];
    const toward=Math.atan2(pocket.y-target.y,pocket.x-target.x);
    const incoming=Math.atan2(target.y-cue.y,target.x-cue.x);
    const backRoute=Math.cos(toward-incoming)<-.10;
    const spread=[.003,-.003];
    function checkTolerance(plan,kind){
      const d=Math.hypot(target.x-cue.x,target.y-cue.y);
      const good=spread.filter(delta=>verify(plan.aim+2*config.radius/d*delta,
        plan.force,plan.tip,kind)).length;
      return {...plan,toleranceHits:good};
    }
    function angledSearch(kind,points,powers,offsets,matchSign){
      let promising=null,checked=0;
      for(const dir of [matchSign,-matchSign])for(const point of points)
        for(const power of powers)for(const off of offsets){
          // A verified shot is kept even if its usable window is small.
          const plan=check(dir*off,power,point,kind);
          if(!plan)continue;
          const trial=checkTolerance(plan,kind);checked++;
          if(!promising||trial.toleranceHits>promising.toleranceHits||
             (trial.toleranceHits===promising.toleranceHits&&trial.jaws<promising.jaws))promising=trial;
          if((trial.toleranceHits===2&&!trial.jaws)||checked===4)return promising;
        }
      return promising;
    }
    const noSide={side:0,vertical:tip.vertical};
    const centerPoint={side:0,vertical:0};
    for(const [kind,offsets] of [['inOffThick',[.5,.4,.58,.3,.2,.1,0]],
      ['inOffThin',[.84,.92,.76,.97,.80,.88,.99]]]){
      if(auto&&plans.inOffThick?.toleranceHits===2&&!plans.inOffThick.jaws)return plans;
      if(plans[kind])continue;
      const shortPowers=backRoute?[3.35,3.15,force,clampPower(force*.85),2.4]:[clampPower(force*.65),clampPower(force*.85),force,2.4,3.15];
      const oldAim=center!==null&&force>0?verify(aim,force,tip,kind):null;
      if(oldAim&&Math.abs(tip.side)>.03){plans[kind]=checkTolerance(oldAim,kind);continue;}
      if(kind==='inOffThin'&&!backRoute)
        plans[kind]=angledSearch(kind,followLeft,shortPowers,[.84,.89,.93,.79,.96,.985],sign);
      if(kind==='inOffThick'){
        plans[kind]=angledSearch(kind,backRoute?drawLeft:[oneAbove],shortPowers,
          backRoute?[.28,.31,.25,.34,.22,.40,.48,.16,.08,.56]:[.428,.415,.44,.47,.51,.55,.39,.33,.28],sign);
      }
      if(kind==='inOffThin'&&backRoute)
        plans[kind]=angledSearch(kind,drawLeft,shortPowers,[.77,.82,.87,.92,.97],sign);
      if(oldAim&&!plans[kind])plans[kind]=checkTolerance(oldAim,kind);
      if(!plans[kind]&&onlyTarget&&!auto&&!backRoute&&kind==='inOffThick'){
        // Half-ball follow also has a right-side family. Probe it explicitly
        // instead of requiring the player to enter a right tip beforehand.
        const rightFollow=followLeft.map(p=>tipPoint(-p.side,p.vertical));
        plans[kind]=angledSearch(kind,rightFollow,[force,3.4,3.9,2.4],
          [.428,.415,.44,.47,.51,.55,.39,.33,.28],sign);
      }
      if(plans[kind])continue;
      const aimOffsets=center===null?[]:[center,center+.008,center-.008,center+.016,center-.016,center+.027,center-.027];
      const narrow=kind==='inOffThick'?[.428,.415,.44,.47]:[.86,.90,.94];
      existing: for(const point of [currentPoint,noSide,centerPoint]){
        for(const power of speeds)for(const off of [...aimOffsets,...narrow.map(x=>sign*x)]){
          plans[kind]=check(off,power,point,kind);
          if(plans[kind]){plans[kind]=checkTolerance(plans[kind],kind);break existing;}
        }
      }
      if(plans[kind])continue;
      const settings=[[force,tip],[2.5,{side:0,vertical:.55}],
        [3.4,{side:0,vertical:.62}],[1.6,{side:0,vertical:.35}],[3,{side:0,vertical:-.55}],
        [clampPower(force*.8),{side:-.5,vertical:tip.vertical}],[clampPower(force*.8),{side:.5,vertical:tip.vertical}]];
      search: for(const [power,point] of settings){
        for(const dir of [sign,-sign])for(const offset of offsets){
          plans[kind]=check(dir*offset,power,point,kind);
          if(plans[kind]){plans[kind]=checkTolerance(plans[kind],kind);break search;}
        }
      }
    }
  }
  if(auto)return plans;
  // The same thick (or thin) in-off can have useful separate stroked
  // alternatives. Show one only when a distinct side-spin mode also pots.
  const key=plans.inOffThick?'inOffThick':plans.inOffThin?'inOffThin':null;
  if(key){
    const first=plans[key];target=nearest.find(b=>b.id===first.targetId);to=layout[target.id];
    const g=firstAimContact(layout,strikerId,first.aim,config.radius);
    const cross=(target.x-cue.x)*(pocket.y-target.y)-(target.y-cue.y)*(pocket.x-target.x);
    const sign=Math.sign(cross)||1;
    const offsets=[g?.offset,...(key==='inOffThick'?[.428,.415,.44,.47,.5]:[.86,.90,.94]).map(x=>x*sign)].filter(Number.isFinite);
    const oneTip=Math.min(.53,(config.cueTipDiameter??.0125)/config.radius);
    const points=[...(Math.abs(first.tip.side)>.03?[{side:0,vertical:tip.vertical},{side:0,vertical:0}]:[]),{side:0,vertical:oneTip},{side:-.35,vertical:oneTip},
      {side:-.34,vertical:-.42},{side:.35,vertical:oneTip},
      {side:0,vertical:tip.vertical},{side:-.5,vertical:tip.vertical},{side:.5,vertical:tip.vertical}]
      .filter(q=>Math.abs(q.side-first.tip.side)>.05||Math.abs(q.vertical-first.tip.vertical)>.05);
    const powers=[force,first.force,clampPower(force*.8),clampPower(force*.65)];
    alternate: for(const point of points)for(const power of powers)for(const off of offsets){
      for(const delta of [0,.008,-.008,.016,-.016]){
        const trial=candidate(off+delta,power,point,key);
        if(trial){
          const d=Math.hypot(target.x-cue.x,target.y-cue.y);
          plans.inOffAlternate={...trial,toleranceHits:[-.003,.003].filter(delta=>
            verify(trial.aim+2*config.radius/d*delta,trial.force,trial.tip,key)).length};
          break alternate;
        }
      }
    }
  }
  return plans;
}

// Automatic aim is limited to the ball the player actually double-clicked.
// A pocket is viable only when a simulation pots the intended ball.
export function sortedBallPockets(target,physicsOptions={}){
 if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.y))return [];
 return pocketGeometry({...MODEL,...physicsOptions}).sort((a,b)=>
   Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y));
}
export function planBallAutoAim(args,onPocket){
 const target=args.balls?.find(b=>b.id===args.targetId&&!b.potted);
 if(!target||target.id===args.strikerId)return null;
 const pockets=sortedBallPockets(target,args.physicsOptions);
 const complexity=kind=>kind==='object'?0:kind==='inOffThin'?2:1;
 const score=(kind,plan)=>4*(plan.toleranceHits??0)-Math.min(plan.jaws??0,4)
  -.5*complexity(kind)-.1*Math.abs(plan.force-args.force);
 const passes=args.preference==='object'?['object','self']:args.preference==='self'?['self']:['either'];
 for(const autoKind of passes)for(const pocket of pockets){
  onPocket?.(pocket.id);
  const plans=planPocketShots({...args,pocketId:pocket.id,onlyTarget:true,auto:true,autoKind});
  const options=Object.entries(plans).filter(([,p])=>p).sort(([ak,a],[bk,b])=>score(bk,b)-score(ak,a));
  if(options.length){const [kind,plan]=options[0];return {pocketId:pocket.id,kind,plan};}
 }
 return null;
}
