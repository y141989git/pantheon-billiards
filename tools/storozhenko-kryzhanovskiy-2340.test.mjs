import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFastCorner} from './storozhenko-kryzhanovskiy-2340.mjs';
test('fast corner comparison distinguishes pre-mouth evidence from fitted outcome',()=>{
 const d=compareFastCorner();
 const find=(phase,profile)=>d.models.find(m=>m.phase===phase&&m.profile===profile);
 assert.equal(d.actual.pocket,'TL');
 assert.equal(d.actual.actualJaw,null);
 assert.ok(d.fits.includesMouth.speed>4.7&&d.fits.includesMouth.speed<5.4);
 assert.equal(find('preMouth','normal').outcome,null);
 assert.equal(find('preMouth','worn').outcome,'TL');
 assert.equal(find('includesMouth','normal').outcome,'TL');
});
