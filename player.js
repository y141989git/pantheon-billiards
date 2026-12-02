// Projected right-handed stance. Local +x points along the cue, -y is player's left.
export const stanceDimensions=Object.freeze({headLength:190,headWidth:150,shoulderWidth:360,shoeLength:255,shoeWidth:100,bridge:300,grip:1250});
export function stancePose(shot,scale){
 const a=shot.angle*Math.PI/180,n=[Math.cos(a),Math.sin(a)],p=[-n[1],n[0]],o=[shot.ox,shot.oy];
 const world=(x,y)=>[o[0]+scale*(n[0]*x+p[0]*y),o[1]+scale*(n[1]*x+p[1]*y)];
 // Right toe on cue axis; left toe forward and to the left. Both share the same floor clearance shift.
 const left0=[-1390,-425],right0=[-1710,0],margin=54,rect=[12-margin,13-margin,776+margin,435+margin];
 const retreat=(xy)=>{const q=world(...xy);let lo=-Infinity,hi=Infinity;for(let i=0;i<2;i++){const v=-n[i]*scale;if(Math.abs(v)<1e-10){if(q[i]<rect[i]||q[i]>rect[i+2])return 0;continue;}const a=(rect[i]-q[i])/v,b=(rect[i+2]-q[i])/v;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}return hi>=Math.max(0,lo)?hi+8:0;};
 const shift=Math.max(retreat(left0),retreat(right0)),left=[left0[0]-shift,left0[1]],right=[right0[0]-shift,right0[1]];
 return {left,right,leftWorld:world(...left),rightWorld:world(...right),gripX:-stanceDimensions.grip-shot.gap/scale,world};
}
// Only the two hands are rendered; the bridge is anchored to the table.
export function handPose(shot,scale){return {bridgeX:-stanceDimensions.bridge,gripX:-stanceDimensions.grip-shot.gap/scale};}
export function playerMarkup(){return `<g id="playerFigure" style="display:none" pointer-events="none" stroke="#f4fbff" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" class="playerSchematic">
<g id="playerBridge" transform="translate(-300 0)">
<path d="M-83 58Q-103 43 -85 19L-65 -4Q-58 -19 -44 -12L-17 1Q-8 -16 2 -13Q14 -9 12 3L-2 17L46 32Q58 36 55 46Q52 53 40 51L7 43L36 66Q45 74 37 81Q30 86 20 80L-10 62L4 89Q7 100 -3 103Q-12 105 -19 94L-42 65Q-62 73 -83 58Z" fill="#eaf5fa" fill-opacity=".12" stroke-dasharray="17 10"/>
<path d="M-45 18Q-28 4 -14 10L0 0 M-43 45Q-25 34 -12 41" stroke-width="5"/>
<circle cx="0" cy="0" r="13" stroke="#9de0ef" stroke-width="5" stroke-dasharray="8 5"/>
</g>
<g id="playerGrip"><path d="M-62 -26Q-75 -14 -71 13Q-68 37 -42 43L18 39Q43 30 47 10Q51 -15 29 -30Q7 -42 -17 -34Z" fill="#eaf5fa" fill-opacity=".14" stroke-dasharray="17 10"/><path d="M-39 -25Q-26 -6 -37 28M-15 -31Q-2 -10 -12 32M10 -31Q23 -9 12 29M31 -19Q40 -3 28 16" stroke-width="5"/><path d="M-55 12Q-22 -8 -2 0" stroke-width="7"/></g></g>`;}
export function drawPlayer(root,shot,visible,scale){const figure=root.querySelector('#playerFigure');figure.style.display=shot&&visible?'':'none';if(!shot||!visible)return;const p=handPose(shot,scale);figure.setAttribute('transform','translate('+shot.ox+' '+shot.oy+') rotate('+shot.angle+') scale('+scale+')');root.querySelector('#playerBridge').setAttribute('transform','translate('+p.bridgeX+' 0)');root.querySelector('#playerGrip').setAttribute('transform','translate('+p.gripX+' 0)');}
