(() => {
  'use strict';

  const byId = (id) => document.getElementById('ec-' + id);
  const viewer = byId('viewer'), loadBox = byId('load'), retry = byId('retry');
  const chooser = byId('case'), playButton = byId('play'), slider = byId('time');
  const rate = byId('rate'), restart = byId('restart'), impactButton = byId('impact');
  const appRoot = new URL('./', location.href);
  const stage = {x:37,y:24,w:606,h:303};
  const seconds = new Intl.NumberFormat('ru-RU', {minimumFractionDigits:2,maximumFractionDigits:2});
  const number = (v) => typeof v === 'number' && Number.isFinite(v);
  const text = (v) => typeof v === 'string' ? v.trim() : '';
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  const sx = (x) => stage.x + stage.w * x;
  const sy = (y) => stage.y + stage.h * y;
  const coord = (x,y) => sx(x).toFixed(2) + ',' + sy(y).toFixed(2);

  let cases = [], current = null, at = 0, playing = false, animation = 0, lastTick = null;

  function safeHref(value, fallback) {
    if (!text(value)) return fallback;
    try {
      const u = new URL(value, appRoot);
      if (u.origin === appRoot.origin && u.pathname.startsWith(appRoot.pathname)) return u.href;
    } catch {}
    return fallback;
  }

  function sourceHref(value) {
    if (!text(value)) return null;
    try {
      const url = new URL(value,appRoot);
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
      if (url.origin === appRoot.origin && url.pathname.startsWith(appRoot.pathname)) return url.href;
    } catch {}
    return null;
  }

  function readTrace(v) {
    if (!v || !Array.isArray(v.points)) return null;
    const byTime = new Map();
    for (const p of v.points) {
      if (!Array.isArray(p) || p.length < 3 || !p.slice(0,3).every(number) || p[0] < 0) continue;
      if (p[1] < -0.12 || p[1] > 1.12 || p[2] < -0.12 || p[2] > 1.12) continue;
      byTime.set(p[0], [p[0],p[1],p[2]]);
    }
    const points = [...byTime.values()].sort((a,b) => a[0] - b[0]);
    return points.length > 1 ? {label:text(v.label),speed:text(v.speed),points,coord:points.map((p)=>coord(p[1],p[2]))} : null;
  }

  function readCases(list) {
    const ids = new Set();
    return (Array.isArray(list) ? list : []).flatMap(v => {
      if (!v || !text(v.id) || !text(v.title) || ids.has(v.id)) return [];
      const before = readTrace(v.before), after = readTrace(v.after);
      if (!before || !after) return [];
      const extent = Math.max(before.points.at(-1)[0],after.points.at(-1)[0]);
      const duration = number(v.duration) && v.duration > 0 ? v.duration : extent;
      if (!(duration > 0)) return [];
      ids.add(v.id);
      return [{
        id:v.id, title:text(v.title), subtitle:text(v.subtitle), kind:v.kind === 'pocket' ? 'pocket' : 'rail',
        details:(Array.isArray(v.details)?v.details:[]).map(text).filter(Boolean),
        observation:text(v.observation), simulationLabel:text(v.simulationLabel), source:sourceHref(v.sourceHref), simulatorHref:safeHref(v.simulatorHref,'./#lab'),
        duration, impactTime:number(v.impactTime) && v.impactTime >= 0 && v.impactTime <= duration ? v.impactTime : null,
        before,after
      }];
    });
  }

  function makeBoard(host, side) {
    // All interpolated names are fixed strings, never data from the manifest.
    host.innerHTML =
      '<svg viewBox="0 0 680 351" focusable="false">' +
        '<defs>' +
          '<linearGradient id="wood-'+side+'" x2="0" y2="1"><stop stop-color="#784b36"/><stop offset=".45" stop-color="#4e2c24"/><stop offset="1" stop-color="#764a36"/></linearGradient>' +
          '<linearGradient id="felt-'+side+'" x2="1" y2="1"><stop stop-color="#268476"/><stop offset="1" stop-color="#155e51"/></linearGradient>' +
          '<radialGradient id="ball-'+side+'" cx=".33" cy=".27" r=".77"><stop stop-color="#fffef6"/><stop offset=".63" stop-color="#fff0c5"/><stop offset="1" stop-color="#b5843e"/></radialGradient>' +
          '<clipPath id="field-'+side+'"><rect x="31" y="18" width="618" height="315" rx="5"/></clipPath>' +
        '</defs>' +
        '<rect width="680" height="351" fill="#15333a"/>' +
        '<rect x="11" y="8" width="658" height="335" rx="19" fill="url(#wood-'+side+')" stroke="#966648" stroke-width="2"/>' +
        '<rect x="26" y="17" width="628" height="317" rx="12" fill="#1b5449" stroke="#321f1a" stroke-width="2"/>' +
        '<rect x="37" y="24" width="606" height="303" rx="3" fill="url(#felt-'+side+')" stroke="#54a491" stroke-width="1.2"/>' +
        '<path d="M188.5 26 V325 M340 26 V325 M491.5 26 V325 M39 175.5 H641" fill="none" stroke="#d0f4e5" stroke-opacity=".12" stroke-dasharray="3 7"/>' +
        '<path d="M188 12 l3 3 -3 3 -3 -3z M340 12 l3 3 -3 3 -3 -3z M492 12 l3 3 -3 3 -3 -3z M188 333 l3 3 -3 3 -3 -3z M340 333 l3 3 -3 3 -3 -3z M492 333 l3 3 -3 3 -3 -3z" fill="#d7b99b" fill-opacity=".8"/>' +
        '<g fill="#15282b" stroke="#724631" stroke-width="2">' +
          '<circle cx="36" cy="24" r="10"/><circle cx="340" cy="21" r="10"/><circle cx="644" cy="24" r="10"/>' +
          '<circle cx="36" cy="327" r="10"/><circle cx="340" cy="330" r="10"/><circle cx="644" cy="327" r="10"/>' +
        '</g>' +
        '<g clip-path="url(#field-'+side+')">' +
          '<polyline class="hint-path" fill="none" stroke-width="2" stroke-dasharray="4 6" points=""/>' +
          '<polyline class="travel-path" fill="none" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points=""/>' +
        '</g>' +
        '<circle class="marker" r="10" fill="none" stroke-width="2" stroke-dasharray="3 3"/>' +
        '<g class="piece"><ellipse cx="1" cy="4" rx="7.5" ry="5" fill="#102e27" opacity=".5"/>' +
          '<circle r="6.8" fill="url(#ball-'+side+')" stroke="#a98446" stroke-width=".65"/></g>' +
      '</svg>';
    return {
      future:host.querySelector('.hint-path'), trail:host.querySelector('.travel-path'),
      marker:host.querySelector('.marker'),piece:host.querySelector('.piece'),fullPath:''
    };
  }

  const boardBefore = makeBoard(byId('before-board'),'before');
  const boardAfter = makeBoard(byId('after-board'),'after');

  function atTime(trace,t) {
    const p = trace.points;
    if (t <= p[0][0]) return {index:0,x:p[0][1],y:p[0][2]};
    if (t >= p.at(-1)[0]) return {index:p.length-1,x:p.at(-1)[1],y:p.at(-1)[2]};
    let lo = 0, hi = p.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (p[m][0] > t) hi = m; else lo = m;
    }
    const a = p[lo], b = p[hi], r = (t - a[0]) / (b[0] - a[0]);
    return {index:lo,x:a[1] + (b[1] - a[1])*r,y:a[2] + (b[2] - a[2])*r};
  }

  function setupBoard(board, trace) {
    board.future.setAttribute('points', trace.coord.join(' '));
    board.fullPath = '';
    board.marker.toggleAttribute('hidden', current.impactTime === null);
    if (current.impactTime !== null) {
      const p = atTime(trace,current.impactTime);
      board.marker.setAttribute('cx',sx(p.x));
      board.marker.setAttribute('cy',sy(p.y));
    }
  }

  function paintBoard(board,trace) {
    const p = atTime(trace,at), d = coord(p.x,p.y);
    board.piece.setAttribute('transform','translate('+d+')');
    if (board.tailIndex !== p.index || !board.fullPath) {
      board.tailIndex = p.index;
      board.fullPath = trace.coord.slice(0,p.index+1).join(' ');
    }
    board.trail.setAttribute('points',board.fullPath+' '+d);
    board.marker.classList.toggle('on',current.impactTime !== null && Math.abs(at-current.impactTime) < 0.06);
  }

  function paint() {
    if (!current) return;
    paintBoard(boardBefore,current.before);
    paintBoard(boardAfter,current.after);
    slider.value = at;
    let phase = '';
    if (current.impactTime !== null) {
      phase = Math.abs(at-current.impactTime) <= 0.015 ? 'Момент касания' :
        at < current.impactTime ? 'До касания' : 'После касания';
    }
    const shown = seconds.format(at)+' / '+seconds.format(current.duration)+' с';
    byId('phase').textContent = phase;
    byId('clock').textContent = shown;
    slider.setAttribute('aria-valuetext', shown + (phase ? ', '+phase : ''));
  }

  function syncPlayButton() {
    byId('play-icon').textContent = playing ? 'Ⅱ' : '▶';
    byId('play-text').textContent = playing ? 'Пауза' : 'Воспроизвести';
    playButton.setAttribute('aria-pressed',String(playing));
  }

  function pause() {
    playing = false;
    if (animation) cancelAnimationFrame(animation);
    lastTick = null;
    animation = 0;
    syncPlayButton();
  }

  function tick(stamp) {
    if (!playing) return;
    if (lastTick !== null) {
      at = Math.min(current.duration, at + (stamp-lastTick)*Number(rate.value)/1000);
      paint();
    }
    lastTick = stamp;
    if (at >= current.duration) pause();
    else animation = requestAnimationFrame(tick);
  }

  function showCase(id, updateUrl) {
    current = cases.find(c=>c.id===id) || cases[0];
    if (!current) return;
    pause();
    chooser.value = current.id;
    byId('case-kind').textContent = current.kind === 'pocket' ? 'Вход в лузу' : 'Отскок от борта';
    byId('case-title').textContent = current.title;
    const subtitle = byId('case-subtitle');
    subtitle.textContent = current.subtitle;
    subtitle.hidden = !current.subtitle;
    const stamp = byId('simulation-label');
    stamp.textContent = current.simulationLabel;
    stamp.hidden = !current.simulationLabel;
    for (const side of ['before','after']) {
      byId(side+'-title').textContent = current[side].label;
      const metric = byId(side+'-speed');
      metric.textContent = current[side].speed;
      metric.hidden = !current[side].speed;
    }
    const list = byId('details');
    list.replaceChildren(...current.details.map(s => {const li=document.createElement('li');li.textContent=s;return li;}));
    list.hidden = !current.details.length;
    const observation = byId('observation');
    observation.textContent = current.observation;
    observation.hidden = !current.observation;
    const source = byId('source');
    if (current.source) source.href = current.source; else source.removeAttribute('href');
    source.hidden = !current.source;
    byId('simulator').href = current.simulatorHref;
    slider.max = current.duration;
    byId('impact-mark').hidden = impactButton.hidden = current.impactTime === null;
    if (current.impactTime !== null) byId('impact-mark').style.setProperty('--impact',(current.impactTime/current.duration*100)+'%');
    setupBoard(boardBefore,current.before);
    setupBoard(boardAfter,current.after);
    at = 0;
    paint();
    if (updateUrl) {
      const u = new URL(location.href);
      u.searchParams.set('case',current.id);
      history.replaceState(null,'',u);
    }
  }

  function showVersions(list) {
    const cards = (Array.isArray(list) ? list : []).flatMap(v => {
      if (!v || !text(v.title)) return [];
      const a = document.createElement('article');
      a.className = 'release';
      const tag = document.createElement('p'), title = document.createElement('h3'), body = document.createElement('p');
      tag.className = 'eyebrow';tag.textContent=text(v.tag);
      title.textContent=text(v.title);body.textContent=text(v.body);
      if (tag.textContent) a.append(tag);
      a.append(title);
      if (body.textContent) a.append(body);
      const href = safeHref(v.link,null);
      if (href) {
        const link = document.createElement('a');link.href=href;link.textContent='Подробнее';
        link.setAttribute('aria-label','Подробнее: '+title.textContent);a.append(link);
      }
      return [a];
    });
    byId('release-cards').replaceChildren(...cards);
    byId('versions').hidden = !cards.length;
  }

  async function load() {
    retry.hidden = true;
    byId('load-message').textContent = 'Загружаю сравнения…';
    try {
      const response = await fetch('./engine-compare-data.json', {cache:'no-cache'});
      if (!response.ok) throw new Error('Data request failed');
      const data = await response.json();
      cases = readCases(data?.cases);
      if (!cases.length) throw new Error('No usable recordings');
      chooser.replaceChildren(...cases.map(c=>new Option(c.title,c.id)));
      showVersions(data?.versions);
      const notes = byId('notes');
      notes.textContent = Array.isArray(data?.notes) ? data.notes.map(text).filter(Boolean).join(' ') : text(data?.notes);
      notes.hidden = !notes.textContent;
      showCase(new URL(location.href).searchParams.get('case'),false);
      viewer.hidden = false;
      loadBox.hidden = true;
    } catch {
      pause();
      viewer.hidden = true;
      byId('versions').hidden = true;
      loadBox.hidden = false;
      byId('load-message').textContent = 'Не удалось загрузить записи сравнений.';
      retry.hidden = false;
    }
  }

  retry.addEventListener('click',load);
  chooser.addEventListener('change',()=>showCase(chooser.value,true));
  playButton.addEventListener('click',()=>{
    if (!current) return;
    if (playing) {pause();return;}
    if (at >= current.duration) {at=0;paint();}
    playing=true;
    lastTick=null;
    syncPlayButton();
    animation=requestAnimationFrame(tick);
  });
  restart.addEventListener('click',()=>{pause();at=0;paint();});
  impactButton.addEventListener('click',()=>{
    if (!current || current.impactTime === null) return;
    pause();at=current.impactTime;paint();
  });
  slider.addEventListener('input',()=>{
    if (!current) return;
    pause();at=clamp(Number(slider.value),0,current.duration);paint();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
  load();
})();

