import {closeupDefs,closeupCloth,closeupCushions,closeupPocket,closeupBall} from './table-closeup.js?v=1';
import {startTableModel,startTableDefs,startTableBase,startTablePocket,startRailTheme,pocketWearMarkup} from './start-table.js?v=1';
import {matchTvModel,matchTvDefs,matchTvBase,matchTvPocket,matchTvRailTheme} from './match-tv-table.js?v=186';
import {roundedPocketJaw} from './pocket-jaws.js?v=155';
import {tableLightingDefs,tableLightingMarkup} from './table-lighting.js?v=136';
import {liverpoolModel,liverpoolDefs,liverpoolBase,liverpoolRails,liverpoolPocket,roundedRailPath,tableDecor,setTableModel} from './liverpool-table.js?v=186';
import {clothNapDef} from './cloth-nap.js?v=122';
import {burgundyGradient,ballEdge} from './ball-finish.js?v=117';
import {playerMarkup} from './player.js?v=058';
import {ballRadiusPx} from './equipment-profiles.js?v=133';
// SVG coordinates remain compatible with v1.0 exercise files.
export const equipment=Object.freeze({tableLength:3500,tableWidth:1750,ballDiameter:68,ballRadius:34,cueLength:1550,cueTipDiameter:12.5,cueButtDiameter:28,cornerPocket:72,middlePocket:82,cornerJawRadius:5,middleJawRadius:11});
export const field=Object.freeze({x:52,y:53,w:684,h:342});
export const scale=field.w/equipment.tableLength;
export const ballRadius=equipment.ballRadius*scale;
export const cueLength=equipment.cueLength*scale;
export function cueMarkup(){const L=equipment.cueLength,tip=equipment.cueTipDiameter/2,butt=equipment.cueButtDiameter/2;const w=x=>tip+(butt-tip)*(-x/L);const clip=(a,b)=>'M'+a+' '+(-w(a))+'L'+b+' '+(-w(b))+'L'+b+' '+w(b)+'L'+a+' '+w(a)+'Z';return `<g id="stick" style="display:none" pointer-events="none"><g transform="scale(${scale})"><defs><clipPath id="athleteCueClip" clipPathUnits="userSpaceOnUse"><rect id="cueRearVisible" x="-1550" y="-25" width="110" height="50"/><rect id="cueFrontVisible" x="-680" y="-25" width="680" height="50"/></clipPath></defs><g id="cueWood"><path d="${clip(-L,0)}" fill="#d7ac72" stroke="#81542e" stroke-width="1.5"/><path d="${clip(-L,-970)}" fill="#573426"/>${[0,1,2,3,4].map(i=>{const a=-1430+i*105,b=a+235;return `<path d="M${a} ${-w(a)} L${b} 0 L${a} ${w(a)} L${a+45} 0Z" fill="${i%2?'#9c623b':'#eac58e'}" stroke="#583624" stroke-width=".8"/>`;}).join('')}<path d="${clip(-L,-L+19)}" fill="#312b27"/><path d="${clip(-L+19,-L+25)}" fill="#e8d3a0"/><path d="${clip(-25,-5)}" fill="#f4e9d6"/><path d="M-24 -3.8H-5" stroke="#fffdf6" stroke-width="1.7" opacity=".8"/><path d="M-5 ${-w(-5)} Q-1 ${-w(0)} 0 -4 Q2 0 0 4 Q-1 ${w(0)} -5 ${w(-5)}Z" fill="#668f99" stroke="#465e65" stroke-width=".7"/><path d="M-1 -4 Q1 0 -1 4" fill="none" stroke="#b1dbe4" stroke-width="2.5"/><path d="M-3 -4.5L-1 -3M-4 1L-1 2M-3 4L-1 4.5" stroke="#bce1e5" stroke-width=".9" opacity=".85"/></g></g></g>`;}
export const cornerGap=equipment.cornerPocket*scale;
export const middleGap=equipment.middlePocket*scale;
export const cornerOffset=cornerGap/Math.SQRT2;
export const cornerTips=[[cornerOffset,0],[0,cornerOffset]];
export const middleTips=[[-middleGap/2,0],[middleGap/2,0]];
// The physical model supplies metre units. The renderer projects them into
// the existing SVG coordinates without applying a screen-only pocket multiplier.
const fallbackPocket={corner:equipment.cornerPocket/1000,middle:equipment.middlePocket/1000,jawDepth:.075,jawFlare:.018};
function pocketDimensions(config){
 const metres=key=>Number.isFinite(config?.[key])&&config[key]>0?config[key]:fallbackPocket[key];
 const gap=metres('corner')*1000*scale,m=metres('middle')*500*scale;
 const d={gap,a:gap*Math.SQRT1_2,m,j:metres('jawDepth')*1000*scale,f:metres('jawFlare')*1000*scale};
 if(!(config?.jawRound>0))return d;
 const toSvg=1000*scale,k=Math.SQRT1_2,width=field.w/toSvg,height=field.h/toSvg;
 const c={width,height,jawRound:config.jawRound},depth=metres('jawDepth'),flare=metres('jawFlare');
 const a=d.a/toSvg,C=width/2;
 const corner={id:'TL',x:a/2,y:a/2,nx:-k,ny:-k,tx:k,ty:-k,m:metres('corner')/2,depth,flare};
 const middle={id:'TM',x:C,y:0,nx:0,ny:-1,tx:1,ty:0,m:metres('middle')/2,depth,flare};
 const local=(p,sign,x0)=>{
  const cut=roundedPocketJaw(p,sign,c),xy=([x,y])=>[(x-x0)*toSvg,y*toSvg];
  return {tip:xy(cut.tip),points:cut.points.map(xy)};
 };
 return {...d,round:{corner:[local(corner,1,0),local(corner,-1,0)],middle:[local(middle,-1,C),local(middle,1,C)]}};
}
export const POCKET_NUMBERS=Object.freeze({TL:1,TM:2,TR:3,BR:4,BM:5,BL:6});

