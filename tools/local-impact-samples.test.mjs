import test from 'node:test';
import assert from 'node:assert/strict';
import {loadLocalMatchImpacts} from '../local-impact-samples.js';
import {localImpactRole,impactProfile,synthesizeImpact} from '../impact-audio.js';
function sampleWave(){
 const n=960,r=16000,out=new Uint8Array(44+2*n),d=new DataView(out.buffer);
 for(const [i,t] of [[0,'RIFF'],[8,'WAVE'],[12,'fmt '],[36,'data']])out.set(Uint8Array.from(t,x=>x.charCodeAt(0)),i);
 for(const [i,v] of [[4,36+2*n],[16,16],[24,r],[28,2*r],[40,2*n]])d.setUint32(i,v,true);
 for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])d.setUint16(i,v,true);
 for(let i=0;i<n;i++)d.setInt16(44+2*i,Math.round(18000*Math.sin(i*.2)*Math.exp(-i/100)),true);
 return out.buffer;
}
test('contact roles are selected by actual impact speed, rail remains muted',()=>{
 assert.equal(localImpactRole('ball',.9),'ballSoft');
 assert.equal(localImpactRole('ball',1.7),null);
 assert.equal(localImpactRole('ball',2.8),'ballHard');
 assert.equal(localImpactRole('iron',1.6),'ironSoft');
 assert.equal(localImpactRole('iron',2.9),'iron');
 assert.equal(localImpactRole('rail',4.5),'rail');
 assert.ok(impactProfile('rail',3).gain<impactProfile('ball',3).gain);
 assert.notDeepEqual(synthesizeImpact('iron',5,16000,2),synthesizeImpact('iron',2,16000,4));
});
test('only loopback consumes a same-origin sanitized local pack; bad clips fall back',async()=>{
 let requests=[];
 const base=new URL('http://127.0.0.1:8769/assets/local-impacts/');
 const fetch=async(url,{mode,redirect})=>{
  assert.equal(mode,'same-origin');assert.equal(redirect,'error');
  requests.push(url.pathname);
  if(url.pathname.endsWith('manifest.json'))return {ok:true,json:()=>({ballSoft:['ball-soft.wav','../bad.wav','ball-soft.wav'],iron:['bad.wav'],unknown:['foreign.wav']})};
  return {ok:true,arrayBuffer:()=>url.pathname.endsWith('ball-soft.wav')?sampleWave():new ArrayBuffer(50)};
 };
 assert.equal(await loadLocalMatchImpacts({hostname:'example.org',base,fetch}),null);
 assert.deepEqual(requests,[]);
 const pack=await loadLocalMatchImpacts({hostname:'127.0.0.1',base,fetch});
 assert.deepEqual(Object.keys(pack),['ballSoft']);
 assert.equal(pack.ballSoft[0].data.length,960);
 assert.equal(requests.length,3);
});
