// Collision of two balls uses a recorded sample; remaining events use original procedural sounds.
import {recordedBallImpact} from './ball-impact-sample.js?v=073';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function localImpactRole(kind,velocity){
 if(kind==='ball')return velocity<1.3?'ballSoft':velocity>=2.1?'ballHard':null;
 if(kind==='iron')return velocity<1.85?'ironSoft':'iron';
 return kind==='rail'?'rail':null;
}
// Ball event velocity is normal relative closing speed (m/s), not the cue's power setting.
export function impactProfile(kind,velocity){
 const speed=clamp(Number.isFinite(velocity)?velocity:0,0,8),strength=clamp(speed/4,0,1),key=['ball','cue','rail','jaw','pocket','iron','rack','wood','woodTip','cueSelect'].includes(kind)?kind:'rail',level=Math.min(7,Math.floor(strength*8)),tone=level/7,hard=key==='ball'?clamp((speed-2.5)/1.5,0,1):0;
 return {key,level,tone,
  gain:(key==='cueSelect'?.24:key==='iron'?.94:key==='pocket'?.50:key==='ball'?.90+.065*hard:key==='rack'?.74:key==='cue'?.44:key==='rail'?.18:key==='wood'||key==='woodTip'?.60:.23)*Math.min(1,(speed/3.4)**(key==='ball'?.72:key==='pocket'||key==='iron'?.62:1.05)),
  cutoff:key==='cueSelect'?4800:key==='iron'?3900+1470*tone:key==='ball'?16000-4000*tone+6000*hard:key==='rack'?9800:key==='cue'?6100+2300*tone:key==='jaw'?1600-550*tone:key==='pocket'?1480+290*tone:key==='wood'||key==='woodTip'?2800+700*tone:550-180*tone,
  rate:1-(key==='ball'?.022:.05)*tone};
}
function ballImpact(level,sr,variant){
 const data=recordedBallImpact(sr,variant);
 if(level<5)return data; // Keep light and medium contacts bit-for-bit unchanged.
 const hardness=clamp((level-4)/3,0,1);
 const pole=1-Math.exp(-2*Math.PI*2600/sr),pitch=1+(variant-2.5)*.006;
 let low=data[0];
 for(let i=0;i<data.length;i++){
  const t=i/sr,raw=data[i];
  low+=pole*(raw-low);
  // Reinforce the recorded attack and two short, damped upper modes. No extra echo or tail.
  const fade=Math.min(1,(data.length-i-1)/(sr*.003)),attack=1-Math.exp(-t/.0003);
  const ring=.11*Math.sin(2*Math.PI*3050*pitch*t)*Math.exp(-t/.0045)
             +.065*Math.sin(2*Math.PI*4800*pitch*t)*Math.exp(-t/.0028);
  const x=raw+hardness*fade*(.68*(raw-low)*Math.exp(-t/.007)+attack*ring),abs=Math.abs(x);
  // Soft knee keeps the brighter transient below 0.84 without reducing the whole waveform.
  data[i]=abs<=.73?x:Math.sign(x)*(.73+.11*(-Math.expm1(-((abs-.73)/.11))));
 }
 return data;
}
// The rack is a compact, damped sequence, separate from an isolated click.
function rackImpact(level,sr,variant){
 const wave=new Float32Array(Math.ceil(sr*.113)),step=.0047+variant*.00044;
 for(let j=0;j<6;j++){
  const data=ballImpact(Math.max(0,level-j),sr,(variant+j)%6),off=Math.round(sr*step*j*(1+.19*j));
  const gain=[.92,.49,.41,.28,.22,.15][j];
  for(let i=0;i<data.length&&off+i<wave.length;i++)wave[off+i]+=gain*data[i];
 }
 let peak=0;for(const v of wave)peak=Math.max(peak,Math.abs(v));
 if(peak>.80)for(let i=0;i<wave.length;i++)wave[i]*=.80/peak;
 return wave;
}
export function synthesizeImpact(kind,level,sr=44100,variant=0){
 if(kind==='cueSelect'){
  const n=Math.ceil(sr*.035),data=new Float32Array(n),pitch=1+(variant-2)*.024;
  for(let i=0;i<n;i++){
   const t=i/sr,attack=1-Math.exp(-t/.00028),release=Math.min(1,(n-i)/(sr*.004));
   const tap=.56*Math.sin(2*Math.PI*1420*pitch*t)*Math.exp(-t/.0032)
      +.30*Math.sin(2*Math.PI*2170*pitch*t)*Math.exp(-t/.0019);
   const settle=.18*Math.sin(2*Math.PI*610*pitch*t)*Math.exp(-t/.0095);
   data[i]=(tap+settle)*attack*release;
  }
  return data;
 }

 if(kind==='wood'||kind==='woodTip'){
  const tip=kind==='woodTip',tone=clamp(level/7,0,1),n=Math.ceil(sr*.096),out=new Float32Array(n);
  let seed=(711+101*level+613*variant)|0,damp=0;
  const modes=tip?[510,1030,2860]:[265,690,1480];
  for(let i=0;i<n;i++){
   const t=i/sr;
   seed=(Math.imul(seed,1664525)+1013904223)|0;damp+=.17*(seed/2147483648-damp);
   const resonance=.59*Math.sin(2*Math.PI*modes[0]*(1+.10*tone)*t)*Math.exp(-t/.014)
    +.23*Math.sin(2*Math.PI*modes[1]*t)*Math.exp(-t/.011)
    +.15*Math.sin(2*Math.PI*modes[2]*t)*Math.exp(-t/.005);
   out[i]=(.68*resonance+.45*damp*Math.exp(-t/.004))*(1-Math.exp(-t/.00045))*Math.min(1,(n-i)/(sr*.008));
  }
  return out;
 }
if(kind==='rack')return rackImpact(level,sr,variant);if(kind==='ball')return ballImpact(level,sr,variant);if(kind==='pocket'||kind==='iron')return pocketImpact(kind,level,sr,variant);const q=clamp(level/7,0,1),ball=kind==='ball',cue=kind==='cue',pocket=kind==='pocket',jaw=kind==='jaw',iron=kind==='iron',duration=iron?.115:ball?.045:cue?.06:pocket?.18:.09,n=Math.ceil(sr*duration),data=new Float32Array(n);let seed=(1731+variant*374761393+level*101)|0,low=0,mid=0,peak=0;const modes=iron?[[520,.30,.008],[1120,.4,.006],[2430,.48,.003],[4110,.26,.0017],[155,.23,.023]]:ball?[[1050-240*q,.39+.19*q,.0025+.002*q],[2140-400*q,.30-.12*q,.0014+.0008*q],[3820-850*q,.20-.12*q,.00070+.0003*q],[370,.06+.25*q,.004+.004*q]]:cue?[[490+variant*16,.24,.005],[1460+variant*110,.28,.0032],[3100+variant*190,.20+.14*q,.0018],[5800-variant*130,.063+.13*q,.0009],[210,.14+.13*q,.008]]:pocket?[[93,.57,.037],[175,.23,.014],[310,.10,.008]]:[[jaw?235:120,.45,jaw?.013:.019],[jaw?440:370,.24,.007],[85,.15+.13*q,.022]];for(let i=0;i<n;i++){const t=i/sr;seed=(Math.imul(seed,1664525)+1013904223)|0;const noise=seed/2147483648;low+=.055*(noise-low);mid+=.33*(noise-mid);let x=0;for(const [hz,amp,tau] of modes)x+=amp*Math.sin(2*Math.PI*hz*(1+(variant-2.5)*.007)*t)*Math.exp(-t/tau);x+=(iron?.65*(noise-mid)*Math.exp(-t/.0015):ball?(.32-.18*q)*(noise-mid)*Math.exp(-t/.00085):cue?(.26*(mid-low)*Math.exp(-t/.0024)+(.28+.35*q)*(noise-mid)*Math.exp(-t/.00125)):.35*low*Math.exp(-t/(pocket?.035:.014)));const attack=1-Math.exp(-t/(iron?.00009:ball?.000085:cue?.00023:.0008));data[i]=x*attack;peak=Math.max(peak,Math.abs(data[i]));}if(peak>0)for(let i=0;i<n;i++)data[i]*=.84/peak;return data;}
// Original sound design: quiet catch versus short rear-wall crack and damped body, no long ring.
export function pocketImpact(kind,level,sr=44100,variant=0){
 const hard=kind==='iron',q=clamp(level/7,0,1),n=Math.ceil(sr*(hard?.078:.060)),out=new Float32Array(n);let seed=(7919+variant*374761393+level*101)|0,lo=0,mid=0,peak=0;
 for(let i=0;i<n;i++){const t=i/sr;seed=(Math.imul(seed,1664525)+1013904223)|0;const noise=seed/2147483648;lo+=.075*(noise-lo);mid+=.18*(noise-mid);const thud=((hard?.32:.64)*Math.sin(2*Math.PI*(hard?184:138)*t)+.28*Math.sin(2*Math.PI*(hard?355:392)*t)+.12*Math.sin(2*Math.PI*(hard?520:612)*t))*Math.exp(-t/(hard?.014:.011)),contact=(mid-lo)*(.25+.20*q)*Math.exp(-t/.0028),crack=hard?(.52+.48*q)*((.60+.34*q)*(noise-mid)+.43*Math.sin(2*Math.PI*(1620+330*q+36*variant)*t)+.41*Math.sin(2*Math.PI*(2650+880*q+74*variant)*t)+.19*Math.sin(2*Math.PI*(4120+680*q)*t))*Math.exp(-t/(.0021+.001*q)):0,body=lo*.5*Math.exp(-t/.011),x=(thud+contact+crack+body)*(1-Math.exp(-t/(hard?.00018:.00065)));out[i]=x;peak=Math.max(peak,Math.abs(x));}
 if(peak)for(let i=0;i<n;i++)out[i]*=.84/peak*Math.min(1,(n-i)/(sr*.007));return out;
}
export function createImpactAudio(){let audio=null,master=null,active=0,counter=0,personal=null,localMatch=null;const cache=new Map();
 return {setLocalMatch(value){localMatch=value;for(const k of cache.keys())if(k.startsWith('match/'))cache.delete(k);},setPersonal(value){personal=value;for(const k of cache.keys())if(k.startsWith('personal/'))cache.delete(k);},unlock(){try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!audio){audio=new A();master=audio.createDynamicsCompressor();master.threshold.value=-7;master.knee.value=8;master.ratio.value=2.5;master.attack.value=.001;master.release.value=.035;master.connect(audio.destination);}if(audio.state==='suspended')return audio.resume().catch(()=>{});}catch(_){}},play(kind,velocity=1,pan=0,delay=0){if(!audio||audio.state!=='running'||velocity<.025||active>=32)return;try{const p=impactProfile(kind,velocity),seq=counter++,variant=seq%6;
const role=localImpactRole(p.key,velocity),custom=personal?.[p.key],match=role&&localMatch?.[role];
const bank=custom?.length?custom:match,clip=bank?.length?bank[seq%bank.length]:null;
const id=clip?(bank===custom?'personal/'+p.key:'match/'+role)+'/'+seq%bank.length:p.key+'/'+p.level+'/'+variant;let buffer=cache.get(id);if(!buffer){const data=clip?.data??synthesizeImpact(p.key,p.level,audio.sampleRate,variant);buffer=audio.createBuffer(1,data.length,clip?.rate??audio.sampleRate);buffer.getChannelData(0).set(data);cache.set(id,buffer);}const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();src.buffer=buffer;src.playbackRate.value=p.rate;filter.type='lowpass';filter.frequency.value=clip&&bank===custom?Math.max(8200,p.cutoff):p.cutoff;filter.Q.value=.45;gain.gain.value=p.gain/Math.sqrt(1+active*.045);src.connect(filter).connect(gain);let stereo=null;if(audio.createStereoPanner){stereo=audio.createStereoPanner();stereo.pan.value=clamp(pan,-.8,.8);gain.connect(stereo).connect(master);}else gain.connect(master);active++;src.onended=()=>{active=Math.max(0,active-1);src.disconnect();filter.disconnect();gain.disconnect();stereo?.disconnect();};src.start(audio.currentTime+clamp(delay,0,.1));}catch(_){}}};}
