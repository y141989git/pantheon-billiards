import {pocketGeometry,pocketAim,MODEL} from './physics-russian.js?v=155';
import {solveSelectedPocket} from './pocket-solver.js?v=159';

const compareIds=(a,b)=>a<b?-1:a>b?1:0;
// Prefer a shorter approach from the striker and a thicker hit, while still
// favouring shorter object-ball paths. A 30° cut costs about 1.15 m on a
// 12-foot table. This is an ordering heuristic, not a probability of potting.
export function quickPotCandidates(layout,striker,model=MODEL){
 const c={...MODEL,...model},map=Object.fromEntries(layout.map(b=>[b.id,[b.x,b.y]]));
 if(!map[striker])return [];
 return layout.filter(b=>b.id!==striker).flatMap(b=>pocketGeometry(c).map(p=>{
  const aim=pocketAim(map,striker,b.id,[p.x,p.y],c.radius);
  if(aim.error)return null;
  const cueDistance=aim.distance,pocketDistance=Math.hypot(b.x-p.x,b.y-p.y);
  const cutAngle=aim.cutAngle,score=cueDistance+.60*pocketDistance+(2.2*c.width/MODEL.width)*(cutAngle*Math.PI/180);
  return {object:b.id,pocket:p.id,angle:aim.angle,cueDistance,pocketDistance,cutAngle,score};
 }).filter(Boolean)).sort((a,b)=>a.score-b.score||a.cutAngle-b.cutAngle||
  a.cueDistance-b.cueDistance||compareIds(a.object,b.object)||compareIds(a.pocket,b.pocket));
}
export function quickPot(layout,striker,power,vertical,side,model={},solve=solveSelectedPocket){
 if(!(power>0))return null;
 const candidates=quickPotCandidates(layout,striker,model);
 // Bound verification work in crowded layouts. No recommendation is a promise
 // until this power and tip point pass the very same integrator as the shot.
 for(const c of candidates.slice(0,6)){
  const result=solve(layout,striker,c.object,c.pocket,'object',c.angle,power,vertical,side,model,false,{directOnly:true});
  if(result)return {...c,...result};
 }
 return null;
}
