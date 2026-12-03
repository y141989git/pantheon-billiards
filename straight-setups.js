// Editable, hand-built training layouts, not video reproductions.
// Positions are in metres on the current playing field.
import {pocketGeometry} from './physics-russian.js?v=146';

const cases={
 'middle-up':{pocket:'TM',power:1.25,title:'Прямой в середину',where:'Верхняя луза'},
 'corner-left':{pocket:'TL',power:1.35,title:'Прямой в угол',where:'Верхняя левая луза'},
 'middle-down':{pocket:'BM',power:1.25,title:'Прямой в нижнюю середину',where:'Нижняя луза'},
 'corner-right':{pocket:'TR',power:1.35,title:'Прямой в правый угол',where:'Верхняя правая луза'},
 'middle-angle':{pocket:'TM',power:1.35,title:'В середину под углом',where:'20° от вертикали',turn:-Math.PI/9},
};
export const STRAIGHT_SETUPS=Object.freeze(Object.fromEntries(Object.entries(cases).map(([id,def])=>[id,Object.freeze(def)])));
export function straightSetup(id,model){
 if(!Object.hasOwn(STRAIGHT_SETUPS,id))return null;
 const def=STRAIGHT_SETUPS[id],pocket=pocketGeometry(model).find(p=>p.id===def.pocket);
 const t=def.turn??0,cos=Math.cos(t),sin=Math.sin(t),ux=pocket.nx*cos-pocket.ny*sin,uy=pocket.nx*sin+pocket.ny*cos;
 const ball=(label,distance)=>({id:label,x:pocket.x-distance*ux,y:pocket.y-distance*uy});
 const targetDistance=.49,gap=.58+2*model.radius;
 return {id,pocket:pocket.id,family:def.title+' · '+def.where,
  balls:[ball('cue',targetDistance+gap),ball('one',targetDistance)],
  preset:{heading:Math.atan2(uy,ux),power:def.power,side:0,vertical:0}};
}
