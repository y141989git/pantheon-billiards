// Projected right-handed stance. Local +x points along the cue, -y is player's left.
export const stanceDimensions=Object.freeze({headLength:190,headWidth:150,shoulderWidth:400,shoeLength:255,shoeWidth:100,bridge:300,grip:1440});
export function stancePose(shot,scale){
 const a=shot.angle*Math.PI/180,n=[Math.cos(a),Math.sin(a)],p=[-n[1],n[0]],o=[shot.ox,shot.oy];
 const world=(x,y)=>[o[0]+scale*(n[0]*x+p[0]*y),o[1]+scale*(n[1]*x+p[1]*y)];
 // Right toe on cue axis; left toe forward and to the left. Both share the same floor clearance shift.
 const left0=[-1390,-425],right0=[-1710,0],margin=54,rect=[12-margin,13-margin,776+margin,435+margin];
 const retreat=(xy)=>{const q=world(...xy);let lo=-Infinity,hi=Infinity;for(let i=0;i<2;i++){const v=-n[i]*scale;if(Math.abs(v)<1e-10){if(q[i]<rect[i]||q[i]>rect[i+2])return 0;continue;}const a=(rect[i]-q[i])/v,b=(rect[i+2]-q[i])/v;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}return hi>=Math.max(0,lo)?hi+8:0;};
 const shift=Math.max(retreat(left0),retreat(right0)),left=[left0[0]-shift,left0[1]],right=[right0[0]-shift,right0[1]];
 return {left,right,leftWorld:world(...left),rightWorld:world(...right),gripX:-stanceDimensions.grip-shot.gap/scale,world};
}
// Slender right-handed athlete, in millimetres. +x forward; -y left.
export function handPose(shot,scale){return {bridgeX:-stanceDimensions.bridge,gripX:-stanceDimensions.grip-shot.gap/scale};}
// Clip in cue-local millimetres. Head boundary stays fixed in shot coordinates.
export function cueVisibility(shot,scale,length=1550){const grip=stanceDimensions.grip,front=Math.min(0,Math.max(-length,-680+shot.gap/scale));return {rearX:-length,rearWidth:Math.max(0,length-grip),frontX:front,frontWidth:-front};}
export function athleteGripPaths(x){return {sleeve:'M-1020 15 Q-1080 48 -1120 36 L'+(x+53)+' -31 Q'+(x+28)+' 0 '+(x+53)+' 31 L-1120 89 Q-1050 100 -1010 63 Z',fold:'M-1080 55 Q'+(x+120)+' 39 '+(x+57)+' 22'};}
// These three fingertips are on the player's left of the cue axis.
export const bridgeFingers=Object.freeze([[58,-43],[38,-78],[6,-103]].map(Object.freeze));
// Unfilled top-view outline, with natural shoulder and hip widths.
export function playerMarkup(cueLayer=''){return `<g id="playerFigure" style="display:none" pointer-events="none" fill="none" stroke="#f4fbff" stroke-width="8" stroke-dasharray="27 16" stroke-linecap="round" stroke-linejoin="round" class="playerOutline">
<g id="playerLegs"><path id="playerLeftLeg"/><path id="playerRightLeg"/><g id="playerLeftFoot"><path d="M0 0Q0 -43 -50 -43L-195 -35Q-252 -33 -255 0Q-252 33 -195 35L-50 43Q0 43 0 0Z" transform="rotate(-16)"/></g><g id="playerRightFoot"><path d="M0 0Q0 -43 -50 -43L-195 -35Q-252 -33 -255 0Q-252 33 -195 35L-50 43Q0 43 0 0Z" transform="rotate(22)"/></g></g>
<path id="playerPelvis" d="M-1440 -224Q-1495 -192 -1500 -114Q-1507 -41 -1462 2Q-1410 46 -1338 31Q-1278 20 -1251 -27"/>
<g id="playerBody"><path d="M-1440 -224Q-1367 -264 -1280 -239Q-1184 -210 -1090 -231Q-1025 -253 -967 -231Q-909 -211 -886 -151Q-875 -123 -882 -103 M-1338 31Q-1271 44 -1192 37Q-1114 33 -1060 72Q-1022 99 -982 78Q-932 60 -923 15"/>
<path d="M-967 -231Q-906 -251 -861 -213Q-824 -182 -800 -157Q-747 -141 -696 -117L-390 -52Q-369 -48 -350 -38 M-882 -103Q-849 -93 -812 -95Q-764 -77 -707 -65L-404 -17Q-375 -8 -349 -8"/>
<path d="M-923 15Q-900 -31 -867 -40"/>
</g>
<path id="playerRearSleeve"/><path id="playerRearFold" stroke-width="5"/>
<g id="playerBridge" transform="translate(-300 0)"><path d="M-88 -40 Q-85 -65 -61 -72 L-28 -77 L-8 -103 Q0 -112 9 -106 Q17 -101 11 -90 L-2 -67 L28 -82 Q39 -86 44 -77 Q48 -68 36 -62 L11 -49 L48 -49 Q61 -49 63 -40 Q64 -31 51 -30 L13 -29 L-8 -9 Q-2 2 10 5 L26 13 Q36 19 30 27 Q23 35 12 28 L-16 13 Q-36 24 -57 13 Q-82 1 -88 -40Z"/><path d="M-44 -52Q-23 -38 -10 -27 M-38 -21Q-22 -8 -10 -7" stroke-width="5"/></g></g>${cueLayer}<g id="playerTop" style="display:none" pointer-events="none" fill="none" stroke="#f4fbff" stroke-width="8" stroke-dasharray="27 16" stroke-linecap="round" stroke-linejoin="round" class="playerOutline">
<g id="playerGrip"><path d="M-59 -24Q-71 -15 -67 10Q-62 32 -40 35L15 31Q42 26 44 5Q45 -18 22 -28Q3 -34 -21 -28Z"/><path d="M-35 -24Q-24 -7 -34 25 M-11 -29Q0 -7 -11 29 M12 -28Q23 -9 12 25" stroke-width="5" stroke-dasharray="13 10"/></g>
<g id="playerHead"><path d="M-887 0Q-887 -73 -841 -86Q-795 -102 -744 -76Q-709 -58 -696 -24L-685 -7L-675 0L-685 7L-696 24Q-709 58 -744 76Q-795 102 -841 86Q-887 73 -887 0Z"/><path d="M-829 -91Q-810 -108 -793 -94 M-829 91Q-810 108 -793 94" stroke-width="5"/></g></g>`;}
function legPath(hip,foot){const end=[foot[0]-95,foot[1]],dx=end[0]-hip[0],dy=end[1]-hip[1],l=Math.hypot(dx,dy)||1,n=[-dy/l,dx/l],a=[hip[0]+n[0]*52,hip[1]+n[1]*52],b=[end[0]+n[0]*31,end[1]+n[1]*31],c=[end[0]-n[0]*31,end[1]-n[1]*31],d=[hip[0]-n[0]*52,hip[1]-n[1]*52];return 'M'+a.join(' ')+'Q'+(a[0]+b[0])/2+' '+(a[1]+b[1])/2+' '+b.join(' ')+'L'+c.join(' ')+'Q'+(c[0]+d[0])/2+' '+(c[1]+d[1])/2+' '+d.join(' ')+'Z';}
export function drawPlayer(root,shot,visible,scale){const figure=root.querySelector('#playerFigure'),top=root.querySelector('#playerTop'),wood=root.querySelector('#cueWood');for(const el of [figure,top])el.style.display=shot&&visible?'':'none';if(!shot||!visible){wood.removeAttribute('clip-path');return;}const c=cueVisibility(shot,scale);wood.setAttribute('clip-path','url(#athleteCueClip)');for(const [id,x,w] of [['cueRearVisible',c.rearX,c.rearWidth],['cueFrontVisible',c.frontX,c.frontWidth]]){const el=root.querySelector('#'+id);el.setAttribute('x',x);el.setAttribute('width',w);}const p=handPose(shot,scale),pose=stancePose(shot,scale),paths=athleteGripPaths(p.gripX),transform='translate('+shot.ox+' '+shot.oy+') rotate('+shot.angle+') scale('+scale+')';for(const el of [figure,top])el.setAttribute('transform',transform);root.querySelector('#playerBridge').setAttribute('transform','translate('+p.bridgeX+' 0)');root.querySelector('#playerGrip').setAttribute('transform','translate('+p.gripX+' 0)');root.querySelector('#playerRearSleeve').setAttribute('d',paths.sleeve);root.querySelector('#playerRearFold').setAttribute('d',paths.fold);for(const [side,foot,hip] of [['Left',pose.left,[-1390,-189]],['Right',pose.right,[-1410,-35]]]){root.querySelector('#player'+side+'Leg').setAttribute('d',legPath(hip,foot));root.querySelector('#player'+side+'Foot').setAttribute('transform','translate('+foot.join(' ')+')');}}
