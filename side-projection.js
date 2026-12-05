import {formatTableDistance} from './table-distance.js?v=1';
import {firstAimContact,objectGuideEnd,rotateSurface} from './physics-russian.js?v=155';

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

// A fixed orthographic camera for the shot. Positions and radii share units.
export function sideShotMotion(point,origin,heading,radius){
 if(!point||!origin||![...point,...origin,heading,radius].every(Number.isFinite)||radius<=0)return null;
 const x=point[0]-origin[0],y=point[1]-origin[1],u=Math.cos(heading),v=Math.sin(heading);
 return {forward:x*u+y*v,lateral:-x*v+y*u,radius};
}
export function sideBallProjection(motion,ballX,scale,width){
 if(!motion)return null;
 const {forward,lateral,radius,potted}=motion,x=ballX-forward*scale,r=radius*scale;
 const visible=!potted&&x+r>0&&x-r<width&&Math.abs(lateral)<=Math.max(.055,2.25*radius);
 return {x,r,visible};
}

export function formatSideDistance(m,diameters){
 const length=formatTableDistance(m);
 if(length==='—')return length;
 return Number.isFinite(diameters)?length+' ('+diameters.toLocaleString('ru-RU',{maximumFractionDigits:1})+' шаров)':length;
}
