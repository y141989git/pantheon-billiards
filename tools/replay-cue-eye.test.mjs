import test from 'node:test';
import assert from 'node:assert/strict';
import {cueEyeScene,cueEyeProjection,cueEyeSphere} from '../replay-cue-eye.js';
import {cutAim,makeWorld,step,strike} from '../physics-russian.js';

const ball=(id,x,y,extra)=>({id,x,y,radius:.0335,q:[1,0,0,0],...extra});
const view={snap:{striker:'cue',target:'one',heading:0},sightAngle:0};

test('a centered aim is a perspective projection, not equal-size floating balls',()=>{
 const cue=ball('cue',.5,.4),one=ball('one',1.22,.43);
 const scene=cueEyeScene({balls:[cue,one],time:0},view);
 assert.deepEqual(scene.spheres.map(x=>x.ball.id),['one','cue']);
 const [far,near]=scene.spheres;
 assert.ok(far.depth>near.depth&&far.radius<near.radius*.4);
 assert.ok(far.y<near.y&&far.x>near.x);
 assert.equal(near.x,114);
 assert.equal(cueEyeSphere(ball('two',0,.4),cueEyeProjection(cue,0)),null);
});
test('camera translates with the selected ball and draw is sourced from true sphere orientation',()=>{
 const w=makeWorld([{id:'cue',x:1.04,y:.55},{id:'one',x:1.82,y:.58}]);
 const aim=cutAim([w.balls[0].x,w.balls[0].y],[w.balls[1].x,w.balls[1].y],w.c.radius,.65).angle;
 const shot={...view,sightAngle:aim};
 strike(w,'cue',aim,2.5,-.0125/w.c.radius,0);
 const start=cueEyeScene(w,shot).spheres.find(p=>p.ball.id==='cue');
 for(let i=0;i<80;i++)step(w);
 const running=cueEyeScene(w,shot).spheres.find(p=>p.ball.id==='cue');
 assert.ok(Math.abs(start.x-running.x)<1e-10);
 assert.ok(w.balls[0].rx*Math.cos(aim)+w.balls[0].ry*Math.sin(aim)<0);
 assert.ok(Math.abs(w.balls[0].wz)<1e-10);
 assert.notDeepEqual(start.markers.map(m=>[m.x,m.y,m.color]),running.markers.map(m=>[m.x,m.y,m.color]));
 const follow={ball:w.balls[1],contact:{id:'one',reached:true}};
 const next=cueEyeScene(w,shot,follow);
 assert.equal(next.focus.id,'one');
 assert.ok(Math.abs(next.spheres.find(p=>p.ball.id==='one').x-114)<1e-10);
});
test('the actual striker tip projection is visible in the setup and disappears in flight',()=>{
 const cue=ball('cue',.7,1),one=ball('one',.9,1);
 const w={balls:[cue,one],time:0};
 const central=cueEyeScene(w,{...view,pre:{gap:40},beforeTip:{side:0,vertical:0}});
 const lower=cueEyeScene(w,{...view,pre:{gap:40},beforeTip:{side:0,vertical:-.3}});
 const y=path=>Number(path.split(' ')[1].split('L')[0]);
 assert.ok(y(lower.cuePath)>y(central.cuePath));
 assert.equal(cueEyeScene({...w,time:.2},view).cuePath,null);
});

test('upper-left tip marks the actual selected point; shaft approaches and retracts',()=>{
 const cue=ball('cue',.7,1),one=ball('one',.9,1),impact={side:-.35,vertical:.35};
 const w={balls:[cue,one],time:0},at=(gap,tip=impact)=>cueEyeScene(w,{...view,pre:{gap},beforeTip:tip});
 const far=at(95),near=at(10),center=at(10,{side:0,vertical:0});
 assert.ok(near.tipMark.x<center.tipMark.x&&near.tipMark.y<center.tipMark.y);
 assert.deepEqual(far.tipMark,near.tipMark);
 assert.ok(far.cuePoint.depth<near.cuePoint.depth);
 const impactView={...view,sideCueOrigin:cue,tip:impact,execution:{angle:0}};
 const contact=cueEyeScene({...w,time:.01},impactView),after=cueEyeScene({...w,time:.06},impactView);
 assert.deepEqual(contact.cuePoint,contact.tipMark);
 assert.ok(after.cuePoint.depth<contact.cuePoint.depth);
 assert.equal(cueEyeScene({...w,time:.09},impactView).cuePath,null);
});

test('a visual sink lowers the ball through the projected pocket rim, leaving planar state intact',()=>{
 const cue=ball('cue',1.75,-.023,{potted:true,vx:0,vy:-1});
 const w={balls:[cue],time:1,events:[{kind:'pocket',ids:['cue'],pocket:'TM',time:.9}]};
 const v={snap:{striker:'cue',heading:-Math.PI/2},sightAngle:-Math.PI/2};
 const at=(phase,scale)=>cueEyeScene(w,v,null,()=>({x:1.75,y:-.04,scale,phase,opacity:1}));
 const early=at('approach',1),late=at('sink',.55);
 const pocket=late.table.pockets.find(p=>p.id==='TM');
 assert.ok(pocket.points.length>4&&pocket.rim.length>4&&pocket.inner.length>4);
 assert.ok(late.spheres[0].y>early.spheres[0].y);
 assert.equal(late.spheres[0].pocket,'TM');
 assert.equal(cue.y,-.023);
});
