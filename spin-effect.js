// A display-only projection of the same angular state used by the ball texture.
// rx, ry and wz are angular speeds multiplied by the ball radius (m/s).
import {rotateSurface} from './physics-russian.js?v=155';

const ns='http://www.w3.org/2000/svg';
export const SPIN_MIN=.045;
export function spinProjection(ball,enabled=true){
 if(!enabled||!ball||ball.potted||![ball.rx,ball.ry,ball.wz].every(Number.isFinite)||Math.abs(ball.wz)<SPIN_MIN)return null;
 const wx=-ball.ry,wy=ball.rx,wz=ball.wz;
 const plane=Math.hypot(wx,wy);
 return {
  direction:Math.sign(wz), // screen y points down: negative is CCW
  angle:plane>1e-8?Math.atan2(wx,-wy):0, // projected ring's major axis is perpendicular to the planar angular axis
  squash:Math.max(.24,Math.abs(wz)/Math.hypot(plane,wz)),
  opacity:.48+.35*Math.min(1,(Math.abs(wz)-SPIN_MIN)/.40)
 };
}
export function spinGlyph(projection,radius,time=0,reduced=false){
 const {direction,angle,squash}=projection;
 const r=radius*1.42,phase=reduced?-.78:-.78+direction*time*2.7;
 const c=Math.cos(angle),s=Math.sin(angle);
 const at=a=>{const u=r*Math.cos(a),v=r*squash*Math.sin(a);return [u*c-v*s,u*s+v*c];};
 const str=p=>p.map(v=>v.toFixed(2)).join(' ');
 const tip=at(phase),prev=at(phase-direction*.035),dx=tip[0]-prev[0],dy=tip[1]-prev[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
 const a=radius*.35,b=radius*.22;
 const head=[tip[0]-a*ux+b*uy,tip[1]-a*uy-b*ux],tail=[tip[0]-a*ux-b*uy,tip[1]-a*uy+b*ux];
 const start=at(phase-direction*4.1);
 return 'M '+str(start)+' A '+r.toFixed(2)+' '+(r*squash).toFixed(2)+' '+(angle*180/Math.PI).toFixed(2)+' 1 '+(direction>0?1:0)+' '+str(tip)+' M '+str(head)+' L '+str(tip)+' L '+str(tail);
}
// A small, asymmetric set of painted dots. Project them from the engine's sphere
// orientation rather than making the whole ball or a synthetic sprite spin.
const spinMarks=[
 [-.49,-.40,Math.sqrt(1-.49**2-.40**2),.20],
 [.32,-.50,Math.sqrt(1-.32**2-.50**2),.125],
 [.45,.36,Math.sqrt(1-.45**2-.36**2),.16],
 [-.22,.56,Math.sqrt(1-.22**2-.56**2),.1],
];
const pairedSpinMarks=[...spinMarks,...spinMarks.map(([x,y,z,r])=>[-x,-y,-z,r])];
const identity=[1,0,0,0];
export function sandboxSpinMarkers(q,radius,reduced=false){
 if(!q||q.length!==4||!q.every(Number.isFinite))return [];
 return pairedSpinMarks.map(([x,y,z,r])=>{
  const [u,v,w]=rotateSurface(reduced?identity:q,[x,y,z]);
  if(w<=.12)return null;
  return {x:u*radius,y:v*radius,r:r*radius,opacity:Math.min(1,(w-.12)/.5)};
 });
}
// Short, tapered arcs make spin visible on a small phone. The bright stroke
// follows an actual painted point, so slowing or reversing spin stays in sync.
function sandboxSpinArcs(p,radius,q){
 const {direction,angle,squash}=p,rad=radius*1.52;
 const c=Math.cos(angle),s=Math.sin(angle);
 const at=t=>{
  const u=rad*Math.cos(t),v=rad*squash*Math.sin(t);
  return [(u*c-v*s).toFixed(2),(u*s+v*c).toFixed(2)].join(' ');
 };
 const anchor=spinMarks[0].slice(0,3);
 const [x,y]=rotateSurface(q??identity,anchor);
 const phase=Math.atan2((y*c-x*s)/squash,x*c+y*s);
 const arc=(end,span)=>'M '+at(end-direction*span)+' A '+rad.toFixed(2)+' '+(rad*squash).toFixed(2)+' '+(angle*180/Math.PI).toFixed(2)+' 0 '+(direction>0?1:0)+' '+at(end);
 return [arc(phase,1.9)+' '+arc(phase+Math.PI,1.9),arc(phase,.58)+' '+arc(phase+Math.PI,.58)];
}
export function mountSpinEffect(svg,keys,coords,scale){
 const elem=tag=>svg.ownerDocument.createElementNS(ns,tag),layer=elem('g');
 layer.setAttribute('aria-hidden','true');layer.setAttribute('pointer-events','none');
 layer.setAttribute('fill','none');layer.setAttribute('stroke-linecap','round');layer.setAttribute('stroke-linejoin','round');
 const nodes=new Map(),motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 for(const id of keys){
  const g=elem('g'),outline=elem('path'),arrow=elem('path'),accent=elem('path'),surface=elem('g');
  const marks=pairedSpinMarks.map(()=>{
   const mark=elem('circle');
   mark.setAttribute('fill','#bafff7');mark.setAttribute('stroke','#14262d');surface.append(mark);return mark;
  });
  accent.setAttribute('stroke','#e7fff8');accent.setAttribute('display','none');
  surface.setAttribute('data-spin-surface','');surface.setAttribute('display','none');
  g.setAttribute('display','none');g.setAttribute('data-spin-ball',id);outline.setAttribute('stroke','#132b22');arrow.setAttribute('stroke','#ffdfa0');
  g.append(outline,arrow,accent,surface);layer.append(g);nodes.set(id,{g,outline,arrow,accent,surface,marks,shown:false,sandbox:null});
 }
 svg.append(layer);
 const hide=n=>{if(n.shown){n.g.setAttribute('display','none');n.shown=false;}};
 let active=false;
 function paint(world,enabled,sandbox=false){
  if(!enabled||!world?.running){
   if(active){for(const n of nodes.values())hide(n);active=false;}
   return;
  }
  const remaining=new Set(nodes.keys()),radius=world.c.radius*scale,reduced=motion?.matches??false;
  active=true;
  for(const ball of world.balls){
   const n=nodes.get(ball.id);if(!n)continue;remaining.delete(ball.id);
   const p=spinProjection(ball,true);if(!p){hide(n);continue;}
   const [x,y]=coords(ball);
   if(!n.shown){n.g.removeAttribute('display');n.shown=true;}
   n.g.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
   n.g.setAttribute('opacity',(sandbox ? p.opacity*.6+.34 : p.opacity).toFixed(2));
   n.g.setAttribute('data-spin-direction',p.direction<0?'ccw':'cw');
   n.g.setAttribute('data-spin-squash',p.squash.toFixed(3));
   if(n.sandbox!==sandbox){
    n.sandbox=sandbox;
    n.outline.setAttribute('stroke',sandbox?'#172b34':'#132b22');
    n.arrow.setAttribute('stroke',sandbox?'#59eadc':'#ffdfa0');
    for(const node of [n.accent,n.surface]){
     if(sandbox)node.removeAttribute('display');else node.setAttribute('display','none');
    }
   }
   if(sandbox){
    const marks=sandboxSpinMarkers(ball.q,radius,reduced);
    const [arc,glint]=sandboxSpinArcs(p,radius,reduced||!marks.length?identity:ball.q);
    n.outline.setAttribute('stroke-width',(radius*.32).toFixed(2));
    n.arrow.setAttribute('stroke-width',(radius*.19).toFixed(2));
    n.accent.setAttribute('stroke-width',(radius*.11).toFixed(2));
    n.outline.setAttribute('d',arc);n.arrow.setAttribute('d',arc);n.accent.setAttribute('d',glint);
    for(const [i,node] of n.marks.entries()){
     const mark=marks[i];if(!mark){node.setAttribute('display','none');continue;}
     node.removeAttribute('display');
     for(const [key,value] of Object.entries({cx:mark.x,cy:mark.y,r:mark.r,opacity:mark.opacity,'stroke-width':radius*.08}))node.setAttribute(key,value.toFixed(2));
    }
   }else{
    const d=spinGlyph(p,radius,world.time,reduced);
    n.outline.setAttribute('stroke-width',(radius*.24).toFixed(2));
    n.arrow.setAttribute('stroke-width',(radius*.125).toFixed(2));
    n.outline.setAttribute('d',d);n.arrow.setAttribute('d',d);
   }
  }
  for(const id of remaining)hide(nodes.get(id));
 }
 return {paint};
}
