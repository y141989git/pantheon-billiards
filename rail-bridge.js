// Display-only rail bridge geometry, in metres. Shot input and launch are unchanged.
const EPS=1e-8, clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const RAIL_OPEN_GAP=.10;
const MAX_CENTER_DIAMETERS=4,MAX_RAIL_INSET=.056,MIN_INWARD_COMPONENT=.20;
export function railBridgeGeometry(ball,angle,side,bridgeLength,{width,height,radius,corner=.072,middle=.082}={}){
 if(!ball||!Number.isFinite(side)||![...ball,angle,bridgeLength,width,height,radius,corner,middle].every(Number.isFinite)||bridgeLength<=0||radius<=0)return null;
 const [x,y]=ball,ux=Math.cos(angle),uy=Math.sin(angle);
 if(x<0||x>width||y<0||y>height)return null;
 const h=clamp(side,-.65,.65),tipDepth=radius*Math.sqrt(1-h*h);
 const tx=x-ux*tipDepth-uy*radius*h,ty=y-uy*tipDepth+ux*radius*h;
 const A=corner/Math.SQRT2,M=middle*.5,C=width*.5,guard=.037;
 const long=v=>v>A+guard&&v<width-A-guard&&Math.abs(v-C)>M+guard;
 const short=v=>v>A+guard&&v<height-A-guard;
 const edges=[
  {id:'left',distance:x,delta:tx,inward:ux,angle:0,tangent:t=>ty-uy*t,hasRail:short},
  {id:'right',distance:width-x,delta:width-tx,inward:-ux,angle:Math.PI,tangent:t=>ty-uy*t,hasRail:short},
  {id:'top',distance:y,delta:ty,inward:uy,angle:Math.PI/2,tangent:t=>tx-ux*t,hasRail:long},
  {id:'bottom',distance:height-y,delta:height-ty,inward:-uy,angle:-Math.PI/2,tangent:t=>tx-ux*t,hasRail:long}
 ];
 // The first edge behind the tip wins. No reaching across an open pocket
 // or substituting a second cushion when the first boundary is a pocket.
 const exits=edges.filter(edge=>edge.inward>EPS&&edge.delta>=-EPS).
  map(edge=>({...edge,crossing:Math.max(0,edge.delta/edge.inward)})).sort((a,b)=>a.crossing-b.crossing);
 const edge=exits[0];
 if(!edge||edge.inward<MIN_INWARD_COMPONENT||edge.crossing>bridgeLength+EPS||edge.distance>MAX_CENTER_DIAMETERS*2*radius+EPS)return null;
 const setback=Math.min(bridgeLength,edge.crossing+MAX_RAIL_INSET/edge.inward);
 if(!edge.hasRail(edge.tangent(edge.crossing))||!edge.hasRail(edge.tangent(setback)))return null;
 const gap=Math.max(0,edge.distance-radius);
 return {edge:edge.id,kind:gap<=RAIL_OPEN_GAP+EPS?'open':'closed',gap,angle:edge.angle,setback,
  point:[tx-ux*setback,ty-uy*setback],faceDistance:edge.crossing};
}