export function pocketVisualGeometry(id,config){
 const {x,y,w,h}=field,X=x+w,Y=y+h,C=x+w/2,{gap,a,m,j,f,round}=pocketDimensions(config);
 const middle=id==='TM'||id==='BM',sx=id==='TR'||id==='BR'?-1:1,sy=id==='BL'||id==='BR'||id==='BM'?-1:1,px=middle?C:sx===1?x:X,py=sy===1?y:Y;
 const k=Math.SQRT1_2,far=a/2-j*k+(gap/2+f)*k,back=a/2-j*k-(gap/2+f)*k;
 const left=[-m,0],right=[m,0],lower=[0,a],upper=[a,0];
 const rounded=round?.[middle?'middle':'corner'];
 const nominalTips=middle?[left,right]:[upper,lower],nominalBack=middle?[[-m-f,-j],[m+f,-j]]:[[far,back],[back,far]];
 const tips=rounded?.map(jaw=>jaw.tip)??nominalTips;
 const contours=rounded?.map(jaw=>jaw.points)??nominalTips.map((point,i)=>[point,nominalBack[i]]);
 const jawEnds=contours.map(points=>points.at(-1));
 const [backL,backR]=jawEnds;
 const [lx,ly]=backL,[rx,ry]=backR;
 const backArc=middle?' Q '+lx+' '+(ly-3.7)+' 0 '+(ly-3.7)+' Q '+rx+' '+(ry-3.7)+' '+backR.join(' ') :
  ' Q '+(lx-3)+' '+(ly-6)+' '+(Math.min(lx,rx)-3)+' '+(Math.min(ly,ry)-3)+' Q '+(rx-6)+' '+(ry-3)+' '+backR.join(' ');
 const rim='M '+backL.join(' ')+backArc;
 const leg=points=>points.map(p=>p.join(' ')).join(' L ');
 const cavity='M '+leg(contours[0])+backArc+' L '+leg(contours[1].slice(0,-1).reverse())+' Z';
 const wall=middle?'M '+(-m-f+.8)+' '+(-j+.55)+' Q '+(-m-f+1)+' '+(-j-2.4)+' 0 '+(-j-2.4)+' Q '+(m+f-1)+' '+(-j-2.4)+' '+(m+f-.8)+' '+(-j+.55)+' L '+(m-1.2)+' -4.2 Q 0 -8 '+(-m+1.2)+' -4.2 Z':'M '+(far-.5)+' '+(back+1)+' Q '+(far-3)+' '+(back-4)+' '+(back-1)+' '+(back-1)+' Q '+(back-4)+' '+(far-3)+' '+(back+1)+' '+(far-.5)+' L -3 2 Q -9 -10 2 -3 Z';
 const edge=contours.map(points=>'M '+leg(points)).join(' ');
 // Show the prediction at the actual entrance, not across the whole outer cup.
 // End clear of the rubber and do not extend past the measured throat width.
 const inset=1.15,t=.9,s=2.25,d1=middle?[1,0]:[-k,k],d2=middle?[0,-1]:[-k,-k];
 const line=(p,along,depth)=>[p[0]+along*d1[0]+depth*d2[0],p[1]+along*d1[1]+depth*d2[1]].join(' ');
 const highlight='M '+line(tips[0],inset,t)+' L '+line(tips[1],-inset,t)+' L '+line(tips[1],-inset,s)+' L '+line(tips[0],inset,s)+' Z';
 return {id,middle,px,py,sx,sy,cavity,rim,wall,edge,highlight,tips,jawEnds,contours,rounded:!!rounded,openingMm:Math.round((middle?2*m:gap)/scale*1000)/1000,
  transform:'translate('+px+' '+py+') scale('+sx+' '+sy+')'};
}
function pocketBowl(g){
 const edge=g.edge;
 return '<path data-pocket-surface="1" d="'+g.cavity+'" fill="url(#pocketDepth)" stroke="#161a18" stroke-width=".45"/><path d="'+g.wall+'" fill="url(#pocketInnerWall)" opacity=".88"/><path d="'+g.rim+'" stroke="#100e0b" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="'+g.rim+'" stroke="url(#pocketMetal)" stroke-width="2.7" fill="none" stroke-linecap="round"/><path d="'+g.rim+'" stroke="#f0e2c5" stroke-opacity=".48" stroke-width=".55" fill="none"/><path d="'+edge+'" fill="none" stroke="#111c17" stroke-width="2.2" stroke-linecap="round"/><path d="'+edge+'" fill="none" stroke="#cbb99b" stroke-width="1.1" stroke-opacity=".84" stroke-linecap="round"/><path d="'+edge+'" fill="none" stroke="#fff5da" stroke-width=".32" stroke-opacity=".63"/>';
}
const tableLayers=(models,standard,liverpool,matchTv,start)=>models?tableDecor('standard',standard)+tableDecor(liverpoolModel,liverpool)+tableDecor(matchTvModel,matchTv)+tableDecor(startTableModel,start):standard;
function tablePocketLayers(g,free,models){
 const {a,m}=pocketDimensions();
 const standard=free?pocketBowl(g):g.middle?
  '<path data-pocket-surface="1" d="M '+(-m)+' 0 L '+(-m-4)+' -11 Q '+(-m-5)+' -22 0 -22 Q '+(m+5)+' -22 '+(m+4)+' -11 L '+m+' 0 Z" fill="#071b22"/><path d="M '+(-m-4)+' -11 Q '+(-m-5)+' -22 0 -22 Q '+(m+5)+' -22 '+(m+4)+' -11" fill="none" stroke="#cda75c" stroke-width="2.1" stroke-linecap="round"/>':
  '<path data-pocket-surface="1" d="M '+a+' 0 L 3 -13 Q -4 -22 -13 -18 Q -22 -13 -18 -4 L -13 3 L 0 '+a+' Q -3 -3 '+a+' 0Z" fill="#071b22"/><path d="M 3 -13 Q -4 -22 -13 -18 Q -22 -13 -18 -4 L -13 3" fill="none" stroke="#cda75c" stroke-width="2.1" stroke-linecap="round"/><path d="M '+a+' 0 Q '+(a-1)+' -1 '+(a-2)+' -4 M 0 '+a+' Q -1 '+(a-1)+' -4 '+(a-2)+'" fill="none" stroke="#082f43" stroke-width=".7"/>';
 return tableLayers(models,standard,models?liverpoolPocket(g):'',models?matchTvPocket(g):'',models?startTablePocket(g):'');
}
function tableRailShadows({a,m}){
 const {x,y,w,h}=field,X=x+w,Y=y+h,C=x+w/2;
 const horizontal='<rect x="'+(x+a)+'" y="'+y+'" width="'+(C-m-x-a)+'" height="4.4" fill="url(#railShade)"/><rect x="'+(C+m)+'" y="'+y+'" width="'+(X-a-C-m)+'" height="4.4" fill="url(#railShade)"/>';
 const short='<rect x="0" y="0" width="'+(h-2*a)+'" height="4.4" fill="url(#railShade)"/>';
 return horizontal+'<g transform="translate(0 '+(y+Y)+') scale(1 -1)">'+horizontal+'</g><g transform="translate('+x+' '+(Y-a)+') rotate(-90)">'+short+'</g><g transform="translate('+X+' '+(y+a)+') rotate(90)">'+short+'</g>';
}
function tableRailLayers(d,free,models){
 const {x,y,w,h}=field,X=x+w,Y=y+h,C=x+w/2,{a,m,j,f}=d;
 const jawX=a+(f-j)*Math.SQRT1_2,jawY=-(j+f)*Math.SQRT1_2,r=equipment.cornerJawRadius*scale;
 const nose=(plan,offset)=>plan.points.map(([px,py])=>[px-offset,py]);
 const corner=d.round&&nose(d.round.corner[0],a),middle=d.round&&nose(d.round.middle[1],m);
 const longD=free?
  'M'+(x+a)+' '+y+' H'+(C-m)+' L'+(C-m-f)+' '+(y-j)+' L'+(x+jawX)+' '+(y+jawY)+'Z M'+(C+m)+' '+y+' H'+(X-a)+' L'+(X-jawX)+' '+(y+jawY)+' L'+(C+m+f)+' '+(y-j)+'Z' :
  'M'+(x+a)+' '+y+' H'+(C-m)+' L'+(C-m-f)+' '+(y-14)+' H'+(x+4)+' L'+(x+a-r)+' '+(y-3)+' L'+(x+a)+' '+y+'Z M'+(C+m)+' '+y+' H'+(X-a)+' L'+(X-a+r)+' '+(y-3)+' L'+(X-4)+' '+(y-14)+' H'+(C+m+f)+' L'+(C+m)+' '+y+'Z';
 const shortD=free?'M'+x+' '+(y+a)+' V'+(Y-a)+' L'+(x+jawY)+' '+(Y-jawX)+' L'+(x+jawY)+' '+(y+jawX)+'Z':
  'M'+x+' '+(y+a)+' V'+(Y-a)+' Q'+(x-1)+' '+(Y-a)+' '+(x-3)+' '+(Y-a+r)+' L'+(x-14)+' '+(Y-4)+' V'+(y+4)+' L'+(x-3)+' '+(y+a-r)+' Q'+(x-1)+' '+(y+a)+' '+x+' '+(y+a)+'Z';
 const rails=(path,bevel,shine)=>'<path '+(free?'data-standard-cushion="1" ':'')+'d="'+path+'" fill="url(#rubber)" stroke="'+(free?'#172e24':'#073c57')+'" stroke-width=".7"/>'+
  (free?'<path d="'+path+'" fill="url(#'+bevel+')" pointer-events="none"/><path d="'+path+'" fill="url(#clothWeave)" opacity=".45" pointer-events="none"/><path d="'+shine+'" stroke="#fff" stroke-opacity=".15" stroke-width=".65" fill="none"/>':'');
 const L=free&&d.round?
  ['<g transform="translate('+(x+a)+' '+y+')">'+rails(roundedRailPath(C-m-x-a,corner,middle),'cushionBevel','M2 -1.1 H'+(C-m-x-a-2))+'</g>',
   '<g transform="translate('+(C+m)+' '+y+')">'+rails(roundedRailPath(X-a-C-m,middle,corner),'cushionBevel','M2 -1.1 H'+(X-a-C-m-2))+'</g>'].join(''):
  rails(longD,'cushionBevel','M '+(x+a+1)+' '+(y-1.1)+' H '+(C-m-1)+' M '+(C+m+1)+' '+(y-1.1)+' H '+(X-a-1));
 const Q=free&&d.round?
  '<g transform="translate('+x+' '+(Y-a)+') rotate(-90)">'+rails(roundedRailPath(h-2*a,corner,corner),'cushionBevel','M2 -1.1 H'+(h-2*a-2))+'</g>':
  rails(shortD,'cushionBevelSide','M '+(x-1.1)+' '+(y+a+1)+' V '+(Y-a-1));
 return tableLayers(models,L+'<g transform="translate(0 '+(y+Y)+') scale(1 -1)">'+L+'</g>'+Q+'<g transform="translate('+(x+X)+' 0) scale(-1 1)">'+Q+'</g>',models?liverpoolRails(field,d):'',models?liverpoolRails(field,d,matchTvRailTheme):'',models?liverpoolRails(field,d,startRailTheme):'');
}
function pocketOpeningAttrs(g){return g.openingMm;}
const pocketLabelModes={
 rim:{size:8.5,weight:730,fill:'#f3dfb9',stroke:'#211910',edge:.95},
 inside:{size:12,weight:750,fill:'#f3deb7',stroke:'#13120f',edge:1.15},
 felt:{size:11,weight:750,fill:'#8fb9a2',stroke:'none',edge:0}
};
function pocketLabelPositions(g){
 // Project points, not glyphs: lower/right labels remain upright.
 const point=(x,y)=>[g.px+g.sx*x,g.py+g.sy*y];
 const [tx,ty]=g.tips[0].map((q,i)=>(q+g.tips[1][i])/2);
 const [bx,by]=g.jawEnds[0].map((q,i)=>(q+g.jawEnds[1][i])/2);
 const fraction=g.middle ? .60 : .72;
 const inset=g.middle?8.5:6.2;
 return {
  rim:point(g.middle?0:-9.6,g.middle?-22.1:-21.4),
  inside:point(tx+fraction*(bx-tx),ty+fraction*(by-ty)),
  felt:point(tx+(g.middle?0:inset),ty+inset),
 };
}
const coordinateAttrs=coords=>Object.entries(coords).map(([mode,xy])=>'data-label-'+mode+'="'+xy.join(' ')+'"').join(' ');
const labelLayerAttrs=({size,weight,fill,stroke,edge})=>`fill="${fill}" stroke="${stroke}" stroke-width="${edge}" font-size="${size}" font-weight="${weight}"`;
function feltLabelTone(svg,lower){
 const suffix=svg.dataset.tableModel===startTableModel?'start-felt':svg.dataset.tableModel===matchTvModel?'match-tv-felt':svg.dataset.tableModel===liverpoolModel?'liverpool-felt':'cloth';
 const stops=svg.querySelectorAll(`[id="${suffix}"] stop,[id$="-${suffix}"] stop`);
 const color=(lower?stops[stops.length-1]:stops[0])?.getAttribute('stop-color')??'#176b50';
 const hex=color.match(/^#([0-9a-f]{6}|[0-9a-f]{3})$/i)?.[1];
 const rgb=hex?.match(hex.length===3?/./g:/../g).map(s=>parseInt(s.length===1?s+s:s,16))??[23,107,80];
 const light=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2], toward=light<136?255:0;
 // Tint/shade the actual selected cloth instead of drawing a fixed white numeral.
 return `rgb(${rgb.map(c=>Math.round(c+(toward-c)*.29)).join(',')})`;
}
export function setPocketLabels(svg,mode='rim'){
 if(!Object.hasOwn(pocketLabelModes,mode))mode='rim';
 svg.dataset.pocketLabels=mode;
 const layer=svg.querySelector('[data-pocket-label-layer]');
 if(!layer)return;
 const {size,weight,fill,stroke,edge}=pocketLabelModes[mode];
 for(const [key,value] of Object.entries({fill,stroke,'stroke-width':edge,'font-size':size,'font-weight':weight}))layer.setAttribute(key,value);
 for(const node of layer.querySelectorAll('[data-pocket-number]')){
  const id=node.dataset.pocketNumber;
  const [x,y]=node.getAttribute('data-label-'+mode).split(' ');
  node.setAttribute('x',x);node.setAttribute('y',y);
  node.textContent=String(POCKET_NUMBERS[id]);
  if(mode==='felt')node.setAttribute('fill',feltLabelTone(svg,['BL','BM','BR'].includes(id)));
  else node.removeAttribute('fill');
 }
}
export function updateTablePocketGeometry(svg,config,prefix='lab-'){
 const rail=svg.querySelector('[data-table-pocket-cushions]');
 if(!rail||rail.dataset.tablePocketCushions==='classic')return; // an unopened replay preview has no geometry yet
 const model=[liverpoolModel,matchTvModel,startTableModel].includes(svg.dataset.tableModel)?svg.dataset.tableModel:'standard';
 const models=rail.dataset.tablePocketCushions==='models',d=pocketDimensions(config),detail=!!svg.querySelector('[data-closeup-cloth]');
 const ref=markup=>markup.replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+prefix+id+')');
 rail.innerHTML=ref(tableRailLayers(d,true,models)+(detail?closeupCushions(field,d):''));
 const shadows=svg.querySelector('[data-table-pocket-shadows]');if(shadows)shadows.innerHTML=ref(tableRailShadows(d));
 for(const node of svg.querySelectorAll('[data-pocket-shape]')){
  const g=pocketVisualGeometry(node.dataset.pocketShape,config);
  node.dataset.openingMm=pocketOpeningAttrs(g);
  const skin=node.querySelector('[data-table-pocket-skin]');if(skin)skin.innerHTML=ref(tablePocketLayers(g,true,models)+(detail?closeupPocket(g):''));
  node.querySelector('[data-table-pocket-highlight]')?.setAttribute('d',g.highlight);
  for(const contour of node.querySelectorAll('[data-pocket-contour]'))contour.setAttribute('d',g.cavity);
  const number=svg.querySelector('[data-pocket-number="'+g.id+'"]');
  if(number)for(const [mode,xy] of Object.entries(pocketLabelPositions(g)))number.setAttribute('data-label-'+mode,xy.join(' '));
 }
 if(models)setTableModel(svg,model);
 if(svg.querySelector('[data-pocket-label-layer]'))setPocketLabels(svg,svg.dataset.pocketLabels);
}

