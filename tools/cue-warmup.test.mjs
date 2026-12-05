import {cueImpactFlex,CUE_FLEX_SECONDS} from "../cue-stroke.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import {preparedStrokePlan,preparedStrokeAt,strokeGeometry} from '../cue-stroke.js';

test('two 10 mm feathers return to the same clearance without contacting the cue ball',()=>{
 const p=preparedStrokePlan(3.8,4,5,250),distance=t=>preparedStrokeAt(p,t),period=p.featherMs;
 assert.deepEqual([0,.5,1,1.5,2].map(n=>distance(n*period)),[5,15,5,15,5]);
 assert.equal(distance(-1),5);
 for(let t=0;t<p.contactMs;t+=.25)assert.ok(distance(t)>0);
 assert.equal(distance(p.contactMs),0);
 assert.equal(distance(p.contactMs+20),0);
});
test('stronger stroke holds farther back and accelerates without a jump at phase boundaries',()=>{
 const ordinary=preparedStrokePlan(2.5,2.8),strong=preparedStrokePlan(3.5,3.8),max=preparedStrokePlan(4,4.6);
 assert.ok(ordinary.holdMs<strong.holdMs&&strong.holdMs<max.holdMs);
 assert.equal(max.travel,strokeGeometry(4).backswingMM);
 const holdStart=max.warmupMs+max.backMs,fwd=holdStart+max.holdMs;
 assert.equal(preparedStrokeAt(max,holdStart),max.travel);
 assert.equal(preparedStrokeAt(max,fwd),max.travel);
 const f=t=>preparedStrokeAt(max,fwd+t*max.forwardMs);
 const moves=[0,.25,.5,.75].map(t=>f(t)-f(t+.25));
 assert.ok(moves.every((v,i)=>i===0?v>0:v>moves[i-1]));
});
test('a large starting clearance can feather towards contact safely',()=>{
 const p=preparedStrokePlan(.1,1,100,150);
 assert.equal(preparedStrokeAt(p,0),p.travel);
 assert.equal(preparedStrokeAt(p,p.featherMs/2),p.travel-10);
 assert.ok(preparedStrokeAt(p,p.featherMs/2)>0);
});

test('strong draw rings down only after contact and respects reduced motion', () => {
  assert.equal(cueImpactFlex(3, -.65, .02),0);
  assert.equal(cueImpactFlex(4, -.65, 0),0);
  assert.equal(cueImpactFlex(4, -.65, CUE_FLEX_SECONDS),0);
  assert.equal(cueImpactFlex(4, -.65, .02, true),0);
  assert.ok(cueImpactFlex(4, -.65, .02)>cueImpactFlex(4, .65, .02));
  assert.ok(cueImpactFlex(4, -.65, .055)<0);
  assert.ok(Math.abs(cueImpactFlex(4, -.65, .175))<Math.abs(cueImpactFlex(4, -.65, .02)));
});

test('4.5 automatic stroke draws back farther and slower, holds longer and approaches faster than 4',()=>{
 const a=preparedStrokePlan(4,4.59,5,350),b=preparedStrokePlan(4.5,5.24,5,350);
 assert.ok(b.travel>a.travel&&b.backMs>a.backMs&&b.holdMs>a.holdMs&&b.forwardMs<a.forwardMs);
 assert.ok(b.travel<strokeGeometry(4.5,350).bridgeMM);
 const t=b.warmupMs+b.backMs;
 assert.equal(preparedStrokeAt(b,t+b.holdMs/2),b.travel);
 for(let i=0;i<4;i++)assert.ok(preparedStrokeAt(b,t+b.holdMs+b.forwardMs*i/4)>preparedStrokeAt(b,t+b.holdMs+b.forwardMs*(i+1)/4));
 assert.equal(preparedStrokeAt(b,b.contactMs),0);
});

test('a settled in-off bridge adds only a stationary lead-in before otherwise identical cue motion',()=>{
 const ordinary=preparedStrokePlan(2.16,2.4,5,250),pause=140;
 const self=preparedStrokePlan(2.16,2.4,5,250,Infinity,pause);
 assert.equal(self.contactMs-ordinary.contactMs,pause);
 assert.equal(self.backMs,ordinary.backMs);
 assert.equal(self.holdMs,ordinary.holdMs);
 assert.equal(self.forwardMs,ordinary.forwardMs);
 for(const t of [0,20,120,pause])assert.equal(preparedStrokeAt(self,t),ordinary.from);
 for(let t=0;t<=ordinary.contactMs;t+=7.5)assert.equal(preparedStrokeAt(self,pause+t),preparedStrokeAt(ordinary,t));
 assert.equal(preparedStrokeAt(self,self.contactMs),0);
});

test('AI sets up with two long-short cycles, pauses at the tip, then uses the unmodified final stroke',async()=>{
 const {aiPreparedStroke}=await import('../cue-stroke.js');
 const base=preparedStrokePlan(3.8,4.2,5,250,Infinity,140);
 const ai=aiPreparedStroke(base);
 let t=ai.setupPauseMs,peaks=[];
 for(const waggle of ai.practiceWaggles){
  assert.equal(preparedStrokeAt(ai,t),ai.from);
  peaks.push(preparedStrokeAt(ai,t+waggle.ms/2)-ai.from);
  t+=waggle.ms;
 }
 assert.equal(peaks.length,4);
 assert.ok(peaks[0]>2*peaks[1]&&peaks[2]>2*peaks[3]&&peaks[1]>0&&peaks[3]>0);
 assert.equal(preparedStrokeAt(ai,t+ai.tipPauseMs/2),ai.from);
 const beginBase=base.setupPauseMs+base.warmupMs,beginAi=t+ai.tipPauseMs;
 for(let dt=0;dt<=base.contactMs-beginBase;dt+=5)
  assert.ok(Math.abs(preparedStrokeAt(ai,beginAi+dt)-preparedStrokeAt(base,beginBase+dt))<1e-8);
 assert.equal(preparedStrokeAt(ai,ai.contactMs),0);
});

test('AI waggles cannot exceed the planned rail clearance or contact the cue ball early',async()=>{
 const {aiPreparedStroke}=await import('../cue-stroke.js');
 for(const clearance of [1,5,8,12,30,110]){
  const ai=aiPreparedStroke(preparedStrokePlan(3.4,4,5,220,clearance));
  for(let t=0;t<ai.contactMs;t+=2){
   const distance=preparedStrokeAt(ai,t);
   assert.ok(distance>0&&distance<=clearance);
  }
  assert.equal(preparedStrokeAt(ai,ai.contactMs),0);
 }
});
