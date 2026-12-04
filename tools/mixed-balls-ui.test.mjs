import test from 'node:test';
import assert from 'node:assert/strict';
import {MIXED_PROFILES,mixedBallPatch,mixedBallRadiusPx,mixedPosition,normalizeMixedBalls,safeMixedBall} from '../mixed-balls.js';

test('named specs retain verified pool dimensions and build per-ball input without trusting raw masses',()=>{
 const pool={profile:'pool-57',number:12,mass:6,radius:5};
 assert.deepEqual(mixedBallPatch(pool),{ballSet:'pool-57',mass:.165,radius:.028575});
 assert.equal(MIXED_PROFILES['pool-57'].inertia,.4*.165*.028575**2);
 assert.equal(safeMixedBall({...pool,number:16}),null);
 assert.deepEqual(normalizeMixedBalls({cue:pool,one:{profile:'premier-68',cue:false},two:pool},{cue:[37,40],one:[70,24]}),
  {cue:{profile:'pool-57',number:12},one:{profile:'premier-68',cue:false}});
});
test('mixed placement checks the sum of radii, not two copies of the default ball',()=>{
 const f={x:0,y:0,w:300,h:150},small={profile:'pool-57',number:0},wide={profile:'premier-68',cue:false};
 const r=mixedBallRadiusPx(small,0),rad=()=>mixedBallRadiusPx(wide,0),positions={one:[100,50]};
 assert.equal(mixedPosition(f,r,positions,rad,{x:111,y:50}),null);
 assert.deepEqual(mixedPosition(f,r,positions,rad,{x:113,y:50}),{x:113,y:50});
 assert.equal(mixedPosition(f,r,positions,rad,{x:1,y:50}),null);
});
