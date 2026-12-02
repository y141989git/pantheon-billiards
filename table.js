import {playerMarkup} from './player.js?v=013';
// SVG coordinates remain compatible with v1.0 exercise files.
export const equipment=Object.freeze({tableLength:3500,tableWidth:1750,ballDiameter:68,ballRadius:34,cueLength:1550,cueTipDiameter:12.5,cueButtDiameter:28,cornerPocket:72,middlePocket:82,cornerJawRadius:5,middleJawRadius:11});
export const field=Object.freeze({x:52,y:53,w:684,h:342});
export const scale=field.w/equipment.tableLength;
export const ballRadius=equipment.ballRadius*scale;
export const cueLength=equipment.cueLength*scale;
export function cueMarkup(){const L=equipment.cueLength,tip=equipment.cueTipDiameter/2,butt=equipment.cueButtDiameter/2;const w=x=>tip+(butt-tip)*(-x/L);const clip=(a,b)=>'M'+a+' '+(-w(a))+'L'+b+' '+(-w(b))+'L'+b+' '+w(b)+'L'+a+' '+w(a)+'Z';return `<g id="stick" style="display:none" pointer-events="none"><g transform="scale(${scale})"><path d="${clip(-L,0)}" fill="#d7ac72" stroke="#81542e" stroke-width="1.5"/><path d="${clip(-L,-970)}" fill="#573426"/>${[0,1,2,3,4].map(i=>{const a=-1430+i*105,b=a+235;return `<path d="M${a} ${-w(a)} L${b} 0 L${a} ${w(a)} L${a+45} 0Z" fill="${i%2?'#9c623b':'#eac58e'}" stroke="#583624" stroke-width=".8"/>`;}).join('')}<path d="${clip(-L,-L+19)}" fill="#312b27"/><path d="${clip(-L+19,-L+25)}" fill="#e8d3a0"/><path d="${clip(-25,-4)}" fill="#f4e9d6"/><path d="${clip(-4,0)}" fill="#7aafc3"/></g></g>`;}
export const cornerGap=equipment.cornerPocket*scale;
export const middleGap=equipment.middlePocket*scale;
export const cornerOffset=cornerGap/Math.SQRT2;
export const cornerTips=[[cornerOffset,0],[0,cornerOffset]];
export const middleTips=[[-middleGap/2,0],[middleGap/2,0]];
export function tableMarkup(keys){
const {x,y,w,h}=field,X=x+w,Y=y+h,C=x+w/2,a=cornerOffset,m=middleGap/2,r=equipment.cornerJawRadius*scale,rm=equipment.middleJawRadius*scale;
const defs=`<defs><linearGradient id="wood" x2="0.8" y2="1"><stop stop-color="#88542c"/><stop offset="1" stop-color="#422417"/></linearGradient><linearGradient id="cloth" x2=".3" y2="1"><stop stop-color="#167cae"/><stop offset="1" stop-color="#075582"/></linearGradient><linearGradient id="rubber" x2="0" y2="1"><stop stop-color="#085075"/><stop offset="1" stop-color="#0e6c95"/></linearGradient><radialGradient id="white" cx=".32" cy=".25"><stop stop-color="#fff"/><stop offset=".65" stop-color="#eee9d9"/><stop offset="1" stop-color="#aaa99a"/></radialGradient><radialGradient id="yellow" cx=".32" cy=".25"><stop stop-color="#fff5a9"/><stop offset=".6" stop-color="#efbd43"/><stop offset="1" stop-color="#b58a25"/></radialGradient><marker id="arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#dcf8ba"/></marker></defs>`;
const corner=`<path d="M ${a} 0 L 3 -13 Q -4 -22 -13 -18 Q -22 -13 -18 -4 L -13 3 L 0 ${a} Q -3 -3 ${a} 0Z" fill="#071b22"/><path d="M 3 -13 Q -4 -22 -13 -18 Q -22 -13 -18 -4 L -13 3" fill="none" stroke="#cda75c" stroke-width="2.1" stroke-linecap="round"/><path d="M ${a} 0 Q ${a-1} -1 ${a-2} -4 M 0 ${a} Q -1 ${a-1} -4 ${a-2}" fill="none" stroke="#082f43" stroke-width=".7"/>`;
const middle=`<path d="M ${-m} 0 L ${-m-4} -11 Q ${-m-5} -22 0 -22 Q ${m+5} -22 ${m+4} -11 L ${m} 0 Z" fill="#071b22"/><path d="M ${-m-4} -11 Q ${-m-5} -22 0 -22 Q ${m+5} -22 ${m+4} -11" fill="none" stroke="#cda75c" stroke-width="2.1" stroke-linecap="round"/>`;
const longRails=`<path d="M ${x+a} ${y} H ${C-m} Q ${C-m-rm} ${y-1} ${C-m-2} ${y-3} L ${C-m-7} ${y-14} H ${x+4} L ${x+a-r} ${y-3} Q ${x+a} ${y-1} ${x+a} ${y} Z M ${C+m} ${y} H ${X-a} Q ${X-a} ${y-1} ${X-a+r} ${y-3} L ${X-4} ${y-14} H ${C+m+7} L ${C+m+2} ${y-3} Q ${C+m+rm} ${y-1} ${C+m} ${y} Z" fill="url(#rubber)" stroke="#073c57" stroke-width=".7"/>`;
const shortRail=`<path d="M ${x} ${y+a} V ${Y-a} Q ${x-1} ${Y-a} ${x-3} ${Y-a+r} L ${x-14} ${Y-4} V ${y+4} L ${x-3} ${y+a-r} Q ${x-1} ${y+a} ${x} ${y+a} Z" fill="url(#rubber)" stroke="#073c57" stroke-width=".7"/>`;
return defs+`<rect x="12" y="13" width="764" height="422" rx="28" fill="url(#wood)"/><rect x="24" y="25" width="740" height="398" rx="20" fill="none" stroke="#aa773c" stroke-width="2"/><rect x="35" y="36" width="718" height="376" rx="12" fill="#093e59"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cloth)"/><path d="M223 53V395 M394 53V395 M565 53V395 M52 224H736" stroke="#c3e6ee" opacity=".21" stroke-width="1.5"/>`
+[[x,y,1,1],[X,y,-1,1],[x,Y,1,-1],[X,Y,-1,-1]].map(([px,py,sx,sy])=>`<g transform="translate(${px} ${py}) scale(${sx} ${sy})">${corner}</g>`).join('')
+`<g transform="translate(${C} ${y})">${middle}</g><g transform="translate(${C} ${Y}) scale(1 -1)">${middle}</g>`+longRails+`<g transform="translate(0 ${y+Y}) scale(1 -1)">${longRails}</g>`+shortRail+`<g transform="translate(${x+X} 0) scale(-1 1)">${shortRail}</g>`
+[1,2,3,5,6,7].flatMap(i=>[28,420].map(py=>`<circle cx="${x+w*i/8}" cy="${py}" r="2.7" fill="#e1cfb1"/>`)).join('')+[1,2,3].flatMap(i=>[26,762].map(px=>`<circle cx="${px}" cy="${y+h*i/4}" r="2.7" fill="#e1cfb1"/>`)).join('')
+`<rect id="zone" fill="#b3df79" fill-opacity=".2" stroke="#def5a9" stroke-dasharray="5 4"/><polyline id="path" stroke="#dcf8ba" opacity=".65" stroke-width="2" stroke-dasharray="7 6" fill="none" marker-end="url(#arrow)"/>`
+cueMarkup()
+playerMarkup()
+keys.map((k,i)=>`<g id="${k}" data-ball="${k}"><circle r="15" fill="transparent"/><circle r="${ballRadius}" fill="url(#${i?'white':'yellow'})"/>${i?`<text y="${i===1?-16:24}" fill="#e4f2ff" font-size="18" text-anchor="middle">${i}</text>`:''}</g>`).join('');
}