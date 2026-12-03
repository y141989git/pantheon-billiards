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
