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
test('overlay hides during pause before strike and on disable; reuse nodes between frames',()=>{
 class Node {
  children=[]; attrs={};
  constructor(doc){this.ownerDocument=doc;}
  append(...items){this.children.push(...items);}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
 }
 const doc={createElementNS(){return new Node(this);}};
 const svg=new Node(doc),effect=mountSpinEffect(svg,['cue'],({x,y})=>[x,y],200);
 const node=svg.children[0].children[0];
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
