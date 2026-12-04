import test from 'node:test';
import assert from 'node:assert/strict';
import {run} from './mab-follow-1124.mjs';
test('academy follow: after collision spin restores forward speed without adding cue impulse',()=>{
 const center=run('super-pro-67',0),follow=run('super-pro-67',.25);
 const speed=(r,k)=>r.windows[k]?.fit?.speed;
 assert.ok(speed(follow,'cueAfter')>2*speed(follow,'cueSlow'));
 assert.ok(speed(follow,'cueAfter')>speed(center,'cueAfter')+.10);
 assert.ok(speed(follow,'cueLater')<speed(follow,'cueAfter'));
});
test('academy example: cloth sensitivity matches the stopping edge only for an experimental value',()=>{
 const base=run('super-pro-67',.25,-.1);
 const fit=run('super-pro-67',.25,-.1,.011);
 const over=run('super-pro-67',.25,-.1,.01);
 assert.equal(base.roll,.018);
 assert.deepEqual(fit.potted,[[['object'],'BR']]);
 assert.ok(Math.hypot(fit.cueEnd.x-3.44819,fit.cueEnd.y-1.69406)<.025);
 assert.ok(Math.hypot(base.cueEnd.x-3.44819,base.cueEnd.y-1.69406)>.4);
 assert.deepEqual(over.potted,[[['object'],'BR'],[['cue'],'BR']]);
});
