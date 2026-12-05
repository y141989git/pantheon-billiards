const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ns='http://www.w3.org/2000/svg';

// Illustrative cue-eye camera. The solver supplies signed center separation
// in units of the contact radius; this view does not solve the shot again.
export function cutPerspective(distance,cut=0,radiusRatio=1){
 const meters=Number.isFinite(distance)&&distance>=0?distance:null;
 const offset=clamp(cut,-1,1);
 const near={x:110,y:62,r:23};
 const depthRatio=.60/(.60+(meters??0)),ratio=.50+.50*depthRatio;
 const projectedRadius=near.r*ratio,farRadius=projectedRadius*clamp(radiusRatio,.65,1.33);
 const margin=Math.max(farRadius,projectedRadius)+1;
 const y=clamp(16+21*depthRatio,margin,38);
 const projected={x:near.x,y,r:projectedRadius};
 const far={x:projected.x-offset*(farRadius+projectedRadius),y,r:farRadius};
 return {near,far,projected,meters};
}
const create=(tag,attrs)=>{
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
};

export function mountCutPerspective(graphic){
 const far=graphic.querySelector('circle:not([id])'),near=graphic.querySelector('circle[id]');
 const oldGuide=graphic.querySelector('path[id]');
 const guides=create('g',{'pointer-events':'none','data-cut-rays':''});
 far.before(guides);
 const lines=[-1,1].map(sign=>Array.from({length:3},(_,i)=>{
  const path=create('path',{stroke:'currentColor','stroke-width':1.45-i*.35,'stroke-opacity':.88-i*.23,'stroke-dasharray':'2.1 2.4',fill:'none'});
  guides.append(path);return path;
 }));
 const footprint=create('ellipse',{'data-cut-footprint':'',fill:'none',stroke:'#c99743','stroke-width':.85,'stroke-dasharray':'1.4 1.65','pointer-events':'none'});
 far.after(footprint);
 const measure=create('g',{'data-cut-measure':'','pointer-events':'none',role:'img'});
 const bracket=create('path',{fill:'none',stroke:'currentColor','stroke-width':'.75',opacity:'.75'});
 const distanceLabel=create('text',{'font-size':'10','font-weight':'700',fill:'currentColor','dominant-baseline':'central'});
 measure.append(bracket,distanceLabel);graphic.append(measure);
 const put=(el,p)=>{for(const [k,v] of Object.entries({cx:p.x,cy:p.y,r:p.r}))el.setAttribute(k,v);};
 return (enabled,distance,cut,radiusRatio,available,distanceText)=>{
  graphic.dataset.cutView=enabled?'depth':'level';
  oldGuide.style.display=enabled?'none':'';
  for(const node of [guides,footprint,measure])node.style.display=enabled?'':'none';
  if(!enabled){
   put(far,{x:110,y:43,r:32});far.style.visibility='';near.setAttribute('cy',43);near.setAttribute('r',32);
   return;
  }
  const p=cutPerspective(distance,cut,radiusRatio),valid=p.meters!==null&&available;
  put(near,p.near);put(far,p.far);
  for(const [k,v] of Object.entries({cx:p.projected.x,cy:p.projected.y,rx:p.projected.r,ry:p.projected.r}))footprint.setAttribute(k,v);
  guides.style.visibility=footprint.style.visibility=far.style.visibility=measure.style.visibility=valid?'':'hidden';
  if(!valid)return;
  for(const [j,sign] of [-1,1].entries()){
   const from=[p.near.x+sign*p.near.r,p.near.y];
   const to=[p.projected.x+sign*p.projected.r,p.projected.y];
   const at=u=>from.map((v,i)=>v+(to[i]-v)*u).join(' ');
   for(const [i,path] of lines[j].entries())path.setAttribute('d','M'+at(i/3)+'L'+at((i+1)/3));
  }
  const side=p.far.x>p.near.x?-1:1,x=p.near.x+side*32;
  const a=p.far.y,b=p.near.y;
  bracket.setAttribute('d',`M${x-side*5} ${a}H${x}V${b}H${x-side*5}`);
  distanceLabel.setAttribute('x',x+side*4);distanceLabel.setAttribute('y',(a+b)/2);
  distanceLabel.setAttribute('text-anchor',side>0?'start':'end');
  distanceLabel.textContent=distanceText;
  measure.setAttribute('aria-label','Расстояние между центрами: '+distanceText);
 };
}
export function cutShiftMM(offset,strikerRadius,targetRadius){
 return Math.abs(offset)*(strikerRadius+targetRadius)*1000;
}
