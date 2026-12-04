// Display-only palette. The equipment and collision engine do not read this setting.
export const CUE_FINISH_KEY='onbill-cue-finish-v1';
export function normalizeCueFinish(value){return value==='burgundy'?'burgundy':'current';}
export function displayedBallColor(id,finish,recordedColors=null){
 const recorded=recordedColors?.[id];
 if(recorded==='white'||recorded==='yellow')return recorded;
 if(id!=='cue')return 'white';
 return !recordedColors&&normalizeCueFinish(finish)==='burgundy'?'burgundy':'yellow';
}
export const ballEdge={white:'#a49d6e',yellow:'#9b731c',burgundy:'#3b0c1a'};
export function burgundyGradient(id){
 return `<radialGradient id="${id}" cx="30%" cy="24%" r="80%"><stop stop-color="#aa526c"/><stop offset=".28" stop-color="#812c49"/><stop offset=".57" stop-color="#58152c"/><stop offset=".82" stop-color="#340a1b"/><stop offset="1" stop-color="#210712"/></radialGradient>`;
}

// Six antipodal surface directions. The resting orientation is tilted so
// the two orthographic cameras normally show more than the centre mark.
const ct=Math.cos(.43),st=Math.sin(.43),cp=Math.cos(.51),sp=Math.sin(.51);
export const CUE_ROTOR_AXES=Object.freeze([[cp,0,-sp],[sp*st,ct,cp*st],[sp*ct,-st,cp*ct]]
 .flatMap(a=>[a,a.map(v=>-v)]).map(a=>Object.freeze(a)));
export const CUE_ROTOR_COLOR='#941e2b';
export function paintCueRotor(node,r,x,y,depth){
 node.style.display=depth>.08?'':'none';
 if(depth<=.08)return;
 const cx=r*x,cy=r*y;
 for(const [key,value] of Object.entries({cx,cy,rx:r*.134,ry:r*.134*depth,
  transform:'rotate('+(Math.atan2(y,x)*180/Math.PI-90)+' '+cx+' '+cy+')',
  fill:CUE_ROTOR_COLOR,opacity:.83+.16*depth}))node.setAttribute(key,value);
}

export function paintAmberCueGradient(svg,prefix){
 const amber=['#fff9cc','#ffe084','#efb334','#cc8b1d','#9a6014','#754311'];
 svg.querySelectorAll('[id="'+prefix+'yellow"] stop').forEach((stop,i)=>{
  if(amber[i])stop.setAttribute('stop-color',amber[i]);
 });
}
