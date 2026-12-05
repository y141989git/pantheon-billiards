import {poolEquipment,poolField,poolRadius,poolScale} from './pool-geometry.js?v=1';

export const poolCue=Object.freeze({length:1473.2,tip:12.75});
const {x,y,w,h}=poolField, X=x+w,Y=y+h,M=x+w/2,r=poolRadius;
const c=poolEquipment.corner*poolScale/Math.SQRT2,s=poolEquipment.side*poolScale/2;
export function poolRack(){
 const balls={0:[x+w/4,y+h/2]}, rows=[[1],[10,2],[3,8,11],[12,4,13,5],[6,15,7,14,9]],d=2*r+.045;
 rows.forEach((row,i)=>row.forEach((n,j)=>balls[n]=[x+w*.75+i*d*Math.sqrt(3)/2,y+h/2+(j-i/2)*d]));
 return balls;
}

export function poolCueMarkup(degrees,retract=0){
 const length=poolCue.length*poolScale, tip=poolCue.tip*poolScale/2, t=r+2+retract;
 return `<g transform="rotate(${degrees})"><defs><linearGradient id="poolShaft"><stop stop-color="#c78b50"/><stop offset="1" stop-color="#f6e4b5"/></linearGradient></defs>
 <path d="M${-t-length} -4 L${-t-length*.49} -2.9 L${-t-length*.49} 2.9 L${-t-length} 4Z" fill="#1e2533" stroke="#111823" stroke-width=".5"/>
 <path d="M${-t-length*.91} -3.8 L${-t-length*.68} -3.3 L${-t-length*.68} 3.3 L${-t-length*.91} 3.8Z" fill="#3b4661"/>
 <path d="M${-t-length*.49} -2.9 L${-t-5} ${-tip} L${-t-5} ${tip} L${-t-length*.49} 2.9Z" fill="url(#poolShaft)" stroke="#533f25" stroke-width=".4"/>
 <rect x="${-t-5}" y="${-tip}" width="4" height="${2*tip}" fill="#fcf5e2"/><rect x="${-t-1}" y="${-tip}" width="1" height="${2*tip}" rx=".4" fill="#71a6d2"/></g>`;
}

export function launchPool(layout,angle,power){
 const speed=poolScale*1000*Math.min(4.7,Math.max(0,power));
 return Object.entries(layout).map(([id,[x,y]])=>({id,x,y,vx:id==='0'?speed*Math.cos(angle):0,vy:id==='0'?speed*Math.sin(angle):0,out:false}));
}
function tableContact(b){
 if(b.y<y+r||b.y>Y-r){
  const mouth=b.x<x+c-r*.48||b.x>X-c+r*.48||Math.abs(b.x-M)<s-r*.56;
  if(!mouth){b.y=b.y<y+r?y+r:Y-r;b.vy=(b.y===y+r?1:-1)*Math.abs(b.vy)*.77;}
 }
 if(b.x<x+r||b.x>X-r){
  const mouth=b.y<y+c-r*.48||b.y>Y-c+r*.48;
  if(!mouth){b.x=b.x<x+r?x+r:X-r;b.vx=(b.x===x+r?1:-1)*Math.abs(b.vx)*.77;}
 }
 if(b.x<x-r*.7||b.x>X+r*.7||b.y<y-r*.7||b.y>Y+r*.7){b.out=true;b.vx=0;b.vy=0;}
}
export const poolTimeStep=1/480;
export function stepPool(balls,events){
 for(const b of balls){
  if(b.out)continue;
  const speed=Math.hypot(b.vx,b.vy),next=Math.max(0,speed-68*poolTimeStep);
  if(speed){b.vx*=next/speed;b.vy*=next/speed;}
  b.x+=b.vx*poolTimeStep;b.y+=b.vy*poolTimeStep;
  tableContact(b);
 }
 for(let pass=0;pass<3;pass++){
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
   const a=balls[i],b=balls[j];
   if(a.out||b.out)continue;
   const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(d>=2*r||d<1e-8)continue;
   const nx=dx/d,ny=dy/d,sep=(2*r-d)/2+.0001,closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
   a.x-=nx*sep;a.y-=ny*sep;b.x+=nx*sep;b.y+=ny*sep;
   if(closing>0){if(events&&events.first===null&&(a.id==='0'||b.id==='0'))events.first=a.id==='0'?b.id:a.id;const impulse=closing*.965;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;}
  }
  for(const b of balls)if(!b.out)tableContact(b);
 }
 return balls.some(b=>!b.out&&Math.hypot(b.vx,b.vy)>.04);
}

