import {cutAim,tipOffset} from './physics-russian.js?v=pocket-audit';

export const academyShots=Object.freeze({
 'stop-soft':{title:'Мягкий удар, низкая точка',power:1.27,mm:-20.1,offset:0},
 'stop-medium':{title:'Средний удар',power:2.16,mm:-8.7,offset:0},
 'stop-strong':{title:'Сильный удар, точка ближе к центру',power:3.66,mm:-4.7,offset:0},
 'stop-cut':{title:'Клапштос на резке',power:3.66,mm:-4.7,offset:-.17}
});

export function academyPosition(id,c){
 if(!Object.hasOwn(academyShots,id))return null;
 const s=academyShots[id],x=c.width/2,y=.612;
 const [side,vertical]=tipOffset(0,s.mm/1000/c.radius);
 return {family:s.title,balls:[{id:'cue',x,y},{id:'one',x,y:y+.647}],target:'one',
  preset:{heading:cutAim([x,y],[x,y+.647],c.radius,s.offset).angle,power:s.power,side,vertical}};
}

// Classify the first collision of the cue ball against a stationary target.
// This is feedback on the shot that happened, not an aiming prediction.
// rx/ry are rolling-rim velocity components, not revolution counts.
export function classifyAcademyContact(e,striker){
 if(e?.kind!=='ball'||!e.ids.includes(striker))return null;
 const target=e.ids.find(id=>id!==striker);
 const a=e.before?.[striker],b=e.after?.[striker],t=e.before?.[target],o=e.after?.[target];
 if(!a||!b||!t||!o||Math.hypot(t.vx,t.vy)>.08)return null;
 const inbound=Math.hypot(a.vx,a.vy),cueOut=Math.hypot(b.vx,b.vy),objOut=Math.hypot(o.vx,o.vy);
 if(inbound<.45||objOut<.3)return null;
 const spin=(b.rx*a.vx+b.ry*a.vy)/inbound;
 const drawFollow=Math.abs(spin);
 if(drawFollow>Math.max(.21,inbound*.12))return null;
 const incomingVsObject=Math.abs(a.vx*o.vy-a.vy*o.vx)/(inbound*objOut);
 if(incomingVsObject<.045&&cueOut<Math.min(.10,inbound*.08))return 'stop';
 if(cueOut<.12||incomingVsObject<.045)return null;
 const perpendicularity=Math.abs(b.vx*o.vx+b.vy*o.vy)/(cueOut*objOut);
 return perpendicularity<Math.sin(8*Math.PI/180)?'tangent':null;
}
