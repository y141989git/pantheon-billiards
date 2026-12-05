import {test} from 'node:test';
import assert from 'node:assert/strict';
import {academyShots,academyPosition,classifyAcademyContact} from '../academy-shots.js';
import {MODEL,makeWorld,strike,step} from '../physics-russian.js?v=245';
import {equipmentPhysics} from '../equipment-profiles.js';
const c={...MODEL,...equipmentPhysics(),squirtDegrees:1.8};
function play(id,edit={}){
 const s=academyPosition(id,c),{heading,power,vertical,side}={...s.preset,...edit};
 const w=makeWorld(s.balls,c);strike(w,'cue',heading,power,vertical,side);
 while(w.running&&w.time<19)step(w);
 const collision=w.events.find(e=>e.kind==='ball');
 return {w,collision,cue:w.balls.find(b=>b.id==='cue')};
}
for(const [id,s] of Object.entries(academyShots))test(id+' matches screenshot and physically plays',()=>{
 const scene=academyPosition(id,c);
 assert.equal(scene.preset.power,s.power);
 assert.ok(Math.abs(scene.preset.vertical*c.radius*1000-s.mm)<.001);
 const {w,collision,cue}=play(id);
 if(id==='stop-cut'){
  assert.equal(classifyAcademyContact(collision,'cue'),'tangent');
  assert.ok(cue.x>collision.centers.cue[0]+.25);
 }else{
  assert.equal(classifyAcademyContact(collision,'cue'),'stop');
  assert.ok(Math.hypot(cue.x-collision.centers.cue[0],cue.y-collision.centers.cue[1])<.02);
  assert.ok(w.events.some(e=>e.kind==='pocket'&&e.pocket==='BM'&&e.ids.includes('one')));
 }
});
test('strong follow and draw do not trigger a stop callout',()=>{
 for(const vertical of [.53,-.63])assert.equal(classifyAcademyContact(play('stop-strong',{vertical}).collision,'cue'),null);
});
test('invalid lesson cannot load',()=>assert.equal(academyPosition('constructor',c),null));
