// The phone entrance uses the same click as the regular fullscreen button.
// Keep the trusted click synchronous so native fullscreen can lock orientation.
export function mountMobileEntry(root=document){
 const intro=root.querySelector('#labIntro'),full=root.querySelector('#labFullscreen'),table=root.querySelector('#labTable');
 if(!intro||!full||!table||intro.querySelector('.onbillMobileEntry'))return;
 const make=(tag,cls,text)=>{
  const node=root.createElement(tag);node.className=cls;
  if(text)node.textContent=text;
  return node;
 };
 const actions=make('div','onbillMobileEntry'),windowed=make('button','onbillWindowedEntry','Открыть симулятор');
 const explanation=make('small','onbillLandscapeHint','Экспериментальный режим. Нажмите ×, чтобы вернуться к обычной странице.');
 explanation.id='onbillLandscapeHint';
 windowed.type='button';windowed.title='Открыть стол без перехода в полноэкранный режим';
 const desktop=full.querySelector('span'),mobile=make('span','onbillLandscapeLabel','Горизонтальный режим');
 desktop.classList.add('onbillDesktopFullscreenLabel');
 full.after(actions);actions.append(full,windowed,explanation);full.append(mobile);
 const touch=matchMedia('(pointer:coarse) and (max-width:720px), (pointer:coarse) and (max-height:550px) and (max-width:1000px)');
 const standardLabel=full.getAttribute('aria-label'),standardTitle=full.title;
 function adapt(){
  actions.classList.toggle('onbillPhoneEntry',touch.matches);
  full.setAttribute('aria-label',touch.matches?'Горизонтальный режим симулятора':standardLabel);
  full.title=touch.matches?'Открыть симулятор горизонтально':standardTitle;
  if(touch.matches)full.setAttribute('aria-describedby',explanation.id);
  else full.removeAttribute('aria-describedby');
 }
 touch.addEventListener('change',adapt);adapt();
 windowed.onclick=()=>{
  table.scrollIntoView({block:'start',inline:'nearest'});
  table.focus({preventScroll:true});
 };
}
