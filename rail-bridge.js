// Shared rail-bridge geometry and the simulator’s house power limit, in metres.
const EPS=1e-8, clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export const RAIL_OPEN_GAP=.10, RAIL_TIGHT_GAP=.020, RAIL_TIGHT_POWER=3.5;
const TIGHT_INDEX_CLEARANCE=.007,TIGHT_MAX_BACKSWING=.095;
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
 const gap=Math.max(0,edge.distance-radius),tight=gap<=RAIL_TIGHT_GAP+EPS;
 // The playing edge is not the top of the rail. The drawing is seated
 // farther back on the wooden cap; cue travel keeps its original support.
 const rimOffset=.084;
 const fingerPoint=[tx-ux*edge.crossing-Math.cos(edge.angle)*rimOffset,
                    ty-uy*edge.crossing-Math.sin(edge.angle)*rimOffset];
 return {edge:edge.id,fingerPoint,tight,maxBackswing:tight?Math.max(.001,Math.min(TIGHT_MAX_BACKSWING,setback-TIGHT_INDEX_CLEARANCE)):null,kind:gap<=RAIL_OPEN_GAP+EPS?'open':'closed',gap,angle:edge.angle,setback,
  point:[tx-ux*setback,ty-uy*setback],faceDistance:edge.crossing};
}

export function tightRailPower(ball,angle,side,config,maxPower=4.5){
 const g=ball&&railBridgeGeometry([ball.x,ball.y],angle,side,.32,config);
 return g?.tight?Math.min(maxPower,RAIL_TIGHT_POWER):maxPower;
}

