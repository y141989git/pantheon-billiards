import test from 'node:test';
import assert from 'node:assert/strict';
import {keyCodeFor,formatHotkey,loadHotkeyChoices,allowedCode} from '../user-hotkeys.js';
test('letters follow the physical key on both Latin and Russian layouts',()=>{
 assert.equal(keyCodeFor({code:'KeyG',key:'п'}),'KeyG');
 assert.equal(keyCodeFor({key:'п'}),'KeyG');
 assert.equal(keyCodeFor({key:'h'}),'KeyH');
 assert.equal(keyCodeFor({code:'Numpad5',key:'5'}),'Digit5');
 assert.equal(keyCodeFor({code:'Numpad5',key:'Clear'}),'');
 assert.equal(formatHotkey('KeyG'),'G / П');
});
test('settings cannot override fixed controls, duplicate bindings or digits for ready positions',()=>{
 for(const key of ['KeyB','KeyF','KeyH','KeyN','KeyP','KeyS','KeyZ','Digit1','Digit5','Space','Enter'])assert.equal(allowedCode(key),false,key);
 assert.equal(allowedCode('KeyJ'),true);
 assert.equal(keyCodeFor({key:'и'}),'KeyB');
 const ids=['labContactGuides','labSpeedMode','labLampToggle'];
 assert.equal(loadHotkeyChoices({labContactGuides:'KeyB'},ids).labContactGuides,'');
 assert.deepEqual(loadHotkeyChoices({},ids),{labContactGuides:'KeyG',labSpeedMode:'',labLampToggle:''});
 assert.deepEqual(loadHotkeyChoices({labContactGuides:'',labSpeedMode:'KeyG',labLampToggle:'KeyG'},ids),{labContactGuides:'',labSpeedMode:'KeyG',labLampToggle:''});
});
