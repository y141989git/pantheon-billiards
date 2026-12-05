import {defaultReplayMarkStyle,makeReplayMark,paintReplayMark,REPLAY_MARK_SLOTS,replayBallMarks} from './replay-ball-marks.js?v=285';
import {MODEL,pocketGeometry,roundedPocketJaw,rotateSurface} from './physics-russian.js?v=271-mouth';

const ns='http://www.w3.org/2000/svg';
const FOCAL=145, CENTER=114, HORIZON=37, BACK=.24, HEIGHT=.137, PITCH=.29;
const C=Math.cos(PITCH), S=Math.sin(PITCH), NEAR=.035;
const finite=(...values)=>values.every(Number.isFinite);
const available=b=>b&&!b.potted&&finite(b.x,b.y,b.radius)&&b.radius>0;
const point=(x,y,z,project)=>project({x,y,z});
const set=(el,key,value)=>{const s=String(value);if(el.getAttribute(key)!==s)el.setAttribute(key,s);};
const say=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
// World points, including a sphere's rotating surface marks, all use the same
// pinhole projection. Heading is fixed to the cue line; the camera translates
// with the selected ball without spinning independently of the replay.
export function cueEyeProjection(focus,heading){
 const x=Math.cos(heading),y=Math.sin(heading);
 const forward=[x,y],right=[-y,x];
 const origin=[focus.x-BACK*x,focus.y-BACK*y,HEIGHT];
 const depth=([x,y,z])=>C*(x*forward[0]+y*forward[1])-S*z;
 const project=p=>{
  const dx=p.x-origin[0],dy=p.y-origin[1],dz=p.z-origin[2];
  const d=depth([dx,dy,dz]);if(d<NEAR-1e-9)return null;
  const f=dx*x+dy*y;
  return {x:CENTER+FOCAL*(dx*right[0]+dy*right[1])/d,y:HORIZON-FOCAL*(S*f+C*dz)/d,depth:d};
 };
 return {heading,forward,right,origin,depth,project,pointDepth:p=>depth([p.x-origin[0],p.y-origin[1],p.z-origin[2]])};
}

export function cueEyeSphere(ball,camera,style=defaultReplayMarkStyle(ball?.id)){
 if(!available(ball))return null;
 const lift=Number.isFinite(ball.visualZ)?ball.visualZ:ball.radius;
 const center=camera.project({x:ball.x,y:ball.y,z:lift});
 if(!center||center.depth<=ball.radius)return null;
 const radius=FOCAL*ball.radius/Math.sqrt(center.depth**2-ball.radius**2);
 const floor=point(ball.x,ball.y,0,camera.project);
 const toward=[camera.origin[0]-ball.x,camera.origin[1]-ball.y,camera.origin[2]-lift];
 const markers=ball.q?.length===4&&ball.q.every(Number.isFinite)?replayBallMarks(style).map(mark=>{
  const d=rotateSurface(ball.q,mark.axis);
  const visibility=(d[0]*toward[0]+d[1]*toward[1]+d[2]*toward[2]-ball.radius)/Math.hypot(...toward);
  if(visibility<=.07)return null;
  const a=rotateSurface(ball.q,mark.u),b=rotateSurface(ball.q,mark.v);
  const patch=(u,v)=>point(ball.x+ball.radius*(d[0]+a[0]*u+b[0]*v),ball.y+ball.radius*(d[1]+a[1]*u+b[1]*v),lift+ball.radius*(d[2]+a[2]*u+b[2]*v),camera.project);
  const at=patch(0,0),x=patch(.04,0),y=patch(0,.04);
  return at&&x&&y?{...mark,x:at.x,y:at.y,matrix:[(x.x-at.x)/.04,(x.y-at.y)/.04,(y.x-at.x)/.04,(y.y-at.y)/.04,at.x,at.y]}:null;
 }).filter(Boolean):[];
 return {...center,radius,markers,floor,ball};
}

