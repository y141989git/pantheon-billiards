import {impactProfile,synthesizeImpact} from './impact-audio.js';
const SR=48000;
const kinds=new Set(['ball','cue','rail','jaw','pocket','iron','rack','wood','woodTip']);
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

/** Uses the same samples, dynamics, filters, and pitch as the live simulator. */
export async function renderShotAudio(events,seconds,lead=0,asBuffer=false){
 if(!Number.isFinite(seconds)||seconds<=0||seconds>75)throw Error('Invalid audio duration');
 const frames=Math.ceil(seconds*SR);
 const audio=new OfflineAudioContext(2,frames,SR);
 const master=audio.createDynamicsCompressor();
 Object.assign(master.threshold,{value:-7});master.knee.value=8;master.ratio.value=2.5;
 master.attack.value=.001;master.release.value=.035;master.connect(audio.destination);
 const cache=new Map();
 let counter=0;
 const ends=[];
 for(const event of events.slice(0,12000)){
  const {kind,velocity,pan,at}=event;
  const start=lead+at;
  if(!kinds.has(kind)||!Number.isFinite(velocity)||velocity<.025||!Number.isFinite(at)||start<0||start>=seconds)continue;
  for(let i=ends.length-1;i>=0;i--)if(ends[i]<=start)ends.splice(i,1);
  if(ends.length>=32)continue;
  const p=impactProfile(kind,velocity),variant=counter++%6,key=p.key+'/'+p.level+'/'+variant;
  let sample=cache.get(key);
  if(!sample){const data=synthesizeImpact(p.key,p.level,SR,variant);sample=audio.createBuffer(1,data.length,SR);sample.copyToChannel(data,0);cache.set(key,sample);}
  const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),panner=audio.createStereoPanner();
  source.buffer=sample;source.playbackRate.value=p.rate;
  filter.type='lowpass';filter.frequency.value=p.cutoff;filter.Q.value=.45;
  gain.gain.value=p.gain/Math.sqrt(1+ends.length*.045);
  panner.pan.value=clamp(Number.isFinite(pan)?pan:0,-.8,.8);
  source.connect(filter).connect(gain).connect(panner).connect(master);
  source.start(start);ends.push(start+sample.duration/p.rate);
 }
 if(!counter)throw Error('No recorded simulator impacts');
 const buffer=await audio.startRendering();
 if(asBuffer)return buffer;
 const wav=new Uint8Array(44+frames*4),view=new DataView(wav.buffer);
 const ascii=(offset,s)=>{for(let i=0;i<s.length;i++)wav[offset+i]=s.charCodeAt(i);};
 const u16=(offset,n)=>view.setUint16(offset,n,true),u32=(offset,n)=>view.setUint32(offset,n,true);
 ascii(0,'RIFF');u32(4,wav.byteLength-8);ascii(8,'WAVE');ascii(12,'fmt ');u32(16,16);
 u16(20,1);u16(22,2);u32(24,SR);u32(28,SR*4);u16(32,4);u16(34,16);ascii(36,'data');u32(40,frames*4);
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
 for(let i=0;i<frames;i++){view.setInt16(44+4*i,Math.round(clamp(left[i],-1,1)*32767),true);view.setInt16(46+4*i,Math.round(clamp(right[i],-1,1)*32767),true);}
 let bytes='';
 for(let i=0;i<wav.byteLength;i+=8192)bytes+=String.fromCharCode(...wav.subarray(i,i+8192));
 return btoa(bytes);
}
