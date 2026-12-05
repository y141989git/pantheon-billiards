import test from 'node:test';
import assert from 'node:assert/strict';
import {detectTableCorners,detectTableBalls,detectPhotoCueDirection,photoPointToTable,tablePointToPhoto} from '../photo-table-vision.js';
const levels={mat:[35,123,82],wood:[59,40,33],yellow:[235,201,46],white:[224,221,205],red:[188,48,53],pale:[225,216,165]};
const horiz=[{x:70,y:80},{x:535,y:80},{x:535,y:303},{x:70,y:303}];
const trapezoid=[{x:208,y:65},{x:390,y:65},{x:532,y:442},{x:66,y:442}];
const position=[
 {x:.4,y:.4,color:'white'}, {x:.95,y:1.08,color:'red'},
 {x:1.61,y:.6,color:'yellow'}, {x:2.21,y:1.15,color:'white'}, {x:3.03,y:.3,color:'white'}
];
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function synth(corners,balls=position,{width=610,height=500,mat=levels.mat,occlusion=false,cap=false,shafts=[]}={}){
 const data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const point=photoPointToTable(x+.5,y+.5,corners);
  let color=levels.wood;
  if(point&&point.x>=0&&point.x<=3.5&&point.y>=0&&point.y<=1.75){
   color=mat;
   // Small specular spot, not a full ball.
   if(gap(point,{x:1.99,y:.23})<.009)color=levels.white;
   if(occlusion&&point.x>=2.46&&point.x<=2.94&&point.y>=.43&&point.y<.82)color=levels.white;
   for(const s of shafts){
    const dx=point.x-s.x,dy=point.y-s.y,t=dx*Math.cos(s.theta)+dy*Math.sin(s.theta);
    const dist=Math.abs(dy*Math.cos(s.theta)-dx*Math.sin(s.theta)-(s.off??0));
    if(t>=s.start&&t<=s.end&&dist<.009)color=[235,218,177];
   }
   for(const b of balls)if(gap(point,b)<.035){color=levels[b.color];break;}
  }
  if(cap&&point&&point.x>=0&&point.x<=3.5&&point.y>=-.065&&point.y<=1.815){
   if(point.y<0||point.y>1.75)color=mat;
   if(Math.abs(point.y)<.012||(cap!=='one-sided'&&Math.abs(point.y-1.75)<.012))color=[11,68,35];
  }
  const off=(y*width+x)*4;
  data.set([...color,255],off);
 }
 return {width,height,data};
}
for(const [label,corners,mat] of [['green table, above',horiz,levels.mat],['blue table, steep perspective',trapezoid,[32,115,168]]]){
 test('detects cloth and projects '+label,()=>{
  const img=synth(corners,position,{mat});
  const found=detectTableCorners(img);assert.equal(found.length,4);
  assert(found.every((p,i)=>gap(p,corners[i])<14),JSON.stringify(found));
  const lens=detectTableBalls(img,found);
  assert.equal(lens.confidence,'high');
  assert.equal(lens.balls.length,5);assert.equal(lens.striker,'cue');
  for(const b of position){
   const picked=lens.balls.find(a=>a.color===b.color&&gap(a,b)<.065);
   assert.ok(picked,JSON.stringify({b,got:lens.balls}));
  }
 });
}
test('manual corners retain geometry when a warm or unsupported cloth prevents automatic detection',()=>{
 const img=synth(horiz,position,{mat:[94,24,102]});
 assert.equal(detectTableCorners(img),null);
 const lens=detectTableBalls(img,horiz);
 assert.equal(lens.confidence,'low');
 assert(lens.reasons.includes('cloth'));
 // Manual geometry remains useful even when a cue cannot be auto-identified.
 const p=tablePointToPhoto(1.6,1.15,horiz),q=photoPointToTable(p.x,p.y,horiz);
 assert(gap(q,{x:1.6,y:1.15})<1e-8);
});
test('does not invent cue identity for white balls, and distinguishes occlusion from confidence',()=>{
 const whites=position.map(b=>({...b,color:'white'})),img=synth(horiz,whites,{occlusion:true});
 const lens=detectTableBalls(img,horiz);
 assert.equal(lens.striker,null);assert.equal(lens.balls.length,5);
 assert.equal(lens.confidence,'low');assert(lens.reasons.includes('cue'));assert(lens.reasons.includes('ambiguous'));
});
test('invalid image or crossed manual corners return a low result instead of a layout',()=>{
 assert.equal(detectTableCorners(null),null);
 assert.equal(detectTableBalls(null,horiz).confidence,'low');
 const img=synth(horiz),crossed=[horiz[0],horiz[2],horiz[1],horiz[3]];
 assert.equal(photoPointToTable(250,150,crossed),null);
 assert.deepEqual(detectTableBalls(img,crossed).reasons,['corners']);
});

test('prefers paired interior cushion seams to a same-color covered rail cap',()=>{
 const img=synth(horiz,position,{cap:true}),q=detectTableCorners(img);
 assert(q?.every((p,i)=>gap(p,horiz[i])<4),JSON.stringify(q));
 const found=detectTableBalls(img,q);
 assert.equal(found.balls.length,5);
 for(const b of position)assert(found.balls.some(a=>a.color===b.color&&gap(a,b)<.035));
});
test('does not shrink the playing rectangle from an unsupported single stripe',()=>{
 const img=synth(horiz,position,{cap:'one-sided'}),q=detectTableCorners(img);
 assert(q&&q[0].y<horiz[0].y-5&&q[2].y>horiz[2].y+5,JSON.stringify(q));
});

