const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const xy=(x,y)=>({x,y});
const svgNS='http://www.w3.org/2000/svg';

// This depth is a drawing convention. Contacts above the fall are measured
// from the solver's planar pocket geometry; this function emits no events.
export function interiorFallPoint(p,event,walls,radius,progress){
 const u=clamp(progress,0,1),v=event.before?.[event.ids?.[0]]??{};
 const l=(event.x-p.x)*p.tx+(event.y-p.y)*p.ty;
 const forward=(event.x-p.x)*p.nx+(event.y-p.y)*p.ny;
 const drift=(v.vx??0)*p.tx+(v.vy??0)*p.ty;
 const smooth=u*u*(3-2*u),dl=(clamp(l+drift*.009,-p.m*.42,p.m*.42)-l)*smooth;
 const df=(clamp(forward,p.supportDepth,p.depth-.35*radius)-forward)*smooth;
 const x=event.x+p.tx*dl+p.nx*df,y=event.y+p.ty*dl+p.ny*df;
 // A vanishing clearance lets a falling ball pass the mouth, but never
 // pushes the drawing outside the model's three inner walls.
 const r=radius*(1-.88*smooth);let point=[x,y];
 for(let pass=0;pass<2;pass++)for(const wall of walls){
  const [nx,ny]=wall.normal,[sx,sy]=wall.start;
  const clearance=(point[0]-sx)*nx+(point[1]-sy)*ny;
  if(clearance<r){
   const initial=(event.x-sx)*nx+(event.y-sy)*ny;
   const shift=Math.min(r,Math.max(0,initial))-clearance;
   if(shift>0)point=[point[0]+nx*shift,point[1]+ny*shift];
  }
 }
 return point;
}

const material={'inside-left':'#725345','inside-right':'#49353b',back:'#87705d'};
export function mountInteriorPaint(board){
 const group=document.createElementNS(svgNS,'g');
 group.dataset.pocketInteriorArt='';group.setAttribute('pointer-events','none');
 const layer=board.querySelector('[data-ball]');
 layer?.before(group);
 let key='';
 const shape=(tag,attrs)=>{
  const el=document.createElementNS(svgNS,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  return el;
 };
 const flash=shape('circle',{r:1.55,fill:'#ffe7a4',stroke:'#fff8df','stroke-width':.45,opacity:0});
 return {
  paint(p,walls,toSvg,event,age){
   group.style.display=p?'':'none';
   if(!p)return;
   const signature=JSON.stringify([p.id,walls]);
   if(key!==signature){
    key=signature;
    const project=([x,y])=>toSvg(xy(x,y));
    const facets=walls.map(wall=>{
     const [a,b]=[wall.start,wall.end].map(project);
     // A shallow perspective inset narrows toward the dark floor.
     const center=project([p.x+p.nx*p.depth*.66,p.y+p.ny*p.depth*.66]);
     const inset=pt=>pt.map((v,i)=>v+(center[i]-v)*.37);
     const corners=[a,b,inset(b),inset(a)];
     return shape('polygon',{points:corners.map(v=>v.join(',')).join(' '),
      fill:material[wall.surface]??'#695448',stroke:'#a68260','stroke-width':.37,
      'data-interior-wall':wall.surface});
    });
    const endpoints=[walls[0].start,walls[0].end,walls[1].end,walls[1].start].map(project);
    const floor=shape('polygon',{points:endpoints.map(v=>v.join(',')).join(' '),fill:'#171819',stroke:'#070909','stroke-width':.6});
    group.replaceChildren(floor,...facets,flash);
   }
   for(const node of group.querySelectorAll('[data-interior-wall]'))node.setAttribute('fill',node.dataset.interiorWall===event?.surface&&age<.045?'#dca465':material[node.dataset.interiorWall]);
   if(event?.contactPoint&&age>=0&&age<.08){
    const [cx,cy]=toSvg(xy(...event.contactPoint));
    flash.setAttribute('cx',cx);flash.setAttribute('cy',cy);flash.setAttribute('opacity',1-age/.08);
   }else flash.setAttribute('opacity',0);
  }
 };
}
