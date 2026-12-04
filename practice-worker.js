import {planReadyVariant} from './ready-variants.js?v=212-random';
import {targetedPracticeLayout} from './practice-layout.js?v=212-random';
self.onmessage=({data:{id,kind,args}})=>{
 try{
  if(kind==='ready-variant'){
   self.postMessage({id,ok:true,value:planReadyVariant(...args)});return;
  }
  const [model,pockets,exclude]=args;
  self.postMessage({id,ok:true,value:targetedPracticeLayout(kind,model,pockets,Math.random,{exclude})});
 }catch(e){self.postMessage({id,ok:false,error:String(e?.message??e)});}
};
