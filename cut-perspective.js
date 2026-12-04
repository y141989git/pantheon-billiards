const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const ns='http://www.w3.org/2000/svg';

// Offsets are already calculated by the solver. This is only an illustrative
// cue-eye camera, not a reconstruction or an alternate cut calculation.
export function cutPerspective(distance,cut=0,radiusRatio=1){
 const meters=Number.isFinite(distance)&&distance>=0?distance:null;
 const offset=clamp(cut,-1,1);
 const near={x:110+64*offset,y:64,r:18};
 const ratio=.50/(.50+(meters??0));
 const y=10+(near.y-10)*ratio;
 const far={x:110,y,r:near.r*ratio*clamp(radiusRatio,.65,1.33)};
 // Offset is the center separation divided by the contact diameter.
 // Keep this fraction at the target plane; the near slider's layout
 // uses a different, deliberately wider visual scale.
 const projectedRadius=near.r*ratio;
 const projected={x:far.x+offset*(far.r+projectedRadius),y,r:projectedRadius};
 return {near,far,projected,meters};
}
const create=(tag,attrs)=>{
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
};

export function mountCutPerspective(graphic){
 const far=graphic.querySelector('circle:not([id])'),near=graphic.querySelector('circle[id]');
 const guides=create('g',{'pointer-events':'none','data-cut-rays':''});
 far.before(guides);
 const lines=[-1,1].map(sign=>Array.from({length:3},(_,i)=>{
  const path=create('path',{stroke:'currentColor','stroke-width':1.45-i*.35,'stroke-opacity':.88-i*.23,'stroke-dasharray':'2.1 2.4',fill:'none'});
  guides.append(path);return path;
 }));
 const footprint=create('ellipse',{'data-cut-footprint':'',fill:'none',stroke:'#c99743','stroke-width':.65,'stroke-dasharray':'1.4 1.65','pointer-events':'none'});
 far.after(footprint);
 const text=create('text',{x:3,y:9,fill:'currentColor','font-size':9,'font-weight':650,'pointer-events':'none','data-cut-distance':''});
 graphic.append(text);
 const put=(el,p)=>{for(const [k,v] of Object.entries({cx:p.x,cy:p.y,r:p.r}))el.setAttribute(k,v);};
 const format=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
 return (enabled,distance,cut,radiusRatio,available)=>{
  graphic.dataset.cutView=enabled?'depth':'level';
  for(const node of [guides,footprint,text])node.style.display=enabled?'':'none';
  if(!enabled){
   put(far,{x:110,y:43,r:32});far.style.visibility='';near.setAttribute('cy',43);near.setAttribute('r',32);
   return;
  }
  const p=cutPerspective(distance,cut,radiusRatio),valid=p.meters!==null&&available;
  put(near,p.near);put(far,p.far);
  for(const [k,v] of Object.entries({cx:p.projected.x,cy:p.projected.y,rx:p.projected.r,ry:p.projected.r}))footprint.setAttribute(k,v);
  guides.style.visibility=footprint.style.visibility=far.style.visibility=valid?'':'hidden';
  text.textContent=valid?format.format(p.meters)+' м':'Нет прицельного шара';
  for(const [j,sign] of [-1,1].entries()){
   const from=[p.near.x+sign*p.near.r,p.near.y];
   const to=[p.projected.x+sign*p.projected.r,p.projected.y];
   const at=u=>from.map((v,i)=>v+(to[i]-v)*u).join(' ');
   for(const [i,path] of lines[j].entries())path.setAttribute('d','M'+at(i/3)+'L'+at((i+1)/3));
  }
 };
}
