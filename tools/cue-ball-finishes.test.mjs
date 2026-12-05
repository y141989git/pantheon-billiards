import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CUE_FINISHES,normalizeCueFinish,displayedBallColor,cueBallPreview,ballEdge} from '../ball-finish.js';
import {mixedBallPatch,normalizeMixedBalls} from '../mixed-balls.js';

test('cue finishes have distinct, dotted art; historical master colors stay authoritative',()=>{
 const colors=Object.keys(CUE_FINISHES).map(finish=>{
  const color=displayedBallColor('cue',finish);
  const art=cueBallPreview(finish,'sample-'+finish);
  assert.match(art,/<radialGradient/);
  assert.equal((art.match(/<ellipse /g)||[]).length,3);
  assert.equal(art.includes('stroke-linecap="round"'),finish==='worn-burgundy');
  assert.ok(ballEdge[color]);
  return color;
 });
 assert.equal(new Set(colors).size,3);
 assert.equal(normalizeCueFinish('prototype'),'current');
 assert.equal(displayedBallColor('cue','worn-burgundy',{cue:'white'}),'white');
 assert.equal(displayedBallColor('one','worn-burgundy'),'white');
});

test('each cue keeps its own appearance through normalizing saved positions without changing physics',()=>{
 for(const profile of ['super-pro-67','premier-68']){
  const legacy={profile,cue:true},white={profile,cue:false};
  const cues=Object.fromEntries(Object.keys(CUE_FINISHES).map(finish=>[finish,{...legacy,finish}]));
  Object.assign(cues,{legacy,white});
  assert.deepEqual(normalizeMixedBalls(cues,Object.fromEntries(Object.keys(cues).map(k=>[k,[0,0]]))),cues);
  for(const item of Object.values(cues))assert.deepEqual(mixedBallPatch(item),mixedBallPatch(legacy));
 }
});
