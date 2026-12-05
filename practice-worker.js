import {planRelaxedDrill} from './relaxed-drill.js?v=1';
import {planReadyVariant} from './ready-variants.js?v=full-tip';
import {targetedPracticeLayout} from './practice-layout.js?v=full-tip';
self.onmessage=({data:{id,kind,args}})=>{
 try{
  if(kind==='relaxed-drill'){
   const [cue,objectId,config,history]=args;
   self.postMessage({id,ok:true,value:planRelaxedDrill(cue,objectId,config,history)});return;
  }
  if(kind==='ready-variant'){
   self.postMessage({id,ok:true,value:planReadyVariant(...args)});return;
  }
  const [model,pockets,exclude]=args;
  self.postMessage({id,ok:true,value:targetedPracticeLayout(kind,model,pockets,Math.random,{exclude})});
 }catch(e){self.postMessage({id,ok:false,error:String(e?.message??e)});}
};
