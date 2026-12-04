// The manual is intentionally data-led: add a section or a paragraph here
// without changing the controls or the simulator's state.
const esc = value => String(value).replace(/[&<>"']/g, ch =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const key = (id, fallback = '') =>
  `<kbd data-manual-key="${esc(id)}" data-manual-fallback="${esc(fallback)}"></kbd>`;

const sections = [
  {id:'start', title:'Как играть', subtitle:'Первый удар за минуту', html:`
    <ol class="onbillManualSteps">
      <li><strong>Выберите режим.</strong> «Тренировка» позволяет расставлять шары; в «Игре» позиции не редактируются. «Песочница» нужна, чтобы бросать шары рукой и наблюдать их движение без кия.</li>
      <li><strong>Выберите цель.</strong> Один клик по шару направляет кий в лоб. Двойной ищет подтверждённый удар; тройной назначает шар битком.</li>
      <li><strong>Проверьте силу и точку на битке.</strong> Панель силы находится под столом, вид сбоку показывает кий. Начните со среднего удара в центр, затем меняйте один параметр за раз.</li>
      <li><strong>Нажмите «Удар»</strong> или ${key('labStrike','Пробел')}. Чтобы повторить опыт с той же позиции, нажмите «Вернуть позицию» или ${key('labReset','P / З')}.</li>
    </ol>
    <p class="onbillManualNote"><strong>Не путайте режимы.</strong> «Идеальный» убирает случайную ошибку исполнения. «Реалистичный» учитывает её: разумный прицел не гарантирует попадания. Кнопка «Стол» или ${key('labFullscreen','F / А')} разворачивает рабочее место.</p>`},
  {id:'aim', title:'Прицел и лузы', subtitle:'Как выбрать линию удара', html:`
    <h3>Три действия по шару</h3>
    <dl class="onbillManualActions">
      <div><dt>Один клик</dt><dd>Выбирает прицельный шар и наводит кий в лоб на него.</dd></div>
      <div><dt>Двойной клик</dt><dd>Проверяет чужого и свояка, начиная с ближайшей лузы. Если движок подтверждает вариант, выставляет резку, силу и точку на битке. <strong>Сам удар не выполняется.</strong></dd></div>
      <div><dt>Тройной клик</dt><dd>Делает этот шар битком. Удар не выполняется.</dd></div>
    </dl>
    <h3>Ручной выбор</h3>
    <p><strong>Двойной клик по лузе</strong> показывает доступные варианты удара с текущей позиции. «Чужой» отправляет в лузу прицельный шар, «свояк» — биток после касания. Номера идут от верхней левой по часовой стрелке: сверху 1–3, снизу справа налево 4–6.</p>
    <p>Поворачивайте кий мышью или клавишами ${key('labAimArrows','← / →')}; ${key('labFineAimArrows','Shift + ← / →')} — по малому шагу. Нажмите на процент резки, чтобы открыть точную настройку с готовыми долями.</p>
    <p class="onbillManualNote"><strong>«Не найден» не означает «невозможен».</strong> Это значит, что программа не подтвердила вариант среди проверенных. Если удар помечен как чувствительный к резке, небольшая поправка прицела может изменить исход.</p>`},
  {id:'stroke', title:'Сила и винты', subtitle:'Управление кием', html:`
    <h3>Сила и замах</h3>
    <p>Перетащите шкалу силы под столом или используйте ${key('labForceArrows','↑ / ↓')}. Короткое нажатие «Удар» или ${key('labStrike','Пробел')} использует выбранную силу. Удержание набирает силу, отпускание выполняет удар.</p>
    <p>Для проводки мышью или трекпадом на самом столе включите «Удар жестом на столе» в настройках. В режиме «Самостоятельный удар» сила зависит от проведённого замаха; «Только замах кия» позволяет выполнить удар с заданной силой при отпускании после замаха. Это не обязательный способ управления.</p>
    <h3>Точка на битке</h3>
    <p>Нажмите на изображение битка. <strong>Выше центра — накат, ниже — оттяжка, левее и правее — боковой винт.</strong> Можно выставить одну или две наклейки готовыми кнопками. Для настройки с клавиатуры используйте ${key('labTipArrows','Alt / Option + стрелки')}.</p>
    <p>Используйте <strong>вид сбоку</strong>, чтобы увидеть точку касания и положение кия. Подъём кия используется для плоского приближения массэ, а не для полноценной симуляции прыжка.</p>`},
  {id:'layout', title:'Шары и расстановка', subtitle:'Как двигать, добавлять и сохранять', html:`
    <p>Перетаскивайте шары на сукне в «Тренировке» и «Песочнице». В «Игре» менять расстановку нельзя. Если шар упирается в борт или соседний шар, перенесите его в свободное место.</p>
    <ul>
      <li><strong>Добавить.</strong> Перетащите шар с полки или нажмите ${key('labAddBall','N / Т')}: сначала добавится биток, если его нет, затем свободные белые. В свободном месте можно добавить белый двойным кликом по сукну.</li>
      <li><strong>Убрать.</strong> Выберите шар и нажмите ${key('labRemove','B / И')} или «Вернуть выбранный шар на полку». В режиме «Игра» эта команда недоступна.</li>
      <li><strong>Сохранить резку при переносе битка.</strong> Удерживайте ${key('labCueAimLock','Z / Я')} и перемещайте биток мышью или стрелками. На Mac ${key('labCueBallMove','Ctrl + стрелки')} позволяет перемещать биток с клавиатуры.</li>
      <li><strong>Вернуться к позиции.</strong> ${key('labReset','P / З')} отменяет текущий разбег или возвращает к предыдущей позиции без нового удара.</li>
      <li><strong>Сохранить расстановку.</strong> Под столом доступны «Сделать фото расстановки» и «Архив фото расстановок».</li>
    </ul>
    <p>В «Инструментах» можно добавить стрелки и зоны, использовать линейку от выбранного шара до лузы или опорной точки и включить машинку.</p>`},
  {id:'practice', title:'Что тренировать', subtitle:'Задания, повтор и разбор ошибок', html:`
    <h3>Маршрут тренировки</h3>
    <ol>
      <li><strong>Прямой чужой.</strong> Начните с «Любой чужой». Проверьте несколько одинаковых попаданий с одной силой, затем постепенно меняйте резку.</li>
      <li><strong>Управление битком.</strong> В той же расстановке сравните центр, накат и оттяжку. Смотрите, где остановился биток после контакта.</li>
      <li><strong>Свояк и выход.</strong> Откройте «Любой свой» или «Француз». Сравнивайте настройку с боковым винтом и без него, не меняя всё сразу.</li>
      <li><strong>Борта, лузы и разбой.</strong> Включите направляющие ${key('labContactGuides','G / П')}, а для проверки используйте «Прогноз» и Slow Mo. «Готовые расстановки» содержат упражнения и варианты разбоя.</li>
    </ol>
    <p>Первые пять готовых расстановок можно открыть клавишами ${key('labPreset1','1')}, ${key('labPreset2','2')}, ${key('labPreset3','3')}, ${key('labPreset4','4')}, ${key('labPreset5','5')}. Назначения берутся из ваших настроек.</p>
    <h3>Повтор и сравнение</h3>
    <p><strong>Slow Mo</strong> или ${key('labReplay','S / Ы')} повторяет последний удар в замедлении. Включите «Лупу в Slow Mo» ${key('labReplayZoom')} для увеличения при контакте и входе в лузу. В истории доступны последние 10 завершённых ударов: ${key('labShotBack','[')} назад, ${key('labShotForward',']')} вперёд и «Повтор серии».</p>
    <p>«Удары мастеров» дают готовые позиции и эпизоды для сравнения. Полезно отделять то, что видно на записи, от гипотезы о вращении и результата расчёта.</p>`},
  {id:'settings', title:'Настройки игры', subtitle:'Оформление, оборудование и клавиши', html:`
    <h3>Вид стола и физика</h3>
    <p>В «Оформлении» меняются модель стола, цвет сукна и освещение. <strong>Цвет и оформление не меняют физику.</strong> Строгость луз и раскат сукна — отдельные параметры модели.</p>
    <p>В «Настройках» можно выбрать комплект шаров 67 или 68 мм. Размер и масса меняются; это не автоматическая подгонка отскока под конкретный стол. Для своего стола используйте инструкцию по калибровке в паспорте движка.</p>
    <p>«Скоростной режим» ${key('labSpeedMode')} при повторном нажатии ${key('labStrike','Пробел')} во время движения сразу показывает итоговую расстановку и может подобрать следующий прицел. Для анализа траектории лучше оставить обычный режим.</p>
    <h3>Горячие клавиши</h3>
    <p>Откройте «Настройки → Горячие клавиши», выберите назначение рядом с нужной функцией. <strong>Клавиши в инструкции берутся из текущих настроек.</strong> Если клавиша уже занята, интерфейс покажет конфликт. Освободите её у прежней команды или выберите другую.</p>
    <dl class="onbillManualActions">
      <div><dt>Удар</dt><dd>${key('labStrike','Пробел')}</dd></div>
      <div><dt>Вернуть позицию</dt><dd>${key('labReset','P / З')}</dd></div>
      <div><dt>Добавить / убрать шар</dt><dd>${key('labAddBall','N / Т')} / ${key('labRemove','B / И')}</dd></div>
      <div><dt>Slow Mo / полный экран</dt><dd>${key('labReplay','S / Ы')} / ${key('labFullscreen','F / А')}</dd></div>
      <div><dt>Направляющие</dt><dd>${key('labContactGuides','G / П')}</dd></div>
      <div><dt>Выбрать другой шар / сохранить резку</dt><dd>Клик по шару / ${key('labCueAimLock','Z / Я')} с перемещением битка</dd></div>
      <div><dt>Предыдущий / следующий удар</dt><dd>${key('labShotBack','[')} / ${key('labShotForward',']')}</dd></div>
      <div><dt>Добавить белый шар</dt><dd>${key('labLegacyAddBall','H / Р')}</dd></div>
      <div><dt>Лупа / скоростной режим</dt><dd>${key('labReplayZoom')} / ${key('labSpeedMode')}</dd></div>
    </dl>`},
  {id:'engine', title:'Физический движок', subtitle:'Модель под столом и её ограничения', html:`
    <p><strong>Движок рассчитывает удар, скольжение и качение, столкновения, отскоки от бортов и контакты с губками луз.</strong> Рисунок замаха помогает понять действие, но не подменяет расчёт.</p>
    <p>Результат одной записи не доказывает правильность всех коэффициентов. Для проверки сравнивают скорость и угол на одинаковых участках, а затем проверяют, не ухудшились ли контрольные удары.</p>
    <div data-manual-engine-host></div>
    <p><button class="onbillManualEngineExternal" type="button" data-manual-open-engine>Открыть паспорт отдельной страницей</button></p>`}
];

export function mountSimulatorManual({getHotkey,openEngine,parent = document.body} = {}){
  const doc = parent.ownerDocument;
  const dialog = doc.createElement('dialog');
  dialog.id = 'labSimulatorManual';
  dialog.className = 'onbillManual';
  dialog.setAttribute('aria-labelledby','labSimulatorManualTitle');
  dialog.innerHTML = `
    <div class="onbillManualHeader">
      <div><p class="onbillManualOverline">ONBILL · СПРАВОЧНИК</p><h2 id="labSimulatorManualTitle">Инструкция симулятора</h2></div>
      <button type="button" class="onbillManualClose" aria-label="Закрыть инструкцию">×</button>
    </div>
    <div class="onbillManualBody">
      <nav class="onbillManualNav" aria-label="Разделы инструкции"></nav>
      <article class="onbillManualArticle" id="labSimulatorManualArticle" aria-labelledby="labSimulatorManualSection" tabindex="-1"></article>
    </div>`;
  parent.append(dialog);
  const closeButton = dialog.querySelector('.onbillManualClose');
  const nav = dialog.querySelector('.onbillManualNav');
  const article = dialog.querySelector('.onbillManualArticle');
  let active = sections[0].id, opener = null, engineHost = null, restoreFocus = true;
  const buttons = sections.map(section => {
    const button = doc.createElement('button');
    button.type = 'button';
    button.dataset.manualSection = section.id;
    button.setAttribute('aria-controls',article.id);
    button.textContent = section.title;
    button.addEventListener('click', () => select(section.id));
    nav.append(button);
    return button;
  });

  function refreshHotkeys(){
    for(const element of article.querySelectorAll('[data-manual-key]')){
      const value = getHotkey?.(element.dataset.manualKey);
      const displayed = String(value === undefined ? element.dataset.manualFallback : (value ?? '')).trim();
      element.textContent = displayed || 'не назначено';
      element.classList.toggle('is-unassigned', !displayed);
    }
  }

  function goToEngine(){
    if(!openEngine)return;
    restoreFocus = false;
    close();
    openEngine();
  }

  function renderPassport(){
    if(engineHost)return engineHost;
    const host = doc.createElement('div');
    host.className = 'onbillManualPassport';
    const shadow = host.attachShadow({mode:'open'});
    const styleLink = doc.createElement('link');
    styleLink.rel = 'stylesheet';
    styleLink.href = doc.querySelector('link[href*="style.css?"]')?.href
      ?? new URL('./style.css?v=165',import.meta.url).href;
    const style = doc.createElement('style');
    style.textContent = `:host{display:block;color:inherit} .engineGuide{max-width:none;padding:0}
      .engineGuide .engineGrid,.engineGuide .engineProfiles,.engineGuide .engineParams{
      grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}
      .engineGuide h1{font-size:clamp(1.16rem,2.4vw,1.66rem);line-height:1.2}
      .engineGuide a{color:inherit;text-decoration:underline;text-underline-offset:.18em}
      .engineGuide p{overflow-wrap:anywhere} .engineGuide canvas,.engineGuide img{max-width:100%}
      .engineGuide .engineCatalog>div{min-width:0} `;
    const content = doc.createElement('div');
    content.className = 'engineGuide';
    content.id = 'engineContent';
    content.setAttribute('aria-live','polite');
    content.textContent = 'Загружаю технический паспорт…';
    shadow.append(styleLink,style,content);
    engineHost = host;
    import('./engine-guide.js?v=155').then(module => {
      module.renderEngineGuide(content);
      content.removeAttribute('aria-live');
      const history = content.querySelector('#engineOpenHistory');
      if(history)history.addEventListener('click', () => {
        const action = doc.getElementById('labHistory');
        if(!action)return;
        restoreFocus = false;
        close();
        action.click();
      });
      const sectionsForLinks = {'#calibration-guide':'engineCalibrationGuide','#equipment-report':'engineEquipmentReport','#engine-realism':'engine-realism'};
      content.addEventListener('click',event => {
        const link = event.target.closest?.('a[href^="#"]');
        if(!link)return;
        const hash = link.getAttribute('href');
        const target = shadow.getElementById(sectionsForLinks[hash] ?? hash.slice(1));
        if(!target)return;
        event.preventDefault();
        target.tabIndex = -1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
      });
    }).catch(() => {
      content.textContent = 'Не удалось загрузить встроенный паспорт. Повторите попытку.';
      engineHost = null;
    });
    return host;
  }

  function select(id){
    const section = sections.find(item => item.id === id);
    if(!section)return;
    active = id;
    for(const button of buttons){
      if(button.dataset.manualSection === id)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
    const index = sections.indexOf(section);
    article.innerHTML = `<p class="onbillManualIndex">${String(index+1).padStart(2,'0')} · ${sections.length} разделов</p>
      <h2 id="labSimulatorManualSection">${esc(section.subtitle)}</h2>${section.html}`;
    article.scrollTop = 0;
    article.querySelector('[data-manual-engine-host]')?.append(renderPassport());
    const route = article.querySelector('[data-manual-open-engine]');
    if(route){
      route.hidden = !openEngine;
      route.addEventListener('click', goToEngine);
    }
    refreshHotkeys();
  }

  function close(){
    if(dialog.open)dialog.close();
  }

  function open(sectionId = active){
    if(dialog.open)return;
    opener = doc.activeElement;
    restoreFocus = true;
    select(sections.some(section=>section.id===sectionId) ? sectionId : active);
    dialog.showModal();
    const current = nav.querySelector('[aria-current]');
    if(current && nav.scrollWidth > nav.clientWidth){
      nav.scrollLeft = current.offsetLeft - nav.offsetLeft - 8;
    }
    closeButton.focus({preventScroll:true});
  }

  closeButton.addEventListener('click',close);
  dialog.addEventListener('close', () => {
    if(restoreFocus && opener?.isConnected)opener.focus({preventScroll:true});
    opener = null;
  });
  // Keeping the application keyboard listeners out of the open guide avoids
  // accidentally striking a ball while navigating text or running a demo.
  for(const name of ['keydown','keyup'])dialog.addEventListener(name, event => event.stopPropagation());
  nav.addEventListener('keydown', event => {
    const at = buttons.indexOf(event.target);
    if(at < 0)return;
    const last = buttons.length-1;
    const next = ({ArrowDown:Math.min(at+1,last),ArrowRight:Math.min(at+1,last),
      ArrowUp:Math.max(at-1,0),ArrowLeft:Math.max(at-1,0),Home:0,End:last})[event.key];
    if(next === undefined)return;
    event.preventDefault();
    buttons[next].focus();
    select(buttons[next].dataset.manualSection);
  });
  doc.addEventListener('onbill:hotkeys-changed', refreshHotkeys);
  doc.defaultView?.addEventListener('storage', () => {if(dialog.open)refreshHotkeys();});
  return {open,close,refreshHotkeys};
}
