import test from 'node:test';
import assert from 'node:assert/strict';
import {MODEL,pocketGeometry,pocketInteriorSurfaces} from '../physics-russian.js';
import {interiorFallPoint} from '../pocket-interior-view.js';

test('visual fall starts at recorded capture and remains on the cup side of the walls',()=>{
 for(const p of pocketGeometry(MODEL)){
  const walls=pocketInteriorSurfaces(p);
  assert.deepEqual(walls.map(wall=>wall.surface),['inside-left','inside-right','back']);
  for(const radius of [.028575,.0335,.034])for(const side of [-.65,0,.65]){
   const depth=p.depth-radius,lat=side*p.m;
   const event={x:p.x+p.nx*depth+p.tx*lat,y:p.y+p.ny*depth+p.ty*lat,
    ids:['ball'],before:{ball:{vx:2*p.tx,vy:2*p.ty}}};
   assert.deepEqual(interiorFallPoint(p,event,walls,radius,0),[event.x,event.y]);
   for(let i=1;i<=100;i++){
    const [x,y]=interiorFallPoint(p,event,walls,radius,i/100);
    assert.ok((x-p.x)*p.nx+(y-p.y)*p.ny>=p.supportDepth-1e-8);
    for(const wall of walls){
     const space=(x-wall.start[0])*wall.normal[0]+(y-wall.start[1])*wall.normal[1];
     assert.ok(space>=-1e-8,p.id+' '+wall.surface);
    }
   }
  }
 }
});
