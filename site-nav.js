import {searchButton} from './site-search.js?v=265';
const sections=[
 ['01','Онлайн-академия','academy.html',[['Все упражнения','./#exercises'],['Упражнения из видео','./#video-exercises'],['Мои комментарии','./academy.html#yura-comments']]],
 ['02','Симулятор','./#lab',[]],
 ['03','Движок','./#engine',[['Удары мастеров','./#masters'],['Версии движка','./engine-compare.html'],['История изменений','./#find/history/release/latest']]],
 ['04','Настройки','./#settings',[]],
 ['05','Теория','./#theory',[['Методички','./#manual'],['Официальные правила','./#rules']]],
 ['06','Разборы матчей','./match-reviews.html',[]]
];
for(const wrapper of document.querySelectorAll('[data-site-nav]')){
 const toggle=document.createElement('button');
 toggle.type='button';toggle.className='onbMenuToggle';toggle.setAttribute('aria-label','Меню сайта');
 toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','onbSiteMenu');
 toggle.innerHTML='<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M4.5 6.5h15m-15 5.5h15m-15 5.5h15"/></svg>';
 const nav=document.createElement('nav');nav.id='onbSiteMenu';nav.className='onbSiteMenu';
 nav.hidden=true;nav.setAttribute('aria-label','Разделы OnBill');
 const list=document.createElement('ul');
 const link=(title,target,number=null)=>{
  const a=document.createElement('a');a.href=target;a.dataset.onbTarget=target;
  if(number){const marker=document.createElement('span');marker.className='onbMenuNumber';marker.setAttribute('aria-hidden','true');marker.textContent=number;a.append(marker);}
  a.append(title);return a;
 };
 for(const [number,title,target,children] of sections){
  const li=document.createElement('li');
  li.append(link(title,target,number));
  if(children.length){
   const nested=document.createElement('ul');
   for(const [label,destination] of children){
    const row=document.createElement('li');row.append(link(label,destination));nested.append(row);
   }
   li.append(nested);
  }
  list.append(li);
 }
 const find=searchButton('onbNavSearch');nav.append(find,list);wrapper.replaceChildren(toggle,nav);
 const mark=()=>{
  const page=location.pathname.split('/').at(-1),hash=location.hash;
  for(const a of nav.querySelectorAll('a')){
   const target=a.dataset.onbTarget;
   const active=target==='academy.html'?page==='academy.html':target==='./match-reviews.html'?page==='match-reviews.html':
    (page===''||page==='index.html')&&(target.endsWith(hash)&&!!hash||target.endsWith('#lab')&&(!hash||hash==='#pool'))||
     page==='engine-compare.html'&&target.endsWith('#engine')||page==='french-jaw-exercise.html'&&target.endsWith('#manual');
   if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
 };
 const show=(open,focus=false)=>{
  toggle.setAttribute('aria-expanded',String(open));nav.hidden=!open;
  if(open)mark();if(focus)(open?find:toggle).focus({preventScroll:true});
 };
 toggle.addEventListener('click',()=>show(nav.hidden,nav.hidden));
 wrapper.addEventListener('onbill:open-site-menu',()=>{toggle.scrollIntoView({block:'nearest'});show(true,true);});
 toggle.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();show(true,true);}
 });
 nav.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  const items=Array.from(nav.querySelectorAll('button,a')),i=items.indexOf(document.activeElement);
  if(i<0||!items.length)return;
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
  items[next].focus({preventScroll:true});
  items[next].scrollIntoView({block:'nearest'});
 });
 nav.addEventListener('click',e=>{if(e.target.closest('a'))show(false)});
 document.addEventListener('pointerdown',e=>{if(!nav.hidden&&!wrapper.contains(e.target))show(false)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){e.preventDefault();e.stopImmediatePropagation();show(false,true);}},true);
 window.addEventListener('hashchange',mark);mark();
}

for(const slot of document.querySelectorAll('[data-site-search-slot]'))slot.replaceWith(searchButton('onbSearchButton','icon'));

function resumeParentMenu(){
 if(document.querySelector('#academy-simulator:not([hidden])'))return;
 try{
  if(sessionStorage.getItem('onbill-open-site-menu')!=='1')return;
  sessionStorage.removeItem('onbill-open-site-menu');
 }catch(_){return;}
 document.querySelector('[data-site-nav]')?.dispatchEvent(new Event('onbill:open-site-menu'));
}
window.addEventListener('pageshow',resumeParentMenu);
const academySimulator=document.getElementById('academy-simulator');
if(academySimulator)new MutationObserver(resumeParentMenu).observe(academySimulator,{attributes:true,attributeFilter:['hidden']});
