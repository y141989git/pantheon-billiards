import {makeWorld,run,setTableCue} from './physics-russian.js?v=184';
import {launchSandboxAction} from './sandbox-throw.js?v=live';
import {strikeExecution} from './break-2615.js?v=158';
import {favoriteOutcome} from './favorite-shot-kind.js?v=211';

self.onmessage=({data:{id,args:[balls,striker,params,execution]}})=>{
 try{
  const w=makeWorld(balls,params),h=execution.handThrow;
  if(execution.tableCue)setTableCue(w,execution.tableCue);
  if(h)launchSandboxAction(w,striker,h);
  else strikeExecution(w,striker,execution);
  run(w);
  self.postMessage({id,ok:true,value:favoriteOutcome(w.events,striker,w.termination)});
 }catch(error){self.postMessage({id,ok:false,error:String(error?.message??error)});}
};