// Rail bridge from above: back of the left hand and raised knuckles.
// Local X points into the field. The short curled pads do not reach onto the cloth.
function openRailHand(scale,tight){
 return `<g data-rail-bridge-art="open" data-rail-hand-orientation="knuckles-up" ${tight?'data-rail-tight-hand=""':''} transform="scale(${scale} ${-scale})" stroke="#794e3b" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-70 27Q-56 22-48 18Q-28 9-11 12L17 15L33 27L30 48L19 60L-1 67L-23 62L-65 66Z" transform="translate(-2 3)" fill="#2d180f" stroke="none" opacity=".29"/>
 <path data-rail-finger="little" d="M-22 49Q-9 47 0 52L13 57Q19 60 15 64Q11 69 5 66L-7 61L-23 62Z" fill="#bc8565"/>
 <path data-rail-finger="ring" d="M-18 40Q-6 34 4 39L22 45Q28 48 25 53Q22 57 16 54L1 50L-15 52Z" fill="#ce9574"/>
 <path data-rail-finger="middle" d="M-20 29Q-8 22 5 27L27 32Q34 34 31 39Q29 44 24 42L7 39L-15 41Z" fill="#d9a180"/>
 <path data-rail-finger="index" d="M-23 21Q-12 10 1 13L22 17Q30 19 29 24Q28 30 21 29L5 27L-16 31Z" fill="#e1aa87"/>
 <path data-rail-palm="" data-rail-hand-back="" d="M-65 29Q-49 26-38 19Q-24 13-16 17Q-10 18-11 24Q-10 28-14 32Q-9 37-14 43Q-11 49-18 54Q-20 57-22 60Q-32 64-47 62L-64 66Q-70 51-65 29Z" fill="#cf987a"/>
 <path data-rail-finger="thumb" d="M-48 29Q-42 17-28 13L-13 9L-4 5Q2 3 6 6Q9 11 3 14L-14 20Q-21 25-32 35Q-41 41-47 36Z" fill="#e8b28e"/>
 <path data-rail-index-saddle="" d="M-6 7Q0 3 5 6" fill="none" stroke="#765143"/>
 <path data-rail-knuckles="" d="M-14 22q6-5 12-4M-12 31q6-5 12-3M-12 42q6-5 13-2M-14 53q6-5 11-2" fill="none" stroke="#f4c4a4" stroke-width="2.7"/>
 <path d="M-48 44Q-35 38-25 29M-46 54Q-35 49-26 41M9 22l6 1m-4 11 6 1m-9 11 5 1m-8 10 4 1" fill="none" stroke="#a9785e" stroke-width="1"/>
 <path d="M22 21q5 1 4 3l-5 1z M24 35q5 1 4 3l-5 1z M18 48q4 1 3 3l-5-1z" fill="#edb998" stroke="#bf8769" stroke-width=".58"/>
 <path data-rail-wrist="" d="M-66 29L-73 31Q-79 51-72 68L-64 66Q-71 48-66 29Z" fill="#393334" stroke="#262224"/>
 <path d="M-73 38l4-1 1 10-5 1Z" fill="#a1988f" stroke="#514742" stroke-width=".9"/>
 </g>`;
}
export function railBridgeHandMarkup(scale,kind,tight=false){
 if(kind==='open')return openRailHand(scale,tight);
 const fingers=
  '<path data-rail-finger="middle" d="M-25 -14 Q-11 -22 3 -18 L28 -12 Q35 -10 32 -4 Q31 1 24 0 L0 -3 Q-12 -2 -22 1Z" fill="#d4a687"/>'+
  '<path data-rail-finger="ring" d="M-22 8 Q-9 5 1 9 L23 15 Q31 18 27 24 Q24 28 17 26 L-3 20 L-24 19Z" fill="#d5aa8b"/>'+
  '<path data-rail-finger="little" d="M-31 22 Q-17 19 -8 24 L12 33 Q19 36 15 42 Q13 46 7 44 L-12 37 L-32 31Z" fill="#cb9b7d"/>';
 const nails='M27 -9L29 -8 M21 18L24 20 M10 36L12 38';
 return '<g data-rail-bridge-art="'+kind+'" data-rail-hand-orientation="knuckles-up" transform="scale('+scale+' '+(-scale)+')" stroke="#7f5443" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+
 '<path d="M-108 42 Q-79 54 -46 43 Q-6 45 26 55 L50 40 L61 10 L54 -24 Q24 -36 -5 -29 L-48 -17 L-108 15Z" fill="#35190f" opacity=".21" stroke="none" transform="translate(-1 4)"/>'+
 fingers+
 '<path d="M-117 21 Q-92 14 -75 3 Q-61 -8 -40 -13 Q-27 -17 -16 -12 Q-6 -9 -5 -3 Q-6 2 -13 4 Q-25 8 -20 10 Q-11 13 -4 17 Q0 23 -4 27 Q-13 34 -29 34 Q-47 42 -64 41 Q-88 45 -113 58 Q-120 40 -117 21Z" fill="#d4a181"/>'+
 '<path d="M-111 24 Q-91 18 -77 8 Q-62 -1 -43 -6 Q-25 -11 -17 -7 Q-16 -4 -28 0 Q-50 6 -64 18 Q-84 30 -110 39Z" fill="#eabb9b" stroke="none"/>'+
 '<path data-rail-finger="thumb" d="M-33 10 Q-21 2 -13 0 Q-7 -1 -2 1 Q2 5 -3 9 Q-15 17 -24 22 Q-30 24 -34 20Z" fill="#e6b799"/>'+
 '<path data-rail-knuckles="" d="M-99 31 Q-68 19 -52 10 M-87 39 Q-68 30 -55 29 M-48 21Q-38 15 -31 16 M4 3L12 4 '+nails+'" stroke="#f0c2a6" stroke-width="2.6" fill="none"/></g>';
}
export function railBridgeLoopMarkup(scale){
 return '<g data-rail-bridge-index-loop transform="scale('+scale+' '+(-scale)+')"><path data-rail-finger="index" d="M-28 12 Q-15 9 -9 0 Q-4 -9 5 -9 Q13 -9 16 -3 Q18 4 11 7 Q7 9 5 5 Q9 1 6 -1 Q2 -2 -2 5 Q-11 18 -24 21Z" fill="#deb090" stroke="#815646" stroke-width="1.9"/><path d="M-24 14 Q-13 10 -8 3 Q0 -11 9 -6" fill="none" stroke="#f2c5a6" stroke-width="2.2" stroke-linecap="round"/></g>';
}
export function railBridgeSideMarkup(kind,tight=false){
 if(kind==='open'&&tight)return `<g data-rail-side-bridge-art="open" data-rail-tight-side="">
 <path d="M-23 17Q-24 14 -18 13L-5 11Q0 10 5 11L13 14Q23 12 35 11L52 7Q60 6 62 12Q64 16 58 18H-20Z" fill="#ce9c7d"/>
 <path data-rail-side-fingers="" d="M24 13Q17 12 11 9L5 6Q2 5 -1 8L-11 14Q-18 17 -22 14Q-24 12 -20 10L-7 5Q-2 2 1 2Q5 2 10 5L21 8L34 9Q41 10 42 14L37 16Z" fill="#e4b494"/>
 <path data-rail-side-index-saddle="" d="M17 7Q8 7 4 4Q2 2 0 2L-5 4" fill="none" stroke="#f3c5a6"/>
 <path d="M-19 14L-12 12M-10 15L-3 12M8 15L15 14M26 14L31 13" fill="none" stroke="#956552" stroke-width=".8"/>
 <path data-rail-side-wrist="" d="M-25 13L-20 12L-17 18H-24Z" fill="#3e3735"/>
 </g>`;
 if(kind==='open')return `<g data-rail-side-bridge-art="open" stroke="#865d48" stroke-width=".8" stroke-linejoin="round">
 <path d="M-36 17Q-24 15-15 12Q-5 9 4 11L17 14Q29 12 39 13Q48 14 46 17L39 18H-34Z" fill="#cb9a78"/>
 <path data-rail-side-fingers="" d="M-26 13Q-14 8-7 6Q-3 4 1 4Q6 5 11 8L22 11Q29 11 31 14Q31 16 26 16L10 15L2 12Q-6 11-13 14L-25 16Z" fill="#e6b595"/>
 <path data-rail-side-index-saddle="" d="M-8 7Q-3 4 1 4Q5 4 9 7" fill="none" stroke="#f0c4a4"/>
 <path data-rail-side-wrist="" d="M-38 14L-29 13L-28 18H-38Z" fill="#3e3735"/>
 </g>`;

 const top=kind==='closed'?'<path data-rail-side-index d="M13 8 Q5 6 4 2 Q4 -2 1 -2 Q-2 -3 -4 0 Q-6 2 -8 0 Q-11 -2 -8 -6 Q-4 -11 4 -8 Q11 -7 14 -1 L18 3Z" fill="#e5b596"/>':
 '<path data-rail-side-fingers d="M18 10 Q8 9 3 6 Q0 5 -4 7 L-18 13 Q-25 15 -26 11 Q-27 8 -22 7 L-10 2 Q-4 0 1 1 Q7 1 11 4 L21 6Z" fill="#e6b99b"/>';
 return '<g data-rail-side-bridge-art="'+kind+'"><path d="M-36 17 Q-35 13 -28 12 L-12 9 Q-6 7 0 8 L19 12 Q31 11 43 7 Q51 4 55 10 Q56 14 50 17 L44 18 H-34Z" fill="#c99577"/><path d="M-34 16L-22 14 M-16 15L-5 12 M17 15Q37 14 50 10" fill="none" stroke="#efbc9a" stroke-width="1.3"/>'+top+'</g>';
}

