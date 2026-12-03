// Reproducible comparison of measured ball centres and deterministic 2D hypotheses.
import {makeWorld, step, strikeAtSpeed} from './physics.js?v=133';
import {MATCH_TABLE_PROFILE,MATCH_TABLE_PROFILE_50} from './match-table-profile.js?v=100';

export const MATCH_PROFILES = Object.freeze({match50: MATCH_TABLE_PROFILE_50, match: MATCH_TABLE_PROFILE, baseline: {}});
export const MATCH_SPINS = Object.freeze({center: 0, rolling: .4});
export const MATCH_ROLES = Object.freeze(['striker', 'object']);

export function checkMatchShot(observation, tracks, profile = 'match', hypothesis = 'center') {
  const rows = role => tracks[role].track;
  const timing = observation.t_s;
  const sorted = [...new Set(MATCH_ROLES.flatMap(role =>
    rows(role).map(row => row[0]).filter(t => t >= timing)))].sort((a,b)=>a-b);
  const positions = Object.fromEntries(MATCH_ROLES.map(role => [
    role, new Map(rows(role).map(([t,,,x,y])=>[t,[x,y]]))
  ]));
  const fit = tracks.striker.fits[observation.fit];
  const [vx,vy] = fit.velocity_m_s;
  const [x,y] = fit.position_m;
  const [xt,yt] = rows('object')[0].slice(3);
  const speed = Math.hypot(vx,vy);
  const world = makeWorld([{id:'striker', x,y}, {id:'object', x:xt,y:yt}], MATCH_PROFILES[profile]);
  strikeAtSpeed(world,'striker',Math.atan2(vy,vx),speed,MATCH_SPINS[hypothesis],0);
  // Don't let display cadence change integration. Compare to the nearest 1 ms simulation state.
  const frames = sorted.map(t=>{
    const elapsed=t-timing;
    while(world.running && world.time + world.c.dt/2 < elapsed) step(world);
    const balls = Object.fromEntries(world.balls.map(b=>{
      const measured=positions[b.id].get(t)??null;
      const model=b.potted?null:[b.x,b.y];
      return [b.id,{measured,model,error:measured&&model?Math.hypot(model[0]-measured[0],model[1]-measured[1]):null}];
    }));
    return {t,elapsed,balls};
  });
  // Capture prediction is distinct from the last visible video frame.
  while(world.running && world.time < Math.max(4,(sorted.at(-1)??timing)-timing)) step(world);
  const events=world.events.map(e=>({kind:e.kind, ids:e.ids, time:timing+e.time, pocket:e.pocket}));
  const contact=events.find(e=>e.kind==='ball')??null;
  const pot=events.find(e=>e.kind==='pocket'&&e.ids.includes(observation.potted_ball))??null;
  const railBeforeOcclusion=events.find(e=>(e.kind==='rail'||e.kind==='jaw')
    &&e.ids.includes(observation.potted_ball)&&e.time>=observation.ball_contact_s[0]-.15
    &&e.time<observation.first_occlusion_s[0])??null;
  return {observation, speed, frames, events, contact, pot, railBeforeOcclusion};
}

// Isolate the observed terminal in-off approach. Spin is a natural-roll hypothesis.
export function replayPocketApproach({position,velocity,pocket}, profile='match') {
  const [x,y]=position,[vx,vy]=velocity;
  const world=makeWorld([{id:'observed_ball',x,y}],MATCH_PROFILES[profile]);
  strikeAtSpeed(world,'observed_ball',Math.atan2(vy,vx),Math.hypot(vx,vy),MATCH_SPINS.rolling,0);
  while(world.running&&world.time<.5)step(world);
  const events=world.events.map(e=>({kind:e.kind,pocket:e.pocket,time:e.time,x:e.x,y:e.y}));
  return {captured:events.some(e=>e.kind==='pocket'&&e.pocket===pocket),events};
}

export function matchError(result, role, from, to) {
  const errors=result.frames.filter(f=>f.t>=from&&f.t<to)
    .map(f=>f.balls[role].error).filter(Number.isFinite);
  return {count:errors.length,rms:errors.length?Math.sqrt(errors.reduce((s,x)=>s+x*x,0)/errors.length):null};
}
