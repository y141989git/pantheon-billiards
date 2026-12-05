import test from 'node:test';
import assert from 'node:assert/strict';
import {tableCamera} from '../table-zoom.js';
import {tableMarkup} from '../table.js';

const base={x:12,y:13,w:764,h:422};
test('zoom clamps to 2× and the zoomed viewport never leaves the table',()=>{
 assert.deepEqual(tableCamera(base,3,{x:-50,y:999},{x:.5,y:.5}),{x:12,y:224,w:382,h:211,scale:2});
 assert.deepEqual(tableCamera(base,.5,{x:51,y:30},{x:.5,y:.5}),{...base,scale:1});
 assert.deepEqual(tableCamera(base,NaN,{x:51,y:30},{x:.5,y:.5}),{...base,scale:1});
});
test('a zoom anchor stays under the cursor and can move with the fingers',()=>{
 const anchor={x:430,y:250};
 for(const placement of [{x:.5,y:.5},{x:.6,y:.42}]){
  const next=tableCamera(base,1.8,anchor,placement);
  assert.ok(Math.abs(next.x+placement.x*next.w-anchor.x)<1e-10);
  assert.ok(Math.abs(next.y+placement.y*next.h-anchor.y)<1e-10);
 }
});
test('fine artwork does not change any ball radius or pocket path',()=>{
 const options={free:true,models:true,ballSet:'super-pro-67'},base=tableMarkup(['cue','one'],options);
 const zoom=tableMarkup(['cue','one'],{...options,closeup:true});
 const shapes=s=>[...s.matchAll(/data-pocket-surface="1" d="([^"]+)"|<circle r="([^"]+)" fill="url\(#(?:white|yellow)\)"/g)].map(m=>m.slice(1));
 assert.equal(shapes(base).length,6*5+2); // 6 mouths × 5 skins, plus two ball radii
 assert.deepEqual(shapes(zoom),shapes(base));
 assert.equal((zoom.match(/<circle[^>]* stroke=/g)||[]).length,(base.match(/<circle[^>]* stroke=/g)||[]).length);
 assert.equal((zoom.match(/data-closeup-cloth/g)||[]).length,1);
 assert.equal((zoom.match(/data-table-closeup=/g)||[]).length,10);
 assert.ok(!base.includes('closeup-yarn'));
});
