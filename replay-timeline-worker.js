import {makeReplayTimeline} from './replay-timeline.js?v=pocket-audit';

self.onmessage=({data:{id,args:[shot]}})=>{
 try{self.postMessage({id,ok:true,value:makeReplayTimeline(shot,progress=>self.postMessage({id,progress}))});}
 catch(error){self.postMessage({id,ok:false,error:String(error?.message??error)});}
};
