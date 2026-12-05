import {autoPyramidBreak,planAutoPyramid,planPhotoPyramid,planCoachPyramid} from './auto-pyramid.js?v=291';
self.onmessage=({data:{id,kind,args}})=>{
 try{self.postMessage({id,ok:true,value:kind==='break'?autoPyramidBreak(...args):kind==='photo'?planPhotoPyramid(args):kind==='coach'?planCoachPyramid(args):planAutoPyramid(args)});}
 catch(error){self.postMessage({id,ok:false,error:String(error.message??error)});}
};
