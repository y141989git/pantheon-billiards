export const GUIDE_MODES=Object.freeze(['off','short','full']);
export function readGuideMode(){
 try{const mode=globalThis.localStorage?.getItem('onbill-guide-mode-v1');if(GUIDE_MODES.includes(mode))return mode;}catch(_){}
 return 'full';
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
