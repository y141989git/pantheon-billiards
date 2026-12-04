import {cueSkinMarkup} from './cue-skins.js?v=095';

const clip=(v,min,max)=>Math.max(min,Math.min(max,v));
const NS='http://www.w3.org/2000/svg';
function svgElement(name,attrs){
 const el=document.createElementNS(NS,name);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
 return el;
}

// Geometry matches the stopped cue artwork. All inputs are metres/radians.
export function cueAfterStroke([x,y],angle,radius,side,follow,length,activeAt,strikerId,tipRadius=.00625){
 const dx=Math.cos(angle),dy=Math.sin(angle),h=clip(side,-.65,.65);
 const travel=clip(follow,0,.33)-radius*Math.sqrt(1-h*h),shift=radius*h;
 const tip=[x+dx*travel-dy*shift,y+dy*travel+dx*shift];
 return {tip,rear:[tip[0]-dx*length,tip[1]-dy*length],activeAt,strikerId,tipRadius};
}

export const TABLE_CUE_LIFT_SECONDS=.34;
const ease=(a,b,t)=>{const u=clip((t-a)/(b-a),0,1);return u*u*(3-2*u);};

// A vertical lift is foreshortened in the overhead view. Keep the butt
// anchored at first, then raise and draw the entire cue away by the grip.
export function tableCueLiftPose(tip,rear,elapsed,scale){
 const t=clip(elapsed/TABLE_CUE_LIFT_SECONDS,0,1);
 const shaft=ease(0,.64,t),grip=ease(.31,1,t),retreat=ease(.4,1,t);
 const dx=tip[0]-rear[0],dy=tip[1]-rear[1],length=Math.hypot(dx,dy)||1;
 const shortened=1-Math.cos(shaft*.23);
 const mx=-dx/length*retreat*.115*scale,my=-dy/length*retreat*.115*scale;
 return {
  tip:[tip[0]-dx*shortened+mx,tip[1]-dy*shortened+my-(.075*shaft+.043*grip)*scale],
  rear:[rear[0]+mx,rear[1]+my-.043*grip*scale],
  opacity:1-ease(.53,1,t),lift:shaft,retreat
 };
}

export function mountTableCueVisual(svg,ball,coords,scale,reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')){
 const layer=svgElement('g',{'pointer-events':'none','aria-hidden':'true','data-table-cue':'',display:'none'});
 const shadow=svgElement('path',{fill:'none',stroke:'#0b1912','stroke-width':4,'stroke-linecap':'round',opacity:.38});
 const wood=svgElement('g',{'data-table-cue-wood':''}),skin=svgElement('g',{});
 wood.append(skin);layer.append(shadow,wood);ball.before(layer);
 let skinKey=null,lastWorld=null,lastHit=null,cursor=0;
 function paint(world,key){
  const cue=world?.tableCue, t=world?.time;
  if(world!==lastWorld){lastWorld=world;lastHit=null;cursor=0;}
  if(world){for(;cursor<world.events.length;cursor++)if(world.events[cursor].kind==='cueContact')lastHit=world.events[cursor];}
  const elapsed=Number.isFinite(cue?.removedAt)?t-cue.removedAt:-1;
  if(!cue||t<Math.min(cue.activeAt,cue.removedAt)||elapsed>=TABLE_CUE_LIFT_SECONDS||(elapsed>=0&&reduced?.matches)){
   layer.setAttribute('display','none');delete layer.dataset.cueState;delete layer.dataset.cueImpact;return false;
  }
  const life=reduced?.matches?0:1;
  const [x,y]=coords({x:cue.tip[0],y:cue.tip[1]}),[a,b]=coords({x:cue.rear[0],y:cue.rear[1]});
  const pose=tableCueLiftPose([x,y],[a,b],elapsed,scale),[tx,ty]=pose.tip,[rx,ry]=pose.rear;
  const angle=Math.atan2(ty-ry,tx-rx);
  const recoil=lastHit?.recoil,dt=lastHit?t-lastHit.time:1,
    bounce=recoil&&dt>=0&&dt<recoil.duration?(1-dt/recoil.duration)**2*Math.sin(Math.PI*1.5*dt/recoil.duration)*life:0;
  if(skinKey!==key){skin.innerHTML=cueSkinMarkup(key);skinKey=key;}
  skin.setAttribute('transform','scale('+(Math.hypot(tx-rx,ty-ry)/1550)+' '+(scale/1000)+')');
  shadow.setAttribute('d','M'+(x+2+pose.lift*5)+' '+(y+3+pose.lift*6)+' L'+(a+2+pose.retreat*5)+' '+(b+3+pose.retreat*6));
  shadow.setAttribute('opacity',String(.30-.16*pose.lift));
  wood.setAttribute('transform','translate('+(tx+(recoil?.x??0)*scale*bounce)+' '+(ty+(recoil?.y??0)*scale*bounce)+') rotate('+(angle*180/Math.PI)+')');
  layer.setAttribute('opacity',String(pose.opacity));
  layer.removeAttribute('display');
  layer.dataset.cueState=elapsed>=0?'lifting':'held';
  if(bounce)layer.dataset.cueImpact=lastHit.part;else delete layer.dataset.cueImpact;
  return true;
 }
 return {paint};
}
