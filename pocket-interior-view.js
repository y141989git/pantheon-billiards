const svgNS='http://www.w3.org/2000/svg';

// A single replay lens follows one ball, not every event in the same mouth.
// During approach/wait there is no resolved contact or capture to display.
export function pocketInteriorEvents(events,focus,time){
 const {id,pocket,kind}=focus??{};
 if(!id||!pocket||!Number.isFinite(time)||!['jaw','hang','pocket'].includes(kind))return {contact:null,pot:null};
 const relevant=e=>e.pocket===pocket&&e.ids?.[0]===id&&Number.isFinite(e.time)&&e.time<=time;
 const pot=kind==='pocket'?events.findLast(e=>e.kind==='pocket'&&relevant(e))??null:null;
 const contacts=pot?.overflight?.contacts;
 const contact=events.findLast(e=>relevant(e)&&e.contactPoint&&(
  pot?(Array.isArray(contacts)?contacts.some(q=>q.kind===e.kind&&q.surface===e.surface&&q.time===e.time):e.time===pot.time):
  e.kind==='jaw'&&(!Number.isFinite(focus.time)||e.time>=focus.time-.85)
 ))??null;
 return {contact,pot};
}

// The lens already renders the same clothed board and round cup as the main
// board. Only a contact glint goes here, never a competing polygon or wall.
export function mountInteriorPaint(board){
 const flash=document.createElementNS(svgNS,'circle');
 for(const [key,value] of Object.entries({r:1.55,fill:'#ffe7a4',stroke:'#fff8df','stroke-width':.45,
  opacity:0,'pointer-events':'none','aria-hidden':'true','data-pocket-interior-contact-glint':''}))flash.setAttribute(key,value);
 board.querySelector('[data-ball]')?.before(flash);
 return {paint(point,age){
  const show=point&&age>=0&&age<.08;
  flash.setAttribute('opacity',show?1-age/.08:0);
  if(show){flash.setAttribute('cx',point[0]);flash.setAttribute('cy',point[1]);}
 }};
}
