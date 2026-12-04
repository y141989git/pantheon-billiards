const tracks = Object.freeze([
  {id:'bar', title:'Бильярд в баре', file:'after-the-break-lofi.mp3'},
  {id:'beach', title:'Бильярд на пляже', file:'billiards-beach-lofi.mp3'},
  {id:'tournament', title:'Бильярд на соревнованиях', file:'billiards-tournament-lofi.mp3'}
]);
const effects = Object.freeze([
  ['cue','Удар кия'],
  ['ball','Соударение шаров'],
  ['rail','Удар о борт'],
  ['iron','Луза: под железо'],
  ['pocket','Луза: обычное падение']
]);
const storageKey = 'onbill-lab-audio-v1';
const asset = file => new URL('./assets/'+file,import.meta.url).href;
const applauseFile = 'pocket-applause.mp3';
const playLabels = {
  paused: ['▶︎','Включить музыку','Включить'],
  loading: ['…','Отменить загрузку музыки','Отменить'],
  playing: ['Ⅱ','Поставить музыку на паузу','Пауза'],
  error: ['↻','Повторить воспроизведение','Повторить']
};

export function mountLabMusic(panel,{getEffects,setEffects,onPreview,extras} = {}){
  const doc = panel.ownerDocument, win=doc.defaultView;
  const buttons = [...panel.querySelectorAll('[data-lab-music]')];
  let settings = {track:tracks[0].id,volume:20,applause:false};
  try{
    const saved=JSON.parse(win.localStorage.getItem(storageKey));
    if(saved && tracks.some(track=>track.id===saved.track))settings.track=saved.track;
    if(saved && Number.isFinite(saved.volume))settings.volume=Math.round(Math.max(0,Math.min(100,saved.volume)));
    if(saved?.applause===true)settings.applause=true;
  }catch(_){}
  let music, applause, state='paused', request=0, opener=null, localEffects=true;
  const dialog=doc.createElement('dialog');
  dialog.id='labSoundPanel';
  dialog.className='labSoundPanel';
  dialog.setAttribute('aria-labelledby','labSoundPanelTitle');
  dialog.innerHTML=`
    <div class="labSoundHead">
      <h2 id="labSoundPanelTitle">Звуки</h2>
      <button class="labSoundClose" type="button" aria-label="Закрыть звуки" title="Закрыть звуки">×</button>
    </div>
    <div class="labSoundBody">
      <section class="labSoundPlayer" aria-labelledby="labSoundPlayerTitle">
        <h3 id="labSoundPlayerTitle">Музыка</h3>
        <div class="labSoundPlayRow">
          <button type="button" id="labMusicPlay" aria-label="Включить музыку"><span aria-hidden="true">▶︎</span><span>Включить</span></button>
          <label for="labMusicTrack">Трек<select id="labMusicTrack">${tracks.map(track=>`<option value="${track.id}">${track.title}</option>`).join('')}</select></label>
        </div>
        <label class="labSoundVolume" for="labMusicVolume">
          <span>Громкость музыки</span><output id="labMusicVolumeValue" for="labMusicVolume"></output>
          <input type="range" id="labMusicVolume" min="0" max="100" step="1">
        </label>
        <p id="labSoundPlaybackStatus" class="labSoundPlaybackStatus" role="status" hidden></p>
      </section>
      <section class="labSoundEffects" aria-labelledby="labSoundEffectsTitle">
        <h3 id="labSoundEffectsTitle">Звуки стола</h3>
        <div class="labSoundOptions">
          <label for="labSoundEffectsEnabled"><input type="checkbox" id="labSoundEffectsEnabled"> Эффекты игры</label>
          <label for="labSoundApplause"><input type="checkbox" id="labSoundApplause" aria-describedby="labSoundApplauseHelp"> Аплодисменты при удачном ударе</label>
        </div>
        <p id="labSoundApplauseHelp" class="labSoundHint">Для аплодисментов должны быть включены эффекты игры.</p>
        <div class="labSoundPreviews" aria-label="Прослушать эффекты">
          ${effects.map(([id,text])=>`<button type="button" data-lab-sound-preview="${id}" aria-label="Прослушать: ${text}" title="Прослушать: ${text}"><span aria-hidden="true">▶︎</span> ${text}</button>`).join('')}
        </div>
      </section>
      <div class="labSoundExtras" hidden></div>
    </div>`;
  panel.append(dialog);
  const closeButton=dialog.querySelector('.labSoundClose');
  const player=dialog.querySelector('#labMusicPlay');
  const trackSelect=dialog.querySelector('#labMusicTrack');
  const volume=dialog.querySelector('#labMusicVolume');
  const volumeValue=dialog.querySelector('#labMusicVolumeValue');
  const status=dialog.querySelector('#labSoundPlaybackStatus');
  const effectsToggle=dialog.querySelector('#labSoundEffectsEnabled');
  const applauseToggle=dialog.querySelector('#labSoundApplause');
  trackSelect.value=settings.track;
  applauseToggle.checked=settings.applause;
  function saveSettings(){try{win.localStorage.setItem(storageKey,JSON.stringify(settings));}catch(_){}}
  function syncOptions(){
    effectsToggle.checked=getEffects ? !!getEffects() : localEffects;
    applauseToggle.disabled=!effectsToggle.checked;
    applauseToggle.checked=settings.applause;
    if(!effectsToggle.checked)stopApplause();
  }
  function syncVolume(){
    volume.value=String(settings.volume);
    volumeValue.value=`${settings.volume}%`;
    volume.setAttribute('aria-valuetext',`${settings.volume} процентов`);
    if(music)music.volume=settings.volume/100;
  }
  function render(next, message=''){
    state=next;
    const [icon,label,text]=playLabels[next];
    player.firstElementChild.textContent=icon;
    player.lastElementChild.textContent=text;
    player.setAttribute('aria-label',label);
    player.title=label;
    for(const button of buttons)button.dataset.musicState=next;
    status.textContent=message;
    status.hidden=!message;
  }
  function pause(announce=false){
    ++request;
    render('paused', announce?'Музыка на паузе.':'');
    music?.pause();
  }
  function failed(current){
    if(current!==request)return;
    ++request;
    music?.pause();
    render('error','Не удалось включить музыку. Попробуйте ещё раз.');
  }
  function stopApplause(){
    if(!applause)return;
    applause.pause();
    applause.remove();
    applause=null;
  }
  function makeMusic(track){
    const audio=doc.createElement('audio');
    audio.dataset.labSoundtrack='';
    audio.loop=true;
    audio.preload='none';
    audio.hidden=true;
    audio.volume=settings.volume/100;
    audio.src=asset(track.file);
    audio.addEventListener('error',()=>{
      if(audio===music && (state==='playing'||state==='loading'))failed(request);
    });
    audio.addEventListener('pause',()=>{
      if(audio===music && audio.paused && state==='playing')pause();
    });
    panel.append(audio);
    return audio;
  }
  function play(){
    if(panel.hidden)return;
    const track=tracks.find(item=>item.id===settings.track)??tracks[0];
    const current=++request;
    if(!music || music.src!==asset(track.file) || music.error){
      music?.pause();
      music?.remove();
      music=makeMusic(track);
    }
    const audio=music;
    render('loading');
    try{
      Promise.resolve(audio.play()).then(()=>{
        if(current===request && !panel.hidden)render('playing',`Играет «${track.title}».`);
      },()=>failed(current));
    }catch(_){failed(current);}
  }
  function applaud(){
    if(panel.hidden || !settings.applause || (getEffects ? !getEffects() : !localEffects))return false;
    if(applause && !applause.paused && !applause.ended)return false;
    stopApplause();
    const audio=doc.createElement('audio');
    audio.hidden=true;
    audio.dataset.labApplause='';
    audio.preload='none';
    audio.volume=.42;
    audio.src=asset(applauseFile);
    applause=audio;
    panel.append(audio);
    const clean=()=>{if(applause===audio)stopApplause();};
    audio.addEventListener('ended',clean,{once:true});
    audio.addEventListener('error',clean,{once:true});
    try{
      Promise.resolve(audio.play()).catch(clean);
      return true;
    }catch(_){clean();return false;}
  }
  function open(source){
    if(panel.hidden || dialog.open)return;
    opener=source?.focus ? source : doc.activeElement;
    syncOptions();
    dialog.showModal();
    for(const button of buttons)button.setAttribute('aria-expanded','true');
    closeButton.focus({preventScroll:true});
  }
  function appendExtras(element){
    if(element?.nodeType!==1)return;
    const slot=dialog.querySelector('.labSoundExtras');
    slot.append(element);
    slot.hidden=false;
  }
  function close(){
    if(dialog.open)dialog.close();
    for(const button of buttons)button.setAttribute('aria-expanded','false');
  }
  for(const button of buttons){
    button.innerHTML='<span aria-hidden="true">♫</span><span aria-hidden="true" class="labSoundTriggerLabel">Звуки</span>';
    button.title='Звуки';
    button.setAttribute('aria-label','Звуки');
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls',dialog.id);
    button.setAttribute('aria-expanded','false');
    button.addEventListener('click',()=>open(button));
  }
  closeButton.addEventListener('click',close);
  dialog.addEventListener('close',()=>{
    for(const button of buttons)button.setAttribute('aria-expanded','false');
    if(!panel.hidden&&opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});
    opener=null;
  });
  // Leave native control behavior and Escape intact; don't send arrows or
  // activation keys to document-level gameplay handlers.
  for(const keyEvent of ['keydown','keyup'])dialog.addEventListener(keyEvent,event=>event.stopPropagation());
  player.addEventListener('click',()=>state==='playing'||state==='loading'?pause(true):play());
  trackSelect.addEventListener('change',()=>{
    if(!tracks.some(track=>track.id===trackSelect.value))return;
    const resume=state==='playing'||state==='loading';
    settings.track=trackSelect.value;
    saveSettings();
    if(resume)play();
    else {
      ++request;
      music?.pause();
      music?.remove();
      music=null;
      render('paused');
    }
  });
  volume.addEventListener('input',()=>{
    settings.volume=volume.valueAsNumber;
    syncVolume();
    saveSettings();
  });
  effectsToggle.addEventListener('change',()=>{
    if(setEffects)setEffects(effectsToggle.checked);
    else localEffects=effectsToggle.checked;
    syncOptions();
  });
  applauseToggle.addEventListener('change',()=>{
    settings.applause=applauseToggle.checked;
    if(!settings.applause)stopApplause();
    saveSettings();
  });
  for(const button of dialog.querySelectorAll('[data-lab-sound-preview]')){
    button.addEventListener('click',()=>{
      onPreview?.(button.dataset.labSoundPreview);
      syncOptions();
    });
  }
  function leave(){
    close();
    pause();
    stopApplause();
  }
  new win.MutationObserver(()=>{if(panel.hidden)leave();}).observe(panel,{attributes:true,attributeFilter:['hidden']});
  win.addEventListener('pagehide',leave);
  syncVolume();
  syncOptions();
  render('paused');
  appendExtras(extras);
  return {applaud,close,open,appendExtras};
}