// An upper bridge stands on the cloth behind the obstructing balls, never
// on them. Length is measured from the cue tip at the contact position.
export const UPPER_BRIDGE_MAX=.30;
export function upperBridgeGeometry(cue,angle,side,bridgeLength,balls,config){
 if(!cue||!config||!Array.isArray(balls))return null;
 const {radius:r,width,height}=config;
 if(![cue.x,cue.y,angle,side,bridgeLength,r,width,height].every(Number.isFinite)||r<=0)return null;
 const u=Math.cos(angle),v=Math.sin(angle),h=clamp(side,-.65,.65);
 const depth=r*Math.sqrt(1-h*h),x=cue.x-u*depth-v*r*h,y=cue.y-v*depth+u*r*h;
 const preferred=clamp(bridgeLength,.07,UPPER_BRIDGE_MAX),foot=.027;
 const blockers=balls.filter(b=>b.id!==cue.id&&!b.potted)
  .map(b=>{const dx=b.x-x,dy=b.y-y;return {back:-dx*u-dy*v,cross:-dx*v+dy*u};})
  .filter(q=>q.back>0&&q.back<Math.min(UPPER_BRIDGE_MAX,bridgeLength)+r&&Math.abs(q.cross)<r+foot);
 if(!blockers.length)return null;
 const setback=Math.max(preferred,...blockers.map(q=>q.back+r+foot+.003));
 const point=[x-u*setback,y-v*setback];
 const blocked=setback>UPPER_BRIDGE_MAX+EPS||point[0]<foot||point[0]>width-foot||point[1]<foot||point[1]>height-foot||
  balls.some(b=>!b.potted&&Math.hypot(b.x-point[0],b.y-point[1])<r+foot);
 return {kind:'upper',setback:blocked?null:setback,point:blocked?null:point,blocked};
}

