/** Compare motion only within one uninterrupted phase. PTS are in seconds. */
export function fitLinear(points) {
  if (!Array.isArray(points) || points.length < 2 ||
      points.some((p,i)=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||(i>0&&p[0]<=points[i-1][0]))) return null;
  const n=points.length;
  const [t,x,y]=[0,1,2].map(j=>points.reduce((s,p)=>s+p[j],0)/n);
  const denom=points.reduce((s,p)=>s+(p[0]-t)**2,0);
  const vx=points.reduce((s,p)=>s+(p[0]-t)*(p[1]-x),0)/denom;
  const vy=points.reduce((s,p)=>s+(p[0]-t)*(p[2]-y),0)/denom;
  return {speed:Math.hypot(vx,vy),direction:Math.atan2(vy,vx)*180/Math.PI,
    residualM:Math.sqrt(points.reduce((s,p)=>s+(p[1]-x-(p[0]-t)*vx)**2+(p[2]-y-(p[0]-t)*vy)**2,0)/n),
    durationS:points.at(-1)[0]-points[0][0],samples:n};
}

/** Trace nodes carry positions on one side of event boundaries. Never extrapolate. */
export function fitSamePhase(trace, offsets, phaseStart, phaseEnd) {
  if (!Number.isFinite(phaseStart)||!(phaseEnd>phaseStart)) return {fit:null,reason:'phase-not-reached'};
  const times=offsets.map(t=>phaseStart+t);
  if (!times.every(t=>Number.isFinite(t)&&t>=phaseStart&&t<phaseEnd)) return {fit:null,reason:'crosses-next-event'};
  const valid=trace.filter(([t])=>t>=phaseStart&&t<phaseEnd);
  let i=0;
  const points=times.map(t=>{
    while(i<valid.length&&valid[i][0]+1e-10<t)i++;
    const b=valid[i],a=valid[i-1];
    if(!b)return null;
    if(Math.abs(b[0]-t)<1e-10)return [t,b[1],b[2]];
    if(!a)return null;
    const q=(t-a[0])/(b[0]-a[0]);
    return [t,a[1]+q*(b[1]-a[1]),a[2]+q*(b[2]-a[2])];
  });
  const fit=points.every(Boolean)?fitLinear(points):null;
  return {fit,reason:fit?null:'missing-trace-samples'};
}
