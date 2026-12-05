import {CUE_ROTOR_AXES,cueRotorColor} from './ball-finish.js?v=263';

const numerals=[[0,0,1],[0,0,-1]];
const dotted=new Set(['yellow','burgundy','wornBurgundy']);
export const REPLAY_MARK_SLOTS=CUE_ROTOR_AXES.length;
export function defaultReplayMarkStyle(id){
 const n=id==='one'?1:id==='two'?2:Number(/^ball(\d+)$/.exec(id)?.[1]);
 return id==='cue'?{cue:true,finish:'yellow'}:{number:n};
}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function replayBallMarks(style){
 if(!style)return [];
 const kind=style.cue&&dotted.has(style.finish)?'dot':Number.isInteger(style.number)&&style.number>0?'number':null;
 if(!kind)return [];
 return (kind==='dot'?CUE_ROTOR_AXES:numerals).map(axis=>{
  const u=cross(Math.abs(axis[2])>.8?[0,1,0]:[0,0,1],axis),length=Math.hypot(...u);
  const a=u.map(x=>x/length);
  return {axis,u:a,v:cross(axis,a),kind,number:kind==='number'?style.number:null,color:kind==='dot'?cueRotorColor(style.finish):'#201e17'};
 });
}

// One sphere uses either the same six cue-dot directions as the live table,
// or two antipodal numbers. Each patch rolls with the sphere quaternion.
export function makeReplayMark(node){
 const group=node('g',{display:'none','pointer-events':'none','data-replay-ball-mark':''});
 const dot=node('circle',{r:'.134'});
 const badge=node('circle',{r:'.255',fill:'#baa982',opacity:'.11'});
 const number=node('text',{'text-anchor':'middle','font-family':'Arial, sans-serif','font-weight':'700','font-size':'.43',y:'.143',fill:'#201e17'});
 const underline=node('line',{x1:'-.072',x2:'.072',y1:'.177',y2:'.177',stroke:'#201e17','stroke-width':'.035','stroke-linecap':'round'});
 group.append(dot,badge,number,underline);
 return {group,dot,badge,number,underline};
}
export function paintReplayMark(mark,m,set){
 set(mark.group,'display',m?'inline':'none');
 if(!m){mark.group.removeAttribute('data-replay-mark-kind');return;}
 const visibleNumber=m.kind==='number';
 set(mark.group,'data-replay-mark-kind',m.kind);
 set(mark.group,'transform','matrix('+m.matrix.map(v=>Number(v.toFixed(5))).join(' ')+')');
 set(mark.dot,'display',visibleNumber?'none':'inline');set(mark.dot,'fill',m.color);
 set(mark.badge,'display',visibleNumber?'inline':'none');set(mark.number,'display',visibleNumber?'inline':'none');
 set(mark.underline,'display',visibleNumber&&(m.number===6||m.number===9)?'inline':'none');
 if(visibleNumber&&mark.number.textContent!==String(m.number))mark.number.textContent=String(m.number);
}