test('recognizes a unique red cue among whites despite an unrelated occlusion',()=>{
 const balls=position.map((b,i)=>({...b,color:i===2?'red':'white'}));
 const r=detectTableBalls(synth(horiz,balls,{occlusion:true}),horiz);
 assert.equal(r.striker,'cue');assert.equal(r.balls.find(b=>b.id===r.striker).color,'red');
 assert.equal(r.confidence,'low');assert(r.reasons.includes('ambiguous'));assert(!r.reasons.includes('cue'));
});
test('elects clear yellow ahead of reds but does not guess among multiple reds or pale whites',()=>{
 const inspect=colors=>detectTableBalls(synth(horiz,position.map((b,i)=>({...b,color:colors[i]??'white'}))),horiz);
 const preferred=inspect(['red','red','yellow']);
 assert.equal(preferred.balls.find(b=>b.id===preferred.striker).color,'yellow');
 assert.equal(inspect(['red','red']).striker,null);
 assert.equal(inspect(['yellow','yellow','red']).striker,null);
 assert.equal(inspect(['pale']).striker,null);
});

const cueCandidates=[
 {id:'white-cue',x:1.45,y:.71,color:'white'},
 {id:'by-wall',x:.35,y:.42,color:'white'},
 {id:'right',x:2.6,y:1.2,color:'white'}
];
const cueShaft={...cueCandidates[0],theta:2.06,start:.050,end:.69,off:.007};
test('a narrow visible shaft identifies an otherwise unknown white cue and its heading',()=>{
 const img=synth(horiz,cueCandidates,{shafts:[cueShaft]});
 const result=detectPhotoCueDirection(img,horiz,cueCandidates);
 assert.equal(result?.striker,'white-cue');
 const expected=cueShaft.theta-Math.PI;
 assert(Math.abs(expected-result.heading)<1.25*Math.PI/180);
 assert.equal(detectPhotoCueDirection(img,horiz,cueCandidates,'by-wall'),null);
 assert.equal(detectPhotoCueDirection(img,horiz,cueCandidates,'white-cue')?.striker,'white-cue');
});
test('does not invent a shaft from balls, a nearby unanchored cue or a line crossing both sides',()=>{
 for(const shafts of [[],[{...cueShaft,start:.17}], [{...cueShaft,start:-.68}]]){
  assert.equal(detectPhotoCueDirection(synth(horiz,cueCandidates,{shafts}),horiz,cueCandidates),null,JSON.stringify(shafts));
 }
});
test('does not choose between two competing lines anchored to different balls',()=>{
 const second={...cueCandidates[2],theta:-.52,start:.049,end:.7,off:-.008};
 const img=synth(horiz,cueCandidates,{shafts:[cueShaft,second]});
 assert.equal(detectPhotoCueDirection(img,horiz,cueCandidates),null);
});

const rack=(n,x=1.1,y=.68)=>Array.from({length:n},(_,row)=>
 Array.from({length:row+1},(_,col)=>({x:x-row*.067*Math.sqrt(3)/2,y:y+(col-row*.5)*.067,color:'white'}))).flat();
test('resolves the six individually visible white centers of a touching triangle',()=>{
 const centers=rack(3);
 const lens=detectTableBalls(synth(horiz,[...centers,{x:2.81,y:1.16,color:'yellow'}]),horiz);
 assert.equal(lens.balls.length,7,JSON.stringify(lens));
 assert.equal(lens.clusters.length,1);
 assert.equal(lens.clusters[0].count,6);
 assert.equal(lens.confidence,'low');
 assert(lens.reasons.includes('touching'));
 assert.equal(lens.striker,'cue');
 for(const b of centers)assert(lens.balls.some(a=>a.color==='white'&&gap(a,b)<.019));
 for(const [i,a] of lens.balls.entries())for(const b of lens.balls.slice(i+1))assert(gap(a,b)>=.067-1e-4);
});
test('a 15-ball rack is marked uncertain; it does not fabricate hidden interior centers',()=>{
 const centers=rack(5);
 const lens=detectTableBalls(synth(horiz,centers),horiz);
 assert.equal(lens.clusters.length,1,JSON.stringify(lens));
 assert.equal(lens.confidence,'low');
 assert(lens.clusters[0].uncertain);
 assert(lens.balls.length<=15);
 for(const b of lens.balls)assert(centers.some(a=>gap(a,b)<.026),JSON.stringify({b,lens}));
});
test('long cue shaft and white overlay never become ball groups',()=>{
 const balls=[{x:.42,y:1.05,color:'yellow'}];
 const img=synth(horiz,balls,{occlusion:true,shafts:[{x:.42,y:1.05,theta:0,start:.035,end:.86}]});
 const lens=detectTableBalls(img,horiz);
 assert(lens.balls.length<=1,JSON.stringify(lens));assert.deepEqual(lens.clusters,[]);
});

test('a colored protrusion past the rail does not skew a stable felt boundary',()=>{
 const img=synth(horiz,position,{cap:true});
 for(let y=305;y<337;y++)for(let x=472;x<531;x++){
  const off=(y*img.width+x)*4;img.data.set([...levels.mat,255],off);
 }
 const corners=detectTableCorners(img);
 assert(corners?.every((a,i)=>gap(a,horiz[i])<5),JSON.stringify(corners));
 assert.equal(detectTableBalls(img,corners).balls.length,5);
});
