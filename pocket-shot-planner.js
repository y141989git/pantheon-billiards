import {MODEL, makeWorld, strike, step, pocketGeometry, cutAim, pocketAim,
  firstAimContact, compensateCueHeading, tipOffset} from './physics-russian.js?v=100';

// Positions in metres, aim in radians, tip in the simulator's side/vertical units.
// Call from a worker. A null result means the bounded search found no verified shot.
export function planPocketShots({balls, strikerId, targetId, pocketId, gameKey,
  force, tip, aim, physicsOptions = {}}) {
  const plans = {object: null, inOffThick: null, inOffThin: null};
  if (gameKey === 'pool' || !Array.isArray(balls) || !Number.isFinite(aim)
      || !(force >= 0 && force <= 4) || !Number.isFinite(tip?.side)
      || !Number.isFinite(tip?.vertical)) return plans;
  const active = balls.filter(b => !b.potted);
  const cue = active.find(b => b.id === strikerId);
  const target = active.find(b => b.id === targetId);
  if (!cue || !target || cue === target) return plans;
  const config = {...MODEL, ...physicsOptions, recordTrails: false};
  const [horizontal, vertical] = tipOffset(tip.side, tip.vertical);
  tip = {side: horizontal, vertical};
  const pocket = pocketGeometry(config).find(p => p.id === pocketId);
  const layout = Object.fromEntries(active.map(b => [b.id, [b.x, b.y]]));
  const from = layout[strikerId], to = layout[targetId];
  if (!pocket || Math.hypot(cue.x-target.x, cue.y-target.y) < 2*config.radius-1e-8) return plans;

  function verify(angle, power, point, kind) {
    const world = makeWorld(active, config);
    strike(world, strikerId, angle, power, point.vertical, point.side);
    const wanted = kind === 'object' ? targetId : strikerId;
    let contact = false, cursor = 0;
    for (let n = 0; n < 4000 && world.running && world.time < 4; n++) {
      step(world);
      for (; cursor < world.events.length; cursor++) {
        const e = world.events[cursor];
        if (!e.ids.includes(strikerId) && !e.ids.includes(wanted)) continue;
        if (e.kind === 'pocket' && e.ids.includes(wanted))
          return contact && e.pocket === pocketId ? {aim: angle, force: power, tip: {...point}} : null;
        if (e.kind === 'rail' && (!contact || e.ids.includes(wanted))) return null;
        if (contact && kind === 'object' && !e.ids.includes(wanted)) continue;
        if (e.kind === 'ball') {
          if (contact || !e.ids.includes(strikerId) || !e.ids.includes(targetId)) return null;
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
    if (hit?.id !== targetId) return null;
    const heading = compensateCueHeading(cue,angle,hit.distance,power,point.vertical,point.side,config);
    return verify(heading,power,point,kind);
  }

  const direct = pocketAim(layout,strikerId,targetId,[pocket.x,pocket.y],config.radius);
  if (!direct.error) {
    for (const delta of [0,.01,-.01,.025,-.025,.05,-.05,.08,-.08]) {
      plans.object = candidate(direct.offset+delta,force,tip,'object');
      if (plans.object) break;
    }
  }

  // Try both cut families independently. Rank by the signed side of the pocket
  // relative to the incoming line, then sample contact, pace and follow/draw.
  const cross = (target.x-cue.x)*(pocket.y-target.y)-(target.y-cue.y)*(pocket.x-target.x);
  const sign = Math.sign(cross) || 1;
  const current = firstAimContact(layout,strikerId,aim,config.radius);
  const settings = [[force,tip],[2.5,{side:0,vertical:.55}],
    [3.4,{side:0,vertical:.62}],[1.6,{side:0,vertical:.35}],
    [3,{side:0,vertical:-.55}]];
  for (const [kind, offsets] of [['inOffThick',[.5,.4,.58,.3,.2,.1,0]],
    ['inOffThin',[.84,.92,.76,.97,.80,.88,.99]]]) {
    if (current?.id === targetId && force > 0) plans[kind] = verify(aim,force,tip,kind);
    if (plans[kind]) continue;
    search: for (const [power,point] of settings) {
      for (const direction of [sign,-sign]) for (const offset of offsets) {
        plans[kind] = candidate(direction*offset,power,point,kind);
        if (plans[kind]) break search;
      }
    }
  }
  return plans;
}
