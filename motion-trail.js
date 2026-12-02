// Display-only motion afterimage. Actual physics positions, finite life and length.
export const TRAIL_MS=125,TRAIL_SEGMENTS=12;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function trailSegments(history,now,radius){
 const result=[];let remaining=radius*4.5;
 for(let i=history.length-1;i>0&&remaining>.01&&result.length<TRAIL_SEGMENTS;i--){
  const b=history[i],a=history[i-1],age=Math.max(0,now-b.t);
  if(age>=TRAIL_MS)break;
  const length=Math.hypot(b.x-a.x,b.y-a.y);if(length<.08)continue;
  const fraction=Math.min(1,remaining/length),speed=length/Math.max(1,b.t-a.t),life=1-age/TRAIL_MS,near=remaining/(radius*4.5),strength=clamp((speed-.012)/.22,0,1);
  const opacity=.30*life*life*near*strength,width=radius*(.20+.85*near)*(.55+.45*life);
  if(opacity>.003)result.push({x1:b.x+(a.x-b.x)*fraction,y1:b.y+(a.y-b.y)*fraction,x2:b.x,y2:b.y,width,opacity});
  remaining-=length*fraction;
 }
 return result;
}
export function mountMotionTrail(svg,before,keys,radius,coords){
 const ns='http://www.w3.org/2000/svg',layer=document.createElementNS(ns,'g');layer.setAttribute('pointer-events','none');layer.setAttribute('clip-path','url(#lab-guide-clip)');layer.setAttribute('aria-hidden','true');svg.insertBefore(layer,before);
 const nodes=new Map(),histories=new Map();let identity=null,visible=false;
 for(const id of keys){const g=document.createElementNS(ns,'g');g.style.display='none';g.setAttribute('stroke-linecap','round');const lines=[];for(let i=0;i<TRAIL_SEGMENTS;i++){const n=document.createElementNS(ns,'line');n.style.display='none';g.append(n);lines.push(n);}layer.append(g);nodes.set(id,{g,lines});}
 function clear(){histories.clear();identity=null;visible=false;for(const {g} of nodes.values())g.style.display='none';}
 function paint(world,enabled,striker,now){
  if(!enabled||!world){if(identity||visible)clear();return;}
  if(world!==identity){clear();identity=world;}
  visible=false;
  for(const b of world.balls){
   const item=nodes.get(b.id);if(!item)continue;
   if(b.potted){histories.delete(b.id);item.g.style.display='none';continue;}
   const [x,y]=coords(b);let h=histories.get(b.id);if(!h){h=[];histories.set(b.id,h);}
   const prev=h.at(-1);if(!prev||Math.hypot(x-prev.x,y-prev.y)>.08){h.push({x,y,t:now});}
   while(h.length>1&&(h.length>TRAIL_SEGMENTS+1||now-h[1].t>=TRAIL_MS))h.shift();
   const segments=trailSegments(h,now,radius);item.g.style.display=segments.length?'':'none';if(!segments.length)continue;visible=true;
   item.g.setAttribute('stroke',b.id===striker?'#ffe5a0':'#fffdf5');
   for(let i=0;i<item.lines.length;i++){const line=item.lines[i],v=segments[i];line.style.display=v?'':'none';if(!v)continue;for(const [k,value] of Object.entries({x1:v.x1,y1:v.y1,x2:v.x2,y2:v.y2,'stroke-width':v.width,'stroke-opacity':v.opacity}))line.setAttribute(k,value.toFixed(3));}
  }
 }
 return {paint,clear,active:()=>visible};
}
