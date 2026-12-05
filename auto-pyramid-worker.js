import {autoPyramidBreak,planAutoPyramid} from './auto-pyramid.js?v=pocket-break';
self.onmessage=({data:{id,kind,args}})=>{
 try{self.postMessage({id,ok:true,value:kind==='break'?autoPyramidBreak(...args):planAutoPyramid(args)});}
 catch(error){self.postMessage({id,ok:false,error:String(error.message??error)});}
};
