import test from 'node:test';
import assert from 'node:assert/strict';
import {makePocketDrop} from '../pocket-drop.js';
import {pocketOverflightLabel,pocketEventAudio} from '../pocket-entry-presentation.js';

test('clean entrance reports its physically travelled path, not a fictional wall hit',()=>{
 const pot={kind:'pocket',overflight:{distanceM:.041,contacts:[],hadJawContact:false}};
 assert.equal(pocketOverflightLabel(pot),'Чистый вход · пролёт 4,1 см');
 assert.deepEqual([{kind:'pocket-entry'},pot].map(pocketEventAudio),[null,'pocket']);
 assert.equal(pocketOverflightLabel({kind:'pocket'}),'');
});

test('mouth jaw, internal wall and drop have separate events, without a duplicated rear impact',()=>{
 const jaw={kind:'jaw',surface:'jaw-right'},wall={kind:'pocket-wall',surface:'back'};
 const afterJaw={kind:'pocket',overflight:{distanceM:.021,hadJawContact:true,contacts:[jaw]}};
 const deep={kind:'pocket',iron:true,overflight:{distanceM:.08,hadJawContact:true,contacts:[jaw,wall]}};
 assert.equal(pocketOverflightLabel(afterJaw),'После губки · пролёт 2,1 см');
 assert.equal(pocketOverflightLabel(deep),'Под железо · пролёт 8 см');
 assert.deepEqual([jaw,wall,deep].map(e=>pocketEventAudio(e)??e.kind),['jaw','iron','pocket']);
 assert.equal(pocketEventAudio({kind:'pocket',iron:true}),'iron');
});

test('recorded rear collision does not generate a second visual approach',()=>{
 const p={id:'TR',x:3.5,y:0,nx:1,ny:0,tx:0,ty:1,depth:.087};
 const impact={kind:'pocket-wall',surface:'back'};
 const capture={kind:'pocket',iron:true,x:3.553,y:0,entrySpeed:2,overflight:{contacts:[impact]}};
 const drop=makePocketDrop(capture,p,b=>[b.x*200,b.y*200],.25,100,.034);
 assert.equal(drop.travel,0);
 assert.deepEqual(drop.from,drop.wall);
 assert.ok(drop.settle[0]<drop.wall[0]);
 assert.equal(pocketEventAudio(capture,true),'pocket');
});
