import test from 'node:test';
import assert from 'node:assert/strict';
import {compareTwoRails} from './averyanov-mironova-10719.mjs';
test('first-phase fit does not hide residual miss on the next rail',()=>{
 const {measured,baseline,firstPhaseOnly:f}=compareTwoRails();
 assert.ok(Math.abs(measured.upperPre.speed-2.31)<.02);
 assert.ok(f.upperError<.02&&f.upperError<baseline.upperError);
 assert.ok(measured.lowerTime-f.lowerTime>.30);
 assert.ok(measured.lowerContactX-f.lowerContactX>.24);
 assert.ok(f.lowerError>.30);
});