// Four finger pads, separate nail highlights, and a top thumb/index saddle.
// The mounting transform directs the fingers toward the inner edge of the rail.
export function railBridgeHandMarkup(scale,kind){
 const closed=kind==='closed';
 const fingers=closed?
  '<path data-rail-finger="middle" d="M-25 -14 Q-11 -22 3 -18 L28 -12 Q35 -10 32 -4 Q31 1 24 0 L0 -3 Q-12 -2 -22 1Z" fill="#d4a687"/>'+
  '<path data-rail-finger="ring" d="M-22 8 Q-9 5 1 9 L23 15 Q31 18 27 24 Q24 28 17 26 L-3 20 L-24 19Z" fill="#d5aa8b"/>'+
  '<path data-rail-finger="little" d="M-31 22 Q-17 19 -8 24 L12 33 Q19 36 15 42 Q13 46 7 44 L-12 37 L-32 31Z" fill="#cb9b7d"/>':
  '<path data-rail-finger="index" d="M-26 -21 Q-13 -30 -1 -26 L37 -33 Q46 -34 48 -28 Q50 -21 42 -18 L11 -10 Q-3 -6 -16 2Z" fill="#dfb291"/>'+
  '<path data-rail-finger="middle" d="M-15 -9 Q-3 -16 12 -11 L48 -2 Q56 0 54 7 Q51 14 43 12 L14 5 Q0 4 -14 10Z" fill="#dfb190"/>'+
  '<path data-rail-finger="ring" d="M-20 8 Q-9 1 6 8 L42 23 Q50 27 46 33 Q42 39 34 35 L6 24 Q-6 21 -20 20Z" fill="#d6a786"/>'+
  '<path data-rail-finger="little" d="M-28 22 Q-12 19 -3 25 L27 43 Q34 47 30 53 Q27 58 20 53 L-9 39 Q-18 37 -31 36Z" fill="#cc9c7d"/>';
 const nails=closed?'M27 -9L29 -8 M21 18L24 20 M10 36L12 38':'M40 -29L44 -29 M46 1L50 3 M38 25L42 28 M23 46L26 49';
 return '<g data-rail-bridge-art="'+kind+'" transform="scale('+scale+' '+(-scale)+')" stroke="#7f5443" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+
 '<path d="M-108 42 Q-79 54 -46 43 Q-6 45 26 55 L50 40 L61 10 L54 -24 Q24 -36 -5 -29 L-48 -17 L-108 15Z" fill="#35190f" opacity=".21" stroke="none" transform="translate(-1 4)"/>'+
 fingers+
 '<path d="M-117 21 Q-92 14 -75 3 Q-61 -8 -40 -13 Q-27 -17 -16 -12 Q-6 -9 -5 -3 Q-6 2 -13 4 Q-25 8 -20 10 Q-11 13 -4 17 Q0 23 -4 27 Q-13 34 -29 34 Q-47 42 -64 41 Q-88 45 -113 58 Q-120 40 -117 21Z" fill="#d4a181"/>'+
 '<path d="M-111 24 Q-91 18 -77 8 Q-62 -1 -43 -6 Q-25 -11 -17 -7 Q-16 -4 -28 0 Q-50 6 -64 18 Q-84 30 -110 39Z" fill="#eabb9b" stroke="none"/>'+
 '<path data-rail-finger="thumb" d="M-33 10 Q-21 2 -13 0 Q-7 -1 -2 1 Q2 5 -3 9 Q-15 17 -24 22 Q-30 24 -34 20Z" fill="#e6b799"/>'+
 '<path d="M-99 31 Q-68 19 -52 10 M-87 39 Q-68 30 -55 29 M-48 21Q-38 15 -31 16 M4 3L12 4 '+nails+'" stroke="#f0c2a6" stroke-width="2.6" fill="none"/></g>';
}
export function railBridgeLoopMarkup(scale){
 return '<g data-rail-bridge-index-loop transform="scale('+scale+' '+(-scale)+')"><path data-rail-finger="index" d="M-28 12 Q-15 9 -9 0 Q-4 -9 5 -9 Q13 -9 16 -3 Q18 4 11 7 Q7 9 5 5 Q9 1 6 -1 Q2 -2 -2 5 Q-11 18 -24 21Z" fill="#deb090" stroke="#815646" stroke-width="1.9"/><path d="M-24 14 Q-13 10 -8 3 Q0 -11 9 -6" fill="none" stroke="#f2c5a6" stroke-width="2.2" stroke-linecap="round"/></g>';
}
export function railBridgeSideMarkup(kind){
 const top=kind==='closed'?'<path data-rail-side-index d="M13 8 Q5 6 4 2 Q4 -2 1 -2 Q-2 -3 -4 0 Q-6 2 -8 0 Q-11 -2 -8 -6 Q-4 -11 4 -8 Q11 -7 14 -1 L18 3Z" fill="#e5b596"/>':
 '<path data-rail-side-fingers d="M18 10 Q8 9 3 6 Q0 5 -4 7 L-18 13 Q-25 15 -26 11 Q-27 8 -22 7 L-10 2 Q-4 0 1 1 Q7 1 11 4 L21 6Z" fill="#e6b99b"/>';
 return '<g data-rail-side-bridge-art="'+kind+'"><path d="M-36 17 Q-35 13 -28 12 L-12 9 Q-6 7 0 8 L19 12 Q31 11 43 7 Q51 4 55 10 Q56 14 50 17 L44 18 H-34Z" fill="#c99577"/><path d="M-34 16L-22 14 M-16 15L-5 12 M17 15Q37 14 50 10" fill="none" stroke="#efbc9a" stroke-width="1.3"/>'+top+'</g>';
}
