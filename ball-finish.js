// Display-only palette. The equipment and collision engine do not read this setting.
export const CUE_FINISH_KEY='onbill-cue-finish-v1';
export const CUE_FINISHES=Object.freeze({
 current:'Оранжевый',
 burgundy:'Бордовый',
 'worn-burgundy':'Старый бордовый'
});
export function normalizeCueFinish(value){return Object.hasOwn(CUE_FINISHES,value)?value:'current';}
export const cueFinishName=finish=>CUE_FINISHES[normalizeCueFinish(finish)];
export function displayedBallColor(id,finish,recordedColors=null){
 const recorded=recordedColors?.[id];
 if(recorded==='white'||recorded==='yellow'||recorded==='red')return recorded;
 if(id!=='cue')return 'white';
 return recordedColors?'yellow':({burgundy:'burgundy','worn-burgundy':'wornBurgundy'})[normalizeCueFinish(finish)]??'yellow';
}
export const ballEdge={white:'#a49d6e',yellow:'#9b731c',burgundy:'#3b0c1a',wornBurgundy:'#391b21',red:'#671a15'};
export function burgundyGradient(id){
 return `<radialGradient id="${id}" cx="30%" cy="24%" r="80%"><stop stop-color="#aa526c"/><stop offset=".28" stop-color="#812c49"/><stop offset=".57" stop-color="#58152c"/><stop offset=".82" stop-color="#340a1b"/><stop offset="1" stop-color="#210712"/></radialGradient>`;
}

// Six antipodal surface directions. The resting orientation is tilted so
// the two orthographic cameras normally show more than the centre mark.
const ct=Math.cos(.43),st=Math.sin(.43),cp=Math.cos(.51),sp=Math.sin(.51);
export const CUE_ROTOR_AXES=Object.freeze([[cp,0,-sp],[sp*st,ct,cp*st],[sp*ct,-st,cp*ct]]
 .flatMap(a=>[a,a.map(v=>-v)]).map(a=>Object.freeze(a)));
export const CUE_ROTOR_COLOR='#941e2b';
export const cueRotorColor=color=>({burgundy:'#cd5266',wornBurgundy:'#be7774'})[color]??CUE_ROTOR_COLOR;
export function paintCueRotor(node,r,x,y,depth,color){
 node.style.display=depth>.08?'':'none';
 if(depth<=.08)return;
 const cx=r*x,cy=r*y;
 for(const [key,value] of Object.entries({cx,cy,rx:r*.134,ry:r*.134*depth,
  transform:'rotate('+(Math.atan2(y,x)*180/Math.PI-90)+' '+cx+' '+cy+')',
  fill:cueRotorColor(color),opacity:.83+.16*depth}))node.setAttribute(key,value);
}

export function paintAmberCueGradient(svg,prefix){
 const amber=['#fff9cc','#ffe084','#efb334','#cc8b1d','#9a6014','#754311'];
 svg.querySelectorAll('[id="'+prefix+'yellow"] stop').forEach((stop,i)=>{
  if(amber[i])stop.setAttribute('stop-color',amber[i]);
 });
}

export function wornBurgundyGradient(id){
 return `<radialGradient id="${id}" cx="31%" cy="24%" r="80%"><stop stop-color="#b58a85"/><stop offset=".24" stop-color="#986362"/><stop offset=".54" stop-color="#794448"/><stop offset=".82" stop-color="#552930"/><stop offset="1" stop-color="#361a20"/></radialGradient>`;
}

// Surface wear is restrained and has no collision footprint.
export function wornCueWear(){
 return `<g pointer-events="none" fill="none" stroke="#f1c6ac" stroke-linecap="round">
 <path d="M-.68-.14q.04-.23.21-.37m-.19.56.02.12m.97-.76.10.06m.08.8q-.1.19-.28.26m-.52.12.09.03" stroke-width=".023" opacity=".34"/>
 <path d="M-.33-.46-.27-.5m.27-.18.07.01m.52.31.03.08m-.22.68-.08.04m-.82-.18.06.14m.47.21.08-.01" stroke-width=".017" opacity=".47"/>
 <path d="M-.51-.33-.48-.25m.27.61.03.09m.52-.75.06.07m.23.13.02.07m-.43.56.09-.02" stroke="#391e26" stroke-width=".024" opacity=".49"/>
 </g>`;
}

export function cueBallPreview(finish,uid){
 const color=displayedBallColor('cue',finish);
 const amber=['#fff9cc','#ffe084','#efb334','#cc8b1d','#9a6014','#754311'];
 const gradient=color==='wornBurgundy'?wornBurgundyGradient(uid):color==='burgundy'?burgundyGradient(uid):
  `<radialGradient id="${uid}" cx="30%" cy="24%" r="80%">${amber.map((c,i)=>`<stop offset="${i/5}" stop-color="${c}"/>`).join('')}</radialGradient>`;
 const marks=CUE_ROTOR_AXES.filter(([, ,z])=>z>.08).map(([x,y,z])=>
  `<ellipse cx="${x}" cy="${y}" rx=".134" ry="${.134*z}" transform="rotate(${Math.atan2(y,x)*180/Math.PI-90} ${x} ${y})" fill="${cueRotorColor(color)}" opacity="${.83+.16*z}"/>`).join('');
 return `<defs>${gradient}</defs><g transform="translate(14 14) scale(12.5)"><circle r="1" fill="url(#${uid})" stroke="${ballEdge[color]}" stroke-width=".045"/>${color==='wornBurgundy'?wornCueWear():''}${marks}</g>`;
}
