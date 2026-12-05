import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnoseMiss} from '../miss-review.js';
import {MODEL,pocketGeometry} from '../physics-russian.js';

const pockets=pocketGeometry(),p=pockets.find(p=>p.id==='TR'),cue='cue',target='one';
const goal={striker:cue,target,goalTarget:target,goalPocket:'TR',goalKind:'self',reality:'exact'};
const hit={kind:'ball',time:.1,ids:[cue,target],centers:{cue:[3,0.2],one:[3,.266]},before:{cue:{vx:1,vy:0}}};
const world=(events,ball={id:cue,x:2,y:.5,distance:.5},trails={})=>({events,balls:[ball],pockets,c:MODEL,termination:'rest',time:2,trails});

test('observed miss does not masquerade as an explicitly called pocket',()=>{
 const jaw={kind:'jaw',time:1,ids:[cue],pocket:'TR',x:p.x-.01,y:p.y+.02};
 assert.equal(diagnoseMiss(world([hit,jaw]),goal).pocketSource,'called');
 const free={...goal,goalPocket:null,reviewIntent:{ball:cue,pocket:'BL'}};
 const actual=diagnoseMiss(world([hit,jaw]),free);
 assert.equal(actual.pocket,'TR');assert.equal(actual.pocketSource,'observed');
 assert.equal(diagnoseMiss(world([hit]),free),null);
});

test('a corner rail hit has the observed rail type, not an invented force error',()=>{
 const long={kind:'rail',time:1,ids:[cue],x:p.x-.16,y:.034,nx:0,ny:1,before:{cue:{vx:1,vy:-.1}}};
 const short={kind:'rail',time:1,ids:[cue],x:3.466,y:p.y+.14,nx:-1,ny:0,before:{cue:{vx:1,vy:.1}}};
 assert.match(diagnoseMiss(world([hit,long]),goal).reason,/длинный борт перед угловой/);
 assert.match(diagnoseMiss(world([hit,short]),goal).reason,/короткий борт/);
 assert.doesNotMatch(diagnoseMiss(world([hit,short]),goal).reason,/сил|переброс/i);
});

test('short force diagnosis needs a last leg actually pointing through the corner opening',()=>{
 const at=d=>[p.x-p.nx*d,p.y-p.ny*d],final=at(.18);
 const ball={id:cue,x:final[0],y:final[1],distance:.52};
 assert.match(diagnoseMiss(world([hit],ball,{cue:[{points:[at(.32),final]}]}),goal).reason,/Не добил по силе/);
 assert.doesNotMatch(diagnoseMiss(world([hit],ball,{cue:[{points:[[final[0]-.15,final[1]],final]}]}),goal).reason,/по силе/);
});

test('same-long-axis cue route can miss the corner without proving overhit by force',()=>{
 const hitShort={kind:'rail',time:1,ids:[cue],x:3.466,y:p.y+.10,nx:-1,ny:0,before:{cue:{vx:1,vy:-.12}}};
 const info=diagnoseMiss(world([hit,hitShort]),goal);
 assert.match(info.reason,/Перебросил свояк.*короткий борт/);
 assert.match(info.detail,/избыток силы не подтверждён/);
 const steep={...hitShort,before:{cue:{vx:1,vy:-.75}}};
 assert.doesNotMatch(diagnoseMiss(world([hit,steep]),goal).reason,/Перебросил/);
});
