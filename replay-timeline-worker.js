import {makeReplayTimeline} from './replay-timeline.js?v=236';

self.onmessage=({data:{id,args:[shot]}})=>{
 try{self.postMessage({id,ok:true,value:makeReplayTimeline(shot)});}
 catch(error){self.postMessage({id,ok:false,error:String(error?.message??error)});}
};
