import {firstAimContact,objectGuideEnd,rotateSurface} from './physics-russian.js?v=137';

// The side camera watches along the horizontal normal perpendicular to the
// strike. On screen a forward rolling ball travels toward the left.
export function projectSideMarker(q,point,heading){
 const n=rotateSurface(q,point),u=Math.cos(heading),v=Math.sin(heading);
 return {x:-(n[0]*u+n[1]*v),y:-n[2],depth:n[0]*v-n[1]*u};
}
// All points are in metres. This is a first straight-ray distance, not a
// prediction of the final ball position or a blocked pot.
export function nextSideObject(layout,striker,object,direction,c){
 if(!layout[object]||!direction||Math.hypot(...direction)<1e-8)return null;
 const origin=layout[object],angle=Math.atan2(direction[1],direction[0]);
 const end=objectGuideEnd(origin,direction,c);
 const others=Object.fromEntries(Object.entries(layout).filter(([id])=>id!==striker));
 const hit=firstAimContact(others,object,angle,c.radius);
 if(hit&&hit.distance<end.distance)return {distance:hit.distance,kind:'ball',id:hit.id};
 return Number.isFinite(end.distance)&&end.distance>=0?{distance:end.distance,kind:end.kind,id:end.id}:null;
}
