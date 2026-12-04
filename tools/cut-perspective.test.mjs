import test from 'node:test';
import assert from 'node:assert/strict';
import {cutPerspective} from '../cut-perspective.js';

test('cue-eye perspective is depth-dependent without changing the near cut',()=>{
 const a=cutPerspective(.2,.6),b=cutPerspective(2,.6);
 assert.equal(a.near.x,b.near.x);
 assert.ok(b.far.r<a.far.r&&b.far.y<a.far.y&&a.far.y<a.near.y);
 assert.ok(b.projected.x-b.projected.r>b.near.x-b.near.r || b.projected.x+b.projected.r<b.near.x+b.near.r);
 assert.equal(b.meters,2);
 assert.equal(cutPerspective(undefined).meters,null);
});

test('both signs of 17% cut keep the proper overlap at the target plane',()=>{
 for(const distance of [.15,.49,2.25])for(const size of [.84,1,1.19]){
  const L=cutPerspective(distance,-.83,size),R=cutPerspective(distance,.83,size);
  for(const [sign,v] of [[-1,L],[1,R]]){
   const sum=v.far.r+v.projected.r;
   const shift=v.projected.x-v.far.x;
   assert.equal(Math.sign(shift),sign);
   assert.ok(Math.abs((sum-Math.abs(shift))/sum-.17)<1e-10);
   assert.equal(v.projected.y,v.far.y);
  }
  assert.ok(Math.abs((L.projected.x+R.projected.x)/2-L.far.x)<1e-10);
 }
});
