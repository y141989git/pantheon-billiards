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
