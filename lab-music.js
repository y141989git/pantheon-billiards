import {createPersonalMusicBank,isPersonalTrack,personalMusicAccept} from './lab-personal-music.js';

const tracks = Object.freeze([
  {id:'bar', title:'Бильярд в баре', file:'after-the-break-lofi.mp3'},
  {id:'beach', title:'Бильярд на пляже', file:'billiards-beach-lofi.mp3'},
  {id:'tournament', title:'Бильярд на соревнованиях', file:'billiards-tournament-lofi.mp3'},
  {id:'midnight-chalk', title:'Мел после полуночи · лоуфай-джаз', file:'onbill-midnight-chalk.mp3'},
  {id:'blue-velvet', title:'Синий бархат · смуз-джаз', file:'onbill-blue-velvet.mp3'}
]);
const effects = Object.freeze([
  ['cue','Удар кия'],
  ['softBall','Соударение: тихое'],
  ['hardBall','Соударение: сильное'],
  ['rail','Удар о борт'],
  ['iron','Луза: под железо, сильный'],
  ['ironSoft','Луза: под железо, тихий'],
  ['pocket','Луза: обычное падение']
]);
const storageKey = 'onbill-lab-audio-v1';
const personalTrackKey = 'onbill-lab-personal-track-v1';
const asset = file => new URL('./assets/'+file,import.meta.url).href;
const crowdPool={snap:['owner-snaps-full-01.mp3','owner-snaps-full-02.mp3','owner-snaps-full-03.mp3','owner-snaps-full-04.mp3'],clap:['owner-claps-full-01.mp3','owner-claps-full-02.mp3']};
const crowdFallback={snap:'pocket-snaps-five.mp3',clap:'pocket-applause.mp3'};
const localCrowd=file=>asset('owner-reactions/'+file);
const playLabels = {
  paused: ['▶︎','Включить музыку','Включить'],
  loading: ['…','Отменить загрузку музыки','Отменить'],
  playing: ['Ⅱ','Поставить музыку на паузу','Пауза'],
  error: ['↻','Повторить воспроизведение','Повторить']
};

