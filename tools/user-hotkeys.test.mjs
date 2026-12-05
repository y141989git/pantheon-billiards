import test from 'node:test';
import assert from 'node:assert/strict';
import {keyCodeFor,formatHotkey,loadHotkeyChoices,allowedCode,allowedAssignment,defaultHotkeys,cueTipLetterArrow} from '../user-hotkeys.js';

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

test('one-key commands can be edited, except digits reserved for pocket options',()=>{
 for(const key of ['KeyF','KeyN','KeyP','KeyS','KeyZ','KeyJ','Digit1','Digit5','Space','BracketLeft','BracketRight'])assert.equal(allowedCode(key),true,key);
 for(let n=1;n<=5;n++)assert.equal(allowedAssignment('labStrike','Digit'+n),false);
 for(const key of ['Tab','Escape','ArrowLeft','ControlLeft','ShiftRight','AltLeft','Tab','F1','Ctrl+KeyP','xKeyP','undefined',null,7])assert.equal(allowedCode(key),false,key);
});

test('migration fills missing core defaults but retains custom settings and explicit removals',()=>{
 const ids=['labStrike','labFullscreen','labShotBack','labPreset3','labContactGuides','labSpeedMode','labLampToggle'];
 assert.deepEqual(loadHotkeyChoices({labContactGuides:'KeyK',labSpeedMode:'KeyG'},ids),{
  labStrike:'Space',labFullscreen:'KeyF',labShotBack:'BracketLeft',labPreset3:'',
  labContactGuides:'KeyK',labSpeedMode:'KeyG',labLampToggle:'',
 });
 assert.equal(loadHotkeyChoices({labStrike:''},ids).labStrike,'');
 assert.equal(loadHotkeyChoices({},['labReplay']).labReplay,defaultHotkeys.labReplay);
});

test('conflicts are deterministic across commands and toggles',()=>{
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

test('Enter corrects the shot; existing non-default assignments are retained',()=>{
 const ids=['labStrike','labStrikeAlt','labAimCorrection','labRepeatShot','labSpeedMode'];
 assert.equal(keyCodeFor({key:'Enter'}),'Enter');
 assert.equal(keyCodeFor({code:'NumpadEnter',key:'Enter'}),'Enter');
 assert.deepEqual(loadHotkeyChoices(null,ids),{
  labStrike:'Space',labStrikeAlt:'',labAimCorrection:'Enter',labRepeatShot:'KeyE',labSpeedMode:'',
 });
 assert.equal(loadHotkeyChoices({labStrikeAlt:'Enter',_shotHotkeyV1:true},ids).labStrikeAlt,'');
 assert.equal(loadHotkeyChoices({labStrikeAlt:'KeyJ'},ids).labStrikeAlt,'KeyJ');
 assert.equal(loadHotkeyChoices({labSpeedMode:'Enter'},ids).labAimCorrection,'');
 assert.equal(loadHotkeyChoices({labSpeedMode:'KeyE'},ids).labRepeatShot,'');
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

test('WASD moves the cue tip by physical position, never overriding a custom key',()=>{
 for(const [code,key,a] of [['KeyW','ц','ArrowUp'],['KeyA','ф','ArrowLeft'],['KeyS','ы','ArrowDown'],['KeyD','в','ArrowRight']]){
  assert.equal(cueTipLetterArrow({code,key}),a);
  assert.equal(cueTipLetterArrow({code,key},'labRemove'),null);
  for(const flag of ['ctrlKey','metaKey','altKey','isComposing'])assert.equal(cueTipLetterArrow({code,key,[flag]:true}),null);
 }
});
test('default E normal repeat, R Slow Mo and Q restore; migrate old defaults without taking manual keys',()=>{
 const ids=['labReplay','labRepeatShot','labReset','labRemove'];
 const base={labReplay:'KeyS',labRepeatShot:'KeyR',labReset:'KeyP'};
 const next={labReplay:'KeyR',labRepeatShot:'KeyE',labReset:'KeyQ',labRemove:'KeyB'};
 assert.deepEqual(loadHotkeyChoices(null,ids),next);
 assert.deepEqual(loadHotkeyChoices(base,ids),next);
 assert.deepEqual(loadHotkeyChoices({...base,labRemove:'KeyE'},ids),{...base,labReset:'KeyQ',labRemove:'KeyE'});
 assert.deepEqual(loadHotkeyChoices({...base,labReplay:'KeyK',labRemove:'KeyQ'},ids),{...base,labReplay:'KeyK',labRemove:'KeyQ'});
 assert.equal(loadHotkeyChoices({...base,_shotHotkeyV1:true},ids).labReplay,'KeyS');
 assert.equal(loadHotkeyChoices({labReplay:''},ids).labReplay,'');
});

test('legacy digit bindings cannot change the table or start a shot',()=>{
 assert.deepEqual(loadHotkeyChoices({labStrike:'Digit2',labPreset1:'Digit1',labSpeedMode:'Digit5'},['labStrike','labPreset1','labSpeedMode']),{labStrike:'Space',labPreset1:'',labSpeedMode:''});
});

test('X / Ч locks the selected target without taking any old custom X binding',()=>{
 const ids=['labTargetAimLock','labFullscreen','labContactGuides'];
 assert.equal(keyCodeFor({key:'ч'}),'KeyX');
 assert.equal(formatHotkey('KeyX'),'X / Ч');
 assert.equal(loadHotkeyChoices(null,ids).labTargetAimLock,'KeyX');
 assert.equal(loadHotkeyChoices({labContactGuides:'KeyX'},ids).labContactGuides,'KeyX');
 assert.equal(loadHotkeyChoices({labContactGuides:'KeyX'},ids).labTargetAimLock,'');
 assert.equal(loadHotkeyChoices({labTargetAimLock:''},ids).labTargetAimLock,'');
});

test('Y / Н peeks ball numbers without stealing an existing custom Y',()=>{
 assert.equal(defaultHotkeys.labShowBallNumbers,'KeyY');
 assert.equal(formatHotkey('KeyY'),'Y / Н');
 assert.equal(keyCodeFor({key:'н'}),'KeyY');
 const old=loadHotkeyChoices({labReplay:'KeyY'},['labShowBallNumbers','labReplay']);
 assert.equal(old.labReplay,'KeyY');
 assert.equal(old.labShowBallNumbers,'');
});
