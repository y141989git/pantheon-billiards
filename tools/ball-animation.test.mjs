import test from 'node:test';
import assert from 'node:assert/strict';
import {createBallFrameSampler,createBallVisualPainter} from '../ball-animation.js';
import {createShotClock} from '../shot-analysis.js';

const ball={id:'cue',x:1,y:2,potted:false};
const at=b=>[b.x,b.y];
test('SVG sampler blends only the last completed fixed step and does not alter the model',()=>{
 const b={...ball},w={time:0,running:true,balls:[b],contacts:0,events:[]};
 const f=createBallFrameSampler();f.capture(w);b.x=1.004;w.time=.001;f.finish(w);
 assert.deepEqual(f.position(w,b,.25,at),[1.001,2]);
 assert.deepEqual(f.position(w,b,1,at),[1.004,2]);
 assert.equal(b.x,1.004);
 assert.deepEqual(f.position({...w},b,.25,at),[1.004,2]);
});
test('contacts and potted-ball visibility use exact state, not interpolated positions',()=>{
 const b={...ball},w={time:0,running:true,balls:[b],contacts:0,events:[]};
 const f=createBallFrameSampler();f.capture(w);w.time=.001;w.events.push({kind:'jaw'});b.x=1.004;f.finish(w);
 assert.deepEqual(f.position(w,b,.25,at),[1.004,2]);
 f.capture(w);w.time=.002;b.potted=true;f.finish(w);
 assert.equal(f.position(w,b,.25,at),null);
});
test('renderer phase exposes leftover time without altering fixed steps',()=>{
 const c=createShotClock();assert.equal(c.take(0),0);
 assert.equal(c.take(16.5),16);assert.ok(Math.abs(c.phase-.5)<1e-9);
 assert.equal(c.take(33),17);assert.ok(c.phase<1e-9);
 c.reset();assert.equal(c.phase,0);
});
const el=()=>({style:{display:'',opacity:''},dataset:{},writes:[],
 setAttribute(k,v){this.writes.push([k,v]);},hasAttribute(k){return k==='data-pocket-fall'&&'pocketFall' in this.dataset;}});
test('a stationary ball produces no redundant SVG writes across frames',()=>{
 const g=el(),shade=el(),shadow=el(),paint=createBallVisualPainter(),visual={shade,shadow},point=[1,2];
 assert.equal(paint(g,visual,point,1,null),true);
 assert.deepEqual(g.writes,[['transform','translate(1 2) scale(1)'],['opacity','1']]);
 assert.deepEqual(shade.writes,[['opacity','0']]);
 for(let i=0;i<60;i++)paint(g,visual,[1,2],1,null);
 assert.equal(g.writes.length,2);assert.equal(shade.writes.length,1);
 paint(g,visual,[1.1,2],1,null);assert.equal(g.writes.length,3);
});
test('pocket fade and clean return are updated even if the pose is unchanged',()=>{
 const g=el(),shade=el(),shadow=el(),paint=createBallVisualPainter(),v={shade,shadow};
 paint(g,v,[1,2],.7,{phase:'sink',opacity:.5,shade:.2});
 assert.equal(g.dataset.pocketFall,'sink');assert.equal(shadow.style.opacity,'0');
 assert.equal(paint(g,v,null,1,null),false);assert.equal(g.style.display,'none');assert.equal(g.dataset.pocketFall,undefined);
 paint(g,v,[1,2],1,null);assert.equal(g.style.display,'');assert.equal(shadow.style.opacity,'');assert.deepEqual(g.writes.at(-1),['opacity','1']);
});
