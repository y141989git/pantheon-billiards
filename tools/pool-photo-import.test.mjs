import test from 'node:test';
import assert from 'node:assert/strict';
import {poolPhotoPoint,validPoolPhotoLayout} from '../pool-photo-import.js';
import {poolField,poolRadius} from '../pool-geometry.js';
const corners=[{x:118,y:117},{x:826,y:186},{x:770,y:514},{x:42,y:458}],{x,y,w,h}=poolField;
test('maps four explicitly ordered perspective corners to native Pool coordinates',()=>{
 const expected=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 corners.forEach((p,i)=>{
  const q=poolPhotoPoint(p.x,p.y,corners);
  assert(q&&Math.hypot(q[0]-expected[i][0],q[1]-expected[i][1])<1e-7);
 });
 assert.equal(poolPhotoPoint(200,200,[corners[0],corners[2],corners[1],corners[3]]),null);
});
test('validates visible manually numbered Pool balls; no 8 requirement or Russian dimensions',()=>{
 assert(validPoolPhotoLayout({0:[100,200],11:[109+poolRadius,200],15:[450,330]}));
 assert(!validPoolPhotoLayout({11:[110,200]}));
 assert(!validPoolPhotoLayout({0:[100,200],11:[100+poolRadius,200]}));
 assert(!validPoolPhotoLayout({0:[53,200]}));
 assert(!validPoolPhotoLayout({0:[100,200],16:[450,330]}));
});
