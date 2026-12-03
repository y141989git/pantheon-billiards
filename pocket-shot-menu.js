import {createPhysicsClient} from './physics-client.js?v=100';

const labels = {
  object: ['Чужой', 'Прицельный шар в лузу'],
  inOffThick: ['Свой 1', 'Толстое касание'],
  inOffThin: ['Свой 2', 'Тонкое касание']
};

export function mountPocketShotMenu(parent, apply) {
  const client = createPhysicsClient(() => new Worker(new URL('./pocket-plan-worker.js?v=116', import.meta.url), {type: 'module'}));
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
      message.textContent = args ? 'Подбираю прямые варианты…' : 'Сначала выберите прицельный шар.';
      dialog.showModal();
      if (!args) return;
      try {
        const result = await client.request('plan', args);
        if (result.cancelled || !dialog.open) return;
        for (const [key, [label, description]] of Object.entries(labels)) {
          const plan = result.value?.[key];
          const button = document.createElement('button');
          button.type = 'button';
          button.disabled = !plan || ![plan.aim, plan.force, plan.tip?.side, plan.tip?.vertical].every(Number.isFinite)
            || plan.force <= 0 || plan.force > 4 || Math.hypot(plan.tip.side,plan.tip.vertical) > .650001;
          button.textContent = label;
          button.setAttribute('aria-label',label);
          const detail = document.createElement('small');
          detail.textContent = button.disabled ? description + ' · не найден' : description + ' · сила ' + plan.force.toLocaleString('ru-RU',{maximumFractionDigits:2});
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
