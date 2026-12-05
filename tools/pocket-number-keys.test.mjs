import test from 'node:test';
import assert from 'node:assert/strict';
import {pocketPlanNumber,numberedPocketPlan} from '../pocket-shot-menu.js';
const plan={aim:0,force:1,tip:{side:0,vertical:0}};
test('Only unmodified 1 through 5 are variant keys, including the keypad',()=>{
 for(let n=1;n<=5;n++){
  assert.equal(pocketPlanNumber({code:'Digit'+n,key:String(n)}),n);
  assert.equal(pocketPlanNumber({code:'Numpad'+n,key:String(n)}),n);
  assert.equal(pocketPlanNumber({code:'Digit'+n,ctrlKey:true}),0);
 }
 assert.equal(pocketPlanNumber({code:'Digit6',key:'6'}),0);
});
test('Keys 1–4 never fall back to a different shot; 5 goes to the unusual search',()=>{
 const keys=['object','inOffNoSide','inOffReverse','inOffRunning'];
 for(const [index,key] of keys.entries()){
  assert.equal(numberedPocketPlan(index+1,{[key]:plan}),key);
  assert.equal(numberedPocketPlan(index+1,Object.fromEntries(keys.filter(k=>k!==key).map(k=>[k,plan]))),null);
 }
 assert.equal(numberedPocketPlan(5,{unusual:plan}),null);
});
