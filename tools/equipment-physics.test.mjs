import test from 'node:test';
import assert from 'node:assert/strict';
import {MODEL,makeWorld,step,strike,strikeAtImpulse,cushionResponse,referenceDistance,
        pyramidLayout,firstAimContact,pocketGeometry,pocketRuler,speedForPower} from '../physics-russian.js';
import {DEFAULT_BALL_SET,equipmentPhysics} from '../equipment-profiles.js';

const pro='super-pro-67',premier='premier-68';
const center={id:'cue',x:1.05,y:.875};
const params=ballSet=>({...equipmentPhysics({ballSet}),ballSet});
const near=(x,y,tol=1e-10)=>assert.ok(Math.abs(x-y)<=tol,`${x} != ${y}`);

test('equipment gives a single SI radius, mass and solid sphere inertia; old benchmark stays intact',()=>{
  assert.equal(DEFAULT_BALL_SET,pro);
  for(const [ballSet,r,m] of [[pro,.0335,.256],[premier,.034,.280]]){
    const w=makeWorld([center],params(ballSet));
    near(w.c.radius,r);near(w.balls[0].mass,m);
    near(w.balls[0].inertia,2/5*m*r*r,1e-14);
  }
  assert.equal(makeWorld([center]).balls[0].mass,.281);
  assert.equal(MODEL.radius,.034);
});

test('same calibrated power shares the legacy delivered impulse; a lighter ball launches faster',()=>{
  const vals=[pro,premier].map(ballSet=>{
    const w=makeWorld([center],params(ballSet));
    const calibrated=strike(w,'cue',0,2.5),J=.6,m=w.balls[0].mass;
    const actual=strikeAtImpulse(w,'cue',0,J,.2,.1);
    near(actual,J/m);near(w.balls[0].vx*m,J);
    near(w.balls[0].wz,-2.5*.1*actual);
    assert.throws(()=>strikeAtImpulse(w,'cue',0,-1));
    return {calibrated,actual,m};
  });
  near(vals[0].calibrated*vals[0].m,vals[1].calibrated*vals[1].m);
  near(vals[0].calibrated*vals[0].m,speedForPower(2.5)*MODEL.mass);
  assert.ok(vals[0].calibrated>vals[1].calibrated);
  assert.ok(vals[0].actual>vals[1].actual);
  const tilt=makeWorld([center],{...params(pro),cueElevation:30});
  near(strikeAtImpulse(tilt,'cue',0,.6),.6/tilt.balls[0].mass*Math.cos(Math.PI/6));
});

test('equal-mass head-on transfer and cushion response are not widened by a mass multiplier',()=>{
  const hits=[pro,premier].map(ballSet=>{
    const w=makeWorld([center,{id:'one',x:1.4,y:.875}],params(ballSet));
    strike(w,'cue',0,2.5);
    while(w.running&&!w.contacts)step(w);
    const ev=w.events.find(e=>e.kind==='ball');
    assert.ok(ev);
    near(ev.centers.one[0]-ev.centers.cue[0],2*w.c.radius+1e-8,1e-8);
    near(ev.after.one.vx/ev.before.cue.vx,(1+w.c.restitution)/2);
    return cushionResponse({vx:1.15,vy:-.60,rx:1.15,ry:-.60,wz:.20},0,1,w.c);
  });
  near(hits[0].outAngle,hits[1].outAngle);
  near(hits[0].vx,hits[1].vx);
});

test('equipment radius propagates to pyramid spacing, predicted contact and a pocket ruler',()=>{
  for(const ballSet of [pro,premier]){
    const c={...MODEL,...params(ballSet)},rack=pyramidLayout(['cue','one','two','three'],c),D=2*c.radius;
    near(Math.hypot(rack[2].x-rack[1].x,rack[2].y-rack[1].y),D);
    near(firstAimContact({cue:[1,1],one:[2,1]},'cue',0,c.radius).ghost[0],2-D);
    near(referenceDistance(2,c),2*(c.width-D));
    const top=pocketGeometry(c).find(p=>p.id==='TM'),ruler=pocketRuler(top,[top.x,.5],{},null,c);
    near(ruler.ghosts[1][1]-ruler.ghosts[0][1],D);
  }
});
