import test from 'node:test';
import assert from 'node:assert/strict';
import {guideIntersectsLabel,placeCutLabel} from '../cut-label-layout.js';
const field={x:52,y:53,w:684,h:342};
const rect=([x,y])=>({l:x-18,r:x+18,t:y-10,b:y+10});
test('cut percentage avoids crossing dashed guides, both balls and the target badge',()=>{
 const target=[290,210],guides=[[[90,70],[310,220]],[[290,210],[650,155]],[[290,210],[330,360]]];
 const labels=[{l:282,r:298,t:192,b:205}];
 const pos=placeCutLabel(target,[29,12],field,{guides,labels,balls:[[290,210,7],[274,202,7]]});
 assert.ok(pos);
 assert.ok(guides.every(s=>!guideIntersectsLabel(s,rect(pos),1)));
 const b=rect(pos);
 assert.ok(labels.every(q=>b.r<q.l||b.l>q.r||b.b<q.t||b.t>q.b));
});
test('label stays inside near a corner and disappears rather than crossing a blocked table',()=>{
 const near=placeCutLabel([60,60],[31,12],field,{balls:[[60,60,8]]});
 assert.ok(near&&rect(near).l>=field.x&&rect(near).t>=field.y);
 assert.equal(placeCutLabel([100,100],[30,12],field,{labels:[{l:50,r:750,t:50,b:400}]}),null);
});
