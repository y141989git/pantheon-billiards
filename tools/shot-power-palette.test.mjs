import test from 'node:test';
import assert from 'node:assert/strict';
import {shotPowerColor,shotPowerButton,shotPowerSegmentFill,shotPowerMeterStops,shotPowerMeterGradient} from '../shot-power-palette.js';

test('power uses light blue through 1, green at 1.4–2.5, yellow at 3 and burgundy from 3.5',()=>{
 assert.equal(shotPowerColor(0),shotPowerColor(1));
 assert.equal(shotPowerColor(1),'#9bd8f6');
 assert.equal(shotPowerColor(1.4),'#247849');
 assert.equal(shotPowerColor(1.4),shotPowerColor(2.5));
 assert.equal(shotPowerColor(3),'#e1b12b');
 assert.equal(shotPowerColor(3.5),'#902d47');
 assert.equal(shotPowerColor(3.5),shotPowerColor(4.5));
 assert.equal(shotPowerColor(NaN),shotPowerColor(0));
});
test('all transition ranges change smoothly in increments of one hundredth',()=>{
 const rgb=c=>c.slice(1).match(/.{2}/g).map(v=>parseInt(v,16));
 for(let x=0;x<450;x++){
  const before=rgb(shotPowerColor(x/100)),after=rgb(shotPowerColor((x+1)/100));
  assert.ok(Math.max(...after.map((v,i)=>Math.abs(v-before[i])))<=6);
 }
 assert.notEqual(shotPowerColor(1.2),shotPowerColor(1));
 assert.notEqual(shotPowerColor(2.75),shotPowerColor(2.5));
 assert.notEqual(shotPowerColor(3.25),shotPowerColor(3.5));
});
test('strike shares the accent and chooses a readable label and muted disabled presentation',()=>{
 for(const v of [0,1.2,2.5,2.8,3,3.3,3.5,4.5]){
  const live=shotPowerButton(v),disabled=shotPowerButton(v,true);
  assert.equal(live.color,shotPowerColor(v));
  assert.notEqual(live.color,disabled.color);
  assert.notEqual(live.border,live.color);
 }
 assert.equal(shotPowerButton(1).ink,'#101519');
 assert.equal(shotPowerButton(3).ink,'#101519');
 assert.equal(shotPowerButton(3.5).ink,'#fff');
});
test('the segmented meter reaches the entire 4.5 range',()=>{
 assert.equal(shotPowerSegmentFill(4.5,8,4.5,9),100);
 assert.equal(shotPowerSegmentFill(4.25,8,4.5,9),50);
 assert.equal(shotPowerSegmentFill(4,8,4.5,9),0);
 assert.equal(shotPowerSegmentFill(2.5,4,4.5,9),100);
 assert.equal(shotPowerSegmentFill(2.5,5,4.5,9),0);
});

test('continuous fill runs from icy blue on the right to the chosen hue at the handle',()=>{
 const full=shotPowerMeterStops(4.5);
 assert.equal(full[0].color,'#c7ebff');
 assert.equal(full[0].percent,0);
 assert.equal(full.at(-1).percent,100);
 assert.equal(full.at(-1).color,shotPowerColor(4.5));
 assert.equal(full.find(x=>x.color===shotPowerColor(3)).percent,66.66667);
 const soft=shotPowerMeterStops(.7);
 assert.deepEqual(soft,[{color:'#c7ebff',percent:0},{color:'#9bd8f6',percent:100}]);
 const between=shotPowerMeterStops(2.85);
 assert.equal(between.at(-1).color,shotPowerColor(2.85));
 assert.ok(!between.some(x=>x.color===shotPowerColor(3)));
 assert.match(shotPowerMeterGradient(4.5),/^linear-gradient\(to left,#c7ebff 0%/);
});
test('small meter slices the same bands and cuts off its unfilled portion at the real force',()=>{
 const left=shotPowerMeterStops(3.2,2.5,3),right=shotPowerMeterStops(3.2,3,3.5);
 assert.equal(left.at(-1).color,right[0].color);
 assert.equal(right.at(-1).color,shotPowerColor(3.2));
 assert.equal(right.at(-1).percent,40);
 assert.match(shotPowerMeterGradient(3.2,3,3.5,true),/var\(--power-track,#dce7ef\) 40%/);
 assert.equal(shotPowerMeterGradient(1,2.5,3,true),'var(--power-track,#dce7ef)');
});
test('button gloss stays on palette and its label has contrast across all three tones',()=>{
 const channel=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
 const l=c=>(c==='#fff'?[255,255,255]:c.slice(1).match(/.{2}/g).map(v=>parseInt(v,16)))
  .reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*channel(v/255),0);
 for(let i=0;i<=450;i++)for(const disabled of [false,true]){
  const b=shotPowerButton(i/100,disabled);
  assert.match(b.gradient,/^linear-gradient\(164deg/);
  assert.equal(new Set(b.tones).size>=2,true);
  for(const tone of b.tones){
   const a=l(tone),c=l(b.ink);
   assert.ok((Math.max(a,c)+.05)/(Math.min(a,c)+.05)>=4.5);
  }
 }
});
