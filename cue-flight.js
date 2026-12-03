// Isolated flight/landing model; not connected to the released solver.
// Heights are measured for the centre relative to its resting height.
export const GRAVITY = 9.81;
const valid = Number.isFinite;
export function startCueFlight(downwardSpeed, slateResponse, gravity=GRAVITY) {
  if (![downwardSpeed, slateResponse, gravity].every(valid) ||
      downwardSpeed < 0 || slateResponse < 0 || slateResponse > 1 || gravity <= 0)
    throw new RangeError('Invalid launch measurements');
  const vz = downwardSpeed * slateResponse;
  return {elapsed:0, vz, gravity, duration:2*vz/gravity, peak:vz*vz/(2*gravity)};
}
export function advanceCueFlight(flight, dt) {
  if (!valid(dt) || dt < 0) throw new RangeError('Invalid flight time step');
  const air = Math.max(0, Math.min(dt, flight.duration-flight.elapsed));
  const elapsed = Math.min(flight.duration, flight.elapsed+air);
  const height = Math.max(0, flight.vz*elapsed-flight.gravity*elapsed**2/2);
  return {flight:{...flight,elapsed},height,air,cloth:dt-air,
    landed:flight.elapsed<flight.duration && elapsed>=flight.duration};
}
// Geometric reach only: a contact solver still needs the actual 3D normal
// and 3D impulse, not the existing 2D collision response.
export function horizontalContactReach(centreHeightDelta, radius) {
  if (!valid(radius) || radius<=0 || !valid(centreHeightDelta))
    throw new RangeError('Invalid sphere geometry');
  const d=2*radius;
  return Math.sqrt(Math.max(0,d*d-centreHeightDelta**2));
}
