import {createPhysicsClient} from './physics-client.js?v=100';

const labels = {
  object: ['Чужой', 'Прицельный шар в лузу'],
  inOffThick: ['Свой 1', 'Толстое касание'],
  inOffThin: ['Свой 2', 'Тонкое касание'],
  inOffAlternate: ['Свой · другой винт','Альтернативный вариант']
};

export function mountPocketShotMenu(parent, apply) {
  const client = createPhysicsClient(() => new Worker(new URL('./pocket-plan-worker.js?v=129', import.meta.url), {type: 'module'}));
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
      dialog.querySelector('strong').textContent = name + ' луза';
      choices.replaceChildren();
      message.textContent = args ? 'Проверяю прямые варианты от ближайших шаров…' : 'На столе нужны биток и хотя бы один прицельный шар.';
      dialog.showModal();
      if (!args) return;
      try {
        const result = await client.request('plan', args);
        if (result.cancelled || !dialog.open) return;
        for (const [key, [label, description]] of Object.entries(labels)) {
          const plan = result.value?.[key];
          if(key==='inOffAlternate'&&!plan)continue;
          const button = document.createElement('button');
          button.type = 'button';
          button.disabled = !plan || ![plan.aim, plan.force, plan.tip?.side, plan.tip?.vertical].every(Number.isFinite)
            || plan.force <= 0 || plan.force > 4 || Math.hypot(plan.tip.side,plan.tip.vertical) > .650001;
          button.textContent = label;
          button.setAttribute('aria-label',label);
          const detail = document.createElement('small');
          const ball=args.ballLabels?.[plan?.targetId];
          const spin=plan?.tip?.side;
          const spinLabel=Number.isFinite(spin)&&Math.abs(spin)>.03?(spin<0?'левый винт':'правый винт'):'без бокового';
          detail.textContent=button.disabled?description+' · не найден':[description,ball,spinLabel,'сила '+plan.force.toLocaleString('ru-RU',{maximumFractionDigits:2})].filter(Boolean).join(' · ');
          button.append(detail);
          button.onclick = () => { dialog.close(); apply(args,key,label,plan); };
          choices.append(button);
        }
        message.textContent = choices.querySelector(':enabled')
          ? 'Выбор выставит настройки, но не запустит удар.'
          : 'В проверенных прямых вариантах попадание не найдено.';
      } catch {
        if (dialog.open) message.textContent = 'Не удалось рассчитать варианты.';
      }
    }
  };
}
