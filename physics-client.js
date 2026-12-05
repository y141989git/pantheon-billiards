// One cancellable calculation per channel. No synchronous fallback on the UI thread.
export function createPhysicsClient(factory=()=>new Worker(new URL('./physics-worker.js?v=pocket-audit',import.meta.url),{type:'module'})){
 let worker=null,pending=null,seq=0;
 function cancel(){const p=pending;pending=null;if(worker){worker.terminate();worker=null;}if(p)p.resolve({cancelled:true});}
 function request(kind,args,onProgress){cancel();const id=++seq;return new Promise((resolve,reject)=>{try{const w=factory();worker=w;pending={id,resolve,reject};const finish=(ok,value)=>{if(worker!==w||pending?.id!==id)return;pending=null;worker=null;w.terminate();ok?resolve({cancelled:false,value}):reject(new Error(value));};w.onmessage=({data})=>{if(worker!==w||pending?.id!==id||data.id!==id)return;if(data.progress){onProgress?.(data.progress);return;}finish(data.ok,data.ok?data.value:data.error);};w.onerror=e=>finish(false,e.message||'Фоновый расчёт недоступен');w.onmessageerror=()=>finish(false,'Ошибка передачи результата');w.postMessage({id,kind,args});}catch(e){if(worker){worker.terminate();worker=null;}pending=null;reject(e);}});}
 return {request,cancel,get busy(){return !!pending;}};
}
