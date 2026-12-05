const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const lerp=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const hex=rgb=>'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
const stops=[
 [1.00,[155,216,246]], // light blue
 [1.40,[36,120,73]],   // green
 [2.50,[36,120,73]],
 [3.00,[225,177,43]],  // yellow
 [3.50,[144,45,71]],   // burgundy-red
];
function rgbAt(value){
 const power=Number.isFinite(value)?value:0;
 if(power<=stops[0][0])return stops[0][1];
 for(let i=1;i<stops.length;i++){
  const [high,b]=stops[i];
  if(power<=high){const [low,a]=stops[i-1];return lerp(a,b,(power-low)/(high-low));}
 }
 return stops.at(-1)[1];
}
export const shotPowerColor=power=>hex(rgbAt(power));
export function shotPowerSegmentFill(force,index,max,cells){
 if(!Number.isFinite(force)||!(max>0)||!(cells>0))return 0;
 const step=max/cells;
 return clamp((force-index*step)/step*100,0,100);
}
const luminance=rgb=>rgb.reduce((sum,v,i)=>{
 const f=v/255;return sum+[.2126,.7152,.0722][i]*(f<=.04045?f/12.92:((f+.055)/1.055)**2.4);
},0);
const gloss='linear-gradient(180deg,rgba(255,255,255,.29) 0%,rgba(255,255,255,.12) 36%,rgba(255,255,255,0) 61%,rgba(26,17,36,.12) 100%)';
const ice=[199,235,255],blue=stops[0][1],unfilled='var(--power-track,#dce7ef)';
const nicePct=p=>Number(p.toFixed(5));

// Coordinate every colour stop in force units, not in percent of the
// changing visible bar. Both the continuous and segmented bars therefore
// put the same yellow/red boundary under the corresponding force tick.
// Below 1.0, interpolate the short visible segment from pale to blue;
// the thumb always ends in the same colour as the strike button.
export function shotPowerMeterStops(force,start=0,end=force){
 const current=Number.isFinite(force)?Math.max(0,force):0;
 const filledEnd=Math.min(end,current);
 if(!(end>start)||!(filledEnd>start))return [];
 const blueSpan=Math.min(1,current);
 const colourAt=p=>p<blueSpan?hex(lerp(ice,blue,p/blueSpan)):shotPowerColor(p);
 const points=[start,...stops.map(([p])=>p).filter(p=>p>start&&p<filledEnd),filledEnd];
 return points.map(p=>({color:colourAt(p),percent:nicePct(100*(p-start)/(end-start))}));
}
export function shotPowerMeterGradient(force,start=0,end=force,showUnfilled=false){
 const stops=shotPowerMeterStops(force,start,end);
 if(!stops.length)return showUnfilled?unfilled:`linear-gradient(to left,${hex(ice)},${shotPowerColor(force)})`;
 const fields=stops.map(({color,percent})=>`${color} ${percent}%`);
 const last=stops.at(-1).percent;
 if(showUnfilled&&last<100)fields.push(`${unfilled} ${last}%`,`${unfilled} 100%`);
 return `linear-gradient(to left,${fields.join(',')})`;
}

const lightInk=[255,255,255],darkInk=[16,21,25],shade=[24,17,34];
function contrast(a,b){
 const la=luminance(a),lb=luminance(b);
 return (Math.max(la,lb)+.05)/(Math.min(la,lb)+.05);
}
function keepLegible(colour,ink,whiteInk){
 const toward=whiteInk?[0,0,0]:lightInk;
 for(let i=0;i<20&&contrast(colour,ink)<4.5;i++)colour=lerp(colour,toward,.08);
 return colour;
}
export function shotPowerButton(force,disabled=false){
 const rgb=rgbAt(force),base=disabled?lerp(rgb,[133,141,148],.55):rgb;
 const white=luminance(base)<=.178,ink=white?lightInk:darkInk;
 const tones=[lerp(base,lightInk,white?.12:.28),base,lerp(base,shade,white?.26:.17)]
  .map(rgb=>hex(keepLegible(rgb,ink,white)));
 return {color:hex(base),border:hex(lerp(base,shade,.24)),ink:white?'#fff':'#101519',tones,
  gradient:`linear-gradient(164deg,${tones[0]} 0%,${tones[1]} 54%,${tones[2]} 100%)`};
}

export function mountShotPowerPalette({fill,track,strike,max}){
 let priorForce=null,priorDisabled=null,priorCharging=null;
 return (force,charging=false)=>{
  // The keyboard charge temporarily disables mouse input on the button,
  // but it is still an active meter and should remain fully coloured.
  const disabled=strike.disabled&&!charging;
  if(force===priorForce&&disabled===priorDisabled&&charging===priorCharging)return;
  priorForce=force;priorDisabled=disabled;priorCharging=charging;
  const color=shotPowerColor(force),button=shotPowerButton(force,disabled);
  fill.style.setProperty('background-image',gloss+','+shotPowerMeterGradient(force),'important');
  fill.style.setProperty('background-color',color,'important');
  fill.style.setProperty('--shot-power-color',color);
  fill.style.opacity=charging?'1':'';
  fill.parentElement.style.opacity=charging?'1':'';
  const cells=Array.from(track.children),span=max/cells.length;
  for(const [i,cell] of cells.entries()){
   cell.style.background=shotPowerMeterGradient(force,i*span,(i+1)*span,true);
  }
  // The actual strike button is moved between layouts, not recreated. Inline
  // values deliberately win over the old ball-colour backgrounds in table-only
  // view, without touching its shape, keyboard focus outline, or accessibility.
  strike.style.setProperty('--shot-power-color',color);
  strike.style.setProperty('background-image',button.gradient,'important');
  strike.style.setProperty('background-color',button.color,'important');
  strike.style.setProperty('border-color',button.border,'important');
  strike.style.setProperty('color',button.ink,'important');
  strike.style.setProperty('opacity','1');
 };
}
