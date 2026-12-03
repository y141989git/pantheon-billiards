import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pocketVisualGeometry,tableMarkup,scale} from '../table.js';
import {pocketProfileParams} from '../pocket-profiles.js';
import {pocketThumbnail} from '../pocket-gallery.js';

test('all six gallery previews use the current table contour and same metric scale',()=>{
 const rows=[['strict',71,81],['normal',72,82],['worn',79,90]],viewBox=[];
 for(const [profile,corner,middle] of rows)for(const [id,width] of [['TL',corner],['TM',middle]]){
  const g=pocketVisualGeometry(id,pocketProfileParams(profile));
  const markup=pocketThumbnail(id,profile);
  assert.ok(markup.includes('data-opening-mm="'+width+'"'));
  assert.ok(markup.includes('data-pocket-thumbnail-contour d="'+g.edge+'"'));
  assert.equal(g.rounded,profile==='worn');
  const [a,b]=g.tips, measured=id==='TM'?Math.abs(a[0]-b[0]):Math.abs((a[0]-a[1]-b[0]+b[1])*Math.SQRT1_2);
  assert.ok(Math.abs(measured/scale-width)<1e-9);
  assert.equal(g.contours[0].length>2,profile==='worn');
  viewBox.push(markup.match(/viewBox="[-\d ]+ (\d+ \d+)"/)?.[1]);
 }
 assert.ok(viewBox.every(value=>value==='62 54'));
});
test('both real table skins gain multiple rounded cushion points only for Ведро',()=>{
 for(const model of ['standard','liverpool']){
  const extract=profile=>[...tableMarkup([],{free:true,models:true,pocketGeometry:pocketProfileParams(profile)})
   .matchAll(new RegExp('data-'+model+'-cushion="1" d="([^"]+)"','g'))].map(m=>m[1]);
  const normal=extract('normal'),worn=extract('worn');
  assert.equal(worn.length,6);
  assert.ok(normal.length>=4);
  assert.ok(worn.every(d=>(d.match(/L/g)??[]).length>8));
 }
});
