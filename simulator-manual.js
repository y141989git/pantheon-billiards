import {MAX_POWER,speedForPower} from './physics.js?v=155';
import {equipmentPhysics} from './equipment-profiles.js?v=133';

// The manual is intentionally data-led: add a section or a paragraph here
// without changing the controls or the simulator's state.
const esc = value => String(value).replace(/[&<>"']/g, ch =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const key = (id, fallback = '') =>
  `<kbd data-manual-key="${esc(id)}" data-manual-fallback="${esc(fallback)}"></kbd>`;


// Original diagrams use the same coordinates on every screen. Their captions
// carry the information independently of colors and of the drawing scale.
const svg = (viewBox, description, body) =>
  `<svg class="onbillManualArt" viewBox="${viewBox}" role="img" aria-label="${esc(description)}" focusable="false">${body}</svg>`;
const dot = (x,y,r,style) => `<circle class="${style}" cx="${x}" cy="${y}" r="${r}"/>`;
const figure = (title, drawing, detail='') =>
  `<figure class="onbillManualFigure">${drawing}<figcaption><strong>${title}</strong>${detail ? `<span>${detail}</span>` : ''}</figcaption></figure>`;

function pathTable(passes){
  // Separate consecutive longitudinal passes so the arrows stay legible.
  const positions = [[27,27],[175,43],[27,59],[175,75]].slice(0,passes+1);
  const darts = positions.slice(1).map(([x,y],i) =>
    `<path class="onbillManualLineForward" d="M${x+(i%2===0?-13:13)} ${y-7} L${x} ${y} L${x+(i%2===0?-13:13)} ${y+4}"/>`).join('');
  return svg('0 0 202 103',`Схематичный суммарный путь битка: ${passes} по шкале силы, с учётом отражений от бортов`,
    '<rect class="onbillManualTableRail" x="4" y="6" width="194" height="91" rx="13"/>'+
    '<rect class="onbillManualFelt" x="13" y="14" width="176" height="74" rx="8"/>'+
    '<path class="onbillManualTableMark" d="M101 15v72"/>'+
    `<polyline class="onbillManualLineForward" points="${positions.map(point=>point.join(',')).join(' ')}"/>`+
    darts + dot(...positions[0],5,'onbillManualCueDot'));
}

const powerDiagrams = `
  <div class="onbillManualFigureGrid onbillManualPowerGrid" data-manual-diagram="power">
    ${figure('1 стол',pathTable(1),'≈ 3,4 м')}
    ${figure('2 стола',pathTable(2),'≈ 6,9 м')}
    ${figure('3 стола',pathTable(3),'≈ 10,3 м')}
  </div>`;

const comparisonEquipment=equipmentPhysics({ballSet:'super-pro-67'});
const speedOnScale=force=>speedForPower(force,1,comparisonEquipment);
const fmtSpeed=new Intl.NumberFormat('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtScale=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
function equivalentForce(speed){
  if(speed>speedOnScale(MAX_POWER))return null;
  let low=0,high=MAX_POWER;
  for(let n=0;n<32;n++){
    const mid=(low+high)/2;
    if(speedOnScale(mid)<speed)low=mid;else high=mid;
  }
  return (low+high)/2;
}
const comparisonShots=[
  {name:'Тихий чужой',speed:1.06},
  {name:'Свояк',speed:2.12},
  {name:'Жёсткий чужой',speed:4.88},
  {name:'Разбой',speed:4.9,upper:5.2,rangeLabel:'4,9–5,2'},
  {name:'Сильный игровой · 12:05,5',speed:5.95},
  {name:'Сильный игровой · 35:18,1',speed:6.69,approx:true}
];
const comparisonMatch=comparisonShots.map(({name,speed,upper,rangeLabel,approx})=>{
  const lo=equivalentForce(speed),hi=upper===undefined?null:equivalentForce(upper);
  const equivalent=lo===null?'Выше шкалы':hi===null?'≈ '+fmtScale.format(lo):fmtScale.format(lo)+'–'+fmtScale.format(hi);
  return `<tr><th scope="row">${name}</th><td>${rangeLabel??((approx?'≈ ':'')+fmtSpeed.format(speed))}</td><td>${equivalent}</td></tr>`;
}).join('');
const scaleExample=fmtSpeed.format(speedOnScale(2.37));
const speedComparison=`
    <h3>Скорость вылета битка: OnBill и реальный матч</h3>
    <p><strong>Сила 2,37</strong> означает выбранное деление, а <strong>53%</strong> — долю от максимума 4,5. На стандартных шарах 67 мм это <strong>${scaleExample} м/с</strong> при горизонтальном ударе штатным кием. «Ориентир битка» в метрах — условный раскат по шкале. «Путь за удар» под шкалой показывает отдельно, сколько реально прошли биток и чужой в симуляции.</p>
    <table class="onbillManualSpeedTable" data-manual-speed="scale">
      <caption>Расчёт OnBill · шары 67 мм, стандартный кий</caption>
      <thead><tr><th scope="col">Сила по шкале</th><th scope="col">Скорость вылета, м/с</th></tr></thead>
      <tbody>${[2.37,3,3.5,4,MAX_POWER].map(force=>`<tr><th scope="row">${fmtScale.format(force)}</th><td>${fmtSpeed.format(speedOnScale(force))}</td></tr>`).join('')}</tbody>
    </table>
    <table class="onbillManualSpeedTable" data-manual-speed="match">
      <caption>Замеры из матча Володин — Миронова</caption>
      <thead><tr><th scope="col">Удар</th><th scope="col">Вылет, м/с</th><th scope="col">Сила OnBill</th></tr></thead>
      <tbody>${comparisonMatch}</tbody>
    </table>
    <p>На видео скорость оценивается по первым читаемым кадрам после касания наклейки, а не в самый момент контакта. Биток успевает замедлиться: в этом разбое вылет оценён в 4,9–5,2 м/с, а перед пирамидой осталось 4,6–4,8 м/с. Штатный максимум OnBill покрывает этот разбой, но не два самых быстрых замера в таблице.</p>
    <p><a href="https://rutube.ru/video/52788c288d92851f758bcaa1c45937cd/" target="_blank" rel="noopener noreferrer">Запись матча Володин — Миронова</a></p>`;

function cutDiagram(fraction){
  const shift = (1-fraction)*30;
  const centers = fraction===1 ? [55] : [37,73];
  const body = centers.map((x,i) => {
    const right = i===1;
    const dx = fraction===1 ? 0 : (right?shift:-shift);
    return `<path class="onbillManualArtAxis" d="M${x} 12V59"/>`+
      dot(x,34,15,'onbillManualObjectDisk')+
      dot(x+dx,34,15,'onbillManualCutDisk')+
      dot(x+dx,34,2,'onbillManualArtPoint')+
      (fraction===1 ? '' : `<text class="onbillManualArtText" x="${x}" y="73">${right?'П':'Л'}</text>`);
  }).join('');
  return svg('0 0 110 82',fraction===1?'В лоб: центры совмещены':'Зеркальные примеры: частичное перекрытие битком прицельного шара слева и справа',body);
}
const cutDiagrams = `
  <div class="onbillManualFigureGrid onbillManualCutGrid" data-manual-diagram="cuts">
    ${figure('⅓ шара',cutDiagram(1/3),'Тонкая')}
    ${figure('½ шара',cutDiagram(1/2),'В полшара')}
    ${figure('⅔ шара',cutDiagram(2/3),'Толще')}
    ${figure('В лоб',cutDiagram(1),'По центру')}
  </div>`;

const strikeFace = svg('0 0 264 200','Вид со стороны кия. Выше центра находится накат, ниже оттяжка, слева левый винт, справа правый. Нижняя правая точка даёт сочетание оттяжки и правого винта.',`
  <circle class="onbillManualBallFace" cx="132" cy="99" r="63"/>
  <circle class="onbillManualBallLimit" cx="132" cy="99" r="40"/>
  <path class="onbillManualFaceAxis" d="M132 45v108M78 99h108"/>
  ${[[132,99],[132,74],[132,124],[107,99],[157,99]].map(([x,y])=>dot(x,y,5,'onbillManualFacePoint')).join('')}
  ${dot(153,121,6,'onbillManualFaceCombined')}
  <text class="onbillManualArtText" x="132" y="25">Накат</text>
  <text class="onbillManualArtText" x="132" y="186">Оттяжка</text>
  <text class="onbillManualArtText" x="32" y="104">Левый</text>
  <text class="onbillManualArtText" x="231" y="104">Правый</text>`);
const spinDiagram = svg('0 0 562 182','Вид сверху. Кий направлен вправо. При нижнем правом винте биток сначала уходит влево от пунктирной линии кия, затем траектория загибается в сторону этой линии, не обязательно достигая её.',`
  <rect class="onbillManualTableRail" x="3" y="3" width="556" height="176" rx="16"/>
  <rect class="onbillManualFelt" x="13" y="13" width="536" height="156" rx="10"/>
  <path class="onbillManualTableMark" d="M280 15v153"/>
  <path class="onbillManualLineAim" d="M24 128H518"/>
  <path class="onbillManualLineForward" d="M62 128L176 93"/>
  <path class="onbillManualLineCurve" d="M176 93C266 65 400 74 514 112"/>
  <path class="onbillManualLineCurve" d="M502 103l12 9-15 1"/>
  ${dot(62,128,8,'onbillManualCueDot')}
  ${dot(135,80,12,'onbillManualTagSquirt')}
  ${dot(355,54,12,'onbillManualTagCurve')}
  <text class="onbillManualTagText" x="135" y="85">1</text>
  <text class="onbillManualTagText" x="355" y="59">2</text>`);

const sections = [
  {id:'start', title:'Как играть', subtitle:'Первый удар за минуту', html:`
    <ol class="onbillManualSteps">
      <li><strong>Выберите режим.</strong> «Тренировка» позволяет расставлять шары; в «Игре» позиции не редактируются. «Песочница» нужна, чтобы бросать шары рукой и наблюдать их движение без кия.</li>
      <li><strong>Выберите цель.</strong> Один клик по шару направляет кий в лоб. Двойной ищет подтверждённый удар; тройной назначает шар битком. На мыши, телефоне и планшете можно вместо тройного клика удерживать шар неподвижно.</li>
      <li><strong>Проверьте силу и точку на битке.</strong> Панель силы находится под столом, вид сбоку показывает кий. Начните со среднего удара в центр, затем меняйте один параметр за раз.</li>
      <li><strong>Нажмите «Удар»</strong> или ${key('labStrike','Пробел')}. Чтобы повторить опыт с той же позиции, нажмите «Вернуть позицию» или ${key('labReset','Q / Й')}.</li>
    </ol>
    <h3>Что можно делать со столом</h3>
    <dl class="onbillManualActions">
      <div><dt>Игра</dt><dd>Расстановка не меняется вручную: нельзя сдвигать, добавлять или убирать шары. Выбирайте биток и цель, рассчитывайте выход и играйте следующий удар из получившейся позиции.</dd></div>
      <div><dt>Тренировка</dt><dd>Можно передвигать, добавлять и убирать шары, брать готовые расстановки и повторять одну задачу с разными силой, резкой или винтом.</dd></div>
      <div><dt>Песочница</dt><dd>Можно бросить любой шар коротким движением руки: отпустите его, пока рука движется. В режиме «Резинка» оттяните назад и отпустите: шар полетит в обратную сторону, даже если вы держали натяжение неподвижно. Если перед отпусканием остановиться, шар останется на месте. Круговой жест по или против часовой задаёт направление вращения. Замкнутый круг раскручивает шар на месте, круг с движением на отпускании добавляет винт к броску. Кия и стрелок прицела здесь нет.</dd></div>
    </dl>
    <h3>Как моделируется исполнение удара</h3>
    <dl class="onbillManualActions">
      <div><dt>Идеальный</dt><dd>Модель выполняет заданный удар без случайной ошибки исполнения. Это удобно для сравнения приёмов, но неправильные сила или резка всё так же могут привести к промаху.</dd></div>
      <div><dt>Реалистичный</dt><dd>К заданному удару добавляется вариативность исполнения. Даже с хорошим прицелом результат может отличаться. Подходит для тренировки надёжных, а не только красивых решений.</dd></div>
    </dl>
    <p class="onbillManualNote"><strong>Это два отдельных выбора:</strong> например, можно включить «Тренировку» и «Реалистичный» одновременно. Американка, московская пирамида и колхоз как отдельные режимы с правилами в этой версии ещё не доступны.</p>
    <p>Клавиша ${key('labFullscreen','F / А')} переключает обычный полный экран, а ${key('labTableMode','G / П')} включает режим «Стол» и возвращает прежний вид. В полном режиме стол остаётся наверху; под ним сначала сила удара, затем вид сбоку. Если остальные кнопки не помещаются, на компьютере прокрутите нижнюю область. Жест двумя пальцами можно начать над шкалой силы или видом сбоку: прокручиваются инструменты, выбранная сила не меняется.</p>`},
  {id:'aim', title:'Прицел и лузы', subtitle:'Как выбрать линию удара', html:`
    <h3>Три действия по шару</h3>
    <dl class="onbillManualActions">
      <div><dt>Один клик</dt><dd>Выбирает прицельный шар и наводит кий в лоб на него.</dd></div>
      <div><dt>Двойной клик</dt><dd>Проверяет чужого и свояка, начиная с ближайшей лузы. Если движок подтверждает вариант, выставляет резку, силу и точку на битке. <strong>Сам удар не выполняется.</strong></dd></div>
      <div><dt>Тройной клик</dt><dd>Делает этот шар битком. Удар не выполняется.</dd></div>
    </dl>
    <h3>Помощь при прицеливании</h3>
    <p>По умолчанию направляющая меняет цвет, когда расчёт подтверждает забитие, и прицел слегка замедляется около этого направления. Дальше ведите мышь или держите стрелку, чтобы пройти эту зону. Точная доводка с Shift не меняется. В настройках «Помощь при прицеливании» можно выключить подсветку, замедление и автоматический подбор двойным кликом.</p>
    <h3>Ручной выбор</h3>
    <p><strong>Двойной клик по лузе</strong> показывает доступные варианты удара с текущей позиции. «Чужой» отправляет в лузу прицельный шар, «свояк» — биток после касания. Номера идут от верхней левой по часовой стрелке: сверху 1–3, снизу справа налево 4–6.</p>
    <p>Поворачивайте кий мышью или клавишами ${key('labAimArrows','← / →')}; ${key('labFineAimArrows','Shift + ← / →')} — по малому шагу. Нажмите на процент резки, чтобы открыть точную настройку с готовыми долями.</p>
    <h3>Готовые резки: от тонкой до лобовой</h3>
    <p>Смотрите вдоль линии кия: белый контур — прицельный шар, жёлтый — положение битка в проекции при касании. Доля здесь описывает <strong>перекрытие диаметра</strong>, а не угол в градусах. Л — слева, П — справа; оба направления зеркальны.</p>
    ${cutDiagrams}
    <p class="onbillManualNote"><strong>«Не найден» не означает «невозможен».</strong> Это значит, что программа не подтвердила вариант среди проверенных. Если удар помечен как чувствительный к резке, небольшая поправка прицела может изменить исход.</p>`},
  {id:'stroke', title:'Сила и винты', subtitle:'Управление кием', html:`
    <h3>Сила и замах</h3>
    <p>В полноэкранном симуляторе раздвиньте два пальца над столом, чтобы приблизить шары до 2×. Сведите пальцы или нажмите кнопку «1×», чтобы вернуть весь стол. Мышью работает Ctrl + колесо; клавишами — «+» и «−», когда выбран стол. Приближение не меняет ни положение шаров, ни физику.</p>
    <p>Перетащите шкалу силы под столом или используйте ${key('labForceArrows','↑ / ↓')}. С Shift стрелки меняют силу меньшим шагом. Короткое нажатие «Удар» или ${key('labStrike','Пробел')} использует выбранную силу. Удержание набирает силу. Пока держите клавишу удара, Shift плавно уменьшает силу; отпустите Shift, чтобы снова набирать. Отпустите клавишу удара, чтобы ударить с силой, показанной на шкале.</p>
    <p><strong>Один «стол» на шкале — проход по длине.</strong> На свободном столе без других шаров это ориентир по суммарному пути битка, включая путь после отскоков. Два стола — примерно туда и обратно; три — ещё один проход до дальнего борта.</p>
    ${powerDiagrams}
    <p class="onbillManualNote">Ориентиры относятся к базовой геометрии: между положениями центра шара у коротких бортов около 3,43 м. Фактический путь зависит от комплекта шаров, сукна, винта и контактов.</p>
    ${speedComparison}
    <p>Для проводки мышью или трекпадом на самом столе включите «Удар жестом на столе» в настройках. В режиме «Самостоятельный удар» сила зависит от проведённого замаха; «Только замах кия» позволяет выполнить удар с заданной силой при отпускании после замаха. Это не обязательный способ управления.</p>
    <h3>Точка на битке</h3>
    <p>Нажмите на изображение битка. <strong>Выше центра — накат, ниже — оттяжка, левее и правее — боковой винт.</strong> Можно выставить одну или две наклейки готовыми кнопками. Для настройки с клавиатуры используйте ${key('labTipArrows','Alt / Option + стрелки')} или физические клавиши <strong>W / A / S / D</strong> (вверх / влево / вниз / вправо) в режиме прицела. Свои назначения клавиш сохраняют приоритет.</p>
    <div class="onbillManualStrikePoint" data-manual-diagram="strike-points">
      ${figure('Точки удара',strikeFace,'Вид со стороны кия')}
      <dl class="onbillManualActions">
        <div><dt>Центр</dt><dd>Исходный вариант без заданного винта. По мере движения шар всё равно переходит к качению.</dd></div>
        <div><dt>Выше / ниже</dt><dd>Накат помогает битку продолжить ход после касания; оттяжка может вернуть его назад, если нижнее вращение к моменту контакта сохранилось.</dd></div>
        <div><dt>Левее / правее</dt><dd>Левый или правый боковой винт. Выделенная нижняя правая точка сочетает правый винт с оттяжкой.</dd></div>
      </dl>
    </div>
    <h3>Сброс и микродуга: нижний правый винт через стол</h3>
    <figure class="onbillManualFigure onbillManualCurveFigure" data-manual-diagram="squirt-swerve">
      ${spinDiagram}
      <figcaption class="onbillManualCurveLegend"><span><i class="onbillManualSampleAim" aria-hidden="true"></i> Линия кия</span><span><i class="onbillManualSampleSquirt" aria-hidden="true"></i> 1 · Сброс</span><span><i class="onbillManualSampleCurve" aria-hidden="true"></i> 2 · Микродуга</span></figcaption>
    </figure>
    <p><strong>1. Сразу после наклейки:</strong> биток стартует немного влево от линии кия, то есть в сторону, противоположную правому боковому винту. В настройках этот начальный угол задаёт «Сброс битка».</p>
    <p><strong>2. Затем на сукне:</strong> из-за вращения, наклона кия и трения траектория может постепенно изогнуться в сторону исходной линии, как на схеме. Не обязательно, что она вернётся на неё.</p>
    <p class="onbillManualNote"><strong>Сила не меняет начальный угол сброса в модели.</strong> При той же точке и настройке начальный угол в движке не меняется от силы. Более сильный удар может успеть уйти дальше вбок, прежде чем станет заметен изгиб. Схема условная, не в масштабе.</p>
    <p><strong>Пример расчёта, не замер:</strong> пустой стол, биток 67 мм в 35 см от короткого борта, удар вдоль стола, точка 0,45 радиуса вправо и 0,35 вниз, настройка сброса 1,8°. На обеих силах стартовый угол около 1,25° влево. На силе 1 биток отклонился примерно на 6 мм и вернулся к линии через 1,63 м. На силе 3,5 уход составил около 39 мм, и до первого борта биток на линию не вернулся.</p>
    <p><small>Про начальный сброс в реальном бильярде: <a href="https://doi.org/10.1119/1.2825392" target="_blank" rel="noopener noreferrer">эксперимент Рода Кросса</a>.</small></p>
    <p>Используйте <strong>вид сбоку</strong>, чтобы увидеть точку касания и положение кия. Подъём кия используется для плоского приближения массэ, а не для полноценной симуляции прыжка.</p>`},
  {id:'layout', title:'Шары и расстановка', subtitle:'Как двигать, добавлять и сохранять', html:`
    <p>Перетаскивайте шары на сукне в «Тренировке» и «Песочнице». В «Игре» менять расстановку нельзя. Если шар упирается в борт или соседний шар, перенесите его в свободное место.</p>
    <h3>Готовые расстановки</h3>
    <p>Салатовая кнопка открывает каталог. Карточка показывает мини-стол и добавляет выбранные шары, не двигая существующие. Если место занято или шаров на полке не хватает, тренажёр сообщает об этом и не меняет стол. Старые точные сценарии вынесены в «Точные расстановки и инструменты»; некоторые из них заменяют расстановку.</p>
    <h3>Серия пар на одном столе</h3>
    <p>В боковой панели «Серия 4×2» можно перетащить восемь шаров или выбрать гнездо и щёлкнуть по свободному сукну. «Начать» активируется после размещения всех четырёх пар. Эта серия переходит к следующей паре после расчёта удара, включая промах. Пробел во время движения досчитывает удар без автоматического запуска следующего. Шары остаются в конечных положениях.
    </p>
    <p>Для варианта с произвольным числом пар, где переход по забитию, в «Тренировке» расставьте шары и откройте «Готовые расстановки» → «Точные расстановки и инструменты» → «Серия по всему столу». Для каждой пары выберите, какой шар будет битком и какой надо забить. Добавьте столько пар, сколько нужно, затем нажмите «Начать». Метки «Б1» и «Ц1» обозначают биток и цель текущей пары.</p>
    <p>После забития назначенного шара и остановки всех шаров тренажёр переключит прицел на следующую пару в её текущей позиции. Промах не переключает пару. Если одного из шаров больше нет, верните его на стол или пропустите пару. Серия не сохраняется после перезагрузки страницы.</p>
    <ul>
      <li><strong>Добавить.</strong> Перетащите шар с полки или нажмите ${key('labAddBall','N / Т')}: сначала добавится биток, если его нет, затем свободные белые. Клавиша добавляет каждый шар в случайную свободную точку по всему столу. В свободном месте можно добавить белый двойным кликом по сукну.</li>
      <li><strong>Убрать.</strong> Нажмите ${key('labRemove','B / И')} или «Убрать шар». Если шар выбран, убирается он. В тренировке ${key('labLegacyAddBall','H / Р')} тоже убирает по одному. Без выбора в тренировке убирается шар с наибольшим номером. Биток без выделения остаётся на столе. В режиме «Игра» эта команда недоступна.</li>
      <li><strong>Пока шары ещё катятся.</strong> В тренировке R досчитывает удар и включает Slow Mo, E начинает этот же удар заново, Q восстанавливает позицию перед ударом без повторного запуска.</li>
      <li><strong>Варианты в лузу.</strong> Щёлкните по шару, затем по лузе и нажмите <kbd>Ё</kbd> для полного списка. Без выбранной пары <kbd>Ё</kbd> ставит случайную позицию, а цифры не меняют стол. Двойной клик по лузе тоже открывает его. 1 выбирает чужого, 2 — свояка без бокового винта, 3 — свояка с винтом от лузы, 4 — свояка с винтом на лузу, 5 проверяет необычный удар. Выбор выставляет прицел и силу, но не выполняет удар.</li>
      <li><strong>Убрать несколько.</strong> В тренировке потяните мышью с пустого места на сукне: рамка выделит шары, центры которых внутри. Нажмите <kbd>Delete</kbd> или <kbd>Backspace</kbd>, чтобы убрать выделенные шары; <kbd>Esc</kbd> снимает выделение. Для замаха с пустого места в тренировке удерживайте <kbd>Alt</kbd> / <kbd>Option</kbd>.</li>
      <li><strong>Оставить кий на столе.</strong> В игре и тренировке найдите «Оставлять кий» в поиске настроек и нажмите «Выкл» рядом с результатом, чтобы переключить на «Вкл». Если катящийся шар заденет лежащий кий, на борту появится «Штрафчик». Если кий остался на сукне после удара, поднимите его кнопкой «Поднять и перенести кий» или отдельным нажатием ${key('labLiftCue','Левый Command (⌘)')}. Сочетания с Command работают как обычно; клавишу можно поменять.</li>
      <li><strong>Сохранить резку при переносе битка.</strong> Удерживайте ${key('labCueAimLock','Z / Я')} и перемещайте биток мышью или стрелками. На Mac ${key('labCueBallMove','Ctrl + стрелки')} позволяет перемещать биток с клавиатуры.</li>
      <li><strong>Сохранить резку при переносе прицельного шара.</strong> В тренировке выберите шар и выставьте резку. Удерживайте ${key('labTargetAimLock','X / Ч')} и перетащите выбранный шар левой кнопкой мыши. Биток останется на месте.</li>
      <li><strong>Вернуться к позиции.</strong> ${key('labReset','Q / Й')} отменяет текущий разбег или возвращает к предыдущей позиции без нового удара.</li>
      <li><strong>Сохранить расстановку.</strong> Под столом доступны «Сделать фото расстановки» и «Архив фото расстановок».</li>
    </ul>
    <p>В «Инструментах» можно добавить стрелки и зоны, использовать линейку от выбранного шара до лузы или опорной точки и включить машинку.</p>`},
  {id:'practice', title:'Что тренировать', subtitle:'Задания, повтор и разбор ошибок', html:`
    <h3>Маршрут тренировки</h3>
    <ol>
      <li><strong>Прямой чужой.</strong> Начните с «Любой чужой». Проверьте несколько одинаковых попаданий с одной силой, затем постепенно меняйте резку.</li>
      <li><strong>Управление битком.</strong> В той же расстановке сравните центр, накат и оттяжку. Смотрите, где остановился биток после контакта.</li>
      <li><strong>Свояк и выход.</strong> Откройте «Любой свой» или «Француз». Сравнивайте настройку с боковым винтом и без него, не меняя всё сразу.</li>
      <li><strong>Борта, лузы и разбой.</strong> Включите направляющие ${key('labGuideModeCycle','L / Д')}, а для проверки используйте «Прогноз» и Slow Mo. «Готовые расстановки» содержат упражнения и варианты разбоя.</li>
    </ol>
    <p>Нажмите <kbd>Ё</kbd> без выбранной пары «шар + луза», чтобы поставить проверенную случайную позицию. Клавиши <kbd>1</kbd>–<kbd>5</kbd> не загружают готовые расстановки.</p>
    <h3>Повтор и сравнение</h3>
    <p>${key('labRepeatShot','E / У')} заново выполняет последний удар с его расстановкой, прицелом, силой и точкой на битке.</p>
    <p><strong>Slow Mo</strong> или ${key('labReplay','R / К')} повторяет последний удар в замедлении. Включите «Лупу в Slow Mo» ${key('labReplayZoom')} для двух окон справа от стола. Сверху видно вход в лузу, снизу — подход шаров и стоп-кадр соударения с процентом резки. Оба окна открываются сразу и закрываются через секунду после падения шара. В истории доступны последние 10 завершённых ударов: ${key('labShotBack','[')} назад, ${key('labShotForward',']')} вперёд и «Повтор серии».</p>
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
      <div><dt>Довести резку</dt><dd>${key('labAimCorrection','Enter')} уточняет выбранную лузу, а без выбора проверяет лузу по направлению прицельного шара. При выбранной лузе сохраняет силу и точку. Если автоматический выбор не подтверждается при текущих настройках, проверяет силу 2,7 и половину наклейки ниже центра и применяет их только при подтверждённом забитии. Удар не запускает.</dd></div>
      <div><dt>Подбор и перебор вариантов</dt><dd>Выберите шар и лузу. 1 · чужой, 2 · свояк без бокового винта, 3 · свояк с обратным винтом от лузы, 4 · свояк с бегущим винтом на лузу, 5 · необычный чужой или свояк. После удара цифры возвращают исходную позицию для другого варианта.</dd></div>
      <div><dt>Вернуть позицию</dt><dd>${key('labReset','Q / Й')}</dd></div>
      <div><dt>Добавить / убрать шар</dt><dd>${key('labAddBall','N / Т')} / ${key('labRemove','B / И')}</dd></div>
      <div><dt>Режим «Стол»</dt><dd>${key('labTableMode','G / П')}</dd></div>
      <div><dt>Slow Mo / полный экран</dt><dd>${key('labReplay','R / К')} / ${key('labFullscreen','F / А')}</dd></div>
      <div><dt>Режим стрелок: короткие, полные, выкл.</dt><dd>${key('labGuideModeCycle','L / Д')}</dd></div>
      <div><dt>Поднять кий со стола</dt><dd>${key('labLiftCue','Левый Command (⌘)')} отдельно, если настройка включена</dd></div>
      <div><dt>Выбрать другой шар / сохранить резку</dt><dd>Клик по шару / ${key('labCueAimLock','Z / Я')} с перемещением битка</dd></div>
      <div><dt>Переместить прицельный шар с той же резкой</dt><dd>${key('labTargetAimLock','X / Ч')} + перетащить в тренировке</dd></div>
      <div><dt>Предыдущий / следующий удар</dt><dd>${key('labShotBack','[')} / ${key('labShotForward',']')}</dd></div>
      <div><dt>Убрать один шар в тренировке</dt><dd>${key('labLegacyAddBall','H / Р')}</dd></div>
      <div><dt>Лупа / скоростной режим</dt><dd>${key('labReplayZoom')} / ${key('labSpeedMode')}</dd></div>
    </dl>`},
  {id:'engine', title:'Физический движок', subtitle:'Модель под столом и её ограничения', html:`
    <p><strong>Движок рассчитывает удар, скольжение и качение, столкновения, отскоки от бортов и контакты с губками луз.</strong> Рисунок замаха помогает понять действие, но не подменяет расчёт.</p>
    <p>Результат одной записи не доказывает правильность всех коэффициентов. Для проверки сравнивают скорость и угол на одинаковых участках, а затем проверяют, не ухудшились ли контрольные удары.</p>
    <div data-manual-engine-host></div>
    <p><button class="onbillManualEngineExternal" type="button" data-manual-open-engine>Открыть паспорт отдельной страницей</button></p>`}
];

export const searchableManualSections=()=>sections.map(({id,title,subtitle,html})=>({id,title,subtitle,html}));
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