// Top-down tournament furniture. All decorative layers are noninteractive.
function tournamentDefs(){const grain=Array.from({length:44},(_,i)=>{const y=(i*17.73)%30,amp=.22+(i%7)*.21,shift=(i*31)%210;return '<path d="M-20 '+y+' C '+(35+shift/5)+' '+(y+amp)+' 95 '+(y-amp)+' 155 '+(y+amp/2)+' S 218 '+(y-amp)+' 264 '+y+'" stroke="'+(i%4===0?'#e4af78':'#21100b')+'" stroke-opacity="'+(.10+(i%5)*.045)+'" stroke-width="'+(.16+(i%4)*.13)+'" fill="none"/>';}).join('');return '<defs><linearGradient id="tournamentWood" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#42251a"/><stop offset=".13" stop-color="#8e5637"/><stop offset=".27" stop-color="#a36d47"/><stop offset=".5" stop-color="#6b3926"/><stop offset=".78" stop-color="#75452f"/><stop offset=".94" stop-color="#3b2018"/><stop offset="1" stop-color="#251510"/></linearGradient><linearGradient id="woodSide" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#352018"/><stop offset=".18" stop-color="#8b583a"/><stop offset=".42" stop-color="#a16b47"/><stop offset=".7" stop-color="#603322"/><stop offset="1" stop-color="#301b15"/></linearGradient><linearGradient id="railInlay" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2b1912"/><stop offset=".3" stop-color="#c59c6c"/><stop offset=".46" stop-color="#f2d5a5"/><stop offset=".64" stop-color="#8f603a"/><stop offset="1" stop-color="#42251b"/></linearGradient><linearGradient id="pocketMetal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4f4539"/><stop offset=".22" stop-color="#f4e3bf"/><stop offset=".42" stop-color="#b2a08a"/><stop offset=".65" stop-color="#fff5df"/><stop offset=".84" stop-color="#746452"/><stop offset="1" stop-color="#362e26"/></linearGradient><radialGradient id="pocketDepth" cx=".48" cy=".72" r=".9"><stop stop-color="#151a18"/><stop offset=".36" stop-color="#242b28"/><stop offset=".68" stop-color="#3d413b"/><stop offset="1" stop-color="#151917"/></radialGradient><linearGradient id="pocketInnerWall" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#877a61"/><stop offset=".19" stop-color="#605948"/><stop offset=".48" stop-color="#383d36"/><stop offset=".8" stop-color="#1c2420"/><stop offset="1" stop-color="#101513"/></linearGradient><pattern id="woodGrain" width="244" height="30" patternUnits="userSpaceOnUse">'+grain+'</pattern><pattern id="woodGrainSide" width="244" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(90)">'+grain+'</pattern><pattern id="carbonWeave" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#22282e"/><rect width="3" height="3" fill="#4a5056"/><rect x="3" y="3" width="3" height="3" fill="#4a5056"/><path d="M0 1.5H3 M3 4.5H6 M4.5 0V3 M1.5 3V6" stroke="#11161a" stroke-width=".6" opacity=".7"/></pattern>'+clothNapDef('clothWeave')+'<linearGradient id="cushionBevel" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".23"/><stop offset=".16" stop-color="#fff" stop-opacity=".10"/><stop offset=".43" stop-color="#fff" stop-opacity=".19"/><stop offset=".72" stop-color="#000" stop-opacity=".07"/><stop offset=".91" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity=".54"/></linearGradient><linearGradient id="cushionBevelSide" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#000" stop-opacity=".23"/><stop offset=".16" stop-color="#fff" stop-opacity=".10"/><stop offset=".43" stop-color="#fff" stop-opacity=".19"/><stop offset=".72" stop-color="#000" stop-opacity=".07"/><stop offset=".91" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity=".54"/></linearGradient><radialGradient id="clothShade" cx=".46" cy=".42" r=".79"><stop stop-color="#e9f7d5" stop-opacity=".021"/><stop offset=".72" stop-color="#0d211e" stop-opacity="0"/><stop offset="1" stop-color="#12221b" stop-opacity=".13"/></radialGradient><radialGradient id="clothPolish" gradientTransform="translate(0 .22) scale(1 .56)"><stop stop-color="#f4ebcb" stop-opacity=".048"/><stop offset=".58" stop-color="#e2e6bf" stop-opacity=".016"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>';}
function tournamentBase(x,y,w,h){const X=x+w,Y=y+h;return `<g data-rail-furniture="1" pointer-events="none"><rect x="17" y="19" width="754" height="411" rx="18" fill="#241810" opacity=".22"/><rect x="20" y="21" width="748" height="406" rx="17" fill="#362119" stroke="#24130d" stroke-width="1"/><rect x="22" y="23" width="744" height="402" rx="15" fill="url(#tournamentWood)"/><path d="M37 24H751Q765 24 765 39L750 44H38L23 39Q23 24 37 24Z" fill="url(#tournamentWood)"/><path d="M37 24H751Q765 24 765 39L750 44H38L23 39Q23 24 37 24Z" fill="url(#woodGrain)" opacity=".74"/><g transform="translate(0 448) scale(1 -1)"><path d="M37 24H751Q765 24 765 39L750 44H38L23 39Q23 24 37 24Z" fill="url(#tournamentWood)"/><path d="M37 24H751Q765 24 765 39L750 44H38L23 39Q23 24 37 24Z" fill="url(#woodGrain)" opacity=".74"/></g><path d="M23 39L42 46V402L23 409Z" fill="url(#woodSide)"/><path d="M23 39L42 46V402L23 409Z" fill="url(#woodGrainSide)" opacity=".72"/><g transform="translate(788 0) scale(-1 1)"><path d="M23 39L42 46V402L23 409Z" fill="url(#woodSide)"/><path d="M23 39L42 46V402L23 409Z" fill="url(#woodGrainSide)" opacity=".72"/></g><rect x="25.5" y="26.5" width="737" height="395" rx="12" fill="none" stroke="#edba88" stroke-opacity=".32" stroke-width=".8"/><rect x="29" y="30" width="730" height="388" rx="10" fill="none" stroke="#26160f" stroke-opacity=".82" stroke-width="1.15"/><rect x="35" y="36" width="718" height="376" rx="9" fill="#17231c" stroke="#21150f" stroke-width="1"/><rect x="37" y="38" width="714" height="372" rx="8" fill="url(#rubber)"/><path d="M42 40H746 M42 408H746 M39 44V404 M749 44V404" fill="none" stroke="#dec19b" stroke-opacity=".6" stroke-width="1.35"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cloth)"/><rect data-cloth-nap="pyramid" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#clothWeave)" pointer-events="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#clothShade)"/>${tableLightingMarkup({x,y,w,h})}<path d="M${x} ${y+1}H${X} M${x+1} ${y}V${Y}" stroke="#000" stroke-opacity=".20" stroke-width="1.3" fill="none"/></g>`;}
// Visual only: the house lines stop at their quarter marks, leaving the
// middle open. This view is shared by the simulator and its Slow Mo lenses.
function fieldMarkingsMarkup({x,y,w,h},visible){
 const X=x+w,Y=y+h,midY=y+h/2,dividers=[.25,.5,.75].map(t=>x+w*t);
 const line=(x1,y1,x2,y2)=>`<line data-field-marking-line="" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
 const lines=dividers.map(X=>line(X,y,X,Y)).join('')+line(x,midY,dividers[0],midY)+line(dividers[2],midY,X,midY).replace('<line ','<line data-table-match-extra="" ');
 const spots=dividers.map(cx=>`<circle data-table-match-extra="" cx="${cx}" cy="${midY}" r="2.15"/>`).join('');
 return `<g data-table-field-markings="" aria-hidden="true" pointer-events="none"${visible?'':' display="none"'}><g stroke="#fff" stroke-opacity=".22" stroke-width="1">${lines}</g><g fill="#fff" fill-opacity=".36">${spots}</g></g>`;
}

export function setTableFieldMarkings(board,visible){
 const group=board.querySelector('[data-table-field-markings]');
 if(!group)return;
 if(visible)group.removeAttribute('display');else group.setAttribute('display','none');
}

export function tableMarkup(keys,options={}){
const ballRadius=options.ballRadius??ballRadiusPx(options.ballSet);
const {x,y,w,h}=field;
const geometry=options.free===true?options.pocketGeometry:undefined,dimensions=pocketDimensions(geometry);
const free=options.free===true, models=free&&options.models===true,detail=free&&options.closeup===true;
const layers=(standard,liverpool,matchTv,start)=>tableLayers(models,standard,liverpool,matchTv,start);
const defs=`<defs><linearGradient id="wood" x2="0.8" y2="1"><stop stop-color="#88542c"/><stop offset="1" stop-color="#422417"/></linearGradient><linearGradient id="cloth" x2=".3" y2="1"><stop stop-color="#167cae"/><stop offset="1" stop-color="#075582"/></linearGradient><linearGradient id="rubber" x2="0" y2="1"><stop stop-color="#085075"/><stop offset="1" stop-color="#0e6c95"/></linearGradient><radialGradient id="white" cx=".31" cy=".24" r=".82"><stop stop-color="#fffffb"/><stop offset=".26" stop-color="#fffdec"/><stop offset=".53" stop-color="#faf4d5"/><stop offset=".77" stop-color="#eae1aa"/><stop offset=".94" stop-color="#b9ac74"/><stop offset="1" stop-color="#827747"/></radialGradient>${burgundyGradient("burgundy")}<radialGradient id="yellow" cx=".29" cy=".23" r=".83"><stop stop-color="#fffbd0"/><stop offset=".23" stop-color="#ffe78a"/><stop offset=".58" stop-color="#efc23d"/><stop offset=".81" stop-color="#cda023"/><stop offset=".94" stop-color="#9e7419"/><stop offset="1" stop-color="#705413"/></radialGradient><radialGradient id="ballShadow"><stop stop-color="#07130e" stop-opacity=".48"/><stop offset=".57" stop-color="#07130e" stop-opacity=".32"/><stop offset="1" stop-color="#07130e" stop-opacity="0"/></radialGradient><linearGradient id="railShade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#dcf8ba"/></marker></defs>`;
const wear=free?`<g id="clothWear" pointer-events="none"><ellipse cx="${x+w*.39}" cy="${y+h*.51}" rx="${w*.30}" ry="${h*.23}" fill="url(#clothPolish)"/><ellipse cx="${x+w*.70}" cy="${y+h*.43}" rx="${w*.19}" ry="${h*.19}" fill="url(#clothPolish)" opacity=".6"/></g>`:'';
const markings=free&&typeof options.fieldMarkings==='boolean'?fieldMarkingsMarkup(field,options.fieldMarkings):free?'<path d="M223 53V395 M565 53V395" stroke="#fff" opacity=".29" stroke-width="1"/>'+[[223,224],[394,224],[565,224]].map(([cx,cy])=>'<circle cx="'+cx+'" cy="'+cy+'" r="2.35" fill="#e1e6e1" opacity=".46"/>').join(''):'<path d="M223 53V395 M394 53V395 M565 53V395 M52 224H736" stroke="#c3e6ee" opacity=".21" stroke-width="1.5"/>';const shadows=free?'<g data-table-pocket-shadows="" pointer-events="none">'+tableRailShadows(dimensions)+'</g>':'';
const pockets=['TL','TR','BL','BR','TM','BM'].map(id=>{
 const g=pocketVisualGeometry(id,geometry);
 return '<g data-pocket-shape="'+id+'" data-opening-mm="'+pocketOpeningAttrs(g)+'" transform="'+g.transform+'"><g data-table-pocket-skin="">'+tablePocketLayers(g,free,models)+(detail?closeupPocket(g):'')+'</g></g>';
}).join('');
const numbers=free?'<g aria-hidden="true" pointer-events="none" data-pocket-label-layer="" '+labelLayerAttrs(pocketLabelModes.rim)+' stroke-linejoin="round" paint-order="stroke" text-anchor="middle" dominant-baseline="central">'+Object.entries(POCKET_NUMBERS).map(([id,n])=>{
 const coords=pocketLabelPositions(pocketVisualGeometry(id,geometry)),[x,y]=coords.rim;
 return `<text data-pocket-number="${id}" ${coordinateAttrs(coords)} x="${x}" y="${y}">${n}</text>`;
}).join('')+'</g>':'';
const rail='<g data-table-pocket-cushions="'+(models?'models':free?'free':'classic')+'" pointer-events="none">'+tableRailLayers(dimensions,free,models)+(detail?closeupCushions(field,dimensions):'')+'</g>';
return defs+(detail?closeupDefs():'')+tableLightingDefs({x,y,w,h})+(free?tournamentDefs()+(models?liverpoolDefs()+matchTvDefs()+startTableDefs():'')+layers(tournamentBase(x,y,w,h),models?liverpoolBase(field):'',models?matchTvBase(field):'',models?startTableBase(field):''):`<defs>${clothNapDef('classicClothNap')}</defs><rect x="${free?20:12}" y="${free?21:13}" width="${free?748:764}" height="${free?406:422}" rx="${free?23:28}" fill="url(#wood)"/><rect x="${free?28:24}" y="${free?29:25}" width="${free?732:740}" height="${free?390:398}" rx="16" fill="none" stroke="#aa773c" stroke-width="1.5"/><rect x="35" y="36" width="718" height="376" rx="12" fill="url(#rubber)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cloth)"/><rect data-cloth-nap="pyramid" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#classicClothNap)" pointer-events="none"/>${tableLightingMarkup({x,y,w,h})}`)+shadows+(models?tableDecor('standard',wear)+pocketWearMarkup(['TL','TM','TR','BL','BM','BR'].map(id=>pocketVisualGeometry(id,geometry))):wear)+(detail?closeupCloth(field):'')+markings
+pockets+rail+numbers
+[1,2,3,5,6,7].flatMap(i=>[free?32:28,free?416:420].map(py=>`<circle cx="${x+w*i/8}" cy="${py}" r="${free?3.1:2.7}" fill="${free?"#fff":"#e1cfb1"}" ${models?'data-table-sight=""':''}/>`)).join('')+[1,2,3].flatMap(i=>[free?32:26,free?756:762].map(px=>`<circle cx="${px}" cy="${y+h*i/4}" r="${free?3.1:2.7}" fill="${free?"#fff":"#e1cfb1"}" ${models?'data-table-sight=""':''}/>`)).join('')
+`<rect id="zone" fill="#b3df79" fill-opacity=".2" stroke="#def5a9" stroke-dasharray="5 4"/><polyline id="path" stroke="#dcf8ba" opacity=".65" stroke-width="2" stroke-dasharray="7 6" fill="none" marker-end="url(#arrow)"/>`
+playerMarkup(cueMarkup())
+keys.map((k,i)=>`<g id="${k}" data-ball="${k}"><circle r="15" fill="transparent"/><ellipse cx="${ballRadius*.28}" cy="${ballRadius*.46}" rx="${ballRadius*1.40}" ry="${ballRadius*1.22}" fill="url(#ballShadow)" pointer-events="none"/><circle r="${ballRadius}" fill="url(#${i?'white':'yellow'})" stroke="${i?ballEdge.white:ballEdge.yellow}" stroke-width=".28"/><path d="M ${-ballRadius*.66} ${-ballRadius*.17} Q ${-ballRadius*.65} ${-ballRadius*.65} ${-ballRadius*.16} ${-ballRadius*.72}" stroke="#fff" stroke-width="${ballRadius*.10}" stroke-linecap="round" opacity=".47" fill="none" pointer-events="none"/><ellipse data-small-ball-gloss="1" cx="${-ballRadius*.30}" cy="${-ballRadius*.35}" rx="${ballRadius*.24}" ry="${ballRadius*.14}" fill="#fff" opacity=".75" pointer-events="none"/><path d="M ${ballRadius*.25} ${ballRadius*.83} Q ${ballRadius*.70} ${ballRadius*.65} ${ballRadius*.83} ${ballRadius*.27}" stroke="#fff" opacity=".17" stroke-width=".35" fill="none" pointer-events="none"/><path data-burgundy-gloss="1" d="M ${-ballRadius*.70} ${-ballRadius*.26} Q ${-ballRadius*.53} ${-ballRadius*.68} ${-ballRadius*.07} ${-ballRadius*.73} Q ${ballRadius*.14} ${-ballRadius*.70} ${ballRadius*.43} ${-ballRadius*.53} L ${ballRadius*.18} ${-ballRadius*.16} Q ${-ballRadius*.19} ${-ballRadius*.37} ${-ballRadius*.55} ${-ballRadius*.19} Z" fill="#ffe5f0" opacity=".58" display="none" pointer-events="none"/>${detail?closeupBall(ballRadius):''}<text data-ball-number="1" y="-12" fill="#fff" stroke="#17445f" stroke-width="2.5" paint-order="stroke" font-size="14" font-weight="700" text-anchor="middle" pointer-events="none">${i||''}</text></g>`).join('');
}
