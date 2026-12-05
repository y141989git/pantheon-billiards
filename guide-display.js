export const GUIDE_MODES=Object.freeze(['off','short','medium','full']);
export function readGuideMode(){
 try{const storage=globalThis.localStorage,mode=storage?.getItem('onbill-guide-mode-v2');if(GUIDE_MODES.includes(mode))return mode;
  const old=storage?.getItem('onbill-guide-mode-v1');if(old==='off'||old==='short')return old;}catch(_){}
 return 'medium';
}
export function guidePrefix(points,length){
 if(!points.length||length<=0)return [];
 const out=[points[0]];
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-y);
  if(!d)continue;
  if(d>=length){out.push([x+(u-x)*length/d,y+(v-y)*length/d]);break;}
  out.push(points[i]);length-=d;
 }
 return out;
}

// Distances in ball diameters; medium stops a long object route at the
// first cushion. Trimming is display-only, never a new simulated endpoint.
export function guideLength(mode,diameter){
 return ({off:0,short:2.5,medium:16,full:Infinity}[mode]??16)*diameter;
}
export function guideDistance(points){
 return points.reduce((n,[x,y],i)=>i?n+Math.hypot(x-points[i-1][0],y-points[i-1][1]):n,0);
}
