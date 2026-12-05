import {pocketEntry} from '../pocket-lab.js';
import {POCKET_PROFILE_ORDER,pocketProfileParams} from '../pocket-profiles.js';
import {equipmentPhysics} from '../equipment-profiles.js';

// Reproduce the Academy comparison with the same five-by-five perturbation grid.
for(const id of POCKET_PROFILE_ORDER)for(const speed of [.5,2]){
 const row=[id,speed];
 const params={...equipmentPhysics({ballSet:'super-pro-67'}),...pocketProfileParams(id),rubberCompression:.002};
 for(const angle of [0,20,35]){
  let count=0,total=0;
  for(const delta of [-2,-1,0,1,2])for(const offset of [-5,-2.5,0,2.5,5]){
   const {result}=pocketEntry('BL',angle+delta,speed,offset,0,params);
   if(result==='invalid')continue;
   total++;if(result==='pot')count++;
  }
  row.push({angle,count,total,percent:Math.round(100*count/total)});
 }
 console.log(JSON.stringify(row));
}