function planePolygon(vertices,camera){
 const pts=[];
 for(let i=0;i<vertices.length;i++){
  const a=vertices[i],b=vertices[(i+1)%vertices.length],da=camera.pointDepth(a),db=camera.pointDepth(b);
  if(da>=NEAR)pts.push(a);
  if((da>=NEAR)!==(db>=NEAR)){
   const t=(NEAR-da)/(db-da);
   pts.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
  }
 }
 return pts.length>=3?pts.map(camera.project).filter(Boolean):[];
}
const atHeight=(xy,z=0)=>({x:xy[0],y:xy[1],z});
const tableGeometry=new WeakMap();
function buildTableGeometry(c){
 const a=c.corner/Math.SQRT2,m=c.middle/2,W=c.width,H=c.height,C=W/2;
 const rails=[
  [[a,0],[C-m,0],[0,-1]],[[C+m,0],[W-a,0],[0,-1]],
  [[a,H],[C-m,H],[0,1]],[[C+m,H],[W-a,H],[0,1]],
  [[0,a],[0,H-a],[-1,0]],[[W,a],[W,H-a],[1,0]]
 ];
 const pockets=pocketGeometry(c).map(p=>{
  const jaw=sign=>{
   const nominal=[p.x+sign*p.m*p.tx,p.y+sign*p.m*p.ty];
   const rear=[p.x+p.depth*p.nx+sign*(p.m+p.flare)*p.tx,p.y+p.depth*p.ny+sign*(p.m+p.flare)*p.ty];
   const lip=c.pocketProfile==='worn'&&c.jawRound>0?roundedPocketJaw(p,sign,c):null;
   if(lip){
    for(const rail of rails)for(const i of [0,1])if(Math.hypot(rail[i][0]-lip.nominal[0],rail[i][1]-lip.nominal[1])<1e-8)rail[i]=lip.railTangent;
   }
   return lip?.points??[nominal,rear];
  };
  const left=jaw(-1),right=jaw(1),a=left.at(-1),b=right.at(-1);
  // Round the illustrated rear cap beyond the physical lip contour. This
  // is a visual bowl, not another collision surface.
  const cap=Array.from({length:7},(_,i)=>{
   const t=(i+1)/8, flare=p.depth*.24*Math.sin(Math.PI*t);
   return [a[0]+(b[0]-a[0])*t+p.nx*flare,a[1]+(b[1]-a[1])*t+p.ny*flare];
  });
  return {id:p.id,outline:[...left,...cap,...right.reverse()]};
 });
 return {cloth:[[0,0],[W,0],[W,H],[0,H]],rails,pockets};
}
export function cueEyeTable(config,camera){
 const source=config??MODEL;
 if(!tableGeometry.has(source))tableGeometry.set(source,buildTableGeometry({...MODEL,...source}));
 const {cloth,rails,pockets}=tableGeometry.get(source);
 const polygon=(xy,z)=>planePolygon(xy.map(q=>atHeight(q,z)),camera);
 // z for wood and rubber is only presentation; aperture and all ball x/y
 // coordinates are unchanged from the planar replay model.
 const railParts=rails.flatMap(([a,b,n])=>{
  const outer=(p,k)=>[p[0]+n[0]*k,p[1]+n[1]*k];
  return [
   {kind:'wood',points:polygon([outer(a,.045),outer(b,.045),outer(b,.102),outer(a,.102)],.044)},
   {kind:'rail',points:polygon([a,b,outer(b,.046),outer(a,.046)],.038)},
   {kind:'nose',points:planePolygon([atHeight(a,.038),atHeight(b,.038),atHeight(b,0),atHeight(a,0)],camera)},
  ];
 });
 const mouths=pockets.map(p=>{
  const points=polygon(p.outline,0);
  const c=p.outline.reduce(([x,y],q)=>[x+q[0]/p.outline.length,y+q[1]/p.outline.length],[0,0]);
  const inset=(s,z)=>polygon(p.outline.map(q=>[c[0]+(q[0]-c[0])*s,c[1]+(q[1]-c[1])*s]),z);
  return {id:p.id,points,rim:inset(1,.012),lining:inset(.90,-.017),inner:inset(.70,-.037)};
 }).filter(p=>p.points.length);
 return {cloth:polygon(cloth,0),rails:railParts.filter(p=>p.points.length),pockets:mouths};
}

