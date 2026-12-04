// Report what actually fell, not which ball happened to be selected before the stroke.
export const favoriteKindLabels = {
 'object':'Чужой','self':'Свояк','third':'Через третьего','duplet':'Дуплет',
 'abricol':'Абриколь','scratch':'Биток без касания','miss':'Без забития',
 'pending':'Удар ещё идёт','unknown':'Результат не определён'
};

export function favoriteOutcome(events, striker, termination) {
 const contacts=events.filter(e=>e.kind==='ball');
 const first=contacts.find(e=>e.ids.includes(striker));
 const beforeFirst=events.slice(0,events.indexOf(first));
 const railFirst=!!first&&beforeFirst.some(e=>e.kind==='rail'&&e.ids.includes(striker));
 const pots=events.flatMap((e,i)=>{
  if(e.kind!=='pocket'||!e.ids?.[0])return [];
  const id=e.ids[0];
  const path=events.slice(0,i);
  const hits=path.filter(e=>e.kind==='ball'&&e.ids.includes(id));
  const last=hits.at(-1),railCount=last?path.slice(path.indexOf(last)+1).filter(
   e=>e.kind==='rail'&&e.ids.includes(id)).length:0;
  let kind;
  if(id===striker)kind=!hits.length?'scratch':railFirst?'abricol':'self';
  else if(last&&!last.ids.includes(striker))kind='third';
  else if(last&&railCount===1)kind='duplet';
  else if(last&&railFirst)kind='abricol';
  else kind='object';
  return [{kind,pocket:e.pocket}];
 });
 return {kind:pots[0]?.kind??(termination==='rest'?'miss':'unknown'),pots};
}
