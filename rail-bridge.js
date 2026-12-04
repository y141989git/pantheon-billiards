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
 const rimOffset=.051;
 const fingerPoint=[tx-ux*edge.crossing-Math.cos(edge.angle)*rimOffset,
                    ty-uy*edge.crossing-Math.sin(edge.angle)*rimOffset];
 return {edge:edge.id,fingerPoint,tight,maxBackswing:tight?Math.max(.001,Math.min(TIGHT_MAX_BACKSWING,setback-TIGHT_INDEX_CLEARANCE)):null,kind:gap<=RAIL_OPEN_GAP+EPS?'open':'closed',gap,angle:edge.angle,setback,
  point:[tx-ux*setback,ty-uy*setback],faceDistance:edge.crossing};
}

export function tightRailPower(ball,angle,side,config,maxPower=4.5){
 const g=ball&&railBridgeGeometry([ball.x,ball.y],angle,side,.32,config);
 return g?.tight?Math.min(maxPower,RAIL_TIGHT_POWER):maxPower;
}

// The open rail bridge shows only four separate tips resting at the rim.
function openTips(scale){
 const fingers=[['index',-26,3],['middle',-9,1],['ring',8,3],['little',24,7]];
 return '<g data-rail-bridge-art="open" transform="scale('+scale+' '+(-scale)+')">'+
 fingers.map(([name,y,inset])=>'<g transform="translate('+(-inset)+' '+y+')">'+
 '<path data-rail-finger="'+name+'" d="M25 -5 Q29 -7 33 -6 L43 -6 Q49 -5 49 0 Q49 5 44 6 L34 6 Q28 6 25 4Z" fill="#dfb091" stroke="#825843" stroke-width="1.25"/>'+
 '<path d="M40 -3 Q47 -4 47 0 Q47 3 40 3Z" fill="#f3c7ad" stroke="#b37f67" stroke-width=".6"/>'+
 '</g>').join('')+'</g>';
}

// Tight bridge: full palm on the wood, a fan of independent finger pads,
 // and a low V at the origin. The shaft paints after this group.
