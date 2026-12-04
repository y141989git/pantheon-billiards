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
  if(!cue||t<Math.min(cue.activeAt,cue.removedAt)||(Number.isFinite(cue.removedAt)&&t-cue.removedAt>=.19)){
   layer.setAttribute('display','none');delete layer.dataset.cueState;delete layer.dataset.cueImpact;return false;
  }
  const life=reduced?.matches?0:1,up=Number.isFinite(cue.removedAt)?clip((t-cue.removedAt)/.19,0,1):0;
  const [x,y]=coords({x:cue.tip[0],y:cue.tip[1]}),[a,b]=coords({x:cue.rear[0],y:cue.rear[1]});
  const angle=Math.atan2(y-b,x-a),tilt=-8*up*life;
  const recoil=lastHit?.recoil,dt=lastHit?t-lastHit.time:1,
    bounce=recoil&&dt>=0&&dt<recoil.duration?(1-dt/recoil.duration)**2*Math.sin(Math.PI*1.5*dt/recoil.duration)*life:0;
  if(skinKey!==key){skin.innerHTML=cueSkinMarkup(key);skinKey=key;}
  skin.setAttribute('transform','scale('+(Math.hypot(x-a,y-b)/1550)+' '+(scale/1000)+')');
  shadow.setAttribute('d','M'+(x+2+up*2)+' '+(y+3+up*5)+' L'+(a+2+up*2)+' '+(b+3+up*5));
  shadow.setAttribute('opacity',String(.30-.2*up));
  wood.setAttribute('transform','translate('+(x+(recoil?.x??0)*scale*bounce)+' '+(y+(recoil?.y??0)*scale*bounce-12*up*life)+') rotate('+(angle*180/Math.PI+tilt)+') scale('+(1-.035*up)+')');
  layer.setAttribute('opacity',String(1-up*up));
  layer.removeAttribute('display');
  layer.dataset.cueState=up>0?'lifting':'held';
  if(bounce)layer.dataset.cueImpact=lastHit.part;else delete layer.dataset.cueImpact;
  return true;
 }
 return {paint};
}