export function upperBridgeTopMarkup(scale){
 // X points along the shaft toward the ball. Keep the front pads inside
 // the support's forward footprint; broaden the visible palm behind it.
 return `<g data-upper-bridge-top transform="scale(${scale})" stroke="#7d5547" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
 <ellipse cx="-24" cy="13" rx="40" ry="27" fill="#231910" stroke="none" opacity=".23"/>
 <g data-upper-fingers>
 <path data-upper-finger="middle" d="M-37 4Q-29-9-18-15L-4-24Q4-28 12-24Q19-21 16-14Q14-8 6-7L-1-9L-16 0L-26 12Z" fill="#e5b08d"/>
 <path data-upper-finger="ring" d="M-42 12Q-34 5-25 2L-11-3Q-1-7 6-4Q13-2 12 4Q11 10 4 12L-8 11L-22 19Z" fill="#dba686"/>
 <path data-upper-finger="little" d="M-45 21Q-33 13-22 16L-10 19Q2 22 0 29Q-2 36-12 34L-23 30L-35 34Z" fill="#cd9678"/>
 <path data-upper-finger="index" d="M-37-4Q-29-18-19-22L-9-26Q-1-29 5-25L15-18Q21-14 20-8Q19-2 13-2Q9-2 5-7L-2-13Q-8-13-13-8L-21 7Z" fill="#ecbd9d"/>
 </g>
 <path data-upper-palm="" d="M-102 20Q-86 14-75 7Q-60-5-47-7Q-38-10-29-5Q-22-2-21 4Q-19 7-22 12Q-19 16-21 20Q-19 26-25 32Q-31 40-44 40Q-55 40-67 44L-91 52Q-100 43-102 20Z" fill="#d6a081"/>
 <path d="M-97 22Q-78 16-66 6Q-48-7-36-3Q-29-2-29 3Q-34 8-45 12Q-63 17-72 26Q-85 35-97 35Z" stroke="none" fill="#eab797"/>
 <path data-upper-finger="thumb" d="M-61 5Q-43-13-28-15Q-13-16-7-11L2-5Q7-1 3 4Q0 7-6 5L-14 1Q-19-1-24 3Q-33 11-44 16Z" fill="#edba99"/>
 <path data-upper-saddle="" d="M-5-2Q-2-1 0 0Q3 1 7-1" fill="none" stroke="#835c49"/>
 <path d="M-79 31Q-68 27-58 23M-52 29Q-41 25-31 25M-27 1Q-22-4-18-5M-12-18l4-3m8 9 3 3M-6 3l6-2m-20 23 5 2" stroke="#a8765e" fill="none"/>
 <path d="M13-13Q18-12 17-8Q16-5 12-7L10-9ZM11-22Q15-22 14-18Q12-16 8-18L7-21ZM6 1Q10 1 9 4Q8 6 4 6L2 4ZM-8 24Q-3 25-4 28Q-5 30-10 28L-11 26Z" fill="#f6cbb2" stroke="#b98269" stroke-width=".62"/>
 </g>`;
}
export function upperBridgeSideMarkup(){
 return `<g data-upper-bridge-side stroke="#805844" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-24 38Q-11 36 7 37Q28 35 37 39L-25 39Z" fill="#2c190d" stroke="none" opacity=".27"/>
 <path data-upper-side-pad="far" d="M12 11Q19 13 25 24L34 33Q38 36 34 38Q30 41 25 37L17 29L6 18Z" fill="#bd8669"/>
 <path data-upper-side-pad="middle" d="M3 8Q13 10 18 18L24 31Q28 36 24 39Q20 41 16 36L10 25L-1 16Z" fill="#d7a180"/>
 <path data-upper-side-palm="" d="M62 18Q51 19 39 16Q29 13 21 8Q11 3 5 6L-1 10Q-8 11-13 19L-21 31Q-26 37-21 39Q-17 41-12 36L-5 26Q2 19 10 19Q23 19 36 24Q50 28 62 27Z" fill="#e3ae8d"/>
 <path data-upper-side-saddle="" d="M29 12Q17 5 10 3Q5 1 2 0Q0-1-3 1L-9 5Q-13 8-10 11Q-7 13-3 8L0 5Q2 3 5 5L12 11" fill="#efbd9d"/>
 <path d="M58 21Q46 22 38 18Q25 13 18 11M-17 33L-15 31M18 31l2 4m9-2 3 3M-6 14q4-3 7-4" fill="none" stroke="#f6c8a9" stroke-width="1.1"/>
 </g>`;
}
