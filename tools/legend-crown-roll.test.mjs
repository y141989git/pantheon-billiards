import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeWorld,step,MODEL} from '../physics-russian.js';
import {equipmentPhysics} from '../equipment-profiles.js';

function rollingDistance(speed,time,roll){
 const params={...equipmentPhysics(),roll,recordVisuals:false};
 const w=makeWorld([{id:'cue',x:.45,y:.875}],params),b=w.balls[0];
 Object.assign(b,{vx:speed,rx:speed});w.running=true;
 while(w.running&&w.time+.0005<time)step(w);
 assert.equal(w.events.length,0);
 assert.equal(w.c.railRestitution,params.railRestitution);
 return b.x-.45;
}
test('Legend Crown roll is closer on independent no-contact windows; default is unchanged',()=>{
 assert.equal(MODEL.roll,.018);
 for(const [v,t,visible] of [[.5167,3,1.237],[.6608,4.999,2.397]]){
  assert.ok(Math.abs(rollingDistance(v,t,.0073)-visible)<.025);
  assert.ok(Math.abs(rollingDistance(v,t,MODEL.roll)-visible)>.45);
 }
});
test('trial setting is deliberate and not selected by default',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/<option value="0\.0073">Легенда Короны · опыт<\/option>/);
 assert.match(html,/<option value="0\.018" selected>Стандартный<\/option>/);
});
