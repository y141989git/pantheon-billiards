import {MODEL,MAX_POWER, makeWorld, strike, step, pocketGeometry, cutAim, pocketAim,
  firstAimContact, compensateCueHeading, tipOffset} from './physics-russian.js?v=153';

// Positions in metres, aim in radians, tip in the simulator's side/vertical units.
// Call from a worker. A null result means the bounded search found no verified shot.
export function planPocketShots({balls, strikerId, targetId, pocketId, gameKey,
  force, tip, aim, physicsOptions = {}}, onObjectReady) {
  const plans = {object: null, inOffThick: null, inOffThin: null};
  if (gameKey === 'pool' || !Array.isArray(balls) || !Number.isFinite(aim)
      || !(force >= 0 && force <= MAX_POWER) || !Number.isFinite(tip?.side)
      || !Number.isFinite(tip?.vertical)) return plans;
  const active = balls.filter(b => !b.potted);
  const cue = active.find(b => b.id === strikerId);
  if (!cue || active.length < 2) return plans;
  const config = {...MODEL, ...physicsOptions, recordTrails: false};
  const [horizontal, vertical] = tipOffset(tip.side, tip.vertical);
  tip = {side: horizontal, vertical};
  const pocket = pocketGeometry(config).find(p => p.id === pocketId);
  const layout = Object.fromEntries(active.map(b => [b.id, [b.x, b.y]]));
  const from = layout[strikerId];if(!pocket)return plans;
  const nearest=active.filter(b=>b.id!==strikerId&&Math.hypot(cue.x-b.x,cue.y-b.y)>=2*config.radius-1e-8)
    .sort((a,b)=>Math.hypot(a.x-pocket.x,a.y-pocket.y)-Math.hypot(b.x-pocket.x,b.y-pocket.y));
  const selected=nearest.find(b=>b.id===targetId);
  if(!nearest.length)return plans;
  let target=selected??nearest[0],to=layout[target.id];

  function verify(angle, power, point, kind) {
    const world = makeWorld(active, config);
    strike(world, strikerId, angle, power, point.vertical, point.side);
    const wanted = kind === 'object' ? target.id : strikerId;
    let contact = false, cursor = 0;
    // A slow direct pot can spend most of four seconds reaching a distant
    // object ball, then still needs time to reach and clear the jaws.
    const maxSeconds = kind === 'object' ? 6.5 : 4;
    const maxSteps = Math.ceil(maxSeconds / MODEL.dt);
    for (let n = 0; n < maxSteps && world.running && world.time < maxSeconds; n++) {
      step(world);
      for (; cursor < world.events.length; cursor++) {
        const e = world.events[cursor];
        if (!e.ids.includes(strikerId) && !e.ids.includes(wanted)) continue;
        if (e.kind === 'pocket' && e.ids.includes(wanted))
          return contact && e.pocket === pocketId ? {aim: angle, force: power, tip: {...point}, targetId:target.id} : null;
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
    }
    return null;
  }

  function candidate(offset, power, point, kind) {
    if (Math.abs(offset) >= .995 || !(power > 0)) return null;
    const angle = cutAim(from,to,config.radius,offset).angle;
    const hit = firstAimContact(layout,strikerId,angle,config.radius);
    if (hit?.id !== target.id) return null;
    const heading = compensateCueHeading(cue,angle,hit.distance,power,point.vertical,point.side,config);
    return verify(heading,power,point,kind);
  }

  const clampPower=n=>Math.max(.15,Math.min(MAX_POWER,n));
  const directTargets=selected?[selected,...nearest.filter(b=>b!==selected)]:nearest;
  const directOffsets=[0,.005,-.005,.01,-.01,.025,-.025,.05,-.05,.08,-.08];
  // Prefer keeping the current power and tip, even if another nearby ball is
  // the direct option. Small force adjustments are real simulations, not pots
  // inferred from the geometric guide.
  const powers=[force,...(force>0?[force+.10,force+.20].map(n=>Math.round(clampPower(n)*100)/100):[])];
  const directs=directTargets.map(ball=>({ball,geometry:pocketAim(layout,strikerId,ball.id,[pocket.x,pocket.y],config.radius)}))
    .filter(({geometry})=>!geometry.error);
  directSearch: for(const power of new Set(powers)){
    for(const {ball,geometry} of directs){
      target=ball;to=layout[target.id];
      for(const delta of directOffsets){
        plans.object=candidate(geometry.offset+delta,power,tip,'object');
        if(plans.object)break directSearch;
      }
    }
  }
  if(plans.object)onObjectReady?.(plans.object);

  // Check balls closest to the mouth first; an aimed ball remains a candidate
  // even when a different object was selected on-screen.
  const list=nearest.slice(0,3);
  if(selected&&!list.includes(selected))list.push(selected);
  const current=firstAimContact(layout,strikerId,aim,config.radius);
  if(current&&nearest.some(b=>b.id===current.id)&&!list.some(b=>b.id===current.id))list.push(nearest.find(b=>b.id===current.id));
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
    const noSide={side:0,vertical:tip.vertical};
    const centerPoint={side:0,vertical:0};
    for(const [kind,offsets] of [['inOffThick',[.5,.4,.58,.3,.2,.1,0]],
      ['inOffThin',[.84,.92,.76,.97,.80,.88,.99]]]){
      if(plans[kind])continue;
      if(center!==null&&force>0)plans[kind]=verify(aim,force,tip,kind);
      if(plans[kind])continue;
      const aimOffsets=center===null?[]:[center,center+.008,center-.008,center+.016,center-.016,center+.027,center-.027];
      const narrow=kind==='inOffThick'?[.428,.415,.44,.47]:[.86,.90,.94];
      existing: for(const point of [currentPoint,noSide,centerPoint]){
        for(const power of speeds)for(const off of [...aimOffsets,...narrow.map(x=>sign*x)]){
          plans[kind]=check(off,power,point,kind);
          if(plans[kind])break existing;
        }
      }
      if(plans[kind])continue;
      const settings=[[force,tip],[2.5,{side:0,vertical:.55}],
        [3.4,{side:0,vertical:.62}],[1.6,{side:0,vertical:.35}],[3,{side:0,vertical:-.55}],
        [clampPower(force*.8),{side:-.5,vertical:tip.vertical}],[clampPower(force*.8),{side:.5,vertical:tip.vertical}]];
      search: for(const [power,point] of settings){
        for(const dir of [sign,-sign])for(const offset of offsets){
          plans[kind]=check(dir*offset,power,point,kind);
          if(plans[kind])break search;
        }
      }
    }
  }
  // The same thick (or thin) in-off can have useful separate stroked
  // alternatives. Show one only when a distinct side-spin mode also pots.
  const key=plans.inOffThick?'inOffThick':plans.inOffThin?'inOffThin':null;
  if(key){
    const first=plans[key];target=nearest.find(b=>b.id===first.targetId);to=layout[target.id];
    const g=firstAimContact(layout,strikerId,first.aim,config.radius);
    const cross=(target.x-cue.x)*(pocket.y-target.y)-(target.y-cue.y)*(pocket.x-target.x);
    const sign=Math.sign(cross)||1;
    const offsets=[g?.offset,...(key==='inOffThick'?[.428,.415,.44,.47,.5]:[.86,.90,.94]).map(x=>x*sign)].filter(Number.isFinite);
    const points=Math.abs(first.tip.side)>.03?[{side:0,vertical:tip.vertical},{side:0,vertical:0}]:
      [-.50,.50].map(side=>({side,vertical:tip.vertical}));
    const powers=[force,first.force,clampPower(force*.8),clampPower(force*.65)];
    alternate: for(const point of points)for(const power of powers)for(const off of offsets){
      for(const delta of [0,.008,-.008,.016,-.016]){
        const trial=candidate(off+delta,power,point,key);
        if(trial){plans.inOffAlternate=trial;break alternate;}
      }
    }
  }
  return plans;
}
