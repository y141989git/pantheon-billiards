import {MAX_POWER} from './physics-russian.js?v=155';
import {createPhysicsClient} from './physics-client.js?v=155';

const labels = {
  object: ['Чужой', 'Прицельный шар в лузу'],
  inOffThick: ['Свой 1', 'Толстое касание'],
  inOffThin: ['Свой 2', 'Тонкое касание'],
  inOffAlternate: ['Свой · другой винт','Альтернативный вариант']
};

export function mountPocketShotMenu(parent, apply) {
  const client = createPhysicsClient(() => new Worker(new URL('./pocket-plan-worker.js?v=224', import.meta.url), {type: 'module'}));
  const dialog = document.createElement('dialog');
  dialog.id = 'labPocketPlans';
  dialog.setAttribute('aria-labelledby', 'labPlanTitle');
  dialog.innerHTML = '<div class="labPlanHeading"><strong id="labPlanTitle"></strong><button type="button" aria-label="Закрыть варианты удара" autofocus>×</button></div><p role="status"></p><div class="labPlanChoices"></div>';
  parent.append(dialog);
  const message = dialog.querySelector('[role=status]');
  const choices = dialog.querySelector('.labPlanChoices');
  const closeButton = dialog.querySelector('.labPlanHeading button');
  closeButton.onclick = () => dialog.close();
  dialog.onkeydown = dialog.onkeyup = event => event.stopPropagation();
  dialog.onclose = () => { if (!dialog.open) client.cancel(); };
  return {
    close() { if (dialog.open) dialog.close(); },
    async open(name,args) {
      if (dialog.open) return;
      client.cancel();
      dialog.querySelector('strong').textContent = name;
      choices.replaceChildren();
      const selectedBall=args?.onlyTarget?args.ballLabels?.[args.targetId]:null;
      message.textContent = args ? selectedBall?'Анализирую варианты · '+selectedBall+'…':
        'Анализирую варианты от ближайших шаров…' : 'На столе нужны биток и хотя бы один прицельный шар.';
      dialog.showModal();
      if (!args) return;
      const buttons = new Map();
      function show(key,plan) {
        if(buttons.has(key)||(key==='inOffAlternate'&&!plan))return;
        const [label,description]=labels[key];
        const button = document.createElement('button');
        button.type = 'button';
        button.disabled = !plan || ![plan.aim, plan.force, plan.tip?.side, plan.tip?.vertical].every(Number.isFinite)
          || plan.force <= 0 || plan.force > MAX_POWER || Math.hypot(plan.tip.side,plan.tip.vertical) > .650001;
        button.textContent = label;
        button.setAttribute('aria-label',label);
        const detail = document.createElement('small');
        const ball=args.ballLabels?.[plan?.targetId];
        const spin=plan?.tip?.side;
        const v=plan?.tip?.vertical;
        const lateral=Number.isFinite(spin)&&Math.abs(spin)>.03?(spin<0?'левый':'правый'):'';
        const vertical=Number.isFinite(v)&&Math.abs(v)>.04?(v<0?'нижний':'верхний'):'';
        const spinLabel=lateral?[lateral,vertical,'винт'].filter(Boolean).join(' '):
          vertical?(v>0?'накат':'оттяжка'):'центр битка';
        const sensitivity=Number.isFinite(plan?.toleranceHits)&&plan.toleranceHits<2?'чувствителен к резке':null;
        detail.textContent=button.disabled?description+' · не найден':[description,ball,spinLabel,sensitivity,'сила '+plan.force.toLocaleString('ru-RU',{maximumFractionDigits:2})].filter(Boolean).join(' · ');
        button.append(detail);
        button.onclick = () => { dialog.close(); apply(args,key,label,plan); };
        buttons.set(key,button);
        choices.append(button);
      }
      try {
        const result = await client.request('plan', args, value => {
          if(!dialog.open||!value.object)return;
          show('object',value.object);
          message.textContent='Чужой найден. Его уже можно выбрать, пока проверяю свояки.';
        });
        if (result.cancelled || !dialog.open) return;
        for (const key of Object.keys(labels)) show(key,result.value?.[key]);
        message.textContent = choices.querySelector(':enabled')
          ? 'Выбор выставит настройки, но не запустит удар.'
          : selectedBall?'Выбранный шар: '+selectedBall+'. Подтверждённое попадание не найдено.'
            :'В проверенных прямых вариантах попадание не найдено.';
      } catch {
        if(dialog.open)message.textContent=buttons.has('object')?'Чужой найден. Свояки не удалось проверить.':'Не удалось рассчитать варианты.';
      }
    }
  };
}
