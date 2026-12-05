import {rotateSurface} from './physics-russian.js?v=155';

const ns='http://www.w3.org/2000/svg';
const FOCAL=145, CENTER=114, HORIZON=37, BACK=.24, HEIGHT=.137, PITCH=.29;
const C=Math.cos(PITCH), S=Math.sin(PITCH);
const finite=(...values)=>values.every(Number.isFinite);
const available=b=>b&&!b.potted&&finite(b.x,b.y,b.radius)&&b.radius>0;
const point=(x,y,z,project)=>project({x,y,z});
const set=(el,key,value)=>{const s=String(value);if(el.getAttribute(key)!==s)el.setAttribute(key,s);};
const say=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
const markerBasis=[
 [[1,0,0],'#a63230'],[[-1,0,0],'#ff944a'],[[0,1,0],'#236fa7'],[[0,-1,0],'#397e50'],
 [[0,0,1],'#f9fff9'],[[0,0,-1],'#4a3c8b'],[[.57735,.57735,.57735],'#4e271d'],[[-.57735,-.57735,.57735],'#286277']
];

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
  const d=depth([dx,dy,dz]);if(d<=.03)return null;
  const f=dx*x+dy*y;
  return {x:CENTER+FOCAL*(dx*right[0]+dy*right[1])/d,y:HORIZON-FOCAL*(S*f+C*dz)/d,depth:d};
 };
 return {heading,forward,right,origin,depth,project};
}

export function cueEyeSphere(ball,camera){
 if(!available(ball))return null;
 const center=camera.project({x:ball.x,y:ball.y,z:ball.radius});
 if(!center||center.depth<=ball.radius)return null;
 const radius=FOCAL*ball.radius/Math.sqrt(center.depth**2-ball.radius**2);
 const floor=point(ball.x,ball.y,0,camera.project);
 const toward=[camera.origin[0]-ball.x,camera.origin[1]-ball.y,camera.origin[2]-ball.radius];
 const markers=ball.q?.length===4&&ball.q.every(Number.isFinite)?markerBasis.map(([axis,color])=>{
  const d=rotateSurface(ball.q,axis);
  const visibility=(d[0]*toward[0]+d[1]*toward[1]+d[2]*toward[2]-ball.radius)/Math.hypot(...toward);
  if(visibility<=.015)return null;
  const at=point(ball.x+ball.radius*d[0],ball.y+ball.radius*d[1],ball.radius*(1+d[2]),camera.project);
  return at&&{...at,r:radius*.135*Math.sqrt(visibility),color};
 }).filter(Boolean):[];
 return {...center,radius,markers,floor,ball};
}

export function cueEyeScene(world,view,follow){
 const striker=view.snap?.striker, id=follow?.ball?.id??follow?.ball??striker;
 const cue=world.balls.find(b=>b.id===striker), target=follow?.contact?.id??view.snap?.target;
 const focus=world.balls.find(b=>b.id===id)??cue;
 const heading=[view.sightAngle,view.snap?.heading,view.execution?.angle].find(Number.isFinite)??0;
 if(!focus||!finite(focus.x,focus.y))return {focus,striker,spheres:[],track:[],cuePath:null};
 const camera=cueEyeProjection(focus,heading);
 const partnerId=focus.id===striker?target:striker;
 const partner=world.balls.find(b=>b.id===partnerId&&b.id!==focus.id);
 const spheres=[focus,partner].map(b=>cueEyeSphere(b,camera)).filter(Boolean)
  .sort((a,b)=>b.depth-a.depth); // Draw the far sphere first; silhouettes may naturally occlude.
 const track=[];
 const [fx,fy]=camera.forward,[rx,ry]=camera.right;
 const ground=(d,lateral)=>point(focus.x+fx*d+rx*lateral,focus.y+fy*d+ry*lateral,0,camera.project);
 for(const lateral of [-.24,.24])track.push([ground(-.16,lateral),ground(3,lateral)]);
 // Fixed world spacing makes the cloth scroll as the real ball travels.
 const phase=((focus.x*fx+focus.y*fy)%.16+.16)%.16;
 for(let d=-.08-phase;d<1.6;d+=.16)track.push([ground(d,-.023),ground(d,.023)]);
 let cuePath=null;
 const setup=view.pre, origin=setup?cue:(world.time<=.014?view.sideCueOrigin:null);
 const tip=setup?view.beforeTip:view.tip;
 if(origin&&finite(origin.x,origin.y,origin.radius)&&tip&&!view.execution?.handThrow&&id===striker){
  const [x,y]=camera.forward,[u,v]=camera.right;
  const r=origin.radius,h=r*(Number(tip.side)||0),z=r*(Number(tip.vertical)||0);
  const setback=Math.sqrt(Math.max(0,r*r-h*h-z*z))+(setup?Math.max(0,Number(setup.gap)||0)/1000:0);
  const tipPoint=point(origin.x-x*setback+u*h,origin.y-y*setback+v*h,r+z,camera.project);
  if(tipPoint)cuePath='M'+tipPoint.x.toFixed(2)+' '+tipPoint.y.toFixed(2)+'L111 112';
 }
 return {focus,striker,spheres,track,cuePath};
}
const svgNode=(tag,attrs={})=>{
 const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))set(el,k,v);return el;
};

