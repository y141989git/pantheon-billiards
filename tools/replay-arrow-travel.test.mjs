import test from 'node:test';
import assert from 'node:assert/strict';
import {replayArrowTravel} from '../lab.js';

test('continuous arrow scrubbing begins only after the tap window and scales by replay speed',()=>{
 assert.equal(replayArrowTravel(40,100,105,.25),0);
 assert.equal(replayArrowTravel(100,114,105,.25),2.25);
 assert.equal(replayArrowTravel(114,130,105,.25),4);
 assert.equal(replayArrowTravel(130,146,105,.1),1.6);
});
test('a late display frame does not jump ahead by its full wall-clock delay',()=>{
 assert.equal(replayArrowTravel(150,650,105,.5),17);
 assert.equal(replayArrowTravel(150,130,105,.5),0);
});
