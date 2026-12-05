const icon=(markup)=>'<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">'+markup+'</svg>';

const features=[
 {
  topic:'01 · С чего начать',title:'Перенесите позицию с фото',
  body:'Снимите реальный стол и повторите расстановку. В русском бильярде можно проверить и поправить распознавание; для пула шары отмечаются вручную.',
  art:icon('<path d="M7 17h42v27H7zM18 17l4-6h12l4 6"/><circle cx="28" cy="30" r="8"/><path d="M12 22h3m28 0h1"/>')
 },
 {
  topic:'02 · До и после удара',title:'Сравните прогноз с повтором',
  body:'До удара посмотрите резку и траектории. Потом в Slow Mo разберите соударение, отскок или заход в лузу. Прогноз помогает целиться, но не гарантирует попадание.',
  art:icon('<path d="M8 41h38V14M13 34l14-17 9 10 8-11m-8 0h8v8"/><circle cx="13" cy="34" r="3"/>'),
  link:['Как устроен движок','./#engine']
 },
 {
  topic:'03 · Практика',title:'Отработайте готовую расстановку',
  body:'Откройте упражнение из Академии: шары уже расставлены, а у проверенных примеров выставлены сила и точка на битке. Сыграйте сами и сравните результат.',
  art:icon('<rect x="7" y="12" width="42" height="32" rx="4"/><path d="M12 37l13-10m3-2 10-7"/><circle cx="27" cy="26" r="4"/><circle cx="40" cy="17" r="3"/>'),
  link:['Упражнения Академии','./academy.html#masters-training']
 },
 {
  topic:'04 · Следующий ход',title:'Сравните решения ИИ-тренера',
  body:'В русской пирамиде тренер проверяет варианты из позиции. Можно испытать предложенный удар, оценить его или записать свой ход с пояснением.',
  art:icon('<path d="M11 41V15h34v23H24l-7 6v-6h-6zM17 25h10m-10 5h19"/><path d="M38 20v8m-4-4h8"/>'),
  link:['Профиль ИИ-тренера','./coach-profile.html']
 }
];

export function mountSimulatorShowcase(root){
 if(!root)return null;
 const existing=root.querySelector(':scope > #simulator-showcase');if(existing)return existing;
 const doc=root.ownerDocument, section=doc.createElement('section');
 section.id='simulator-showcase';section.setAttribute('aria-labelledby','simulator-showcase-heading');
 section.innerHTML=`
  <div class="sim-showcase-head">
   <div><p class="sim-showcase-kicker">Возможности OnBill</p><h2 id="simulator-showcase-heading">От расстановки до разбора</h2></div>
   <p>Один удар можно изучить целиком: восстановить позицию, попробовать свой вариант и увидеть, что изменилось.</p>
  </div>
  <div class="sim-showcase-grid">${features.map(({topic,title,body,art,link})=>`
   <article class="sim-showcase-feature">
    <div class="sim-showcase-icon">${art}</div>
    <p class="sim-showcase-topic">${topic}</p>
    <h3>${title}</h3>
    <p class="sim-showcase-body">${body}</p>
    ${link?`<a href="${link[1]}">${link[0]} <span aria-hidden="true">→</span></a>`:''}
   </article>`).join('')}</div>
  <div class="sim-showcase-example">
   <img src="./assets/academy/klapstos-cut.webp" width="1600" height="884" alt="Позиция перед клапштосом на резке в симуляторе OnBill" loading="lazy" decoding="async">
   <div><p class="sim-showcase-kicker">Пример из Академии</p><h3>Один удар, разные способы исполнения</h3>
    <p>На клапштосе сравните мягкий, средний и сильный удары. Положение битка после соударения зависит от сочетания силы и точки удара.</p>
    <a href="./academy.html#lesson">Посмотреть примеры <span aria-hidden="true">→</span></a>
   </div>
  </div>`;
 root.append(section);
 return section;
}
