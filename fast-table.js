import {pocketGeometry,pocketAim,MODEL} from './physics-russian.js?v=146';
import {solveSelectedPocket} from './pocket-solver.js?v=146';

export function quickPotCandidates(layout,striker,model=MODEL){
 const c={...MODEL,...model},map=Object.fromEntries(layout.map(b=>[b.id,[b.x,b.y]]));
 if(!map[striker])return [];
 return layout.filter(b=>b.id!==striker).flatMap(b=>pocketGeometry(c).map(p=>{
  const aim=pocketAim(map,striker,b.id,[p.x,p.y],c.radius);
  return aim.error?null:{object:b.id,pocket:p.id,angle:aim.angle,distance:Math.hypot(b.x-p.x,b.y-p.y)};
 }).filter(Boolean)).sort((a,b)=>a.distance-b.distance);
}
export function quickPot(layout,striker,power,vertical,side,model={},solve=solveSelectedPocket){
 if(!(power>0))return null;
 const candidates=quickPotCandidates(layout,striker,model);
 // Validate only the nearest handful; an unreachable ball isn't a promise.
 for(const c of candidates.slice(0,6)){
  const result=solve(layout,striker,c.object,c.pocket,'object',c.angle,power,vertical,side,model,false);
  if(result)return {...result,pocket:c.pocket};
 }
 return null;
}
