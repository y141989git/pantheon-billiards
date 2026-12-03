// Canonical Russian Pyramid equipment configuration. All physical quantities
// are SI. A skin does not silently change a cushion, cloth, or table response.
export const DEFAULT_BALL_SET='super-pro-67';
export const LEGACY_BALL_SET='legacy-68';
export const BALL_SET_STORAGE='onbill-ball-set-v1';
export const EQUIPMENT_SCALE=684/3.5; // SVG units per metre on the common top view
const ball=(id,name,diameterMm,massG)=>{
 const diameter=diameterMm/1000,radius=diameter/2,mass=massG/1000;
 return Object.freeze({id,name,diameterMm,massG,diameter,radius,mass,inertia:(2/5)*mass*radius**2});
};
export const BALL_SETS=Object.freeze({
 [DEFAULT_BALL_SET]:ball(DEFAULT_BALL_SET,'Super Aramith Pro',67,256),
 'premier-68':ball('premier-68','Aramith Premier',68,280)
});
// Legacy recordings and frozen physics fixtures used a 281 g model. No user
// selects it as a product; it prevents a historical shot being reinterpreted.
export const LEGACY_BALL=ball(LEGACY_BALL_SET,'Прежняя модель',68,281);
export const NOMINAL_CUE_REFERENCE_MASS=LEGACY_BALL.mass;
export const TABLE_PROFILES=Object.freeze({
 'pyramid-12ft':Object.freeze({width:3.5,height:1.75,corner:.072,middle:.082,jawDepth:.075,jawFlare:.018})
});
export const CLOTH_PROFILES=Object.freeze({
 baseline:Object.freeze({slide:.20,roll:.018})
});
export const CONTACT_PROFILES=Object.freeze({
 baseline:Object.freeze({restitution:.97,ballFriction:.045,railRestitution:.82,railFriction:.20,jawRestitution:.64,jawFriction:.22})
});
export function normalizeBallSet(value,fallback=DEFAULT_BALL_SET){
 return typeof value==='string'&&Object.hasOwn(BALL_SETS,value)?value:fallback;
}
export function ballSetProfile(value=DEFAULT_BALL_SET){
 return value===LEGACY_BALL_SET?LEGACY_BALL:BALL_SETS[normalizeBallSet(value)];
}
export function readBallSet(storage){
 try{return normalizeBallSet((storage??globalThis.localStorage)?.getItem(BALL_SET_STORAGE));}
 catch(_){return DEFAULT_BALL_SET;}
}
export function saveBallSet(value,storage){
 try{const local=storage??globalThis.localStorage;if(!local)return false;local.setItem(BALL_SET_STORAGE,normalizeBallSet(value));return true;}catch(_){return false;}
}
export function ballRadiusPx(value=DEFAULT_BALL_SET){return ballSetProfile(value).radius*EQUIPMENT_SCALE;}
export function snapshotBallSet(s){
 const value=s?.ballSet??s?.params?.ballSet;
 return value===LEGACY_BALL_SET?LEGACY_BALL_SET:normalizeBallSet(value,LEGACY_BALL_SET);
}
export function equipmentPhysics({ballSet=DEFAULT_BALL_SET,table='pyramid-12ft',cloth='baseline',contacts='baseline'}={}){
 const b=ballSetProfile(ballSet);
 return {...(TABLE_PROFILES[table]??TABLE_PROFILES['pyramid-12ft']),
  ...(CLOTH_PROFILES[cloth]??CLOTH_PROFILES.baseline),...(CONTACT_PROFILES[contacts]??CONTACT_PROFILES.baseline),
  ballSet:b.id,diameter:b.diameter,radius:b.radius,mass:b.mass,inertia:b.inertia};
}
// Public format for importing a position (e.g. photo recognition): positions
// use metres from the playing-field corner, not pixels or the skin frame.
export function positionEquipment(ballSetId=DEFAULT_BALL_SET){
 const b=ballSetProfile(ballSetId),table=TABLE_PROFILES['pyramid-12ft'];
 return {schemaVersion:1,discipline:'russian-pyramid',coordinateUnit:'m',table:'pyramid-12ft',
  field:{width:table.width,height:table.height},ballSet:b.id,ballDiameter:b.diameter,ballMass:b.mass};
}

// Resolve only sub-typical contact differences due to changing the radius.
// No re-layout is accepted if a centre would move by more than 4 mm.
export function fitPositionBallSet(layout,field,ballSetId,maxMoveMm=4){
 const r=ballRadiusPx(ballSetId),limit=maxMoveMm*EQUIPMENT_SCALE/1000;
 const pts=Object.entries(layout??{}).map(([id,p])=>[id,[...p]]);
 if(pts.some(([,p])=>p.length!==2||!p.every(Number.isFinite)))return null;
 const constrain=p=>{
  p[0]=Math.max(field.x+r,Math.min(field.x+field.w-r,p[0]));
  p[1]=Math.max(field.y+r,Math.min(field.y+field.h-r,p[1]));
 };
 for(const [,p] of pts)constrain(p);
 for(let i=0;i<80;i++){
  let hit=false;
  for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){
   const p=pts[a][1],q=pts[b][1],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy),diff=2*r-d;
   if(diff<1e-5)continue;
   if(d<1e-8)return null;
   hit=true;const u=(diff+1e-6)/(2*d);
   p[0]-=dx*u;p[1]-=dy*u;q[0]+=dx*u;q[1]+=dy*u;constrain(p);constrain(q);
  }
  if(!hit)break;
 }
 for(let a=0;a<pts.length;a++){
  const [id,p]=pts[a];
  if(Math.hypot(p[0]-layout[id][0],p[1]-layout[id][1])>limit+1e-6)return null;
  for(let b=a+1;b<pts.length;b++)if(Math.hypot(pts[b][1][0]-p[0],pts[b][1][1]-p[1])<2*r-1e-4)return null;
 }
 return Object.fromEntries(pts);
}
