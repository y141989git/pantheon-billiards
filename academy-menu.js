const button=document.getElementById('academyMenuToggle');
const menu=document.getElementById('academyMenu');
if(button&&menu){
 const area=button.parentElement,links=Array.from(menu.querySelectorAll('a'));
 const current=()=>{
  const hash=location.hash==='#lesson'?'#masters-training':location.hash;
  for(const a of links){
   if(a.hash===hash)a.setAttribute('aria-current','location');
   else a.removeAttribute('aria-current');
  }
 };
 function show(open,{focus=false}={}){
  if(open){
   const other=document.querySelector('[data-site-nav] .onbMenuToggle[aria-expanded="true"]');
   other?.click();
   current();
  }
  menu.hidden=!open;button.setAttribute('aria-expanded',String(open));
  if(focus)(open?(links.find(a=>a.hasAttribute('aria-current'))??links[0]):button)?.focus({preventScroll:true});
 }
 button.addEventListener('click',()=>show(menu.hidden,{focus:menu.hidden}));
 menu.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  show(false);
  const target=document.getElementById(decodeURIComponent(link.hash.slice(1))),heading=target?.querySelector('h2,h3')??target;
  if(heading){
   if(!heading.hasAttribute('tabindex'))heading.tabIndex=-1;
   heading.focus({preventScroll:true});
  }
 });
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!area.contains(e.target))show(false);},true);
 document.addEventListener('focusin',e=>{if(!menu.hidden&&!area.contains(e.target))show(false);});
 document.addEventListener('keydown',e=>{
  if(menu.hidden)return;
  if(e.key==='Escape'){
   e.preventDefault();e.stopImmediatePropagation();show(false,{focus:true});return;
  }
  if(!area.contains(e.target)||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();
  const i=links.indexOf(document.activeElement);
  const j=e.key==='Home'?0:e.key==='End'?links.length-1:e.key==='ArrowDown'?(i+1)%links.length:(i+links.length-1)%links.length;
  links[j]?.focus({preventScroll:true});
 },true);
 window.addEventListener('hashchange',current);
}
