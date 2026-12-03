import {quickPot} from './fast-table.js?v=137';
self.onmessage=({data:{id,args}})=>{
 try{self.postMessage({id,ok:true,value:quickPot(...args)});}
 catch(error){self.postMessage({id,ok:false,error:String(error.message??error)});}
};
