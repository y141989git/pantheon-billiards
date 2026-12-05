const TAU=Math.PI*2;
const overlap=(a,b)=>a.l<=b.r&&a.r>=b.l&&a.t<=b.b&&a.b>=b.t;
const box=(x,y,w,h)=>({l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2});
export function guideIntersectsLabel(segment,rect,pad=0){
 const [[x,y],[xx,yy]]=segment,dx=xx-x,dy=yy-y;
 let from=0,to=1;
 for(const [a,d,min,max] of [[x,dx,rect.l-pad,rect.r+pad],[y,dy,rect.t-pad,rect.b+pad]]){
  if(Math.abs(d)<1e-8){if(a<min||a>max)return false;continue;}
  const lo=(min-a)/d,hi=(max-a)/d;
  from=Math.max(from,Math.min(lo,hi));to=Math.min(to,Math.max(lo,hi));
  if(from>to)return false;
 }
 return true;
}
export function placeCutLabel(anchor,size,field,{guides=[],balls=[],labels=[],preferBelow=false}={}){
 const [x,y]=anchor,[width,height]=size;
 if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
 const w=width+7,h=height+6,margin=3;
 const nearby=guides.filter(s=>overlap({l:Math.min(s[0][0],s[1][0]),r:Math.max(s[0][0],s[1][0]),
  t:Math.min(s[0][1],s[1][1]),b:Math.max(s[0][1],s[1][1])},box(x,y,250+w,250+h)));
 const order=[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8];
 for(const radius of [18,25,34,47,63,83,106]){
  for(const k of order){
   const a=(preferBelow?Math.PI/2:-Math.PI/2)+k*TAU/16,cx=x+radius*Math.cos(a),cy=y+radius*Math.sin(a),b=box(cx,cy,w,h);
   if(b.l<field.x+margin||b.r>field.x+field.w-margin||b.t<field.y+margin||b.b>field.y+field.h-margin)continue;
   if(labels.some(l=>overlap(b,l)))continue;
   if(balls.some(([bx,by,r])=>{
    const dx=Math.max(b.l-bx,0,bx-b.r),dy=Math.max(b.t-by,0,by-b.b);
    return dx*dx+dy*dy<=(r+1)**2;
   }))continue;
   if(nearby.some(seg=>guideIntersectsLabel(seg,b,2)))continue;
   return [cx,cy];
  }
 }
 return null; // Existing right-side readout remains available without an overlap.
}
