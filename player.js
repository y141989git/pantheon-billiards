// Dimensions in millimetres; projected right-handed stance, not a 3D body model.
// The shoes are placed outside the outer frame of the table, with clearance.
export const stanceDimensions=Object.freeze({headLength:190,headWidth:150,shoulderWidth:360,shoeLength:255,shoeWidth:100,bridge:300,grip:1250});
export function stancePose(shot,scale){
 const a=shot.angle*Math.PI/180,n=[Math.cos(a),Math.sin(a)],p=[-n[1],n[0]],o=[shot.ox,shot.oy];
 const world=(x,y)=>[o[0]+scale*(n[0]*x+p[0]*y),o[1]+scale*(n[1]*x+p[1]*y)];
 // A conservative bounding circle for each entire shoe. Backward ray leaves the enlarged frame.
 const margin=28,rect=[12-margin,13-margin,776+margin,435+margin];
 const clear=(x,y)=>{let q=world(x,y);if(q[0]<rect[0]||q[0]>rect[2]||q[1]<rect[1]||q[1]>rect[3])return [x,y];const candidates=[];for(let i=0;i<2;i++){const v=-n[i]*scale;if(Math.abs(v)>1e-9)candidates.push(((v>0?rect[i+2]:rect[i])-q[i])/v);}return [x-Math.min(...candidates.filter(v=>v>=0))-8,y];};
 const left=clear(-1510,-510),right=clear(-1740,-100);
 return {left,right,leftWorld:world(...left),rightWorld:world(...right),gripX:-stanceDimensions.grip-shot.gap/scale,world};
}
export function playerMarkup(){return `<g id="playerFigure" style="display:none" pointer-events="none" fill="none" stroke="#f4fbff" stroke-width="9" stroke-dasharray="27 19" stroke-linecap="round" stroke-linejoin="round" opacity=".94" class="playerSchematic">
<g id="playerLegs"><path id="playerLeftLeg" d="M-1120 -280L-1350 -400L-1510 -510"/><path id="playerRightLeg" d="M-1170 -90L-1450 -90L-1740 -100"/><g id="playerLeftFoot"><path d="M-125 -43 Q-143 0 -125 43L72 48Q132 38 132 0Q132 -38 72 -48Z" transform="rotate(16)"/></g><g id="playerRightFoot"><path d="M-125 -43 Q-143 0 -125 43L72 48Q132 38 132 0Q132 -38 72 -48Z" transform="rotate(-18)"/></g></g>
<g id="playerBody"><path d="M-860 -360Q-1000 -390 -1120 -315L-1200 -185L-1170 -75Q-1040 12 -920 0L-860 -360Z"/><path d="M-860 -360L-920 0"/><path d="M-860 -360L-575 -260L-300 0"/><circle cx="-575" cy="-260" r="26"/><path d="M-920 0L-1370 0"/><circle cx="-1370" cy="0" r="30"/><path d="M-1200 -185L-1120 -280M-1200 -185L-1170 -90"/></g>
<path id="playerForearmOutline" d="M-1370 0L-1250 0" stroke="#163a53" stroke-width="24" stroke-dasharray="none" opacity=".65"/><path id="playerForearm" d="M-1370 0L-1250 0" stroke="#f4fbff" stroke-width="13" stroke-dasharray="23 15"/><g id="playerGrip"><ellipse rx="42" ry="30" stroke-dasharray="15 10"/></g>
<g id="playerBridge"><path d="M-350 -32Q-302 -55 -260 -20L-255 30L-335 35Z M-320 -20L-240 -40 M-320 0L-230 0 M-320 20L-245 40"/></g>
<g id="playerHead"><path d="M-900 -35L-805 0"/><ellipse cx="-715" cy="0" rx="95" ry="75"/><path d="M-620 -14L-605 0L-620 14"/></g></g>`;}
export function drawPlayer(root,shot,visible,scale){const figure=root.querySelector('#playerFigure');figure.style.display=shot&&visible?'':'none';if(!shot||!visible)return;const p=stancePose(shot,scale);figure.setAttribute('transform','translate('+shot.ox+' '+shot.oy+') rotate('+shot.angle+') scale('+scale+')');const x=p.gripX,d='M-1370 0L'+x+' 0';for(const id of ['playerForearm','playerForearmOutline'])root.querySelector('#'+id).setAttribute('d',d);root.querySelector('#playerGrip').setAttribute('transform','translate('+x+' 0)');for(const [side,foot,hip] of [['Left',p.left,[-1120,-280]],['Right',p.right,[-1170,-90]]]){const knee=[(hip[0]+foot[0])/2,(hip[1]+foot[1])/2];root.querySelector('#player'+side+'Leg').setAttribute('d','M'+hip.join(' ')+'L'+knee.join(' ')+'L'+foot.join(' '));root.querySelector('#player'+side+'Foot').setAttribute('transform','translate('+foot.join(' ')+')');}}
