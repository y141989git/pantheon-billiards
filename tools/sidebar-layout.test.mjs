import test from 'node:test';
import assert from 'node:assert/strict';
import {moveSidebarBlock,normalizeSidebarOrder} from '../sidebar-layout.js';

test('retains custom order and appends new blocks without old or duplicate IDs',()=>{
 const defaults=['cut','tip','quick','appearance'];
 assert.deepEqual(normalizeSidebarOrder(['tip','old','tip','cut'],defaults),['tip','cut','quick','appearance']);
 assert.deepEqual(normalizeSidebarOrder({length:4},defaults),defaults);
});
test('moves either way without mutating original order; ignores boundaries',()=>{
 const order=['cut','tip','quick'];
 assert.deepEqual(moveSidebarBlock(order,'quick',0),['quick','cut','tip']);
 assert.deepEqual(moveSidebarBlock(order,'cut',2),['tip','quick','cut']);
 assert.equal(moveSidebarBlock(order,'cut',-1),order);
 assert.equal(moveSidebarBlock(order,'cut',0),order);
 assert.equal(moveSidebarBlock(order,'absent',2),order);
 assert.deepEqual(order,['cut','tip','quick']);
});
