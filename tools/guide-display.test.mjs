import {test} from 'node:test';
import {deepEqual,equal} from 'node:assert/strict';
import {GUIDE_MODES,guidePrefix,guideLength,guideDistance,readGuideMode} from '../guide-display.js';
test('short guides retain the precise curve but discard its distant continuation',()=>{
 const pts=[[1,1],[1,1],[4,1],[4,5]];
 deepEqual(guidePrefix(pts,5),[[1,1],[4,1],[4,3]]);
 deepEqual(guidePrefix(pts,10),[[1,1],[4,1],[4,5]]);
 equal(pts.length,4);
});
test('short guides tolerate empty or stationary paths',()=>{
 deepEqual(guidePrefix([],5),[]);deepEqual(guidePrefix([[2,2],[2,2]],5),[[2,2]]);
 deepEqual(guidePrefix([[0,0],[1,1]],0),[]);equal(readGuideMode(),'medium');
});
import {nearTableCue} from '../table-stroke.js';
test('the touch corridor follows the cue rear for both shot directions',()=>{
 for(const heading of [0,Math.PI,Math.PI/4]){
  const u=Math.cos(heading),v=Math.sin(heading);
  equal(nearTableCue([1,1],[1-u*.4-v*.08,1-v*.4+u*.08],heading,1.55),true);
  equal(nearTableCue([1,1],[1+u*.15,1+v*.15],heading,1.55),false);
  equal(nearTableCue([1,1],[1-u*.4-v*.3,1-v*.4+u*.3],heading,1.55),false);
 }
});

test('four guide modes display strictly longer paths without changing input',()=>{
 const path=[[0,0],[150,0],[150,100]],diameter=10;
 deepEqual(GUIDE_MODES,['off','short','medium','full']);
 deepEqual(GUIDE_MODES.map(m=>guideDistance(guidePrefix(path,guideLength(m,diameter)))),[0,25,160,250]);
 deepEqual(path,[[0,0],[150,0],[150,100]]);
});
