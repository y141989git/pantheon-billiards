import test from 'node:test';
import assert from 'node:assert/strict';
import {replayArrowTravel} from '../lab.js';

test('after the tap, hold starts slowly, accelerates and levels off',()=>{
 const slow=replayArrowTravel(105,121,105,.5);
 const fast=replayArrowTravel(805,821,105,.5);
 const max=replayArrowTravel(1705,1721,105,.5);
 assert.equal(replayArrowTravel(40,100,105,.5),0);
 assert(slow>1&&slow<2);
 assert(fast>slow*4&&fast<max);
 assert.equal(max,24);
});
test('scrub ramp is additive across refresh rates and caps idle gaps',()=>{
 const a=replayArrowTravel(410,442,105,.5);
 const b=replayArrowTravel(410,426,105,.5)+replayArrowTravel(426,442,105,.5);
 assert(Math.abs(a-b)<1e-8);
 assert(Math.abs(replayArrowTravel(150,1650,105,.5)-51)<1e-8);
 assert.equal(replayArrowTravel(150,130,105,.5),0);
});
