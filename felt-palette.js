// Appearance only. Accepted colors never reach physics configuration.
export function parseFeltHex(value){
 if(typeof value!=='string')return null;
 const s=value.trim().replace(/^#/,'').toLowerCase();
 if(/^[0-9a-f]{6}$/.test(s))return '#'+s;
 if(/^[0-9a-f]{3}$/.test(s))return '#'+[...s].map(c=>c+c).join('');
 return null;
}
export function feltPalettes(hex){
 const base=parseFeltHex(hex);
 if(!base)return null;
 const rgb=[1,3,5].map(i=>parseInt(base.slice(i,i+2),16));
 const tint=(to,amount)=>'#'+rgb.map(c=>Math.round(c+(to-c)*amount).toString(16).padStart(2,'0')).join('');
 return {
  cloth:[tint(255,.16),base],
  rubber:[tint(0,.26),tint(255,.04)],
  'liverpool-felt':[tint(255,.12),base,tint(0,.22)],
  'liverpool-cushion':[tint(0,.50),tint(0,.27),tint(0,.20),tint(0,.43),tint(0,.56)],
 };
}

export function feltHsl(value){
 const hex=parseFeltHex(value);
 if(!hex)return null;
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 let h=0,s=0;
 if(d){
  s=d/(1-Math.abs(2*l-1));
  h=(((max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4)+6)%6)*60;
 }
 return [h,s*100,l*100].map(Math.round);
}
export function feltHexFromHsl(h,s,l){
 h=((h%360)+360)%360;s/=100;l/=100;
 const a=s*Math.min(l,1-l);
 return '#'+[0,8,4].map(n=>{
  const k=(n+h/30)%12;
  return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');
 }).join('');
}
