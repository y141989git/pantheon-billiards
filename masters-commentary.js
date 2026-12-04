// Display annotations only. Short paraphrases, not ASR, measurements or shot results.
export const matchCommentary=Object.freeze({
 'fast-corner-object':Object.freeze({
  start:49*60+32,end:49*60+44,
  summary:'Комментатор отмечает: жёлтый отошёл от борта, так что его можно сыграть.'
 })
});
export const trainingCommentary=Object.freeze({
 source:'МАБ · «Лучшая самостоятельная тренировка по бильярду»',
 clips:Object.freeze([
  Object.freeze({id:'stop',start:9*60+18,end:9*60+30,title:'Клапштос',
   summary:'Забить прицельный шар и оставить биток на месте без вращения.'}),
  Object.freeze({id:'follow',start:9*60+30,end:9*60+54,title:'Накат',
   summary:'Ударить чуть выше центра битка. Ориентир силы в упражнении: 3½–4 борта.'}),
  Object.freeze({id:'draw',start:10*60+18,end:10*60+42,title:'Оттяжка к средней',
   summary:'Оттянуть биток к средней лузе. Ориентир силы в упражнении: три борта.'})
 ])
});
