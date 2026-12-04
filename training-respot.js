import {emptyBallSpot} from './table-session.js?v=127';

export const TRAINING_RESPOT_KEY='onbill-training-two-ball-respot-v1';
export const TRAINING_RESPOT_MS=350;
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);

// The simulated shot has already ended. This only plans the opening of the
// next drill; it must not add anything to the recorded physics result.
export function planTrainingRespot({before,still,potted,striker,keys,field,radius,
 enabled=true,session='training',mode='free',structured=false,termination='rest'}){
 if(!enabled||session!=='training'||!['free','pyramid'].includes(mode)||structured||termination!=='rest'||
    !Number.isFinite(radius)||radius<=0||!before||!still||!Array.isArray(potted)||potted.length!==1)return null;
 const old=Object.keys(before),remaining=Object.keys(still),fallen=potted[0],survivor=remaining[0];
 if(old.length!==2||remaining.length!==1||!old.includes(striker)||!keys.includes(striker)||
    survivor===fallen||!old.includes(fallen)||!old.includes(survivor)||!validPoint(still[survivor]))return null;
 const self=fallen===striker;
 // Rotate through the available numbered balls, rather than putting the same
 // potted ball back every time. The chosen cue always keeps its identity.
 const from=keys.indexOf(fallen),order=[...keys.slice(from+1),...keys.slice(0,from+1)];
 const id=self?striker:order.find(k=>k!=='cue'&&k!==fallen&&!Object.hasOwn(still,k));
 if(!id)return null;

 const {x,y,w,h}=field,s=still[survivor],onLeft=s[0]<x+w/2;
 const lane=.31+.19*((Math.max(1,keys.indexOf(id))*7)%5)/4;
 const origin=self?[x+w/4,y+h/2]:[x+w*(onLeft?.63:.37),y+h*(s[1]<y+h/2?1-lane:lane)];
 // Keep the drop well clear of rails and all pocket mouths. Even if the
 // surviving ball is exactly on the preferred spot, a legal nearby point wins.
 const safePadding=radius*3,safe={x:x+safePadding,y:y+safePadding,w:w-2*safePadding,h:h-2*safePadding};
 if(safe.w<radius*2||safe.h<radius*2)return null;
 const found=emptyBallSpot(safe,radius,still,origin);
 if(!found)return null;
 const spot=[found.x,found.y],target=self?survivor:id;
 return {id,spot,striker,target,self};
}

const unit=x=>Math.max(0,Math.min(1,x));
const ease=t=>unit(t)*unit(t)*(3-2*unit(t));
export function trainingPlacementPose(elapsed,radius){
 const u=unit(elapsed/TRAINING_RESPOT_MS),contactAt=.60,tr=unit(u/contactAt);
 const approach=ease(tr),withdraw=ease((u-contactAt)/(1-contactAt));
 return {
  dx:radius*.78*(1-approach),dy:-radius*2.35*(1-approach),
  scale:1+.16*(1-approach),landed:u>=contactAt,done:u>=1,
  handDx:radius*(.68+1.1*(1-approach)+2.4*withdraw),
  handDy:radius*(-.45-2.2*(1-approach)-1.4*withdraw),
  handOpacity:Math.min(1,u/.12)*(1-withdraw),shadowOpacity:.19*(1-approach)
 };
}

export function mountTrainingPlacement(svg){
 const ns='http://www.w3.org/2000/svg',create=(name,attrs)=>{
  const el=document.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  return el;
 };
 const layer=create('g',{'pointer-events':'none','aria-hidden':'true','data-training-placement':'',display:'none'});
 const shadow=create('ellipse',{fill:'#071915'});
 const hand=create('g',{});
 hand.append(
  create('path',{d:'M31-10c-7-3-15-1-20 1C6-6 2-7-1-6c-3 1-3 4 0 5l8 1-7 4c-3 2-1 5 2 4l10-4 9-1 10-1z',fill:'#b47c59',stroke:'#674836','stroke-width':'.8','stroke-linejoin':'round'}),
  create('path',{d:'M31-10l-7-1-2 14 9-1z',fill:'#26383a'}),
  create('path',{d:'M9-1c4-3 9-2 13-4M2 5l8-4',fill:'none',stroke:'#e8b795','stroke-width':'.7','stroke-linecap':'round',opacity:'.7'})
 );
 layer.append(shadow,hand);svg.append(layer);
 return {
  clear(){layer.setAttribute('display','none');delete layer.dataset.ball;delete layer.dataset.landed;},
  paint(plan,pose,radius){
   const [x,y]=plan.spot,r=radius/7;
   layer.removeAttribute('display');layer.dataset.ball=plan.id;layer.dataset.landed=String(pose.landed);
   shadow.setAttribute('cx',x);shadow.setAttribute('cy',y+radius*.42);
   shadow.setAttribute('rx',radius*.98);shadow.setAttribute('ry',radius*.46);
   shadow.setAttribute('opacity',pose.shadowOpacity);
   hand.setAttribute('transform','translate('+(x+pose.handDx)+' '+(y+pose.handDy)+') scale('+r+')');
   hand.setAttribute('opacity',pose.handOpacity);
  }
 };
}
