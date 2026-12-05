import {planPoolRunout} from './pool-runout.js?v=1';
self.onmessage=({data:{layout,options}})=>{
 try{self.postMessage(planPoolRunout(layout,options));}
 catch{self.postMessage({status:'error',steps:[],tested:0,total:0});}
};
