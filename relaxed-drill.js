import {tightRailPower} from './rail-bridge.js?v=224';
import {MODEL,MAX_POWER,makeWorld,strike,step,pocketGeometry,pocketAim,accessibleTip} from './physics-russian.js?v=184';

const rotate=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f];
const unit=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y);return d?[x/d,y/d]:null;};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const point=b=>[b.x,b.y];
function safe(p,c,pockets){return p.every(Number.isFinite)&&p[0]>=c.radius+.006&&p[0]<=c.width-c.radius-.006&&p[1]>=c.radius+.006&&p[1]<=c.height-c.radius-.006&&pockets.every(k=>dist(p,[k.x,k.y])>2.65*c.radius);}
export function canLaunchRelaxedDrill({balls,selected=false,pocket=false,busy=false,training=false,free=false,unsupported=false}){
 return training&&free&&!selected&&!pocket&&!busy&&!unsupported&&Array.isArray(balls)&&balls.length===2&&balls.filter(b=>b.id==='cue').length===1;
}
export function relaxedDrillAdvance({settled,previous,scored=false,queued=false,rest=true}){
 if(!rest||(!scored&&!queued))return null;
 const cue=settled.find(b=>b.id==='cue')??previous.find(b=>b.id==='cue');
 return cue?{cue,respot:!settled.some(b=>b.id==='cue'),shoot:queued}:null;
}
export function verifyRelaxedShot({cue,object,pocket,kind,preset},params={}){
 const c={...MODEL,...params,maxTime:12,recordTrails:false,recordSpeed:false,recordVisuals:false};
 const {angle,power,vertical,side}=preset;
 if(c.railCueAssist&&accessibleTip(cue,angle,side,vertical,c).limited||c.railPowerLimit&&power>tightRailPower(cue,angle,side,c,MAX_POWER))return false;
 const w=makeWorld([cue,object],c);strike(w,cue.id,angle,power,vertical,side);
 let cursor=0,contact=false,rails=0,potted=false;
 while(w.running){
  step(w);
  for(;cursor<w.events.length;cursor++){
   const event=w.events[cursor];
   if(event.kind==='ball'&&event.ids.includes(cue.id)&&event.ids.includes(object.id))contact=true;
   if(event.kind==='rail'&&event.ids.includes(object.id))rails++;
   if((event.kind==='rail'||event.kind==='jaw')&&event.ids.includes(cue.id)&&(!contact||kind==='self'))return false;
   if(event.kind!=='pocket')continue;
   if(!contact||potted||event.pocket!==pocket||!event.ids.includes(kind==='self'?cue.id:object.id)||
     (kind==='bank'?rails!==1:rails!==0))return false;
   potted=true;
  }
 }
 return potted&&w.termination==='rest';
}
export function planRelaxedDrill(cue,objectId,config={},history=[],random=Math.random,prefer){
 const c={...MODEL,...config},pockets=pocketGeometry(c),A=point(cue);
 if(cue.id!=='cue'||!objectId||objectId==='cue'||!A.every(Number.isFinite))return null;
 const recent=history.slice(-6);
 const order=(prefer?[prefer,'object']:history.length%8===7?['bank','self','object']:history.length%3===2?['self','object']:['object','self']);
 const byPocket=pockets.map(p=>({p,w:recent.filter(h=>h.pocket===p.id).length+(recent.at(-1)?.pocket===p.id?2:0)+random()}))
  .sort((a,b)=>a.w-b.w).map(v=>v.p);
 const range=(a,b)=>a+(b-a)*random();
 for(const kind of new Set(order)){
  let checks=0;
  for(let i=0;i<96&&checks<(kind==='bank'?154:96);i++){
   const p=byPocket[i%byPocket.length],P=[p.x,p.y],ray=unit(A,P);
   if(!ray)continue;
   let B,angle,powers,vertical=0;
   if(kind==='self'){
    // Start from the desired departure vector. For a cue with little vertical
    // motion left at impact, the cut tangent offers a cheap candidate seed.
    const blend=range(.27,.75),G=add(add(A,ray,dist(A,P)*blend),rotate(ray,Math.PI/2),range(.18,.62)*(random()<.5?-1:1));
    const incoming=unit(A,G),exit=unit(G,P);
    if(!incoming||!exit||incoming[0]*exit[0]+incoming[1]*exit[1]<.28)continue;
    const normal=rotate(exit,Math.PI/2),sign=incoming[0]*normal[0]+incoming[1]*normal[1]<0?-1:1;
    B=add(G,normal,2*c.radius*sign);angle=Math.atan2(incoming[1],incoming[0]);
    powers=[range(1.7,2.7),range(2.6,3.55)];
    vertical=range(-.34,.19);
   }else if(kind==='bank'){
    const wallIndex=Math.floor(i/byPocket.length)%4,axis=wallIndex%2,limit=axis===0?c.width:c.height,wall=wallIndex<2?c.radius:limit-c.radius;
    const mirror=P.slice();mirror[axis]=wall+(wall-P[axis])*range(.92,1.08)/Math.max(.5,c.railRestitution);
    const travel=unit(A,mirror);
    if(!travel)continue;
    const t=(wall-A[axis])/travel[axis];
    if(!Number.isFinite(t)||t<.42||Math.abs(P[axis]-wall)<.24)continue;
    B=add(A,travel,t*range(.28,.65));B[1-axis]+=range(-.1,.1);
    angle=pocketAim({cue:A,[objectId]:B},'cue',objectId,mirror,c.radius).angle;
    powers=[3.45,3.8,4.1];vertical=-.32;
   }else{
    const length=dist(A,P)*range(.22,.62);if(length<.19)continue;
    B=add(add(A,ray,length),rotate(ray,Math.PI/2),range(-.18,.18));
    angle=pocketAim({cue:A,[objectId]:B},'cue',objectId,P,c.radius).angle;
    const d=dist(B,P);
    powers=d>.95?[3.15,3.45,2.75]:d<.48?[1.5,2.5,2.85]:[2.5,2.85,3.12];
    vertical=-Math.min(.6,(config.cueTipDiameter??.0125)/c.radius);
   }
   if(!Number.isFinite(angle)||!B||!safe(B,c,pockets)||dist(A,B)<2*c.radius+.095||recent.some(h=>dist(h.point,B)<.085))continue;
   const candidate={cue,object:{id:objectId,x:B[0],y:B[1]},pocket:p.id,kind};
   for(const power of powers)for(const correction of kind==='self'?[0,-.013,.013,-.024,.024]:kind==='bank'?[0,-.004,.004,-.009,.009,-.017,.017]:[0,-.003,.003]){
    if(++checks>(kind==='bank'?154:96))break;
    const a=angle+correction;
    const tip=c.railCueAssist?accessibleTip(cue,a,0,vertical,c):{side:0,vertical};
    const allowed=c.railPowerLimit?tightRailPower(cue,a,tip.side,c,MAX_POWER):MAX_POWER;
    const preset={angle:a,power:Math.round(Math.min(power,allowed)*100)/100,vertical:tip.vertical,side:tip.side};
    const shot={...candidate,preset};
    if(verifyRelaxedShot(shot,c))return {...shot,family:kind==='self'?'Свояк':kind==='bank'?'Дуплет':dist(B,P)>1.05?'Дальний чужой':'Чужой',point:B};
   }
  }
 }
 return null;
}
