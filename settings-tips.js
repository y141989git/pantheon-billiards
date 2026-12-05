export const FAST_MODE_TIP='Нажмите пробел ещё раз, пока шары катятся: движок досчитает удар до конца. Затем ищет прямого чужого: учитывает резку, ход битка и расстояние до лузы. Предлагает только вариант, который движок проверил при текущей силе и винте.';
const tips={
 labSidebarSpeed:FAST_MODE_TIP,
 labSidebarGuides:'Показывает продолжение движения после соударения или отскока. При скрытии стрелок сам удар не меняется.',
 labCueOnCloth:'Оставляет кий на сукне после завершения удара. Чтобы убрать его, воспользуйтесь командой «Поднять и перенести кий».',
 labPocketInteriorExperiment:'Включает опытный расчёт контактов с боковой и задней стенками лузы. Вертикальная глубина в повторе условная.',
 labAimAssist:'У луз прицел становится точнее за счёт замедления наведения. Двойной щелчок по лузе подбирает удар.',
 labPersonalSound:'Использует загруженные на этом устройстве записи ударов; недостающие звуки остаются встроенными.',
 labTrainingRespot:'В тренировке с двумя шарами ставит новый шар после одного забития и наводит на него кий.',
 labKeepImpact:'Оставляет в окне соударения стоп-кадр касания, пока остальные камеры продолжают повтор.',
 labContactSpin:'Рисует стрелки вращения в окне соударения. Само вращение не меняется.',
 labPocketInteriorLens:'Показывает поясняющую отметку контакта внутри лузы в замедленном повторе.',
 labReplayPocketLabels:'Подписывает вход в лузу, контакты и пролёт, когда движок их зарегистрировал.',
 labReplaySideMetrics:'Показывает численные обороты шара вдоль хода, сбоку и поперёк в боковом повторе.',
 labTableMarkings:'Показывает тонкие линии домов и центра на столе и в Slow Mo. На физику не влияет.',
 labSpeedMode:FAST_MODE_TIP,
 labReplayZoom:'В Slow Mo удваивает масштаб у касания шаров или у лузы, не меняя скорость повтора.',
 labBallSet:'Выбирает комплект 67 или 68 мм для русской пирамиды: диаметр и масса используются в модели и на рисунке.',
 labTableModel:'Меняет внешний вид стола, не свойства бортов, сукна и луз в расчёте.',
 labShowCueHands:'Показывает мост и бьющую руку одновременно сверху и сбоку.',
 labPocketKind:'Выберите, какой шар нужно забить: прицельный или свой биток.',
 labPocketAdjust:'Позволяет подбору удара менять силу и винт. Без флажка меняется только прицел.',
 labFontSize:'Меняет размер текста и элементов сайта, не размеры стола и шаров в модели.',
 labAngle:'Поворачивает кий вокруг битка. Влево и вправо можно регулировать стрелками.',
 labPower:'Выбирает силу следующего удара. Вверх прибавляет, вниз убавляет.',
 labSpinEffect:'Показывает направление и наклон оси бокового вращения во время движения и в Slow Mo. Не меняет физику.',
 labMotionTrail:'Показывает короткий шлейф за движущимися шарами. Он исчезает после остановки.',
 labTrace:'Оставляет на столе линии, по которым шары действительно прошли в последнем ударе. Это не прогноз.',
 labAuthor:'Показывает путь шаров из заранее размеченных кадров упражнения. Нужны включённые направляющие. На свободном столе ничего не добавляет.',
 labMatchProfile:'Подставляет параметры сукна и бортов, оценённые по указанному матчу.',
 labSpeedScale:'Множитель начальной скорости битка при той же силе на шкале.',
 labRoll:'Меняет замедление уже катящихся шаров.',
 labClothRoll:'Регулирует сопротивление качению отдельно от цвета и изображения сукна.',
 labSlide:'Меняет замедление при скольжении и переход от скольжения к качению.',
 labCushionPreset:'Выбирает отскок от прямых бортов: нормальный, более живой или приглушённый.',
 labRail:'Меняет, сколько скорости остаётся у шара после контакта с бортом.',
 labMouseStrokeEnabled:'Показывает боковой профиль и позволяет наносить удар мышью в этом профиле.',
 labBridgeLength:'Базовое расстояние от наклейки до опоры кия. На сильном ударе мост может отойти дальше.',
 labCueElevation:'Поднимает заднюю часть кия, когда мешает борт или нужен удар с наклоном.',
 labSquirt:'Меняет боковое отклонение битка сразу после удара с винтом.',
 labStriker:'Выбирает шар, по которому ударяет кий.',
 labTarget:'Выбирает прицельный шар для подсказок и наведения.',
 labGuides:'Показывает или прячет прогнозные линии движения шаров.',
 labTangent:'Показывает касательное направление битка сразу после соударения, без дальнейшей дуги.',
 labRebound:'Показывает прогнозные отскоки от бортов для обоих шаров.',
 labContactGuides:'Показывает стрелки продолжения после соударений и касаний борта.',
 labTableStroke:'В медитативном режиме: отведите палец вдоль кия назад и проведите вперёд. Начинает замах перетягиванием на пустом участке стола. В тренировке удерживайте Alt / Option: без него рамка выделяет шары.',
 labTableStrokeMode:'Самостоятельный удар зависит от скорости проводки; только замах бьёт при отпускании у моста с выбранной силой.',
 labTrainingMarks:'Показывает исходные места шаров для трёх последних ударов.',
 labStopZone:'Отмечает предполагаемую область, где шары остановятся после контакта.',
 labRiskExecution:'Включает разброс резки, силы и точки на битке в расчёте риска и реалистичной игре.',
 labRiskTable:'Добавляет вариации трения и упругости стола в реалистичные расчёты.',
 labRiskKind:'Задаёт, какой шар считать целью при оценке риска, если луза не назначена.',
 labRiskSamples:'Число прогонов риска: меньше быстрее, больше стабильнее.',
 labMatchPick:'Выбирает матчевый эпизод для сверки с видео.',
 labMatchCompareProfile:'Выбирает параметры стола для сравнения расчёта с матчем.',
 labMatchSpin:'Подставляет гипотезу о начальном вращении, если его не видно на записи.',
 labMatchTime:'Перематывает матчевый эпизод по кадрам.',
 labReferencePick:'Выбирает эталонный удар для проверки движка.',
 labTheoryToggle:'Открывает схему резки и направлений для свояков.',
 labTheoryWheel:'Рисует колесо направлений свояка прямо на столе.',
 labTheoryTarget:'Выбирает шар, через который играет свояк.',
 labTheoryPocket:'Выбирает целевую лузу для свояка.',
 labAnalysisToggle:'Открывает измерения текущего удара и отдельное управление воспроизведением.',
 labAnalysisRate:'Замедляет показ движения, не изменяя физику удара.',
 labAnalysisBall:'Выбирает шар для просмотра скорости и траектории.',
 labAnalysisEvents:'Выбирает, какие фактические контакты показывать в разборе.',
 labPocketLabToggle:'Открывает карту условий, при которых шар падает в лузу или отскакивает.',
 labRubberCompression:'Задаёт величину сжатия резины при сильных контактах.',
 labPocketLabType:'Выбирает лузу для построения карты входа.',
 labPocketLabOffset:'Сдвигает траекторию относительно центра устья в эксперименте.',
 labPocketLabSpin:'Задаёт боковое вращение для эксперимента с входом в лузу.',
 labMarkColor:'Выбирает цвет следующей тренировочной отметки.'
};
const buttons={
 labFocusMenuOpen:'Открывает меню полноэкранного стола.',
 labFocusMenuClose:'Закрывает меню, не меняя положение шаров.',
 labFocusExit:'Закрывает полноэкранный стол и возвращает обычную страницу.',
 labFullscreen:'Открывает обычный полноэкранный симулятор; на телефоне управление остаётся справа.',
 labQuietToggle:'Открывает режим «Стол» без лишних панелей.',
 labQuietToggleMobile:'Открывает режим «Стол» без лишних панелей.',
 labGuideMode:'Переключает короткие и полные стрелки, или убирает их.',
 labExitFullscreen:'Закрывает полноэкранный стол и возвращает обычную страницу.',
 labMenuToggle:'Открывает меню симулятора и настройки.',
 labToolsToggle:'Показывает панель прицела и точки на битке.',
 labStrokeMenuButton:'Открывает параметры бокового вида: мост, расстояние и положение кия.',
 labStrokeDetailsClose:'Закрывает параметры бокового вида.',
 labEquipmentReport:'Открывает сравнение комплектов шаров и методику замеров.',
 engineOpenHistory:'Открывает историю изменений OnBill с перечислением версий.',
 labReplay:'Воспроизводит последний удар в Slow Mo. Если шары ещё катятся, сначала досчитывает удар. Повторное нажатие останавливает повтор.',
 labMissReplay:'Повторяет удар в Slow Mo. Если лупа включена, показывает касание и вход в лузу крупнее.',
 labMissClose:'Закрывает подсказку об ударе, не меняя расстановку.',
 labMissLensClose:'Убирает лупу до конца этого повтора.',
 labStrike:'Клик выполняет удар с текущей силой. Удержание набирает силу с нуля. Если держите клавишу удара, Shift уменьшает силу.',
 labReset:'Возвращает шары, прицел и силу к моменту перед последним ударом.',
 labShotBack:'Возвращает исходную позицию предыдущего удара в истории.',
 labShotForward:'Открывает следующую сохранённую позицию в истории.',
 labSeriesReplay:'Воспроизводит записанные удары подряд.',
 labPhotoPosition:'Сохраняет снимок и параметры текущей расстановки в архив.',
 labPositionArchive:'Открывает сохранённые снимки и расстановки.',
 labArchiveClose:'Закрывает архив и возвращает к текущему столу.',
 labCutDock:'Возвращает панель резки на место справа от стола.',
 labFineClose:'Закрывает подробную настройку резки.',
 labBridgeType:'Переключает открытый и закрытый мост.',
 labExercises:'Открывает выбор тренировочного упражнения.',
 labFreeMode:'Возвращает к свободной расстановке симулятора.',
 labExerciseReplay:'Возвращает упражнение к начальной расстановке.',
 labExerciseCard:'Открывает карточку и описание текущего упражнения.',
 labExerciseClose:'Закрывает список упражнений, не выбирая новое.',
 labPredict:'Показывает результат расчёта без изменения текущей расстановки.',
 labNext:'Продолжает упражнение со следующего удара.',
 labClear:'Снимает все шары и разметку с текущего стола.',
 labAnchorClose:'Закрывает настройки лузы и привязки.',
 labAnchorAttach:'Привязывает опорную точку выбранного шара к этой лузе.',
 labAnchorPot:'Подбирает прицел для забития выбранного шара в эту лузу.',
 labAnchorDetach:'Снимает привязку шара к лузе.',
 labTipPopupCenter:'Сбрасывает боковой и вертикальный винт, ставит наклейку в центр битка.',
 labCenter:'Сбрасывает боковой и вертикальный винт, ставит наклейку в центр битка.',
 labClothClose:'Закрывает оформление стола.',
 labClothClean:'Убирает следы и потёртости с рисунка сукна.',
 labClothWorn:'Показывает естественные следы игры на рисунке сукна.',
 labExtrasClose:'Закрывает настройки, сохраняя уже выбранные параметры.',
 labHotkeysClose:'Закрывает справочник горячих клавиш.',
 coachToggle:'Открывает симулятор или конструктор текущей дисциплины.',
 libraryTab:'Открывает каталог упражнений текущей дисциплины.',
 labTab:'Открывает симулятор с рабочей расстановкой.',
 mastersTab:'Открывает каталог реальных матчевых ударов.',
 editorTab:'Открывает редактор упражнений и расстановок.',
 engineTab:'Открывает справочник по физическому движку.',
 manualTab:'Открывает методические материалы текущей дисциплины.',
 historyTab:'Открывает журнал изменений сайта.',
 expandTable:'Увеличивает стол в карточке текущего упражнения.',
 exerciseGame:'Переносит упражнение в симулятор.',
 closeWide:'Закрывает увеличенный вид упражнения.',
 backToList:'Возвращает к списку упражнений.',

 labFocusStay:'Закрыть меню и продолжить текущую расстановку.',
 labLibrary:'Открыть библиотеку упражнений русского бильярда.',
 labEditor:'Открыть редактор расстановок и упражнений.',
 labEngine:'Показать параметры и ограничения физической модели.',
 mastersTop:'Открыть каталог ударов, разобранных по матчам.',
 labHistory:'Показать список изменений по версиям.',
 labFocusRealistic:'Стрелки показывают расчёт без ошибок. Возможны небольшие отклонения: шар может упасть, остаться в губках или отскочить от них до падения. Оценка шансов: «Риск удара» (Монте-Карло).',
 labFocusExact:'Считает удар с выставленными параметрами без случайного разброса.',
 labRandomObject:'Создаёт тренировочную расстановку с проверенным ударом по чужому.',
 labRandomSelf:'Создаёт тренировочную расстановку с проверенным свояком.',
 labPocketMode:'Даёт выбрать лузу на столе, чтобы подобрать удар.',
 labPyramid:'Расставляет пятнадцать белых пирамидой и ставит биток в дом.',
 labSettingsToggle:'Открывает настройки игры, оформления и физической модели.',
 labClothToggle:'Позволяет поменять цвет и состояние сукна, а также оформление стола.',
 labFocusTheme:'Переключает светлую и тёмную темы сайта.',
 labSound:'Включает или выключает звуки ударов.',
 labQuickKeys:'Показывает список клавиш управления.',
 labQuickGuides:'Включает или выключает стрелки после контактов шаров.',
 labFineAim:'Открывает точную настройку резки для выбранного шара.',
 labRefresh:'Обновляет страницу, сохраняя открытую расстановку.',
 labMenuLibrary:'Открывает библиотеку упражнений.',
 labMenuEditor:'Открывает редактор упражнений.',
 labMenuEngine:'Открывает паспорт физического движка.',
 labMenuMasters:'Открывает каталог матчевых ударов.',
 labMenuHistory:'Показывает журнал обновлений сайта.',
 labMenuPredict:'Рассчитывает текущий удар, не двигая настоящую расстановку.',
 labMenuClear:'Снимает все шары со стола.',
 labFontReset:'Возвращает исходный размер шрифта сайта.',
 labSettingsKeys:'Открывает справочник горячих клавиш.',
 labCalSave:'Запоминает текущие параметры стола для следующих сеансов.',
 labCalReset:'Возвращает стандартные параметры физики.',
 labRiskRun:'Многократно прогоняет удар с выбранными допусками и оценивает шанс попасть.',
 labReferenceLoad:'Ставит выбранный эталонный удар на рабочий стол.',
 labReferenceRun:'Сравнивает расчёт для выбранного эталона с его контрольным результатом.',
 labReferenceAll:'Проверяет все эталоны на отклонения от контрольного результата.',
 labTheoryHalf:'Устанавливает резку в полшара для выбранного свояка.',
 labTheoryCheck:'Проверяет текущую резку по теоретической схеме свояка.',
 labAnalysisPause:'Ставит анимацию текущего удара на паузу или продолжает её.',
 labAnalysisStep:'В режиме паузы продвигает модель на 10 миллисекунд.',
 labPocketLabRun:'Строит карту попаданий и отказов для выбранной лузы.',
 labMarkRest:'Показывает или скрывает машинку вместо обычного моста.',
 labRuler:'Измеряет положение шара от лузы или опорной точки.',
 labMarkArrow:'Рисует стрелку-разметку на столе.',
 labMarkZone:'Рисует тренировочную зону.',
 labMarkSelect:'Позволяет передвинуть или изменить выбранную отметку.',
 labMarkDelete:'Удаляет выделенную отметку.',
 labRemove:'Убирает выбранный шар со стола, не трогая остальные.'
};
const sections={
 'Звук · проверка ударов':'Прослушать отдельные звуки кия, бортов и луз, не выполняя удар.',
 'Калибровка стола и силы':'Изменить параметры замедления и отскока, сравнить с контрольными значениями.',
 'Риск удара · Монте-Карло':'Проверить, как небольшие отклонения параметров меняют исход удара.',
 'Разбор матча · Видео и движок':'Сравнить движение из видео с расчётом симулятора.',
 'Physics Lab · Эталонные удары':'Запустить тесты против зафиксированных контрольных ударов.',
 'Как читать колесо и зоны 1–6':'Открыть объяснение зон и направлений на схеме свояка.'
};
const noShortcut='Нет отдельной горячей клавиши';
const shortcuts={
 labFullscreen:'F',labExitFullscreen:'F / Esc',labFocusExit:'F / Esc',
 labFocusMenuClose:'Esc',labFocusStay:'Esc',
 labQuietToggle:'G / П',labQuietToggleMobile:'G / П',labGuideMode:'L / Д',labStrike:'Пробел',
 labReplay:'R / К',labMissReplay:'R / К',labPower:'↑ / ↓',labAngle:'← / →',
 labReset:'Q / Й',labShotBack:'[',labShotForward:']',
 labMarkDelete:'Delete / Backspace',labClothClose:'Esc',labHotkeysClose:'Esc',
 labExtrasClose:'Esc',labStrokeDetailsClose:'Esc',labArchiveClose:'Esc',closeWide:'Esc'
};
const names={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Пробел',Escape:'Esc',Backspace:'Backspace',Enter:'Enter',q:'Q / Й',n:'N / Т',r:'R / К',e:'E / У'};
const buttonSelector='button, input[type=button], input[type=submit], [role=button]';
const state=new WeakMap(),installed=new WeakSet();
const actionText=item=>item.getAttribute('aria-label')||item.value||item.textContent?.trim().replace(/\s+/g,' ');
const trimmed=s=>s?.replace(/\s*·\s*Нет отдельной горячей клавиши\.?$/i,'').trim();
function shortcutFor(item,id){
 const {hotkey,meta,alt,shift}=item.dataset;
 if(hotkey)return [meta==='true'?'⌘ / Ctrl':'',alt==='true'?'Alt':'',shift==='true'?'Shift':'',names[hotkey]??hotkey.toUpperCase()].filter(Boolean).join(' + ');
 if(item.matches('.masters-play'))return 'Пробел';
 if(item.matches('#labPocketPlans .labPlanHeading button'))return 'Esc';
 return shortcuts[id]??noShortcut;
}
function groupHelp(item,text){
 if(item.matches('[data-mode]'))return text+' — переключает дисциплину, сохраняя её настройки отдельно.';
 if(item.matches('[data-theme-toggle]'))return 'Переключает светлую и тёмную темы оформления.';
 if(item.matches('[data-reality]'))return item.dataset.reality==='realistic'?buttons.labFocusRealistic:buttons.labFocusExact;
 if(item.matches('[data-cloth]'))return 'Выбирает цвет сукна: '+text+'.';
 if(item.matches('[data-rail-theme]'))return 'Выбирает отделку бортов: '+text+'.';
 if(item.matches('[data-cue-skin]'))return 'Меняет рисунок кия: '+text+'.';
 if(item.matches('[data-lab-cut-preset], [data-cut-preset]'))return 'Устанавливает резку: '+text+'.';
 if(item.matches('[data-tip-length], [data-side-tip-length], [data-spin-tip]'))return 'Перемещает точку удара на битке: '+text+'.';
 if(item.matches('[data-audio-test], [data-sound-test], [data-impact-preview], [data-match-sound]'))return 'Прослушать отдельный звук без выполнения удара: '+text+'.';
 if(item.matches('.labPlanChoices button'))return 'Подставляет параметры варианта «'+text+'», но не выполняет удар.';
 if(item.matches('[data-pocket-hit]'))return text+'. Двойное нажатие показывает варианты забития.';
 if(item.matches('.exerciseOpen'))return 'Открывает карточку упражнения: '+text+'.';
 if(item.matches('.attemptMark'))return text+'. Повторное нажатие снимает отметку.';
 if(item.matches('.attemptReset'))return 'Сбрасывает отметки о выполнении текущей серии подходов.';
 if(item.matches('.masters-play'))return 'Воспроизводит выбранный эпизод или ставит его на паузу.';
 if(item.matches('.masters-transfer'))return 'Переносит расстановку и параметры удара в рабочий симулятор.';
 if(item.matches('.masters-mode-match'))return 'Показывает измеренное движение шаров по видеозаписи.';
 if(item.matches('.masters-mode-model'))return 'Пересчитывает удар по модели с выбранной точкой на битке.';
 if(item.matches('#labArchiveList button'))return 'Действие с выбранной записью архива: '+text+'.';
 if(item.matches('.masters-reset'))return 'Возвращает эпизод к первому кадру.';
 if(item.matches('.masters-options button'))return 'Открывает матчевый эпизод: '+text+'.';
 if(item.matches('#labShelf button, #poolPalette button, #shelfBalls button'))return text+'. Выберите шар, затем укажите его место на столе.';
 return null;
}
function applyButtonTip(item){
 // Touch layout supplies its own hold-to-strike hint, not a keyboard shortcut.
 if(item.id==='labStrike'&&item.closest('#labPanel.labTouchPower'))return;
 const svg=item.namespaceURI==='http://www.w3.org/2000/svg';
 const nativeTitle=svg?item.querySelector(':scope > title')?.textContent:item.getAttribute('title');
 const previous=state.get(item);
 const id=item.dataset.focusAction??item.id,key=Object.hasOwn(item.dataset,'customShortcut')?(item.dataset.customShortcut||noShortcut):shortcutFor(item,id);
 if(previous&&nativeTitle===previous.title&&key===previous.key)return;
 const original=trimmed(nativeTitle)||previous?.original;
 const source=key!==noShortcut&&original?original.replace(/\s*·\s*(?:G|F(?:\s*\/\s*Esc)?|Esc|P\s*\/\s*З|\[|\]|Delete\s*\/\s*Backspace)$/,''):original;
 if(item.hasAttribute('data-inline-tip'))return;
 const label=source||actionText(item)||'Действие';
 const hotkeyDescription=item.dataset.hotkey&&(item.closest('.labKeyRow')?.querySelector('strong')?.textContent?.trim()||actionText(item));
 const help=(hotkeyDescription?'Выполняет команду «'+hotkeyDescription.replace(/^Выполнить:\s*/,'')+'».':null)||
  buttons[id]||groupHelp(item,label)||label;
 const title=help+' · '+key;
 state.set(item,{original,title,key});
 if(svg){let node=item.querySelector(':scope > title');if(!node){node=item.ownerDocument.createElementNS(item.namespaceURI,'title');item.prepend(node);}if(node.textContent!==title)node.textContent=title;}
 else if(nativeTitle!==title)item.title=title;
 // Escape cancels a pending selection; it does not open pocket selection.
 if(id==='labPocketMode')item.removeAttribute('aria-keyshortcuts');
}

const toggleSelector='#labPanel label, #poolPanel label, #homeSettings label';
function arrangeSettingToggle(label){
 if(label.classList.contains('onbSettingToggle'))return;
 const control=label.control;
 if(!control||control.type!=='checkbox'||control.parentElement!==label||
    label.querySelector('button,a,select,textarea,input:not([type="checkbox"])'))return;
 const help=control.dataset.settingHelp||tips[control.id]||trimmed(label.title||control.title);
 if(help){label.title=help;label.dataset.settingHelp=help;control.setAttribute('aria-description',help);}
 const children=[...label.childNodes].filter(child=>child!==control);
 if(!children.some(child=>child.textContent?.trim()))return;
 const words=label.ownerDocument.createElement('span');
 words.className='onbSettingToggleText';words.append(...children);
 label.prepend(words);
 label.classList.add('onbSettingToggle');
}
function installSettingFocusTips(root,doc){
 let note;
 const hide=()=>{if(note)note.hidden=true;};
 root.addEventListener('focusin',event=>{
  const item=event.target;
  const label=item.labels?.[0]??item.closest?.('label');
  const help=item.dataset?.settingHelp??label?.dataset.settingHelp
   ??(item.matches?.('#labPanel :is(input,select,summary)')?(label?.title||item.title):'');
  if(!help||!item.matches?.(':focus-visible'))return;
  const host=item.closest('dialog[open]')??doc.fullscreenElement??doc.body;
  if(!note){note=doc.createElement('div');note.className='onbSettingFocusTip';note.setAttribute('aria-hidden','true');}
  host.append(note);note.textContent=help;note.hidden=false;
  const a=(label??item).getBoundingClientRect(),width=note.offsetWidth,height=note.offsetHeight;
  const w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight;
  note.style.left=Math.max(8,Math.min(w-width-8,a.left))+'px';
  note.style.top=(a.bottom+height+14>h?Math.max(8,a.top-height-6):a.bottom+6)+'px';
 });
 root.addEventListener('focusout',hide);
 root.addEventListener('scroll',hide,true);
 root.addEventListener('keydown',event=>{if(event.key==='Escape')hide();},true);
}

export function applySettingTips(root=document){
 for(const [id,help] of Object.entries(tips)){
  const item=root.getElementById?.(id)??root.querySelector('[id="'+id+'"]');if(!item)continue;
  const title=help+' · '+(Object.hasOwn(item.dataset,'customShortcut')?(item.dataset.customShortcut||noShortcut):(shortcuts[id]??noShortcut));
  item.title=title;item.dataset.settingHelp=help;item.setAttribute('aria-description',help);
  const label=item.closest('label')??root.querySelector('label[for="'+id+'"]');if(label){label.title=title;label.dataset.settingHelp=help;}
 }
 for(const item of root.querySelectorAll('#labExtras input[name="labCueFinish"]')){
  const label=item.closest('label');
  if(label)label.title=(item.value==='burgundy'?'Тёмно-бордовый биток без точек; физические свойства прежние.':'Жёлтый биток с красными метками вращения.')+' · '+noShortcut;
 }
 for(const item of root.querySelectorAll('#labPanel summary')){
  const help=sections[item.textContent.trim()];if(help)item.title=help+' · '+noShortcut;
 }
 root.querySelectorAll(toggleSelector).forEach(arrangeSettingToggle);
 root.querySelectorAll(buttonSelector).forEach(applyButtonTip);
 if(installed.has(root))return;
 installed.add(root);
 // Buttons inserted with archive rows, pocket plans, Masters and editor
 // badges must receive tips before hover, including disabled buttons.
 const doc=root.nodeType===9?root:root.ownerDocument,observe=root.nodeType===9?root.documentElement:root;
 installSettingFocusTips(root,doc);
 const Observer=doc.defaultView?.MutationObserver;
 if(Observer){new Observer(records=>{
  for(const record of records){
   if(record.type==='attributes'){if(record.target.matches(buttonSelector))applyButtonTip(record.target);continue;}
   for(const node of record.addedNodes)if(node.nodeType===1){
    if(node.matches(toggleSelector))arrangeSettingToggle(node);
    node.querySelectorAll(toggleSelector).forEach(arrangeSettingToggle);
    if(node.matches(buttonSelector))applyButtonTip(node);
    node.querySelectorAll(buttonSelector).forEach(applyButtonTip);
   }
  }
 }).observe(observe,{subtree:true,childList:true,attributes:true,attributeFilter:['title','data-custom-shortcut']});}
}
