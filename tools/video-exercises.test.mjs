import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeVideoExercises,videoBallColor} from '../video-exercises.js';
import {masterPracticeStart} from '../lab.js';

const a={id:'training',title:'Тест',source:'Видео',timestamp:'15:58',photo:'./private-video/frame.jpg',
striker:'cue',heading:1.2,balls:[{id:'cue',x:.2,y:.4,color:'#e5b515'},{id:'r-1',x:.6,y:1.2,color:'#b92b20'},{id:'w-1',x:1.7,y:1.2,color:'#f2e6ab'}]};
test('private screenshot, colors and table coordinates survive the transfer contract',()=>{
 const [v]=normalizeVideoExercises([a]);
 assert.equal(v.photo,'./private-video/frame.jpg');
 assert.deepEqual(v.balls.map(b=>b.color),['yellow','red','white']);
 const s=masterPracticeStart({...v,sampleKind:'position',direction:[Math.cos(v.heading),Math.sin(v.heading)]});
 assert.equal(s.heading,v.heading);
 assert.deepEqual(Object.values(s.colors),['yellow','red','white']);
 assert.equal(s.striker,'cue');assert.equal(Object.keys(s.layout).length,3);
});
test('invalid layouts and remote image URLs stay out of the training catalog',()=>{
 assert.equal(videoBallColor('url(//remote)'),null);
 assert.deepEqual(normalizeVideoExercises([{...a,striker:'missing'},{...a,balls:[a.balls[0],a.balls[0]]}]),[]);
 assert.equal(normalizeVideoExercises([{...a,photo:'https://remote.test/photo.jpg'}])[0].photo,null);
});