export function cueEyeScene(world,view,follow,sampleDrop,markStyle){
 const striker=view.snap?.striker, id=follow?.ball?.id??follow?.ball??striker;
 const cue=world.balls.find(b=>b.id===striker);
 const focus=world.balls.find(b=>b.id===id)??cue;
 const base=[view.sightAngle,view.snap?.heading,view.execution?.angle].find(Number.isFinite)??0;
 if(!focus||!finite(focus.x,focus.y))return {focus,striker,spheres:[],table:null,cuePath:null};
 const captured=focus.potted?world.events?.find(e=>e.kind==='pocket'&&e.ids?.[0]===focus.id&&e.time<=world.time+1e-8):null;
 const velocity=captured?.before?.[focus.id]??focus;
 let heading=base;
 if(!view.pre&&follow?.contact?.reached&&finite(follow.contact.time,world.time,velocity.vx,velocity.vy)&&Math.hypot(velocity.vx,velocity.vy)>.03){
  const amount=Math.max(0,Math.min(1,(world.time-follow.contact.time)/.16));
  const turn=Math.atan2(velocity.vy,velocity.vx)-base;
  heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*amount*amount*(3-2*amount);
 }
 const camera=cueEyeProjection(focus,heading);
 const spheres=world.balls.map(b=>{
  const drop=b.potted?sampleDrop?.(b):null;
  const z=drop?.phase==='sink'?b.radius-(drop.depthM??.09*Math.max(0,1-drop.scale)):b.radius;
  const ball=drop?{...b,...drop,visualZ:z,potted:false}:b;
  const projected=cueEyeSphere(ball,camera,markStyle?.(ball.id));
  if(!projected||!drop)return projected;
  // Use the same purely visual sink sample as the top-down replay; no
  // new collision, gravity, vertical speed or pocket-wall event is added.
  return {...projected,radius:projected.radius*drop.scale,opacity:drop.opacity,phase:drop.phase,pocket:world.events?.find(e=>e.kind==='pocket'&&e.ids?.[0]===b.id)?.pocket,
   markers:projected.markers.map(m=>{
    const x=projected.x+(m.x-projected.x)*drop.scale,y=projected.y+(m.y-projected.y)*drop.scale;
    return {...m,x,y,matrix:[...m.matrix.slice(0,4).map(n=>n*drop.scale),x,y]};
   }),floor:null};
 }).filter(p=>p&&
  p.x+p.radius>=0&&p.x-p.radius<=228&&p.y+p.radius>=0&&p.y-p.radius<=104)
  .sort((a,b)=>b.depth-a.depth); // Draw far first; silhouettes may naturally occlude.
 const table=cueEyeTable(world.c,camera);
 let cuePath=null,tipMark=null,cuePoint=null;
 const setup=view.pre, origin=setup?cue:(world.time<=.083?view.sideCueOrigin:null);
 const tip=setup?view.beforeTip:view.tip;
 if(origin&&finite(origin.x,origin.y,origin.radius)&&tip&&!view.execution?.handThrow&&id===striker){
  const cueHeading=(setup?view.sightAngle:view.execution?.angle)??base;
  const x=Math.cos(cueHeading),y=Math.sin(cueHeading),u=-y,v=x;
  const r=origin.radius,h=r*(Number(tip.side)||0),z=r*(Number(tip.vertical)||0);
  const offset=Math.sqrt(Math.max(0,r*r-h*h-z*z));
  const contact={x:origin.x-x*offset+u*h,y:origin.y-y*offset+v*h,z:r+z};
  const move=(d)=>({x:contact.x-d*x,y:contact.y-d*y,z:contact.z});
  const gap=setup?Math.max(0,Number(setup.gap)||0)/1000:.078*Math.max(0,(world.time-.013)/.070)**1.6;
  tipMark=camera.project(contact);
  const tipWorld=move(gap),depth=camera.pointDepth(tipWorld);
  const length=Math.max(0,Math.min(.58,(depth-NEAR)/(C*Math.cos(cueHeading-camera.heading))));
  cuePoint=camera.project(tipWorld);
  const heel=camera.project(move(gap+length*.9999));
  if(cuePoint&&heel&&length>.002)cuePath='M'+cuePoint.x.toFixed(2)+' '+cuePoint.y.toFixed(2)+'L'+heel.x.toFixed(2)+' '+heel.y.toFixed(2);
 }
 return {focus,striker,spheres,table,cuePath,cuePoint,tipMark};
}
const svgNode=(tag,attrs={})=>{
 const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))set(el,k,v);return el;
};

