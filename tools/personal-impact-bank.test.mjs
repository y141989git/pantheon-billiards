import test from 'node:test';
import assert from 'node:assert/strict';
import {collectImpactFiles,decodeImpactWav,classifyImpactFile,restoreImpactBank,persistImpactBank,BANK_KINDS,IMPACT_BANK_KEY} from '../personal-impact-bank.js';
import {createImpactAudio,synthesizeImpact} from '../impact-audio.js';

function exampleWav(hz=420){const n=2400,sr=48000,b=new Uint8Array(44+n*2),d=new DataView(b.buffer);
 const s=(i,v)=>[...v].forEach((c,j)=>b[i+j]=c.charCodeAt(0));
 s(0,'RIFF');d.setUint32(4,b.length-8,true);s(8,'WAVE');s(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,n*2,true);
 for(let i=0;i<n;i++)d.setInt16(44+2*i,Math.round(14000*Math.sin(hz*i/sr*2*Math.PI)*Math.exp(-i/520)),true);
 return b;}
const file=(name,b)=>({name,size:b.length,arrayBuffer:async()=>b.buffer});
test('local bank validates short PCM WAVs and keeps types and corrupt files separate',async()=>{
 const clips=await collectImpactFiles([file('OnBill-01-cue-tip-26m17s405.wav',exampleWav()),file('OnBill-02-single-ball-contact-26m19s623.wav',exampleWav(620)),file('OnBill-03-rack-cluster-26m17s825.wav',exampleWav(560)),file('cue-junk.wav',new Uint8Array(20)),file('unknown.wav',exampleWav())]);
 assert.equal(clips.count,3);assert.equal(clips.skipped,2);
 assert.deepEqual(BANK_KINDS.map(k=>clips.clips[k].length),[1,1,1]);
 assert.equal(classifyImpactFile('OnBill-06-ball-contact.wav'),'ball');
 assert.equal(decodeImpactWav(exampleWav()).rate,48000);
 assert.equal(decodeImpactWav(exampleWav().slice(0,-88)),null);
 assert.ok([...clips.clips.cue[0].data].every(x=>Math.abs(x)<=.781));
});
test('browser storage preserves WAV set and toggle without sending anything',async()=>{
 const bank=await collectImpactFiles([file('cue-mine.wav',exampleWav())]),m=new Map();
 const storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 persistImpactBank(storage,{enabled:true,clips:bank.clips});
 const state=restoreImpactBank(storage);assert.ok(state.enabled);assert.deepEqual(state.clips.cue[0].data,bank.clips.cue[0].data);
 m.set(IMPACT_BANK_KEY,'broken');assert.equal(restoreImpactBank(storage).enabled,false);
});
test('rack and cue have different bounded built-in voices and real AudioContext buffer selection honours categories',()=>{
 const rack=synthesizeImpact('rack',7,44100,0),rack2=synthesizeImpact('rack',7,44100,5),cue=synthesizeImpact('cue',7,44100,0);
 assert.ok(rack.length>cue.length&&rack.every(x=>Math.abs(x)<=.831));assert.notDeepEqual(rack,rack2);
 const seen=[],node=()=>({connect(target){return target;},disconnect(){}});
 let prev=globalThis.window;
 globalThis.window={AudioContext:class{
  state='running';sampleRate=44100;currentTime=1;destination={};
  createDynamicsCompressor(){return {...node(),threshold:{},knee:{},ratio:{},attack:{},release:{}};}
  createBuffer(_,length,rate){return {length,sampleRate:rate,getChannelData:()=>new Float32Array(length)};}
  createBufferSource(){return {...node(),playbackRate:{},start(){seen.push(this.buffer.sampleRate);this.onended();}};}
  createBiquadFilter(){return {...node(),frequency:{},Q:{}};}
  createGain(){return {...node(),gain:{}};}
 }};
 try{
  const a=createImpactAudio();a.unlock();a.setPersonal({cue:[decodeImpactWav(exampleWav())]});a.play('cue',3);a.play('ball',3);a.setPersonal(null);a.play('cue',3);
  assert.deepEqual(seen,[48000,44100,44100]);
 }finally{if(prev===undefined)delete globalThis.window;else globalThis.window=prev;}
});