export function mountLabMusic(panel,{getEffects,setEffects,onPreview,extras} = {}){
  const doc = panel.ownerDocument, win=doc.defaultView;
  const buttons = [...panel.querySelectorAll('[data-lab-music]')];
  let settings = {track:tracks[0].id,volume:20,applause:true};
  try{
    const saved=JSON.parse(win.localStorage.getItem(storageKey));
    if(saved && tracks.some(track=>track.id===saved.track))settings.track=saved.track;
    if(saved && Number.isFinite(saved.volume))settings.volume=Math.round(Math.max(0,Math.min(100,saved.volume)));
    if(typeof saved?.applause==='boolean')settings.applause=saved.applause;
  }catch(_){}
  let personalTrack=null;
  try{const id=win.localStorage.getItem(personalTrackKey);if(isPersonalTrack(id))personalTrack=id;}catch(_){}
  let music, musicObjectUrl, applause, applauseTimer=0, crowdQueue=[], state='paused', request=0, opener=null, localEffects=true;
  const crowdClips={snap:[],clap:[]},crowdNext={snap:0,clap:0},previewNext={snap:0,clap:0};
  // This optional private manifest is never needed by a public/default build.
  // Read once. Without it, automatic reactions use local built-in defaults.
  if(['127.0.0.1','localhost','[::1]'].includes(win.location.hostname))void win.fetch(localCrowd('index-full.json'),{cache:'no-cache'}).then(response=>response.ok?response.json():null).then(manifest=>{
    if(!manifest)return;
    for(const kind of Object.keys(crowdClips))if(Array.isArray(manifest[kind])){
      crowdClips[kind]=[...new Set(manifest[kind].filter(name=>crowdPool[kind].includes(name)))];
    }
  }).catch(()=>{});
  let personalTracks=[], bankBusy=false, bankLoaded=false, personalSelectionEdited=false;
  let indexedDb=null;try{indexedDb=win.indexedDB;}catch(_){}
  const bank=createPersonalMusicBank(indexedDb);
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
          <label for="labMusicTrack">Трек<select id="labMusicTrack"><optgroup label="OnBill">${tracks.map(track=>`<option value="${track.id}">${track.title}</option>`).join('')}</optgroup><optgroup id="labPersonalTrackChoices" label="Моя музыка" hidden></optgroup></select></label>
        </div>
        <label class="labSoundVolume" for="labMusicVolume">
          <span>Громкость музыки</span><output id="labMusicVolumeValue" for="labMusicVolume"></output>
          <input type="range" id="labMusicVolume" min="0" max="100" step="1">
        </label>
        <p id="labSoundPlaybackStatus" class="labSoundPlaybackStatus" role="status" hidden></p>
        <p class="labSoundHint labMusicQueueHint">Встроенные композиции играют по очереди. Свой выбранный трек повторяется.</p>
        <details class="labPersonalMusic">
          <summary>Моя музыка</summary>
          <p id="labPersonalMusicHelp" class="labSoundHint">Копии файлов хранятся только в этом браузере. На сервер не отправляются. Очистка данных сайта удалит эти копии. До 20 треков, 30 МБ на файл, 120 МБ всего.</p>
          <label for="labPersonalMusicFiles">Добавить музыкальные файлы</label>
          <input id="labPersonalMusicFiles" type="file" accept="${personalMusicAccept}" multiple aria-describedby="labPersonalMusicHelp">
          <p id="labPersonalMusicStatus" role="status" aria-live="polite"></p>
          <ul id="labPersonalMusicList" aria-label="Мои файлы"></ul>
        </details>
      </section>
      <section class="labSoundEffects" aria-labelledby="labSoundEffectsTitle">
        <h3 id="labSoundEffectsTitle">Звуки стола</h3>
        <div class="labSoundOptions">
          <label for="labSoundEffectsEnabled"><input type="checkbox" id="labSoundEffectsEnabled"> Эффекты игры</label>
          <label for="labSoundApplause"><input type="checkbox" id="labSoundApplause" aria-describedby="labSoundApplauseHelp"> Реакции зрителей после забития</label>
        </div>
        <p id="labSoundApplauseHelp" class="labSoundHint">Серия щелчков за каждый забитый шар, аплодисменты вместо неё за сложный удар. Реакции работают, только когда включены эффекты игры.</p>
        <div class="labSoundPreviews" aria-label="Прослушать эффекты">
          ${effects.map(([id,text])=>`<button type="button" data-lab-sound-preview="${id}" aria-label="Прослушать: ${text}" title="Прослушать: ${text}"><span aria-hidden="true">▶︎</span> ${text}</button>`).join('')}
          <button type="button" id="labSoundSnapPreview" aria-label="Прослушать щелчки пальцами"><span aria-hidden="true">▶︎</span> Щелчки пальцами</button>
          <button type="button" id="labSoundClapPreview" aria-label="Прослушать аплодисменты"><span aria-hidden="true">▶︎</span> Аплодисменты</button>
        </div>
      </section>
      <div class="labSoundExtras" hidden></div>
    </div>`;
  panel.append(dialog);
  const closeButton=dialog.querySelector('.labSoundClose');
  const player=dialog.querySelector('#labMusicPlay');
  const trackSelect=dialog.querySelector('#labMusicTrack');
  const personalChoices=dialog.querySelector('#labPersonalTrackChoices');
  const personalFiles=dialog.querySelector('#labPersonalMusicFiles');
  const personalStatus=dialog.querySelector('#labPersonalMusicStatus');
  const personalList=dialog.querySelector('#labPersonalMusicList');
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
  function stopApplause(clearQueue=true){
    if(clearQueue)crowdQueue=[];
    win.clearTimeout(applauseTimer);applauseTimer=0;
    if(!applause)return;
    applause.pause();
    applause.remove();
    applause=null;
  }
  function destroyMusic(){
    const audio=music;music=null;
    if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio.remove();}
    if(musicObjectUrl)win.URL.revokeObjectURL(musicObjectUrl);
    musicObjectUrl=null;
  }
  function selectedTrack(){
    return personalTracks.find(track=>track.id===personalTrack)??tracks.find(track=>track.id===settings.track)??tracks[0];
  }
  function selectTrack(id,resume=state==='playing'||state==='loading'){
    if(isPersonalTrack(id)){
      if(!personalTracks.some(track=>track.id===id))return;
      personalTrack=id;
    }else{
      if(!tracks.some(track=>track.id===id))return;
      personalTrack=null;settings.track=id;
    }
    personalSelectionEdited=true;
    try{if(personalTrack)win.localStorage.setItem(personalTrackKey,personalTrack);else win.localStorage.removeItem(personalTrackKey);}catch(_){}
    trackSelect.value=id;player.disabled=false;
    saveSettings();
    if(resume)play();
    else {++request;destroyMusic();render('paused');}
  }
  function personalNotice(message){personalStatus.textContent=message;}
  function emptyMessage(){return personalTracks.length?'Треков в этом браузере: '+personalTracks.length+'.':'Своих треков пока нет.';}
  function drawPersonal(){
    const opt=track=>{const el=doc.createElement('option');el.value=track.id;el.textContent=track.title;return el;};
    personalChoices.replaceChildren(...personalTracks.map(opt));
    personalChoices.hidden=!personalTracks.length;
    trackSelect.value=selectedTrack().id;
    const listed=personalTracks.map(track=>{
      const row=doc.createElement('li'), name=doc.createElement('span'), remove=doc.createElement('button');
      name.textContent=track.title;name.title=track.title;
      remove.type='button';remove.textContent='Удалить';remove.disabled=bankBusy;
      remove.setAttribute('aria-label','Удалить трек: '+track.title);
      remove.title='Убрать копию из OnBill, не удаляя оригинал';
      remove.addEventListener('click',()=>removePersonal(track));
      row.append(name,remove);
      return row;
    });
    personalList.replaceChildren(...listed);
    personalFiles.disabled=bankBusy||!bankLoaded;
    player.disabled=!bankLoaded&&isPersonalTrack(personalTrack)&&!personalSelectionEdited;
  }
  async function loadPersonal(){
    try{
      const latest=await bank.list();
      if(personalSelectionEdited)personalTrack=personalTracks.find(track=>track.id===personalTrack)?.id??null;
      personalTracks=latest;bankLoaded=true;
      if(personalTrack&&!personalTracks.some(track=>track.id===personalTrack)){
        personalTrack=null;try{win.localStorage.removeItem(personalTrackKey);}catch(_){}
      }
      drawPersonal();personalNotice(emptyMessage());
    }catch(_){
      personalSelectionEdited=true;personalTrack=null;drawPersonal();
      personalNotice('Браузер не разрешил хранить свои треки. Встроенная музыка работает.');
    }
  }
  async function removePersonal(track){
    if(bankBusy)return;
    bankBusy=true;drawPersonal();
    try{
      await bank.remove(track.id);
      personalTracks=personalTracks.filter(t=>t.id!==track.id);
      if(personalTrack===track.id)selectTrack(settings.track,false);
      personalNotice('Копия удалена. Исходный файл не изменён.');
    }catch(_){personalNotice('Не удалось удалить копию.');}
    finally{bankBusy=false;drawPersonal();}
  }
  async function importPersonal(){
    if(bankBusy)return;
    const files=[...personalFiles.files];personalFiles.value='';
    if(!files.length)return;
    bankBusy=true;drawPersonal();personalNotice('Сохраняю файлы в этом браузере…');
    try{
      const {added,errors}=await bank.add(files);
      personalTracks=await bank.list();
      const parts=[added.length?'Добавлено: '+added.length+'.':''];
      if(errors.duplicate)parts.push('Уже были в списке: '+errors.duplicate+'.');
      if(errors.format)parts.push('Неподдерживаемый формат: '+errors.format+'.');
      if(errors.size)parts.push('Больше 30 МБ: '+errors.size+'.');
      if(errors.limit)parts.push('Не поместились в лимит: '+errors.limit+'.');
      personalNotice(parts.filter(Boolean).join(' ')||emptyMessage());
    }catch(_){personalNotice('Не удалось сохранить файлы. Проверьте свободное место и доступ к хранилищу браузера.');}
    finally{bankBusy=false;drawPersonal();}
  }
  function makeMusic(track){
    const audio=doc.createElement('audio');
    audio.dataset.labSoundtrack='';
    audio.loop=isPersonalTrack(track.id);
    audio.dataset.musicTrackId=track.id;
    audio.preload='none';
    audio.hidden=true;
    audio.volume=settings.volume/100;
    if(track.audio)musicObjectUrl=win.URL.createObjectURL(track.audio);
    audio.src=musicObjectUrl??(asset(track.file)+'?v=181');
    audio.addEventListener('error',()=>{
      if(audio===music && (state==='playing'||state==='loading'))failed(request);
    });
    audio.addEventListener('pause',()=>{
      if(audio===music && audio.paused && !audio.ended && state==='playing')pause();
    });
    audio.addEventListener('ended',()=>{
      if(audio!==music||state!=='playing'||panel.hidden||isPersonalTrack(track.id))return;
      const i=tracks.findIndex(item=>item.id===track.id);
      selectTrack(tracks[(i+1)%tracks.length].id,true);
    });
    panel.append(audio);
    return audio;
  }
  function play(){
    if(panel.hidden)return;
    const track=selectedTrack();
    if(player.disabled)return;
    const current=++request;
    if(!music||music.dataset.musicTrackId!==track.id||music.error){
      destroyMusic();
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
  function canPlayReaction(kind,preview){
    return Object.hasOwn(crowdFallback,kind)&&!panel.hidden&&(preview||settings.applause&&(getEffects?getEffects():localEffects));
  }
  function advanceCrowd(gap=0){
    // A clip whose play() promise is pending still owns the player.
    if(applauseTimer||applause)return;
    while(crowdQueue.length){
      const {kind,preview,readyAt}=crowdQueue.shift();
      if(!canPlayReaction(kind,preview))continue;
      const delay=Math.max(gap,readyAt-win.performance.now());
      if(delay>0){
        applauseTimer=win.setTimeout(()=>{
          applauseTimer=0;
          if(canPlayReaction(kind,preview))playCrowdClip(kind,preview);
          else advanceCrowd();
        },delay);
      }else playCrowdClip(kind,preview);
      return;
    }
  }
  function applaud(preview=false,delay=0,kind='snap'){
    if(!canPlayReaction(kind,preview))return false;
    crowdQueue.push({kind,preview,readyAt:win.performance.now()+Math.max(0,delay)});
    advanceCrowd();
    return true;
  }
  function queueReaction(kind,delay=0){
    return applaud(false,delay,kind);
  }
  function playCrowdClip(kind,preview,forceFallback=false){
    const audio=doc.createElement('audio');
    const order=preview?previewNext:crowdNext,files=crowdClips[kind];
    const chosen=forceFallback||!files.length?null:files[order[kind]++%files.length];
    audio.hidden=true;
    audio.dataset.labApplause='';
    audio.dataset.crowdReaction=kind;
    audio.preload='none';
    audio.volume=chosen ? .47 : .37;
    audio.src=chosen?localCrowd(chosen):asset(crowdFallback[kind]);
    applause=audio;
    panel.append(audio);
    const clean=(next=true)=>{if(applause!==audio)return;stopApplause(false);if(next)advanceCrowd(50);};
    audio.addEventListener('ended',()=>clean(),{once:true});
    audio.addEventListener('error',()=>{
      if(applause!==audio)return;
      if(chosen){
        crowdClips[kind]=files.filter(file=>file!==chosen);
        clean(false);playCrowdClip(kind,preview,true);
      }else clean();
    },{once:true});
    try{
      Promise.resolve(audio.play()).catch(()=>{if(!audio.error)clean();});
      return true;
    }catch(_){clean();return false;}
  }
  const visible=node=>node?.isConnected&&node.getClientRects().length&&node.getBoundingClientRect().width>0;
  function positionSoundPanel(){
    const anchor=visible(opener)?opener:buttons.find(visible);
    if(!anchor)return;
    const rect=anchor.getBoundingClientRect(),rail=panel.querySelector('#labGameTools')?.getBoundingClientRect();
    const vw=win.innerWidth,vh=win.innerHeight,gap=vw<600?14:8;
    const width=Math.min(vw-gap*2,rail?.width>=190&&rail.width<=470?Math.max(284,Math.min(402,rail.width)):350);
    const right=rail?.right>=vw*.65&&rail?.width<=470?Math.max(rect.right,Math.min(vw-gap,rail.right)):rect.right;
    const left=Math.max(gap,Math.min(vw-width-gap,right-width));
    const below=vh-rect.bottom-gap*2,above=rect.top-gap*2;
    const flip=below<160&&above>below;
    const usable=Math.max(1,Math.min(640,flip?above:below));
    const top=usable<112?gap:flip?Math.max(gap,rect.top-gap-usable):Math.max(gap,rect.bottom+gap);
    const height=usable<112?vh-gap*2:usable;
    for(const [name,value] of Object.entries({left,top,width,height}))
     dialog.style.setProperty('--lab-sound-'+name,value+'px');
  }
  function open(source){
    if(panel.hidden || dialog.open)return;
    const candidate=source?.focus?source:doc.activeElement;
    opener=visible(candidate)&&candidate!==doc.body?candidate:buttons.find(visible);
    syncOptions();positionSoundPanel();
    dialog.showModal();win.requestAnimationFrame(positionSoundPanel);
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
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom){
      event.preventDefault();event.stopPropagation();close();
    }
  });
  const reposition=()=>{if(dialog.open)positionSoundPanel();};
  win.addEventListener('resize',reposition,{passive:true});
  win.visualViewport?.addEventListener('resize',reposition,{passive:true});
  doc.addEventListener('fullscreenchange',reposition);

  dialog.addEventListener('close',()=>{
    for(const button of buttons)button.setAttribute('aria-expanded','false');
    if(!panel.hidden&&opener?.isConnected&&opener.getClientRects().length)opener.focus({preventScroll:true});
    opener=null;
  });
  // Leave native control behavior and Escape intact; don't send arrows or
  // activation keys to document-level gameplay handlers.
  for(const keyEvent of ['keydown','keyup'])dialog.addEventListener(keyEvent,event=>event.stopPropagation());
  player.addEventListener('click',()=>state==='playing'||state==='loading'?pause(true):play());
  trackSelect.addEventListener('change',()=>selectTrack(trackSelect.value));
  personalFiles.addEventListener('change',importPersonal);
  volume.addEventListener('input',()=>{
    settings.volume=volume.valueAsNumber;
    syncVolume();
    saveSettings();
  });
  effectsToggle.addEventListener('change',()=>{
    if(setEffects)setEffects(effectsToggle.checked);
    else localEffects=effectsToggle.checked;
    if(!effectsToggle.checked)stopApplause();
    syncOptions();
  });
  dialog.querySelector('#labSoundSnapPreview').addEventListener('click',()=>applaud(true));
  dialog.querySelector('#labSoundClapPreview').addEventListener('click',()=>applaud(true,0,'clap'));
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
  win.addEventListener('pagehide',()=>{leave();destroyMusic();});
  syncVolume();
  syncOptions();
  render('paused');
  appendExtras(extras);
  drawPersonal();personalNotice('Проверяю локальное хранилище…');void loadPersonal();
  return {applaud,queueReaction,cancelApplause:stopApplause,close,open,appendExtras};
}