export function mountReplayCueEye(name,colors){
 const box=document.createElement('figure');
 box.id='labReplayCueEyeLens';box.className='labReplayCueEyeLens';box.hidden=true;
 box.setAttribute('aria-labelledby','labReplayCueEyeTitle');
 box.innerHTML=`<figcaption id="labReplayCueEyeTitle">Вид из-под кия</figcaption>
 <div class="labReplayCueEyeCamera"><svg viewBox="0 0 228 104" role="img" aria-label="Ракурс из-за кия, реальные положения и вращение шаров">
  <defs>
   <linearGradient id="labCueEyeCloth" x2="0" y2="1"><stop stop-color="#2c7663"/><stop offset="1" stop-color="#2c7663"/></linearGradient>
   <radialGradient id="labCueEyeCue" cx=".35" cy=".29" r=".72"><stop stop-color="#fff5c8"/><stop offset=".62" stop-color="#ebc465"/><stop offset="1" stop-color="#9d6628"/></radialGradient>
   <radialGradient id="labCueEyeTarget" cx=".35" cy=".29" r=".72"><stop stop-color="#fff"/><stop offset=".65" stop-color="#f2e7d0"/><stop offset="1" stop-color="#9e8c6e"/></radialGradient>
   <linearGradient id="labCueEyeBowl" x2="0" y2="1"><stop stop-color="#293036"/><stop offset=".58" stop-color="#131a1d"/><stop offset="1" stop-color="#05090d"/></linearGradient>
  </defs>
  <rect x="0" y="0" width="228" height="104" fill="#12222a"/>
  <path data-cue-eye-cloth fill="url(#labCueEyeCloth)"/>
  <g data-cue-eye-rails></g><g data-cue-eye-pockets></g>
  <g data-cue-eye-orbs></g>
  <g data-cue-eye-pocket-front></g>
  <circle data-cue-eye-tip-mark r="1.45" fill="none" stroke="#ffe59e" stroke-width=".66"/>
  <path data-cue-eye-stick fill="none" stroke="#e9b985" stroke-width="3.3" stroke-linecap="round"/>
  <circle data-cue-eye-ferrule r="1.8" fill="#edddac" stroke="#59351d" stroke-width=".45"/>
 </svg></div>
 <p class="labReplayCueEyeStatus" data-cue-eye-status></p>`;
 const svg=box.querySelector('svg'),orbs=svg.querySelector('[data-cue-eye-orbs]');
 const cloth=svg.querySelector('[data-cue-eye-cloth]'),railLayer=svg.querySelector('[data-cue-eye-rails]'),
  pocketLayer=svg.querySelector('[data-cue-eye-pockets]'),stick=svg.querySelector('[data-cue-eye-stick]'),
  frontLayer=svg.querySelector('[data-cue-eye-pocket-front]'),tipMark=svg.querySelector('[data-cue-eye-tip-mark]'),
  ferrule=svg.querySelector('[data-cue-eye-ferrule]');
 const path=pts=>pts?.length?'M'+pts.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join('L')+'Z':'';
 const railStyle={wood:'#835d3d',rail:'#336a52',nose:'#265442'};
 const clothStops=svg.querySelectorAll('#labCueEyeCloth stop'),defs=svg.querySelector('defs');
 const finishes=new Map();let revision=-1;
 function palette(){
  const p=colors?.();if(!p||p.revision===revision)return p;
  revision=p.revision;for(const stop of clothStops)set(stop,'stop-color',p.cloth);
  for(const key of ['wood','rail','nose'])if(p[key])railStyle[key]=p[key];
  for(const id of ['white','yellow','red','burgundy','wornBurgundy']){
   const values=p.stops(id);if(!values.length)continue;
   let grad=finishes.get(id);
   if(!grad){grad=svgNode('radialGradient',{id:'labCueEyeFinish-'+id,cx:'.32',cy:'.27',r:'.78'});finishes.set(id,grad);defs.append(grad);}
   grad.replaceChildren(...values.map((color,i)=>svgNode('stop',{offset:String(i/Math.max(1,values.length-1)),'stop-color':color})));
  }
  return p;
 }
 const railAssets=Array.from({length:18},()=>svgNode('path',{'stroke-width':'.45',stroke:'#204039'}));
 const pocketAssets=Array.from({length:6},(_,i)=>{
  const opening=svgNode('path',{fill:'url(#labCueEyeBowl)','data-pocket-id':''});
  const lining=svgNode('path',{fill:'#304648',stroke:'#607474','stroke-width':'.4','data-cue-eye-lining':''});
  const depth=svgNode('path',{fill:'#040a0d',stroke:'#6f6455','stroke-width':'.32','data-cue-eye-depth':''});
  const rim=svgNode('path',{fill:'none',stroke:'#c2a277','stroke-width':'.75','data-cue-eye-rim':''});
  const mask=svgNode('clipPath',{id:'labCueEyeOpening-'+i,clipPathUnits:'userSpaceOnUse'}),clip=svgNode('path');
  mask.append(clip);defs.append(mask);pocketLayer.append(opening,lining,depth);frontLayer.append(rim);
  return {opening,lining,depth,rim,clip,mask};
 });
 railLayer.append(...railAssets);
 const status=box.querySelector('[data-cue-eye-status]');
 const makeOrb=()=>{
  const g=svgNode('g');
  const shadow=svgNode('ellipse',{fill:'#000',opacity:'.25'});
  const disc=svgNode('circle',{'stroke-width':'.55',stroke:'#fff8df'});
  const spots=Array.from({length:REPLAY_MARK_SLOTS},()=>makeReplayMark(svgNode));
  const shine=svgNode('ellipse',{fill:'#fff',opacity:'.48'});
  g.append(shadow,disc,...spots.map(m=>m.group),shine);orbs.append(g);
  return {g,shadow,disc,spots,shine};
 };
 const assets=[];
 function paint(world,view,follow,sampleDrop){
  if(!world||!view)return;
  box.hidden=false;
  const painter=palette(),scene=cueEyeScene(world,view,follow,sampleDrop,painter?.mark);
  box.dataset.cueEyeFollow=scene.focus?.id??'';
  set(cloth,'d',path(scene.table?.cloth));
  for(const [i,node] of railAssets.entries()){
   const part=scene.table?.rails[i];set(node,'d',path(part?.points));
   if(part)set(node,'fill',railStyle[part.kind]);
  }
  for(const [i,node] of pocketAssets.entries()){
   const pocket=scene.table?.pockets[i];
   set(node.opening,'d',path(pocket?.points));set(node.opening,'data-pocket-id',pocket?.id??'');
   set(node.clip,'d',path(pocket?.points));set(node.lining,'d',path(pocket?.lining));set(node.depth,'d',path(pocket?.inner));
   for(const layer of [node.lining,node.depth])set(layer,'clip-path','url(#'+node.mask.id+')');
   set(node.rim,'d',path(pocket?.rim));set(node.rim,'stroke-width',pocket?.id&&scene.focus?.potted?'1.05':'.75');
  }
  while(assets.length<scene.spheres.length)assets.push(makeOrb());
  set(stick,'d',scene.cuePath??'');
  for(const [el,q] of [[tipMark,view.pre&&scene.tipMark],[ferrule,scene.cuePath&&scene.cuePoint]]){
   set(el,'display',q?'inline':'none');
   if(q){set(el,'cx',q.x);set(el,'cy',q.y);}
  }
  for(const [i,art] of assets.entries()){
   const p=scene.spheres[i];set(art.g,'display',p?'inline':'none');
   if(!p)continue;
   set(art.g,'data-ball-id',p.ball.id);
   set(art.g,'data-pocket-phase',p.phase??'');
   const hole=scene.table?.pockets.findIndex(x=>x.id===p.pocket);
   if(p.phase==='sink'&&hole>=0)set(art.g,'clip-path','url(#'+pocketAssets[hole].mask.id+')');
   else art.g.removeAttribute('clip-path');
   set(art.g,'opacity',p.opacity??1);
   const finish=painter?.ball(p.ball.id);
   set(art.g,'data-ball-color',finish??'');
   set(art.disc,'fill',`url(#${finishes.get(finish)?.id??(p.ball.id==='cue'?'labCueEyeCue':'labCueEyeTarget')})`);
   set(art.shine,'cx',p.x-p.radius*.28);set(art.shine,'cy',p.y-p.radius*.38);
   set(art.shine,'rx',p.radius*.22);set(art.shine,'ry',p.radius*.10);
   set(art.disc,'cx',p.x);set(art.disc,'cy',p.y);set(art.disc,'r',p.radius);
   if(p.floor){set(art.shadow,'display','inline');set(art.shadow,'cx',p.floor.x);set(art.shadow,'cy',p.floor.y);set(art.shadow,'rx',p.radius);set(art.shadow,'ry',p.radius*.22);}
   else set(art.shadow,'display','none');
   for(const [j,mark] of art.spots.entries())paintReplayMark(mark,p.markers[j],set);
  }
  say(status,scene.focus?.potted?'Шар в лузе':scene.focus?('Камера: '+name(scene.focus.id)):'Нет шара в кадре');
 }
 return {box,paint,hide:()=>{box.hidden=true;}};
}
