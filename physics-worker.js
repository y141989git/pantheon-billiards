import {executePhysicsJob} from './physics-jobs.js?v=064';
self.onmessage=({data:{id,kind,args}})=>{try{self.postMessage({id,ok:true,value:executePhysicsJob(kind,args)});}catch(e){self.postMessage({id,ok:false,error:String(e?.message??e)});}};