function tightRailHand(scale){
 return `<g data-rail-bridge-art="open" data-rail-tight-hand="" transform="scale(${scale} ${-scale})" stroke="#764d3d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-91 46Q-65 41 -52 28Q-35 12 -23 10Q-9 13 1 12L33 -24Q42 -20 36 -11L25 10L45 22L37 39L22 59L-7 65Q-23 69 -51 75L-92 82Z" transform="translate(-2 3)" fill="#2d180f" stroke="none" opacity=".29"/>
 <path data-rail-finger="index" d="M-30 27Q-20 15 -14 10Q-6 4 -2 -1Q5 -8 12 -17L24 -32Q31 -40 37 -35Q43 -30 36 -21L21 -4Q14 5 5 13L-14 30Z" fill="#dfae8f"/>
 <path data-rail-finger="middle" d="M-27 28Q-12 15 0 12L26 4Q38 1 42 8Q46 15 35 19L16 25Q3 30 -9 36Z" fill="#e1ae8d"/>
 <path data-rail-finger="ring" d="M-29 37Q-15 28 -3 32L24 36Q35 38 34 46Q32 53 22 51L-3 47Q-11 45 -22 51Z" fill="#d8a788"/>
 <path data-rail-finger="little" d="M-35 47Q-21 42 -11 49L9 60Q18 65 14 71Q9 77 2 72L-19 62Q-28 62 -43 65Z" fill="#d2a180"/>
 <path data-rail-palm="" d="M-114 57L-84 47Q-58 24 -41 22Q-27 18 -15 25Q-5 32 -9 39Q-14 45 -15 51Q-20 65 -34 67Q-50 71 -64 76L-104 93Q-117 83 -114 57Z" fill="#cf9d7c"/>
 <path d="M-104 60Q-82 56 -66 43Q-53 34 -43 32Q-35 29 -25 31L-20 36Q-33 42 -43 47Q-53 52 -64 62Q-83 73 -108 79Z" fill="#e6b391" stroke="none"/>
 <path data-rail-finger="thumb" d="M-61 36Q-49 14 -35 10Q-23 6 -16 7Q-8 7 -6 3Q-4 -1 0 0Q5 1 4 5Q-1 14 -10 17Q-24 19 -29 24Q-36 33 -39 39Z" fill="#e4b493"/>
 <path d="M-92 60Q-79 54 -71 47M-54 57Q-47 50 -38 48M-27 20Q-19 17 -16 13M18 -17L23 -22M16 19L22 18M14 43L20 44M-1 61L5 65" fill="none" stroke="#edba9a" stroke-width="2.1"/>
 <path d="M29 -31Q33 -35 36 -32Q37 -29 33 -25L30 -24L27 -27Z M34 8Q39 7 39 11Q38 15 34 15L31 14L31 9Z M26 39Q31 40 31 44Q31 47 26 46L23 45L23 40Z M8 62Q13 65 11 69Q9 71 5 68L2 66L4 62Z" fill="#f3c7ac" stroke="#b48167" stroke-width=".75"/>
 <path data-rail-index-saddle="" d="M-4 3Q-2 0 2 -1L8 -4" fill="none" stroke="#805441" stroke-width="1.35"/>
 </g>`;
}
export function railBridgeHandMarkup(scale,kind,tight=false){
 if(kind==='open'&&tight)return tightRailHand(scale);
 if(kind==='open')return openTips(scale);
 const fingers=
  '<path data-rail-finger="middle" d="M-25 -14 Q-11 -22 3 -18 L28 -12 Q35 -10 32 -4 Q31 1 24 0 L0 -3 Q-12 -2 -22 1Z" fill="#d4a687"/>'+
  '<path data-rail-finger="ring" d="M-22 8 Q-9 5 1 9 L23 15 Q31 18 27 24 Q24 28 17 26 L-3 20 L-24 19Z" fill="#d5aa8b"/>'+
  '<path data-rail-finger="little" d="M-31 22 Q-17 19 -8 24 L12 33 Q19 36 15 42 Q13 46 7 44 L-12 37 L-32 31Z" fill="#cb9b7d"/>';
 const nails='M27 -9L29 -8 M21 18L24 20 M10 36L12 38';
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
export function railBridgeSideMarkup(kind,tight=false){
 if(kind==='open'&&tight)return `<g data-rail-side-bridge-art="open" data-rail-tight-side="">
 <path d="M-23 17Q-24 14 -18 13L-5 11Q0 10 5 11L13 14Q23 12 35 11L52 7Q60 6 62 12Q64 16 58 18H-20Z" fill="#ce9c7d"/>
 <path data-rail-side-fingers="" d="M24 13Q17 12 11 9L5 6Q2 5 -1 8L-11 14Q-18 17 -22 14Q-24 12 -20 10L-7 5Q-2 2 1 2Q5 2 10 5L21 8L34 9Q41 10 42 14L37 16Z" fill="#e4b494"/>
 <path data-rail-side-index-saddle="" d="M17 7Q8 7 4 4Q2 2 0 2L-5 4" fill="none" stroke="#f3c5a6"/>
 <path d="M-19 14L-12 12M-10 15L-3 12M8 15L15 14M26 14L31 13" fill="none" stroke="#956552" stroke-width=".8"/>
 </g>`;
 if(kind==='open')return '<g data-rail-side-bridge-art="open"><g data-rail-side-fingers>'+[-12,-5,2,9].map((x,i)=>
  '<path data-rail-side-tip="'+i+'" transform="translate('+x+' 0)" d="M-6 14 Q-7 11 -3 10 L3 9 Q6 9 6 12 Q6 14 2 14Z" fill="#e1ae8d"/>').join('')+'</g></g>';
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
 return `<g data-upper-bridge-top transform="scale(${scale})" stroke="#885c4c" stroke-width="1.25" stroke-linejoin="round">
 <ellipse cx="-18" cy="3" rx="22" ry="15" fill="#17100a" opacity=".27" stroke="none"/>
 <path d="M-56 -12 Q-35 -19 -20 -10 Q-10 -9 -6 -3 L1 5 Q6 12 0 16 Q-9 22 -22 14 Q-36 11 -56 10Z" fill="#c69174"/>
 <path d="M-15 -13 Q-4 -21 8 -16 Q14 -12 9 -7 L1 -4Z M-12 3 Q-4 -4 7 0 Q16 3 12 9 Q10 12 4 11 L-8 9Z M-16 13 Q-7 8 4 13 Q11 17 7 22 Q2 24 -7 20Z" fill="#e1b395"/>
 <path d="M-42 -9Q-25 -9 -9 -4 M3 -13l4 -1 M7 4l3 2 M2 17l3 2" stroke="#f3c9a9" fill="none" stroke-width="2"/>
 </g>`;
}
export function upperBridgeSideMarkup(){
 return '<g data-upper-bridge-side><path d="M-5 7 Q-13 9 -16 23 L-21 34 Q-25 38 -18 40 Q-12 41 -10 36 L-4 22 L2 16 Q8 21 9 28 L13 38 Q16 42 21 39 Q25 37 22 33 L16 20 Q12 11 8 6Z" fill="#e0aa88"/><path d="M-31 -5 Q-16 -9 -9 -2 Q-4 -5 1 -5 Q6 -4 6 1 Q15 3 13 9 Q11 15 3 15 L-5 14 Q-8 16 -13 11 L-17 8 L-31 6Z" fill="#d2a183"/><path d="M-13 27l-5 10 M12 30l5 8 M-8 1q7 -4 11 0" stroke="#f2c5a7" fill="none"/></g>';
}
