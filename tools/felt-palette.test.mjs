import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseFeltHex,feltPalettes,feltHsl,feltHexFromHsl} from '../felt-palette.js';

test('normalizes RGB hex and rejects other CSS syntax',()=>{
 assert.equal(parseFeltHex(' #AbC '),'#aabbcc');
 assert.equal(parseFeltHex('F230FF'),'#f230ff');
 for(const x of [null,123,'#aa','#abcd','#12345678','transparent','url(#aabbcc)'])
  assert.equal(parseFeltHex(x),null);
 assert.equal(feltPalettes('bogus'),null);
});
test('keeps the selected ground color across models and preserves lighting ramps',()=>{
 for(const x of ['#123abc','#000000','#ffffff']){
  const palette=feltPalettes(x);
  assert.deepEqual(Object.values(palette).map(s=>s.length),[2,2,3,5]);
  assert.equal(palette.cloth[1],x);
  assert.equal(palette['liverpool-felt'][1],x);
  for(const color of Object.values(palette).flat())assert.match(color,/^#[a-f0-9]{6}$/);
 }
});

test('inline color sliders reproduce primary colors, gray and lightness extremes',()=>{
 const values=[['#ff0000',[0,100,50]],['#00ff00',[120,100,50]],['#0000ff',[240,100,50]],['#ffffff',[0,0,100]],['#000000',[0,0,0]]];
 for(const [hex,hsl] of values){
  assert.deepEqual(feltHsl(hex),hsl);
  assert.equal(feltHexFromHsl(...hsl),hex);
 }
 assert.equal(feltHexFromHsl(210,0,50),'#808080');
});
