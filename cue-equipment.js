// The standalone integrator also backs the isolated frozen regression.
export {CUE_DEFAULT,CUE_MASS_MIN_KG,CUE_MASS_MAX_KG,normalizeCueMass,cueTransferRatio} from './physics-russian.js?v=155';

// Default only for automatic object-shot suggestions; never alters a manual
// shot or an already recorded execution. All lengths are in metres.
export function automaticObjectStroke(radius,tipDiameter=.0125){
 const diameter=Number.isFinite(tipDiameter)&&tipDiameter>0?tipDiameter:.0125;
 return {power:2.5,vertical:-Math.min(.65,diameter/radius),side:0};
}
