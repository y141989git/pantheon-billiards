import test from 'node:test';
import assert from 'node:assert/strict';
import {keyCodeFor,formatHotkey,loadHotkeyChoices,allowedCode,defaultHotkeys} from '../user-hotkeys.js';

test('physical letters, punctuation and digits are stable across Latin and Russian keyboards',()=>{
 assert.equal(keyCodeFor({code:'KeyG',key:'п'}),'KeyG');
 assert.equal(keyCodeFor({key:'п'}),'KeyG');
 assert.equal(keyCodeFor({key:'h'}),'KeyH');
 assert.equal(keyCodeFor({key:'и'}),'KeyB');
 assert.equal(keyCodeFor({code:'BracketLeft',key:'х'}),'BracketLeft');
 assert.equal(keyCodeFor({key:'Х'}),'BracketLeft');
 assert.equal(keyCodeFor({key:'ъ'}),'BracketRight');
 assert.equal(keyCodeFor({key:' '}),'Space');
 assert.equal(keyCodeFor({code:'Numpad5',key:'5'}),'Digit5');
 assert.equal(keyCodeFor({code:'Numpad5',key:'Clear'}),'');
 assert.equal(keyCodeFor({code:'ArrowLeft',key:'ArrowLeft'}),'');
 assert.equal(formatHotkey('KeyG'),'G / П');
 assert.equal(formatHotkey('Space'),'Пробел');
 assert.equal(formatHotkey('BracketRight'),']');
 assert.equal(formatHotkey('Digit2'),'2');
});

test('one-key commands and presets can be edited; arrows and modifiers remain structural',()=>{
 for(const key of ['KeyF','KeyN','KeyP','KeyS','KeyZ','KeyJ','Digit1','Digit5','Space','BracketLeft','BracketRight'])assert.equal(allowedCode(key),true,key);
 for(const key of ['Tab','Escape','ArrowLeft','ControlLeft','ShiftRight','AltLeft','Tab','F1','Ctrl+KeyP','xKeyP','undefined',null,7])assert.equal(allowedCode(key),false,key);
});

test('migration fills missing core defaults but retains custom settings and explicit removals',()=>{
 const ids=['labStrike','labFullscreen','labShotBack','labPreset3','labContactGuides','labSpeedMode','labLampToggle'];
 assert.deepEqual(loadHotkeyChoices({labContactGuides:'KeyK',labSpeedMode:'KeyG'},ids),{
  labStrike:'Space',labFullscreen:'KeyF',labShotBack:'BracketLeft',labPreset3:'Digit3',
  labContactGuides:'KeyK',labSpeedMode:'KeyG',labLampToggle:'',
 });
 assert.equal(loadHotkeyChoices({labStrike:''},ids).labStrike,'');
 assert.equal(loadHotkeyChoices({},['labReplay']).labReplay,defaultHotkeys.labReplay);
});

test('conflicts are deterministic across commands, toggles, and presets',()=>{
 const ids=['labStrike','labFullscreen','labPreset1','labContactGuides','labSpeedMode','labLampToggle'];
 assert.deepEqual(loadHotkeyChoices({
  labStrike:'KeyJ',labFullscreen:'KeyJ',labPreset1:'BracketLeft',labContactGuides:'BracketLeft',
  labSpeedMode:'KeyH',labLampToggle:'KeyH',
 },ids),{
  labStrike:'KeyJ',labFullscreen:'',labPreset1:'BracketLeft',labContactGuides:'',labSpeedMode:'KeyH',labLampToggle:'',
 });
 assert.equal(loadHotkeyChoices({labStrike:'Escape'},ids).labStrike,'');
});

test('only cue lifting can use the physical left Command key',()=>{
 const physical={code:'MetaLeft',key:'Meta',metaKey:true,location:1},ids=['labStrike','labLiftCue','labContactGuides'];
 assert.equal(keyCodeFor(physical),'');
 assert.equal(keyCodeFor(physical,'labStrike'),'');
 assert.equal(keyCodeFor(physical,'labLiftCue'),'MetaLeft');
 assert.equal(keyCodeFor({...physical,code:'MetaRight',location:2},'labLiftCue'),'');
 assert.equal(keyCodeFor({key:'Meta',metaKey:true},'labLiftCue'),'');
 assert.equal(keyCodeFor({code:'KeyU',key:'u'},'labLiftCue'),'KeyU');
 assert.equal(formatHotkey('MetaLeft'),'Левый Command (⌘)');
 assert.equal(loadHotkeyChoices({labStrike:'MetaLeft'},ids).labStrike,'');
 assert.equal(loadHotkeyChoices({},ids).labLiftCue,'MetaLeft');
 assert.equal(loadHotkeyChoices({labLiftCue:'KeyU'},ids).labLiftCue,'KeyU');
 assert.equal(loadHotkeyChoices({labLiftCue:'Space'},ids).labLiftCue,'');
 assert.equal(loadHotkeyChoices({labLiftCue:''},ids).labLiftCue,'');
});

test('alternate strike and repeat share conflict detection without stealing saved R',()=>{
 const ids=['labStrike','labStrikeAlt','labRepeatShot','labSpeedMode'];
 assert.equal(keyCodeFor({key:'Enter'}),'Enter');
 assert.equal(keyCodeFor({code:'NumpadEnter',key:'Enter'}),'Enter');
 assert.equal(keyCodeFor({code:'KeyR',key:'к'}),'KeyR');
 assert.equal(formatHotkey('Enter'),'Enter');
 assert.deepEqual(loadHotkeyChoices(null,ids),{
  labStrike:'Space',labStrikeAlt:'Enter',labRepeatShot:'KeyR',labSpeedMode:'',
 });
 assert.deepEqual(loadHotkeyChoices({labSpeedMode:'KeyR'},ids),{
  labStrike:'Space',labStrikeAlt:'Enter',labRepeatShot:'',labSpeedMode:'KeyR',
 });
});

test('L cycles guide modes by default without stealing an existing custom L',()=>{
 assert.equal(defaultHotkeys.labGuideModeCycle,'KeyL');
 const ids=['labGuideModeCycle','labFullscreen'];
 assert.deepEqual(loadHotkeyChoices({labFullscreen:'KeyL'},ids),{labFullscreen:'KeyL',labGuideModeCycle:''});
});

test('G opens Table and migration preserves explicit settings and conflicts',()=>{
 const ids=['labFullscreen','labTableMode','labContactGuides','labSpeedMode'];
 assert.deepEqual(loadHotkeyChoices({labContactGuides:'KeyG'},ids),{labFullscreen:'KeyF',labContactGuides:'',labSpeedMode:'',labTableMode:'KeyG'});
 assert.equal(loadHotkeyChoices({labContactGuides:'KeyK'},ids).labContactGuides,'KeyK');
 assert.equal(loadHotkeyChoices({labSpeedMode:'KeyG'},ids).labTableMode,'');
 assert.equal(loadHotkeyChoices({labTableMode:'',labContactGuides:'KeyG',_tableHotkeyV2:true},ids).labContactGuides,'KeyG');
});
