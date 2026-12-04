import {planAutoPyramid} from './auto-pyramid.js?v=1';
self.onmessage=({data:{id,args}})=>{
 try{self.postMessage({id,ok:true,value:planAutoPyramid(args)});}
 catch(error){self.postMessage({id,ok:false,error:String(error.message??error)});}
};
