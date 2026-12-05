import test from 'node:test';
import assert from 'node:assert/strict';
import {pocketInteriorEvents,mountInteriorPaint} from '../pocket-interior-view.js';

test('interior lens draws only a short contact glint, not separate wall geometry',()=>{
 const oldDocument=globalThis.document;let flash;
 try{
  globalThis.document={createElementNS:(_,tag)=>({tag,attrs:{},setAttribute(key,value){this.attrs[key]=value;}})};
  const board={querySelector:()=>({before(el){flash=el;}})};
  const lens=mountInteriorPaint(board);
  assert.equal(flash.tag,'circle');
  assert.equal(flash.attrs['pointer-events'],'none');
  lens.paint([17,22],-.01);assert.equal(flash.attrs.opacity,0);
  lens.paint([17,22],.02);assert.equal(flash.attrs.opacity,.75);
  assert.equal(flash.attrs.cx,17);assert.equal(flash.attrs.cy,22);
  lens.paint(null,.3);assert.equal(flash.attrs.opacity,0);
 }finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;}
});

test('interior replay tracks the selected ball, phase and time even with shared mouth',()=>{
 const make=(kind,time,id='one',pocket='TM',other={})=>({kind,pocket,ids:[id],time,...other});
 const old=make('jaw',.2,'one','TM',{contactPoint:[0,0],surface:'jaw-right'});
 const jaw=make('jaw',.9,'one','TM',{contactPoint:[1,0],surface:'inside-left'});
 const other=make('pocket-wall',.95,'two','TM',{contactPoint:[2,0],surface:'back'});
 const elsewhere=make('jaw',.96,'one','BM',{contactPoint:[3,0],surface:'inside-right'});
 const pot=make('pocket',1,'one','TM',{overflight:{contacts:[{kind:'jaw',surface:jaw.surface,time:jaw.time}]}});
 const otherPot=make('pocket',1.05,'two','TM',{overflight:{contacts:[{kind:'pocket-wall',surface:other.surface,time:other.time}]}});
 const events=[old,jaw,other,elsewhere,pot,otherPot],focus={id:'one',pocket:'TM'};
 const empty={contact:null,pot:null};
 for(const kind of ['pocket-wait','near-contact','approach'])assert.deepEqual(pocketInteriorEvents(events,{...focus,kind},1.06),empty);
 assert.deepEqual(pocketInteriorEvents(events,{...focus,kind:'jaw',time:1},.91),{contact:jaw,pot:null});
 assert.deepEqual(pocketInteriorEvents(events,{...focus,kind:'pocket'},1.06),{contact:jaw,pot});
 assert.deepEqual(pocketInteriorEvents(events,{...focus,kind:'pocket'},.08),empty);
 assert.deepEqual(pocketInteriorEvents(events,{...focus,id:'two',kind:'pocket'},1.06),{contact:other,pot:otherPot});
 const clean=make('pocket',1,'one','TM',{overflight:{contacts:[]}});
 assert.deepEqual(pocketInteriorEvents([old,jaw,other,clean],{...focus,kind:'pocket'},1.06),{contact:null,pot:clean});
 assert.deepEqual(pocketInteriorEvents(events,{pocket:'TM',kind:'pocket'},1.06),empty);
});
