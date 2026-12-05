import {createCompositor} from './shot-export-compositor.js?v=1';
import {renderShotAudio} from './shot-export-audio.js?v=1';
const FPS=60,W=1920,H=1080,LEAD=20,TURN=22,TAIL=25,LIMIT=30*FPS;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let audioSupport;
async function mediaSetup(){
 const media=await import('mediabunny');
 audioSupport??=(async()=>{
  if(!await media.canEncodeAudio('aac',{sampleRate:48000,numberOfChannels:2,bitrate:192000})){
   const {registerAacEncoder}=await import('./vendor/onbill/mediabunny-aac-encoder.min.mjs');
   registerAacEncoder();
  }
 })();
 try{await audioSupport;}catch(e){audioSupport=null;throw e;}
 return media;
}
async function stageFor(shot,prefs,mode){
 const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
 const iframe=document.createElement('iframe'),url=new URL('./index.html',import.meta.url);
 url.searchParams.set('onbillVideoFrame',key);url.hash='lab';
 iframe.title='Кадры последнего удара';iframe.setAttribute('aria-hidden','true');iframe.tabIndex=-1;
 iframe.style.cssText='position:fixed;left:-6000px;top:0;width:1920px;height:1080px;border:0;pointer-events:none';
 const seeds=window.__onbillVideoAppearance??=new Map();
 seeds.set(key,prefs?.appearance??{});
 iframe.src=url.href;document.body.append(iframe);
 try{
  let stage;
  for(let i=0;i<240;i++){
   try{stage=iframe.contentWindow;if(stage?.__onbillExportStageKey===key&&typeof stage.onbillPrepareVideo==='function')break;}catch{}
   if(i===239)throw Error('Не удалось открыть повтор удара.');
   await wait(50);
  }
  const time=300;
  stage.onbillAdvanceFrame(time);
  if(!stage.onbillPrepareVideo(shot,prefs,mode)||!stage.onbillStartVideo(shot))throw Error('Не удалось восстановить позицию удара.');
  const table=stage.document.getElementById('labTable'),dock=stage.document.getElementById('labReplayDock');
  return {stage,table,dock,iframe,time};
 }catch(e){iframe.remove();throw e;}
 finally{seeds.delete(key);}
}
export async function makeShotVideo(shot,prefs,mode,progress=()=>{}){
 if(!['table','replay'].includes(mode))throw Error('Выберите режим видео.');
 if(!globalThis.VideoEncoder||!globalThis.VideoFrame||!globalThis.OfflineAudioContext)throw Error('Для MP4 1080p60 откройте сайт в актуальном Chrome.');
 let config;
 for(const codec of ['avc1.64002a','avc1.4d402a']){
  const candidate={codec,width:W,height:H,bitrate:12_000_000,framerate:FPS,avc:{format:'avc'},latencyMode:'quality'};
  if((await VideoEncoder.isConfigSupported(candidate)).supported){config=candidate;break;}
 }
 if(!config)throw Error('Этот браузер не умеет кодировать H.264 в 1080p60. Попробуйте обновить Chrome.');
 let session,encoder,err,frameCount=0,modeStage='table';
 const pending=[];
 try{
  const {Output,Mp4OutputFormat,BufferTarget,EncodedVideoPacketSource,EncodedPacket,AudioBufferSource}=await mediaSetup();
  session=await stageFor(shot,prefs,mode);
  const {stage,table,dock}=session;let time=session.time;
  const {canvas,draw}=await createCompositor({table,dock});
  encoder=new VideoEncoder({output:(chunk,meta)=>pending.push([EncodedPacket.fromEncodedChunk(chunk),meta]),error:e=>{err=e;}});
  encoder.configure(config);
  async function add(){
   if(err)throw err;
   while(encoder.encodeQueueSize>7){await wait(5);if(err)throw err;}
   const t=Math.round(frameCount*1e6/FPS),next=Math.round((frameCount+1)*1e6/FPS);
   const v=new VideoFrame(canvas,{timestamp:t,duration:next-t});
   try{encoder.encode(v,{keyFrame:frameCount%120===0});}finally{v.close();}
   frameCount++;
  }
  await draw('table');
  for(let i=0;i<LEAD;i++)await add();
  for(let i=0;i<LIMIT;i++){
   stage.onbillAdvanceFrame(time+=1000/FPS);
   await draw(modeStage);await add();
   const state=table.dataset.offlineVideo;
   if(state==='slow-ready'){
    for(let n=0;n<TURN;n++)await add();
    stage.onbillAdvanceFrame(time+=TURN*1000/FPS);
    if(!stage.onbillStartSlowVideo())throw Error('Не удалось открыть четыре камеры Slow Mo.');
    modeStage='replay';
   }else if(state==='complete')break;
   if(i===LIMIT-1)throw Error('Удар слишком длинный для экспорта в браузере.');
   if((i%20)===0){progress(modeStage==='replay'?'Готовлю четыре камеры Slow Mo…':'Готовлю кадры удара…');await wait(0);}
  }
  for(let i=0;i<TAIL;i++)await add();
  await encoder.flush();if(err)throw err;encoder.close();encoder=null;
  if(pending.length!==frameCount)throw Error('Браузер потерял часть кадров. Видео не сохранено.');
  progress('Добавляю звук…');
  const audio=await renderShotAudio(stage.__onbillRenderSounds,frameCount/FPS,LEAD/FPS,true);
  const target=new BufferTarget(),output=new Output({format:new Mp4OutputFormat({fastStart:'in-memory'}),target});
  const vsrc=new EncodedVideoPacketSource('avc'),asrc=new AudioBufferSource({codec:'aac',bitrate:192000});
  output.addVideoTrack(vsrc,{frameRate:FPS});output.addAudioTrack(asrc);
  await output.start();
  await Promise.all([(async()=>{for(const [packet,meta] of pending)await vsrc.add(packet,meta);})(),asrc.add(audio)]);
  vsrc.close();asrc.close();await output.finalize();
  if(!target.buffer||String.fromCharCode(...new Uint8Array(target.buffer,4,4))!=='ftyp')throw Error('Не удалось собрать MP4.');
  return new Blob([target.buffer],{type:'video/mp4'});
 }finally{
  if(encoder&&encoder.state!=='closed')encoder.close();
  session?.iframe.remove();
 }
}
export function saveShotDownload(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60_000);
}
