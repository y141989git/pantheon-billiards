// The standalone integrator also backs the isolated frozen regression.
export {CUE_DEFAULT,CUE_MASS_MIN_KG,CUE_MASS_MAX_KG,normalizeCueMass,cueTransferRatio} from './physics-russian.js?v=155';

// Default only for automatic object-shot suggestions; never alters a manual
// shot or an already recorded execution. All lengths are in metres.
export function automaticObjectStroke(radius,tipDiameter=.0125){
 const diameter=Number.isFinite(tipDiameter)&&tipDiameter>0?tipDiameter:.0125;
 return {power:2.5,vertical:-Math.min(.65,diameter/radius),side:0};
}

// Coach policy, not a physical limit. A user-set stroke is still allowed
// to roll a long ball; automatic selection doesn't advertise that as easy.
export function objectShotStrength(cue,target,pocket){
 const standard={type:'standard',powers:[2.5,2.7,2.15,3.15],min:0};
 if(!cue||!target||!pocket)return standard;
 const ax=target.x-cue.x,ay=target.y-cue.y,bx=pocket.x-target.x,by=pocket.y-target.y;
 const approach=Math.hypot(ax,ay),travel=Math.hypot(bx,by),middle=pocket.id?.endsWith('M');
 if(approach>=1.42||travel>=1.05||approach+travel>=1.82)return {type:'long',powers:[3.25,3,3.5,3.75],min:3};
 const entry=Math.atan2(Math.abs(bx*pocket.tx+by*pocket.ty),bx*pocket.nx+by*pocket.ny);
 const line=(ax*bx+ay*by)/Math.max(1e-8,approach*travel);
 if(approach<=1.05&&travel<=(middle?.50:.37)&&entry<=(middle?.49:.78)&&line>=.67)
  return {type:'roll',powers:[1.5,1.7,2,2.5],min:0};
 return standard;
}
