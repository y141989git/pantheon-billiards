const track = new URL('./assets/after-the-break-lofi.mp3', import.meta.url).href;
const title = 'После разбоя';
const labels = {
  paused: ['▶', 'Включить музыку: '+title],
  loading: ['…', 'Отменить загрузку музыки: '+title],
  playing: ['⏸', 'Поставить музыку на паузу: '+title],
  error: ['↻', 'Музыка недоступна. Повторить: '+title],
};

export function mountLabMusic(panel) {
  const buttons = [...panel.querySelectorAll('[data-lab-music]')];
  const status = panel.querySelector('#labMusicStatus');
  let audio, state = 'paused', request = 0;

  function render(next, announcement = '') {
    state = next;
    const [icon, label] = labels[next];
    for (const button of buttons) {
      button.dataset.musicState = next;
      button.firstElementChild.textContent = icon;
      button.setAttribute('aria-label', label);
      button.title = label;
    }
    status.textContent = announcement;
  }

  function pause(announce = false) {
    ++request;
    render('paused', announce ? 'Музыка на паузе.' : '');
    audio?.pause();
  }

  function fail() {
    if (state !== 'loading' && state !== 'playing') return;
    ++request;
    render('error', 'Не удалось включить музыку. Нажмите кнопку, чтобы попробовать ещё раз.');
    audio?.pause();
  }

  function play() {
    if (panel.hidden) return;
    if (state === 'loading' || state === 'playing') {
      pause(true);
      return;
    }
    if (!audio) {
      audio = document.createElement('audio');
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0.2;
      audio.hidden = true;
      panel.append(audio);
      audio.addEventListener('error', fail);
      audio.addEventListener('pause', () => {
        if (audio.paused && state === 'playing') pause();
      });
    }
    if (!audio.hasAttribute('src') || audio.error) audio.src = track;
    const current = ++request;
    render('loading');
    audio.play().then(() => {
      if (current === request) render('playing', 'Играет «'+title+'».');
    }, () => {
      if (current === request) fail();
    });
  }

  for (const button of buttons) button.addEventListener('click', play);
  new MutationObserver(() => {
    if (panel.hidden) pause();
  }).observe(panel, {attributes: true, attributeFilter: ['hidden']});
  window.addEventListener('pagehide', () => pause());
}