export function mountReplayCueEye(name){
 const box=document.createElement('figure');
 box.id='labReplayCueEyeLens';box.className='labReplayCueEyeLens';box.hidden=true;
 box.setAttribute('aria-labelledby','labReplayCueEyeTitle');
 box.innerHTML=`<figcaption id="labReplayCueEyeTitle">Вид от кия <small>опыт</small></figcaption>
 <div class="labReplayCueEyeCamera"><svg viewBox="0 0 228 104" role="img" aria-label="Ракурс из-за кия, реальные положения и вращение шаров">
  <defs>
   <linearGradient id="labCueEyeCloth" x2="0" y2="1"><stop stop-color="#12332b"/><stop offset="1" stop-color="#1f5950"/></linearGradient>
   <radialGradient id="labCueEyeCue" cx=".35" cy=".29" r=".72"><stop stop-color="#fff5c8"/><stop offset=".62" stop-color="#ebc465"/><stop offset="1" stop-color="#9d6628"/></radialGradient>
   <radialGradient id="labCueEyeTarget" cx=".35" cy=".29" r=".72"><stop stop-color="#fff"/><stop offset=".65" stop-color="#e4ebdf"/><stop offset="1" stop-color="#8faaa0"/></radialGradient>
  </defs>
  <rect x="0" y="0" width="228" height="104" fill="url(#labCueEyeCloth)"/>
  <path data-cue-eye-track fill="none" stroke="#92ceb8" stroke-opacity=".23" stroke-width=".7"/>
  <g data-cue-eye-orbs></g>
  <path data-cue-eye-stick fill="none" stroke="#e9b985" stroke-width="2.9" stroke-linecap="round"/>
 </svg></div>
 <p class="labReplayCueEyeStatus" data-cue-eye-status></p>`;
 const svg=box.querySelector('svg'),orbs=svg.querySelector('[data-cue-eye-orbs]');
 const track=svg.querySelector('[data-cue-eye-track]'),stick=svg.querySelector('[data-cue-eye-stick]');
 const status=box.querySelector('[data-cue-eye-status]');
 const makeOrb=()=>{
  const g=svgNode('g');
  const shadow=svgNode('ellipse',{fill:'#000',opacity:'.25'});
  const disc=svgNode('circle',{'stroke-width':'.55',stroke:'#fff8df'});
  const spots=markerBasis.map(()=>svgNode('circle',{'stroke-width':'.25',stroke:'#251c15'}));
  g.append(shadow,disc,...spots);orbs.append(g);
  return {g,shadow,disc,spots};
 };
 const assets=[makeOrb(),makeOrb()];
 function paint(world,view,follow){
  if(!world||!view)return;
  box.hidden=false;
  const scene=cueEyeScene(world,view,follow);
  box.dataset.cueEyeFollow=scene.focus?.id??'';
  set(track,'d',scene.track.filter(([a,b])=>a&&b).map(([a,b])=>`M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`).join(''));
  set(stick,'d',scene.cuePath??'');
  for(const [i,art] of assets.entries()){
   const p=scene.spheres[i];set(art.g,'display',p?'inline':'none');
   if(!p)continue;
   set(art.g,'data-ball-id',p.ball.id);
   set(art.disc,'fill',`url(#${p.ball.id==='cue'?'labCueEyeCue':'labCueEyeTarget'})`);
   set(art.disc,'cx',p.x);set(art.disc,'cy',p.y);set(art.disc,'r',p.radius);
   if(p.floor){set(art.shadow,'display','inline');set(art.shadow,'cx',p.floor.x);set(art.shadow,'cy',p.floor.y);set(art.shadow,'rx',p.radius);set(art.shadow,'ry',p.radius*.22);}
   else set(art.shadow,'display','none');
   for(const [j,node] of art.spots.entries()){
    const mark=p.markers[j];set(node,'display',mark?'inline':'none');if(!mark)continue;
    set(node,'cx',mark.x);set(node,'cy',mark.y);set(node,'r',mark.r);set(node,'fill',mark.color);
   }
  }
  say(status,scene.focus?.potted?'Шар в лузе':scene.focus?('Камера: '+name(scene.focus.id)):'Нет шара в кадре');
 }
 return {box,paint,hide:()=>{box.hidden=true;}};
}
