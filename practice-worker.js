import {targetedPracticeLayout} from './practice-layout.js?v=146';
self.onmessage=({data:{id,kind,args}})=>{
 try{
  const [model,pockets,exclude]=args;
  self.postMessage({id,ok:true,value:targetedPracticeLayout(kind,model,pockets,Math.random,{exclude})});
 }catch(e){self.postMessage({id,ok:false,error:String(e?.message??e)});}
};
