import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFastCushionCap} from './fast-cushion-cap-trial.mjs';

test('cap relief does not alter slow rails or generalize across the two fast angles',()=>{
 const {rows}=compareFastCushionCap();
 rows.filter(r=>r.incoming<2.6).forEach(r=>assert.deepEqual(r.halfRelief,r.baseline));
 const a=rows.find(r=>r.id==='zverev-volodin-2033-B');
 const b=rows.find(r=>r.id==='volodin-grankin-2242');
 assert.ok(a.errorDelta<-.20);
 assert.ok(a.halfRelief.angleError>14);
 assert.deepEqual(b.halfRelief,b.baseline);
 assert.ok(b.spinEnvelope[1].bestVector.vectorError>b.spinEnvelope[0].bestVector.vectorError);
 for(const {baseline,halfRelief,spinEnvelope} of rows){
  for(const r of [baseline,halfRelief,...spinEnvelope.map(x=>x.bestVector)])assert.ok(r.postEnergy<=1);
 }
});

test('phase-window and input uncertainty leave the fast-angle recommendation unchanged',()=>{
 const {rows}=compareFastCushionCap(),a=rows.find(r=>r.id==='zverev-volodin-2033-B'),
 b=rows.find(r=>r.id==='volodin-grankin-2242');
 const [stock,relief]=a.cameraSensitivity;
 assert.equal(stock.admissible,27);
 assert.ok(stock.speed[1]<a.observed-.18);
 assert.ok(relief.angleError[0]>14);
 assert.deepEqual(b.cameraSensitivity[0],b.cameraSensitivity[1]);
 assert.ok(b.cameraSensitivity[0].admissible<27);
});

test('unfitted right short cushion transfers the speed gain, not the angle',()=>{
 const {rows}=compareFastCushionCap(),r=rows.find(x=>x.id==='volodin-mironova-11554');
 assert.ok(r.errorDelta<-.18);
 assert.ok(Math.abs(r.halfRelief.speed-r.observed)<.08);
 assert.ok(r.halfRelief.angleError>7&&r.halfRelief.angleError-r.baseline.angleError<.10);
 assert.ok(r.halfRelief.postEnergy<1);
});
