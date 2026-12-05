import test from 'node:test';
import assert from 'node:assert/strict';
import {coachPosition,readCoachFeedback,writeCoachFeedback} from '../coach-feedback.js';

const makeStorage=()=>{
 const state=new Map();
 return {getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)};
};
const position={
 striker:'cue',heading:-1.375,rules:'moscow',
 balls:[{id:'cue',x:3.01,y:1.425,color:'yellow'},{id:'12',x:2.96,y:1.56,color:'white'}]};
const card={position,label:'Свояк от 12-го',target:'12',pocket:'BL',kind:'self',source:'ai'};
test('review storage retains exact arrangement, intended target and user correction',()=>{
 const storage=makeStorage();
 assert.equal(writeCoachFeedback(storage,card,'bad','  '),null);
 assert.deepEqual(readCoachFeedback(storage),[]);
 assert.ok(writeCoachFeedback(storage,card,'good'));
 const bad=writeCoachFeedback(storage,card,'bad','  Сыграть отыгрыш. <script>  ');
 const rows=readCoachFeedback(storage);
 assert.deepEqual(rows[0],bad);
 assert.deepEqual(bad.position,position);
 assert.equal(rows[0].note,'Сыграть отыгрыш. <script>');
 assert.equal(rows[1].rating,'good');
 assert.equal(rows[0].pocket,'BL');
});
test('storage cap and invalid coordinates or duplicate identities',()=>{
 const storage=makeStorage();
 for(let i=0;i<204;i++)assert.ok(writeCoachFeedback(storage,card,'good','',i));
 const records=readCoachFeedback(storage);
 assert.equal(records.length,200);
 assert.equal(records[0].createdAt,203);
 assert.equal(records.at(-1).createdAt,4);
 assert.equal(coachPosition({...position,balls:[{id:'cue',x:3.6,y:1}]}),null);
 assert.equal(coachPosition({...position,balls:[position.balls[0],position.balls[0]]}),null);
 assert.equal(coachPosition({...position,striker:'missing'}),null);
 assert.equal(writeCoachFeedback(storage,{position,label:'Недопустимая дата'},'good','',NaN),null);
 assert.deepEqual(readCoachFeedback({getItem(){throw Error('disabled');}}),[]);
});

test('own option requires a distinct ball and preserves source and explanation',()=>{
 const storage=makeStorage(),choice={...card,source:'correction',kind:'',pocket:''};
 assert.equal(writeCoachFeedback(storage,choice,'correction',''),null);
 assert.equal(writeCoachFeedback(storage,{...choice,target:'cue'},'correction','Неудобно'),null);
 const own=writeCoachFeedback(storage,choice,'correction','Свояк от №12 в нижний угол');
 assert.equal(own.rating,'correction');
 assert.equal(own.source,'correction');
 assert.deepEqual(readCoachFeedback(storage),[own]);
});
