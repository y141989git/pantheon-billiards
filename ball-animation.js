// Render-only interpolation between measured states from the fixed-step solver.
// Withhold interpolation across contacts and pocket capture. Never extrapolate
// or modify the simulation's positions, collision events, or clock rate.
export function createBallFrameSampler(){
 const previous=new Map();
 let owner=null,time=-1,stepsFrom=-1,events=0,contacts=0,valid=false;
 return {
  capture(world){
   if(owner!==world){previous.clear();owner=world;}
   stepsFrom=world.time;events=world.events.length;contacts=world.contacts;
   for(const b of world.balls){
    let a=previous.get(b.id);
    if(!a){a=[0,0];previous.set(b.id,a);}
    a[0]=b.x;a[1]=b.y;
   }
  },
  finish(world){
   time=world.time;
   valid=owner===world&&time>stepsFrom&&world.running&&world.events.length===events&&world.contacts===contacts;
  },
  position(world,b,phase,coords){
   if(!b||b.potted)return null;
   const a=valid&&owner===world&&time===world.time&&Number.isFinite(phase)&&phase>=0&&phase<1?previous.get(b.id):null;
   return a?coords({x:a[0]+(b.x-a[0])*phase,y:a[1]+(b.y-a[1])*phase}):coords(b);
  }
 };
}

// The SVG compositor keeps the previous frame. Only write properties whose
// values actually changed; stationary balls cause no DOM churn.
export function createBallVisualPainter(){
 const last=new WeakMap();
 return function paint(node,visual,point,scale,fall){
  let s=last.get(node);
  if(!s){s={};last.set(node,s);}
  const display=point?'':'none';
  if(node.style.display!==display)node.style.display=display;
  if(!point){
   if(node.hasAttribute('data-pocket-fall'))delete node.dataset.pocketFall;
   return false;
  }
  const [x,y]=point,opacity=fall?.opacity??1,shade=fall?.shade??0,phase=fall?.phase;
  if(x!==s.x||y!==s.y||scale!==s.scale){s.x=x;s.y=y;s.scale=scale;node.setAttribute('transform','translate('+x+' '+y+') scale('+scale+')');}
  if(opacity!==s.opacity){s.opacity=opacity;node.setAttribute('opacity',String(opacity));}
  if(shade!==s.shade){s.shade=shade;visual.shade.setAttribute('opacity',String(shade));}
  const shadowOpacity=phase==='sink'?'0':'';
  if(visual.shadow&&visual.shadow.style.opacity!==shadowOpacity)visual.shadow.style.opacity=shadowOpacity;
  if(phase!==node.dataset.pocketFall){if(phase)node.dataset.pocketFall=phase;else delete node.dataset.pocketFall;}
  return true;
 };
}
