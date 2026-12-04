import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,cushionResponse,ballEnergy,MATCH_FAST_RAIL_RELIEF} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';
import {mixedBallPatch} from '../mixed-balls.js';
function sample(ballSet,scale){
 const c=equipmentPhysics(),spec=ballSet==='pool-57'?mixedBallPatch({profile:ballSet,number:0}):equipmentPhysics({ballSet});
 const w=makeWorld([{id:'b',x:2,y:.03,...spec}],c),b=w.balls[0];
 Object.assign(b,{vx:2.515*scale,vy:3.404*scale,rx:2.515*scale,ry:3.404*scale});
 const out=relief=>cushionResponse(b,0,-1,{...w.c,railFastLossRelief:relief});
 return {b,c:w.c,normal:out(0),fast:out(MATCH_FAST_RAIL_RELIEF)};
}
test('experiment helps only eligible fast Russian contacts and remains dissipative',()=>{
 for(const kind of ['super-pro-67','premier-68']){
  const {b,c,normal,fast}=sample(kind,1);
  assert.ok(Math.hypot(fast.vx,fast.vy)-Math.hypot(normal.vx,normal.vy)>.20);
  assert.ok(ballEnergy({...b,...fast},c)<ballEnergy(b,c));
  const slow=sample(kind,.55);assert.deepEqual(slow.normal,slow.fast);
 }
 const pool=sample('pool-57',1);assert.deepEqual(pool.normal,pool.fast);
});
