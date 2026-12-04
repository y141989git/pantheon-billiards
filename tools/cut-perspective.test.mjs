import test from 'node:test';
import assert from 'node:assert/strict';
import {cutPerspective} from '../cut-perspective.js';

test('cue-eye perspective is depth-dependent without changing the near cut',()=>{
 const a=cutPerspective(.2,.6),b=cutPerspective(2,.6);
 assert.equal(a.near.x,b.near.x);
 assert.ok(b.far.r<a.far.r&&b.far.y<a.far.y&&a.far.y<a.near.y);
 assert.ok(b.projected.x-b.projected.r>b.near.x-b.near.r || b.projected.x+b.projected.r<b.near.x+b.near.r);
 assert.equal(b.meters,2);
 assert.equal(cutPerspective(undefined).meters,null);
});
