// Rendering only: true-size nominal endpoint overlays, never rests for unfinished or stale trajectories.
export function stopMarker(route,{contact=false,stale=false,showCue=true,radius=.034}={}){
 const z=route?.zone,pts=route?.points;
 if(!contact||stale||!z?.point||route.potted||!(route.distance>.001)||!Array.isArray(pts)||pts.length<2||route.kind==='cue'&&!showCue)return null;
 const end=pts.at(-1);
 if(!end.every(Number.isFinite)||!z.point.every(Number.isFinite)||Math.hypot(end[0]-z.point[0],end[1]-z.point[1])>1e-5)return null;
 return {point:end.slice(),radius};
}
