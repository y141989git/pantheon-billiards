import {test} from 'node:test';
import assert from 'node:assert/strict';
import {correctSelectedPocket} from '../pocket-solver.js';
import {makeWorld,strike,step,MODEL} from '../physics-russian.js';
import {formatSideDistance} from '../side-projection.js';
const balls=[{id:'cue',x:1.75,y:1.31},{id:'one',x:1.75,y:.40}];
const before=-Math.PI/2,power=2,side=.6,vertical=0,c={...MODEL,squirtDegrees:1.8};
function pots(balls,aim,v,h){const w=makeWorld(balls,c);strike(w,'cue',aim,power,v,h);while(w.running)step(w);return w.events.find(e=>e.kind==='pocket'&&e.ids.includes('one'))?.pocket;}
test('same-pocket aim correction keeps spin and power and verifies the pot',()=>{
 assert.equal(pots(balls,before,0,0),'TM');
 assert.notEqual(pots(balls,before,vertical,side),'TM');
 const result=correctSelectedPocket(balls,'cue','one','TM',before,power,vertical,side,c);
 assert.ok(result);assert.equal(result.power,power);assert.equal(result.vertical,vertical);assert.equal(result.side,side);
 assert.ok(Math.abs(result.angle-before)<4*Math.PI/180);
 assert.equal(pots(balls,result.angle,vertical,side),'TM');
 assert.equal(correctSelectedPocket(balls,'cue','one','BR',before,power,vertical,side,c),null);
});
test('side distance uses the exact requested format',()=>{
 assert.equal(formatSideDistance(.57,.57/.067),'57 см (8,5 шаров)');
 assert.equal(formatSideDistance(.266,.266/.068),'26,6 см (3,9 шаров)');
});

test('Enter infers the nearby third corner from the first leg and verifies a direct pot',async()=>{
 const {inferEnterPocket}=await import('../pocket-aim-assist.js');
 const position=[{id:'cue',x:.10,y:1.50},{id:'two',x:2.21,y:.875}];
 const from=[2.21,.875],cue=[.10,1.50],heading=Math.atan2(from[1]-cue[1],from[0]-cue[0]);
 const field={x:0,y:0,w:3.5,h:1.75};
 assert.equal(inferEnterPocket(from,cue,field),'TR');
 assert.equal(inferEnterPocket([2.21,.875],[.1,.875],field),null);
 assert.equal(inferEnterPocket(from,[2.9,.875],field),null);
 const result=correctSelectedPocket(position,'cue','two','TR',heading,3.59,.0141/MODEL.radius,0,MODEL);
 assert.ok(result);
 assert.ok(Math.abs((1-Math.abs(result.offset))-.69)<.025);
 const w=makeWorld(position);strike(w,'cue',result.angle,result.power,result.vertical,result.side);
 while(w.running)step(w);
 assert.equal(w.events.find(e=>e.kind==='pocket'&&e.ids.includes('two'))?.pocket,'TR');
});

test('selected five points to the third corner with the nearby blue ball left untouched',async()=>{
 const {inferEnterPocket}=await import('../pocket-aim-assist.js');
 const cue=[2.619,1.235],five=[2.976,.417],blue=[1.755,.485];
 const layout=[{id:'cue',x:cue[0],y:cue[1]},{id:'ball5',x:five[0],y:five[1]},{id:'two',x:blue[0],y:blue[1]}];
 const pocket=inferEnterPocket(five,cue,{x:0,y:0,w:3.5,h:1.75});
 assert.equal(pocket,'TR');
 const cfg={...MODEL,radius:.0335};
 const result=correctSelectedPocket(layout,'cue','ball5',pocket,Math.atan2(five[1]-cue[1],five[0]-cue[0]),2.5,-.0125/cfg.radius,0,cfg);
 assert.ok(result);
 const w=makeWorld(layout,cfg);strike(w,'cue',result.angle,result.power,result.vertical,result.side);
 while(w.running)step(w);
 assert.equal(w.events.find(e=>e.kind==='pocket'&&e.ids.includes('ball5'))?.pocket,'TR');
 assert.ok(!w.events.some(e=>e.ids.includes('two')));
});
