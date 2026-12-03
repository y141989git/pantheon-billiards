import {ballSetProfile} from './equipment-profiles.js?v=133';
import {checkMatchShot,matchError,replayPocketApproach} from './match-diagnostics.js?v=155';

import {createImpactAudio} from './impact-audio.js?v=150';

const titles={corner_in_off:'46:22 · Свояк в угол',middle_object:'54:29 · Мягкий чужой в среднюю',fast_corner_object:'49:40 · Сильный чужой в угол'};
const colors={striker:'#ffd25b',object:'#e4f7ff'};
const kinds={rail:'борт',jaw:'губка'};
const format=(n,places=2)=>n.toLocaleString('ru',{maximumFractionDigits:places,minimumFractionDigits:places});
const timestamp=t=>`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`;
const ns='http://www.w3.org/2000/svg';
function svg(tag,attrs){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;}
const read=async path=>{const response=await fetch(new URL(path,import.meta.url));if(!response.ok)throw Error(response.status);return response.json();};

export function mountMatchLab(){
  const $=id=>document.getElementById(id), root=$('labMatch');
  if(!root)return;
  const select=$('labMatchPick'), profile=$('labMatchCompareProfile'), spin=$('labMatchSpin'),
    range=$('labMatchTime'), graph=$('labMatchGraph'), note=$('labMatchResult'), clock=$('labMatchClock'), compare=$('labMatchCompare');
  let ready=null, tracks=null, cases=null, report=null, recheck=null;
  const setClock=f=>clock.textContent=`${timestamp(f.t)} · +${format(f.elapsed,3)} с`;
  function draw(){
    if(!report)return;
    const frames=report.frames, frame=frames[Number(range.value)];setClock(frame);
    graph.replaceChildren(svg('rect',{x:0,y:0,width:3.5,height:1.75,fill:'#164c42',rx:.02,stroke:'#b7dace','stroke-width':.013}));
    for(const [x,y] of [[0,0],[1.75,0],[3.5,0],[0,1.75],[1.75,1.75],[3.5,1.75]])
      graph.append(svg('circle',{cx:x,cy:y,r:.056,fill:'#122824',stroke:'#9ec6bb','stroke-width':.006}));
    for(const [role,color] of Object.entries(colors)){
      for(const kind of ['measured','model']){
        let pen=false;
        const d=frames.slice(0,Number(range.value)+1).map(f=>{
          const p=f.balls[role][kind];if(!p){pen=false;return '';}
          const cmd=pen?'L':'M';pen=true;return cmd+p.join(',');
        }).join(' ');
        graph.append(svg('path',{d,stroke:color,'stroke-width':.013,'stroke-dasharray':kind==='model'?'.033 .025':'none',fill:'none','stroke-linecap':'round'}));
        const p=frame.balls[role][kind];if(p)graph.append(svg('circle',{cx:p[0],cy:p[1],r:ballSetProfile().radius,stroke:color,'stroke-width':.010,fill:kind==='model'?'none':color}));
      }
    }
    const metres=frame.balls[report.observation.potted_ball].error;
    compare.textContent=metres===null?'В этом кадре нет надёжной пары координат.':`Расхождение по шару, забитому в матче: ${format(metres*100,1)} см.`;
  }
  function refresh(){
    if(!cases||!tracks)return;
    const o=cases.find(c=>c.clip===select.value);
    try{
      report=checkMatchShot(o,tracks[o.clip],profile.value,spin.value);
      range.max=String(Math.max(0,report.frames.length-1));
      const n=report.frames.findIndex(f=>f.t>=o.first_occlusion_s[0]-.06);
      range.value=String(n<0?range.max:n);range.disabled=false;
      const before=matchError(report,'striker',o.t_s,o.ball_contact_s[0]);
      const after=matchError(report,o.potted_ball,o.ball_contact_s[1],o.first_occlusion_s[0]);
      const actual=report.pot?.pocket===o.pocket?'движок повторил забитие в ту же лузу':
        report.pot?'движок забил в другую лузу':'движок забитие не повторил';
      const early=report.railBeforeOcclusion;
      note.textContent=`В матче шар упал; ${actual}. Стартовая скорость битка: ${format(report.speed)} м/с. До соударения ошибка по битку: ${before.rms===null?'нет данных':format(before.rms*100,1)+' см RMS'}. После соударения и до перекрытия: ${after.rms===null?'нет сопоставимых кадров':format(after.rms*100,1)+' см RMS ('+after.count+' кадров)'}. ${early?`В расчёте для забиваемого шара до перекрытия отмечен контакт: ${kinds[early.kind]} (${timestamp(early.time)}).`:''}`;
      const fresh=recheck.shots[o.clip];
      if(fresh){
        const tested=fresh.terminal_approach&&replayPocketApproach(fresh.terminal_approach,profile.value);
        note.textContent+=` Повторная проверка 50 кадров/с: ${fresh.note_ru}${tested?` От измеренной точки перед лузой, при гипотезе естественного качения: ${tested.captured?'та же луза':'забитие не повторилось'}.`:''}`;
      }
      draw();
    }catch(_){note.textContent='Не удалось построить сравнение.';range.disabled=true;graph.replaceChildren();}
  }
  function load(){
    if(ready)return;
    note.textContent='Загружаю измерения…';
    ready=Promise.all([read('./docs/match-analysis/trajectories.json?v=100'),read('./docs/match-analysis/annotations.json?v=100'),read('./docs/match-analysis/recheck.json?v=100')]).then(([data,a,details])=>{
      tracks=data.clips;recheck=details;cases=[...a.shot_comparison].sort((x,y)=>x.t_s-y.t_s);
      select.replaceChildren(...cases.map(c=>new Option(titles[c.clip]??c.clip,c.clip)));
      select.disabled=false;refresh();
    }).catch(error=>{console.error('Match analysis data failed:',error);ready=null;note.textContent='Не удалось загрузить данные. Закройте и снова откройте раздел.';});
  }
  const impact=createImpactAudio();
  for(const button of root.querySelectorAll('[data-match-sound]')){
    button.addEventListener('click',()=>{
      impact.unlock();
      const kind=button.dataset.matchSound;
      window.setTimeout(()=>impact.play(kind,{cue:1.9,ball:2.4,rail:1.15,pocket:.7,iron:3.1}[kind]),90);
    });
  }
  root.addEventListener('toggle',()=>{if(root.open)load();});
  if(root.open)load();
  select.onchange=profile.onchange=spin.onchange=refresh;
  range.oninput=draw;
}
