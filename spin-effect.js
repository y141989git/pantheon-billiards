// A display-only projection of the same angular state used by the ball texture.
// rx, ry and wz are angular speeds multiplied by the ball radius (m/s).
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
export function mountSpinEffect(svg,keys,coords,scale){
 const elem=tag=>svg.ownerDocument.createElementNS(ns,tag),layer=elem('g');
 layer.setAttribute('aria-hidden','true');layer.setAttribute('pointer-events','none');
 layer.setAttribute('fill','none');layer.setAttribute('stroke-linecap','round');layer.setAttribute('stroke-linejoin','round');
 const nodes=new Map(),motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 for(const id of keys){
  const g=elem('g'),outline=elem('path'),arrow=elem('path');
  g.setAttribute('display','none');g.setAttribute('data-spin-ball',id);outline.setAttribute('stroke','#132b22');arrow.setAttribute('stroke','#ffdfa0');
  g.append(outline,arrow);layer.append(g);nodes.set(id,{g,outline,arrow,shown:false});
 }
 svg.append(layer);
 const hide=n=>{if(n.shown){n.g.setAttribute('display','none');n.shown=false;}};
 let active=false;
 function paint(world,enabled){
  if(!enabled||!world?.running){
   if(active){for(const n of nodes.values())hide(n);active=false;}
   return;
  }
  const remaining=new Set(nodes.keys()),radius=world.c.radius*scale,reduced=motion?.matches??false;
  active=true;
  for(const ball of world.balls){
   const n=nodes.get(ball.id);if(!n)continue;remaining.delete(ball.id);
   const p=spinProjection(ball,true);if(!p){hide(n);continue;}
   const [x,y]=coords(ball),d=spinGlyph(p,radius,world.time,reduced);
   if(!n.shown){n.g.removeAttribute('display');n.shown=true;}
   n.g.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
   n.g.setAttribute('opacity',p.opacity.toFixed(2));
  n.g.setAttribute('data-spin-direction',p.direction<0?'ccw':'cw');
  n.g.setAttribute('data-spin-squash',p.squash.toFixed(3));
   n.outline.setAttribute('stroke-width',(radius*.24).toFixed(2));
   n.arrow.setAttribute('stroke-width',(radius*.125).toFixed(2));
   n.outline.setAttribute('d',d);n.arrow.setAttribute('d',d);
  }
  for(const id of remaining)hide(nodes.get(id));
 }
 return {paint};
}
