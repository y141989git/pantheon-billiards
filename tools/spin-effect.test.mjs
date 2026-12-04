import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorld,strikeAtSpeed} from '../physics-russian.js';
import {mountSpinEffect,spinProjection,spinGlyph,sandboxSpinMarkers} from '../spin-effect.js';

function ballAt(side,vertical=0,angle=0){
 const world=makeWorld([{id:'cue',x:.7,y:.6}]);
 strikeAtSpeed(world,'cue',angle,2,vertical,side);
 return world.balls[0];
}
test('actual right side renders counterclockwise from above, left clockwise',()=>{
 const right=spinProjection(ballAt(.5)),left=spinProjection(ballAt(-.5));
 assert.equal(right.direction,-1);assert.equal(left.direction,1);
 assert.match(spinGlyph(right,8),/ 1 0 /);assert.match(spinGlyph(left,8),/ 1 1 /);
 assert.equal(right.squash,1);assert.equal(left.squash,1);
});
test('actual planar spin skews the ring, and the axis follows shot direction',()=>{
 const horizontal=spinProjection(ballAt(.4,-.5));
 const diagonal=spinProjection(ballAt(.4,-.5,Math.PI/4));
 assert.ok(horizontal.squash<.9&&horizontal.squash>.24);
 assert.ok(Math.abs(diagonal.angle-horizontal.angle-Math.PI/4)<1e-9);
 assert.notEqual(spinGlyph(horizontal,8,1),spinGlyph(horizontal,8,2));
 assert.equal(spinGlyph(horizontal,8,1,true),spinGlyph(horizontal,8,2,true));
});
test('no effect for disabled, potted, pure rolling or very small side spin',()=>{
 const right=ballAt(.5);
 assert.equal(spinProjection(right,false),null);
 assert.equal(spinProjection({...right,potted:true}),null);
 assert.equal(spinProjection(ballAt(0,1)),null);
 assert.equal(spinProjection({...right,wz:-.01}),null);
});
function spinLayer(ids=['cue']){
 class Node {
  children=[]; attrs={};
  constructor(doc){this.ownerDocument=doc;}
  append(...items){this.children.push(...items);}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
 }
 const doc={createElementNS(){return new Node(this);}};
 const svg=new Node(doc),effect=mountSpinEffect(svg,ids,({x,y})=>[x,y],200);
 const node=svg.children[0].children[0];
 return {svg,effect,node};
}
test('overlay hides during pause before strike and on disable; reuse nodes between frames',()=>{
 const {svg,effect,node}=spinLayer();
 const ball=ballAt(.5),world={running:true,balls:[ball],c:{radius:.0335},time:0};
 effect.paint(world,false);assert.equal(node.attrs.display,'none');
 effect.paint(world,true);assert.equal(node.attrs.display,undefined);
 effect.paint({...world,time:1},true);assert.equal(node,svg.children[0].children[0]);
 effect.paint({...world,balls:[]},true);assert.equal(node.attrs.display,'none');
 effect.paint(world,true);effect.paint(null,true);assert.equal(node.attrs.display,'none');
});

test('sandbox marker follows measured sphere orientation, not elapsed time',()=>{
 const r=8,reference=sandboxSpinMarkers([1,0,0,0],r);
 const omega=Math.SQRT1_2;
 const clockwise=sandboxSpinMarkers([omega,0,0,omega],r);
 const anticlockwise=sandboxSpinMarkers([omega,0,0,-omega],r);
 assert.ok(Math.abs(clockwise[0].x+reference[0].y)<1e-10);
 assert.ok(Math.abs(clockwise[0].y-reference[0].x)<1e-10);
 assert.ok(Math.abs(anticlockwise[0].x-reference[0].y)<1e-10);
 assert.ok(Math.abs(anticlockwise[0].y+reference[0].x)<1e-10);
 assert.deepEqual(sandboxSpinMarkers([omega,0,0,omega],r,true),reference);
 assert.equal(reference[4],null);
 assert.notEqual(sandboxSpinMarkers([0,1,0,0],r)[4],null);
});

test('larger measured angular speed turns faster, using 67/68 mm radii',()=>{
 const a={rx:0,ry:0,wz:.18},b={rx:0,ry:0,wz:.73};
 const weak=spinProjection(a),strong=spinProjection(b);
 assert.ok(weak.rate>0&&strong.rate>weak.rate&&strong.rate<10);
 assert.ok(spinProjection({...b,rx:.9,ry:1}).rate>strong.rate);
 assert.ok(spinProjection(b,true,0,.0335).rate>spinProjection(b,true,0,.034).rate);
 assert.equal(weak.rpm,.18/.0335*60/(2*Math.PI));
});

