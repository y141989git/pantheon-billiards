const svgNS='http://www.w3.org/2000/svg';

// A single replay lens follows one ball, not every event in the same mouth.
// During approach/wait there is no resolved contact or capture to display.
export function pocketInteriorEvents(events,focus,time){
 const {id,pocket,kind}=focus??{};
 if(!id||!pocket||!Number.isFinite(time)||!['jaw','hang','pocket'].includes(kind))return {contact:null,pot:null};
 const relevant=e=>e.pocket===pocket&&e.ids?.[0]===id&&Number.isFinite(e.time)&&e.time<=time;
 const pot=kind==='pocket'?events.findLast(e=>e.kind==='pocket'&&relevant(e))??null:null;
 const contacts=pot?.overflight?.contacts;
 const contact=events.findLast(e=>relevant(e)&&e.contactPoint&&(
  pot?(Array.isArray(contacts)?contacts.some(q=>q.kind===e.kind&&q.surface===e.surface&&q.time===e.time):e.time===pot.time):
  e.kind==='jaw'&&(!Number.isFinite(focus.time)||e.time>=focus.time-.85)
 ))??null;
 return {contact,pot};
}

// The lens already renders the same clothed board and round cup as the main
// board. Only a contact glint goes here, never a competing polygon or wall.
export function mountInteriorPaint(board){
 const flash=document.createElementNS(svgNS,'circle');
 for(const [key,value] of Object.entries({r:1.55,fill:'#ffe7a4',stroke:'#fff8df','stroke-width':.45,
  opacity:0,'pointer-events':'none','aria-hidden':'true','data-pocket-interior-contact-glint':''}))flash.setAttribute(key,value);
 board.querySelector('[data-ball]')?.before(flash);
 return {paint(point,age){
  const show=point&&age>=0&&age<.08;
  flash.setAttribute('opacity',show?1-age/.08:0);
  if(show){flash.setAttribute('cx',point[0]);flash.setAttribute('cy',point[1]);}
 }};
}

const jawRelease=.078;
const leg=points=>points.map(p=>p.join(' ')).join(' L ');
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Presentation only. Reconstruct the legacy contact from the collision normal
// and per-ball radius; prefer the recorded coordinate when it is available.
export function pocketJawFrame(events,focus,time,geometry,coords,radius,units,visualScale=1){
 if(!focus?.id||!focus.pocket||!Number.isFinite(time))return null;
 const hit=events.findLast(e=>e.kind==='jaw'&&e.pocket===focus.pocket&&e.ids?.[0]===focus.id
  &&e.time<=time&&e.time>time-jawRelease);
 if(!hit||/^(inside-|back)/.test(hit.surface??'')||!Number.isFinite(hit.impact)||hit.impact<=.08)return null;
 const normal=Math.hypot(hit.nx,hit.ny);
 if(!Number.isFinite(normal)||normal<.5)return null;
 const compression=Number.isFinite(hit.compression)?Math.max(0,hit.compression):0;
 const r=(hit.ballRadius??radius)-compression;
 const point=hit.contactPoint??[hit.x-hit.nx*r,hit.y-hit.ny*r];
 if(!point.every(Number.isFinite))return null;
 const [x,y]=coords({x:point[0],y:point[1]});
 const g=geometry,at=[(x-g.px)*g.sx,(y-g.py)*g.sy];
 const n=[-g.sx*hit.nx/normal,-g.sy*hit.ny/normal];
 let best=null;
 const lengths=g.contours.map(points=>points.slice(1).map((p,i)=>distance(p,points[i])));
 for(const [side,points] of g.contours.entries()){
  let along=0;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],length=lengths[side][i-1];
   if(!length)continue;
   const u=Math.max(0,Math.min(1,((b[0]-a[0])*(at[0]-a[0])+(b[1]-a[1])*(at[1]-a[1]))/length**2));
   const error=distance(at,[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]);
   if(!best||error<best.error)best={side,center:along+u*length,error};
   along+=length;
  }
 }
 if(!best||best.error>2.4)return null;
 const total=lengths[best.side].reduce((a,b)=>a+b,0),center=Math.min(best.center,total-1.6);
 if(total<3.2)return null;
 const t=(time-hit.time)/jawRelease;
 // Amplified, tightly capped visual scale. It is not a measurement.
 const depth=Math.min(1.75,Math.max(.38,compression*units*3.1,.22+hit.impact*.64))*(1-t)**2*Math.max(0,Math.min(1,visualScale));
 if(depth<.035)return null;
 const spread=4.4,contours=g.contours.slice(),source=contours[best.side],deformed=[];
 let along=0;
 const add=(a,b,u,s)=>{
  const w=Math.max(0,1-((s-center)/spread)**2)**2*Math.min(1,Math.max(0,(total-s)/1.6));
  deformed.push(w>0?[a[0]+(b[0]-a[0])*u+n[0]*depth*w,a[1]+(b[1]-a[1])*u+n[1]*depth*w]:
   u===0?a:u===1?b:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);
 };
 for(let i=1;i<source.length;i++){
  const a=source[i-1],b=source[i],length=lengths[best.side][i-1];
  if(i===1)add(a,b,0,0);
  if(length&&along<=center+spread&&along+length>=center-spread){
   const divisions=Math.ceil(length/.7);
   for(let j=1;j<divisions;j++)add(a,b,j/divisions,along+length*j/divisions);
  }
  along+=length;add(a,b,1,along);
 }
 contours[best.side]=deformed;
 const edge='M '+leg(contours[0])+' M '+leg(contours[1]);
 const start='M '+leg(g.contours[0]),end=' L '+leg(g.contours[1].slice(0,-1).reverse())+' Z';
 const cavity='M '+leg(contours[0])+g.cavity.slice(start.length,-end.length)+' L '+leg(contours[1].slice(0,-1).reverse())+' Z';
 return {edge,cavity,side:best.side,depth};
}

export function mountPocketJawFlex(board,reduced=()=>false){
 let active=null;
 const reset=()=>{
  if(!active)return;
  for(const [node,original] of active.paths)node.setAttribute('d',original);
  delete active.shape.dataset.jawFlex;
  active=null;
 };
 return {reset,paint(frame,g){
  if(!frame||reduced()){reset();return;}
  if(active?.id!==g.id){
   reset();
   const shape=board.querySelector('[data-pocket-shape="'+g.id+'"]');
   if(!shape)return;
   const paths=Array.from(shape.querySelectorAll('path[d]')).flatMap(node=>{
    const d=node.getAttribute('d');
    return d===g.edge||node.hasAttribute('data-pocket-surface')&&d===g.cavity?[[node,d]]:[];
   });
   if(!paths.length)return;
   active={id:g.id,shape,paths};
  }
  for(const [node,original] of active.paths){
   const path=original===g.edge?frame.edge:frame.cavity;
   if(node.getAttribute('d')!==path)node.setAttribute('d',path);
  }
  active.shape.dataset.jawFlex=String(frame.side);
 }};
}
