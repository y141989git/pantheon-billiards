import {executePhysicsJob} from './physics-jobs.js?v=061';
self.onmessage=({data:j})=>{try{const args=j.target?[j.layout,j.id,j.target,j.angle,j.power,j.vertical,j.side,j.params,true]:[j.layout,j.id,j.angle,j.power,j.vertical,j.side,j.params];self.postMessage({key:j.key,report:executePhysicsJob(j.target?'exit':'bank',args)});}catch(_){self.postMessage({key:j.key,report:null});}};