test('mirrored spins integrate real speed over simulation time without jerking on slowdown',()=>{
 for(const sign of [-1,1]){
  const {effect,node}=spinLayer();
  const ball={id:'cue',x:10,y:15,vx:.4,vy:0,rx:0,ry:0,wz:sign*.75};
  const world={running:true,balls:[ball],c:{radius:.0335},time:0};
  const pos=()=>node.children[1].attrs.d,paint=()=>effect.paint(world,true);
  paint();
  const p1=spinProjection(ball),start=-.78,dt=.05,r=6.7;
  assert.equal(pos(),spinGlyph(p1,r,start));
  world.time=dt;paint();
  assert.equal(pos(),spinGlyph(p1,r,start+sign*dt*p1.rate));
  const held=pos();paint();assert.equal(pos(),held);
  ball.wz=sign*.15;world.time=2*dt;paint();
  const p2=spinProjection(ball),phase=start+sign*dt*(p1.rate+(p1.rate+p2.rate)*.5);
  assert.equal(pos(),spinGlyph(p2,r,phase));
  assert.ok(p2.rate<p1.rate);
  world.time=3*dt;paint();
  assert.equal(pos(),spinGlyph(p2,r,phase+sign*dt*p2.rate));
 }
});

test('same ball is followed into visibly flatter rolling, while an unrelated rolling ball stays clean',()=>{
 const {svg,effect,node}=spinLayer(['cue','one']);
 const cue={id:'cue',x:10,y:15,vx:.4,vy:0,rx:0,ry:0,wz:-.15};
 const object={...cue,id:'one',rx:.4,wz:0};
 const world={running:true,balls:[cue,object],c:{radius:.0335},time:0};
 effect.paint(world,false);
 world.time=.2;Object.assign(cue,{rx:.14,ry:.2,wz:-.08});effect.paint(world,true);
 assert.equal(node.attrs['data-spin-state'],'side');
 const squash=Number(node.attrs['data-spin-squash']);
 assert.ok(squash<.4);
 world.time=.25;Object.assign(cue,{x:20,rx:.4,ry:.25,wz:.001});effect.paint(world,true);
 assert.equal(node.attrs.display,undefined);
 assert.equal(node.attrs['data-spin-direction'],'ccw');
 assert.equal(node.attrs['data-spin-state'],'roll');
 assert.equal(node.attrs.transform,'translate(20.00 15.00)');
 assert.ok(Number(node.attrs['data-spin-squash'])<squash);
 assert.equal(svg.children[0].children[1].attrs.display,'none');
 assert.equal(spinProjection(cue),null);
 world.time=.3;Object.assign(cue,{vx:0,vy:0,rx:0,ry:0,wz:0});effect.paint(world,true);
 assert.equal(node.attrs.display,'none');
 Object.assign(cue,{vx:.8,rx:.8});effect.paint(world,true);
 assert.equal(node.attrs.display,'none');
});

test('time rewind or a new shot does not transfer tracked side spin to plain rolling',()=>{
 const {effect,node}=spinLayer();
 const b={id:'cue',x:10,y:15,vx:.4,vy:0,rx:.3,ry:.4,wz:.12};
 const world={running:true,balls:[b],c:{radius:.0335},time:.3};
 effect.paint(world,true);
 b.wz=0;world.time=.4;effect.paint(world,true);
 assert.equal(node.attrs['data-spin-state'],'roll');
 effect.paint({...world},true);
 assert.equal(node.attrs.display,'none');
 b.wz=.2;effect.paint(world,true);
 b.wz=0;world.time=.1;effect.paint(world,true);
 assert.equal(node.attrs.display,'none');
});

test('mixed replay arrows use each recorded ball radius for the SVG and angular speed',()=>{
 const {svg,effect}=spinLayer(['cue','one']);
 const cue={id:'cue',x:10,y:15,vx:.4,vy:0,rx:0,ry:0,wz:.2,radius:.028575};
 const one={...cue,id:'one',radius:.034};
 effect.paint({running:true,balls:[cue,one],c:{radius:.0335},time:0},true);
 const [small,large]=svg.children[0].children;
 const arcRadius=node=>Number(node.children[1].attrs.d.match(/ A ([0-9.]+)/)[1]);
 assert.equal(arcRadius(small),Number((cue.radius*200*1.42).toFixed(2)));
 assert.equal(arcRadius(large),Number((one.radius*200*1.42).toFixed(2)));
 assert.ok(Number(small.attrs['data-spin-rpm'])>Number(large.attrs['data-spin-rpm']));
});
