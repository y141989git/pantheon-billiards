import test from 'node:test';
import assert from 'node:assert/strict';
import {replayBallMarks} from '../replay-ball-marks.js';
import {CUE_ROTOR_AXES,cueRotorColor} from '../ball-finish.js';
import {cueEyeProjection,cueEyeSphere} from '../replay-cue-eye.js';
import {initialBallOrientation} from '../lab-render.js';
import {rotateSurface} from '../physics-russian.js';
import {placeCoachNumbers} from '../hold-ball-numbers.js';

test('a numbered white used as striker has two antipodal numbers and no dots',()=>{
 const marks=replayBallMarks({number:5,finish:'white'});
 assert.deepEqual(marks.map(m=>[m.kind,m.number,m.axis]),[['number',5,[0,0,1]],['number',5,[0,0,-1]]]);
 assert.equal(replayBallMarks({cue:true,finish:'white'}).length,0);
 const cue=replayBallMarks({cue:true,finish:'burgundy'});
 assert.deepEqual(cue.map(m=>m.axis),[...CUE_ROTOR_AXES]);
 assert(cue.every(m=>m.kind==='dot'&&m.color===cueRotorColor('burgundy')));
});
test('perspective projects one visible rotating numeral rather than painted guide dots',()=>{
 const b={id:'ball5',x:.8,y:.8,radius:.0335,q:[1,0,0,0]};
 const camera=cueEyeProjection(b,0),see=q=>cueEyeSphere({...b,q},camera,{number:5}).markers;
 const up=see([1,0,0,0]),down=see([0,1,0,0]);
 assert.equal(up.length,1);assert.equal(down.length,1);
 assert.equal(up[0].number,5);assert.equal(down[0].number,5);
 assert(up[0].matrix.every(Number.isFinite)&&down[0].matrix.every(Number.isFinite));
 assert.notDeepEqual(up[0].matrix,down[0].matrix);
});
test('packed 16-ball rack small labels clear the balls and one another',()=>{
 const balls=[];
 for(let i=0;i<5;i++)for(let j=0;j<=i;j++)balls.push({x:290+i*11.26,y:225+(j-i/2)*13,r:6.5,text:String(balls.length+1)});
 balls.push({x:260,y:225,r:6.5,text:'Б'});
 const placed=placeCoachNumbers(balls,{x:52,y:53,width:684,height:342});
 assert.equal(placed.length,16);
 for(const [i,p] of placed.entries()){
  assert(balls.every(b=>Math.hypot(p.x-b.x,p.y-b.y)>=b.r+3.3));
  assert(placed.slice(0,i).every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=8.7));
 }

});

test('numbered balls start with different rotational phases, not all numerals vertically up',()=>{
 const a=initialBallOrientation('one'),b=initialBallOrientation('ball4');
 assert(Math.abs(Math.hypot(...a)-1)<1e-12);
 assert.notDeepEqual(a,b);assert.notDeepEqual(rotateSurface(a,[0,0,1]),[0,0,1]);
 assert.deepEqual(initialBallOrientation('cue'),[1,0,0,0]);
});
