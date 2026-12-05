import test from 'node:test';
import assert from 'node:assert/strict';
import {poolEquipment,poolField,poolRadius} from '../pool-geometry.js';
import {poolCue,poolRack,poolCueMarkup,launchPool,stepPool} from '../pool-shot.js';

test('the pool equipment has independent 9-foot dimensions and a 58-inch cue',()=>{
 assert.equal(poolEquipment.length,2540);
 assert.equal(poolEquipment.width,1270);
 assert.equal(poolEquipment.diameter,57.15);
 assert.equal(poolCue.length,1473.2);
 assert.match(poolCueMarkup(23),/rotate\(23\)/);
});
test('the rack has a legal 8-ball arrangement without overlap',()=>{
 const rack=poolRack();
 assert.deepEqual(Object.keys(rack),Array.from({length:16},(_,i)=>String(i)));
 assert.equal(rack[8][1],poolField.y+poolField.h/2);
 assert.equal(rack[1][0],poolField.x+poolField.w*.75);
 assert.equal(rack[6][0],rack[9][0]);
 const v=Object.values(rack);
 for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++) assert.ok(Math.hypot(v[i][0]-v[j][0],v[i][1]-v[j][1])>=2*poolRadius);
});
test('a break transfers momentum and the board settles with finite coordinates',()=>{
 const setup=poolRack(),balls=launchPool(setup,0,3.6);
 let steps=0;while(stepPool(balls)&&steps++<9000){}
 assert.ok(steps<9000);
 assert.ok(balls.filter(b=>b.id!=='0'&&Math.hypot(b.x-setup[b.id][0],b.y-setup[b.id][1])>1).length>=9);
 assert.ok(balls.every(b=>[b.x,b.y,b.vx,b.vy].every(Number.isFinite)));
});
test('a central pocket is open while the adjacent rail rebounds the ball',()=>{
 const {x,y,w}=poolField;
 const pot=launchPool({0:[x+w/2,y+60]},-Math.PI/2,1);
 const rail=launchPool({0:[x+w/2+65,y+60]},-Math.PI/2,1);
 for(let i=0;i<175;i++){stepPool(pot);stepPool(rail);}
 assert.equal(pot[0].out,true);
 assert.equal(rail[0].out,false);
 assert.ok(rail[0].vy>0);
});
