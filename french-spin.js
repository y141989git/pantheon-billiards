// Diagnostic positions, not a video reconstruction. Only ordinary engine
// collisions, friction and pocket geometry determine the result.
import {equipmentPhysics,normalizeBallSet} from './equipment-profiles.js?v=133';
import {makeWorld,strike,run} from './physics-russian.js?v=133';

const presets={
 'super-pro-67':{distance:.075,fromPocket:.11,power:2.8,follow:.35,side:.53},
 'premier-68':{distance:.10,fromPocket:.17,power:1.25,follow:.53,side:.30}
};
export const FRENCH_VARIANTS=Object.freeze(['follow','draw','no-side','opposite']);
export function frenchSpinPosition(ballSet,corner='BL',variant='follow'){
 const id=normalizeBallSet(ballSet),equipment=equipmentPhysics({ballSet:id}),p=presets[id],mirrored=corner==='BR';
 const left=equipment.radius+.0002,x=mirrored?equipment.width-left:left;
 const y=equipment.height-p.fromPocket;
 const spin=(variant==='no-side'?0:variant==='opposite'?p.side:-p.side)*(mirrored?-1:1);
 return {id:'F01',title:'Француз · '+(mirrored?'правый короткий борт':'левый короткий борт'),
   corner:mirrored?'BR':'BL',layout:[{id:'cue',x,y:y-p.distance},{id:'one',x,y}],angle:Math.PI/2,
   power:p.power,vertical:variant==='draw'?-p.follow:p.follow,side:spin,
   params:{...equipment,rubberCompression:0,railCueAssist:true,cueElevation:0,squirtDegrees:0,swerveElevation:3.2}};
}
export function checkFrenchSpin(ballSet,corner,variant){
 const s=frenchSpinPosition(ballSet,corner,variant),w=makeWorld(s.layout,s.params);
 const launch=strike(w,'cue',s.angle,s.power,s.vertical,s.side);run(w);
 const jaw=id=>w.events.find(e=>e.kind==='jaw'&&e.ids[0]===id&&e.pocket===s.corner);
 const pot=w.events.find(e=>e.kind==='pocket'&&e.pocket===s.corner&&e.ids[0]==='cue');
 return {launch,pots:w.potted,whiteJaw:jaw('one'),cueJaw:jaw('cue'),cuePot:pot,ballContacts:w.contacts,termination:w.termination};
}
