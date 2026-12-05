import test from 'node:test';
import assert from 'node:assert/strict';
import {cutPerspective,cutShiftMM} from '../cut-perspective.js';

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
  assert.equal(L.near.x,R.near.x);
  assert.equal(L.projected.x,R.projected.x);
  assert.ok(Math.abs((L.far.x+R.far.x)/2-L.near.x)<1e-10);
 }
});

test('far and near projected balls grow without spilling out of the unchanged viewBox',()=>{
 for(const distance of [.067,.3,1,2.4,3.8])for(const offset of [-.99,0,.99])for(const ratio of [.65,1,1.33]){
  const p=cutPerspective(distance,offset,ratio);
  assert.ok(p.near.r>18&&p.far.r>=p.near.r*.50*ratio);
  for(const ball of [p.near,p.far,p.projected]){
   assert.ok(ball.y-ball.r>=0&&ball.y+ball.r<=86);
   assert.ok(ball.x-ball.r>=0&&ball.x+ball.r<=220);
  }
 }
});

test('measured cut shift scales with the two ball radii in millimetres',()=>{
 assert.equal(cutShiftMM(0,.0335,.034),0);
 assert.equal(cutShiftMM(-.5,.0335,.034),33.75);
 assert.equal(cutShiftMM(.5,.0335,.034),33.75);
});
