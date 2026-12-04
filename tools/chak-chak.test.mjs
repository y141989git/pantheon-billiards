import assert from 'node:assert/strict';
import test from 'node:test';
import {detectChakChak,chakRailLabelPlacement} from '../chak-chak.js';
import {predict} from '../physics-russian.js';
import {cueStopZone} from '../stop-zone.js';

const pair=(time,ids=['cue','one'])=>({kind:'ball',time,ids,centers:{one:[3.16,.91]}});
const rail=(time,options={})=>({kind:'rail',time,ids:['one'],x:3.465,y:.91,nx:-1,ny:0,...options});
const valid=[pair(.15),rail(.23),pair(.35,['one','cue'])];

test('a compact same-pair collision, object cushion, and second collision is a chak',()=>{
 assert.deepEqual(detectChakChak(valid,'cue'),{object:'one',point:[3.465,.91],normal:[-1,0]});
});

test('reject jaws, the cue alone rebounding, another ball contact, and distant or delayed kisses',()=>{
 for(const events of [
  [valid[0],valid[2]],
  [valid[0],rail(.23,{kind:'jaw'}),valid[2]],
  [valid[0],rail(.23,{ids:['cue']}),valid[2]],
  [valid[0],valid[1],pair(.24,['one','two']),valid[2]],
  [valid[0],pair(.20),valid[1],valid[2]],
  [valid[0],rail(.23,{x:2}),valid[2]],
  [valid[0],valid[1],pair(.90)],
  [valid[0],valid[1],rail(.29),valid[2]],
  [valid[0],valid[1],rail(.29,{kind:'pocket'}),valid[2]],
 ]) assert.equal(detectChakChak(events,'cue'),null,JSON.stringify(events));
});

test('same predictive event sequence in full and interactive engine on a short-rail fixture',()=>{
 const layout=[{id:'cue',x:2.50,y:.91},{id:'one',x:3.16,y:.91}];
 const aimed=[layout,'cue',.005,2.25,0,0,{}];
 const predicted=detectChakChak(predict(...aimed).world.events,'cue');
 assert.ok(predicted);
 assert.ok(predicted.point[0]>3.45);
 assert.deepEqual(cueStopZone(...aimed,false,'one').chakChak,predicted);
 aimed[2]=.009;
 assert.equal(detectChakChak(predict(...aimed).world.events,'cue'),null);
 assert.equal(cueStopZone(...aimed,false,'one').chakChak,null);
});

test('chak warning uses the nearest long rail without sitting over a pocket',()=>{
 const field={x:52,y:53,w:684,h:342},mid=field.x+field.w/2;
 const top=chakRailLabelPlacement(field,mid+1,60,0,1);
 const bottom=chakRailLabelPlacement(field,mid-1,392,0,-1);
 assert.equal(top.edge,'top');
 assert.equal(bottom.edge,'bottom');
 assert.ok(top.x-53>mid&&bottom.x+53<mid);
 assert.ok(top.y+8<field.y&&bottom.y-8>field.y+field.h);
 assert.equal(chakRailLabelPlacement(field,733,315,-1,0).edge,'bottom');
 assert.equal(chakRailLabelPlacement(field,56,85,1,0).edge,'top');
});
