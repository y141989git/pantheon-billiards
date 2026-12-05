import test from 'node:test';
import assert from 'node:assert/strict';
import {field,tableMarkup} from '../table.js';
import {tableLightingDefs,tableWoodLighting,tableRubberLighting} from '../table-lighting.js';

test('wood spill has one independent layer for each lamp layout',()=>{
 const markup=tableWoodLighting(field);
 assert.match(markup,/data-table-lamp="wood".*pointer-events="none"/s);
 for(const layout of ['three','four','perimeter'])assert.ok(markup.includes('data-lamp-layout="'+layout+'"'));
 assert.match(tableLightingDefs(field),/id="tableWoodGlint"/);
 assert.match(tableLightingDefs(field),/--table-lamp-rgb/);
});
test('cushion light uses the identical geometric path without capturing input',()=>{
 const d='M0 0 H10 V-8 H0Z';
 assert.match(tableRubberLighting(d),/d="M0 0 H10 V-8 H0Z"/);
 assert.match(tableRubberLighting(d,true),/tableRubberLightSide/);
 assert.match(tableRubberLighting(d),/pointer-events="none"/);
 const board=tableMarkup(['cue','one'],{free:true,models:true,closeup:true});
 assert.equal((board.match(/data-pocket-shape=/g)||[]).length,6);
 assert.ok(board.indexOf('data-table-lamp="wood"')<board.indexOf('data-pocket-shape='));
 for(const layer of ['cloth','wood','rubber'])assert.ok(board.includes('data-table-lamp="'+layer+'"'));
});
