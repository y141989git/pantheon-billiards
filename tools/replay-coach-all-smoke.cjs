const assert=require('node:assert/strict'),{chromium}=require(process.env.PW||'playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1440,height:920},serviceWorkers:'block'});p.setDefaultTimeout(23000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const base=process.env.APP||'http://127.0.0.1:8769/';
 await p.goto(base+'#lab');await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
 await p.evaluate(async()=>{
  const {field}=await import('./table.js?v=279'),to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
  const balls=[[362,417],[292,257],[152,493],[308,378],[237,328],[249,320],[712,204],[400,244],[323,463],[533,434]]
   .map(([x,y],i)=>({id:i?'ball'+(i+2):'two',x:3.5*(x-75)/752,y:1.75*(y-139)/375}));
  const params={...((await import('./equipment-profiles.js')).equipmentPhysics({ballSet:'super-pro-67'})),rubberCompression:.002,squirtDegrees:1.8,pocketProfile:'normal',railPowerLimit:true};
  const shots=(await import('./auto-pyramid.js?v=281-coach')).planCoachPyramid([balls,params,'free']);
  const shot=shots.find(q=>q.kind==='self');if(!shot)throw Error('Missing reproducible in-off');
  const layout=Object.fromEntries(balls.map(({id,x,y})=>[id,to(x,y)]));
  localStorage.setItem('onbill-session-type-v1','training');
  localStorage.setItem('onbill-table-cue-mode-v1','off');
  localStorage.removeItem('onbill-coach-feedback-v1');
  sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:shot.angle,mode:'free',power:shot.power,
   striker:shot.striker,target:shot.target,side:shot.side,vertical:shot.vertical,reality:'exact',immersive:true}));
 });
 await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.onbillAppReady==='true');
 const status=p.locator('#labStatus');
 await p.locator('#labStrike').click();
 await p.waitForFunction(()=>document.querySelector('#labStatus').textContent.includes('Начальная скорость'));
 await p.locator('#labSpeedMode').evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'));});
 await p.locator('#labTable').focus();await p.keyboard.press('Space');
 const box=p.locator('#labCoachFeedback');await box.waitFor();
 const count=await p.locator('#labTable [data-coach-ball-number]').count();assert(count>=7,count);
 assert((await p.locator('#lab-stick').evaluate(e=>getComputedStyle(e).display))!=='none','cue should still be drawn');
 console.log('after self:',(await status.textContent()).slice(0,100),count,'badges and visible cue');
 const before=await p.locator('#labAngle').inputValue(),choices=box.getByRole('button',{name:'Не очень',exact:false});
 assert.equal(await choices.count(),2);
 for(let i=0;i<2;i++){
  await choices.nth(i).click();
  const field=box.locator('textarea:visible');await field.fill('Не подходит, вариант '+(i+1));
  await field.press('Enter');
 }
 await box.getByRole('button',{name:/Предложите свой/}).click();
 await p.locator('#labTable [data-ball="ball5"]').click();
 assert.equal(await p.locator('#labTable [data-coach-correction-striker]').getAttribute('data-ball'),'ball5');
 await p.locator('#labTable [data-ball="ball11"]').click();
 await box.locator('[data-coach-own-kind]').selectOption('self');
 const field=box.locator('textarea:visible');await field.fill('Свояк от №11; сыграл бы мягче.');
 await field.press('Enter');
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('onbill-coach-feedback-v1')||'[]').some(x=>x.rating==='correction'));
 assert.equal(await p.locator('#labAngle').inputValue(),before);
 const data=await p.evaluate(()=>JSON.parse(localStorage.getItem('onbill-coach-feedback-v1')));
 assert.equal(data.filter(x=>x.rating==='bad').length,2);
 const own=data.find(x=>x.rating==='correction');
 assert.equal(own.position.striker,'ball5');assert.equal(own.target,'ball11');assert.equal(own.kind,'self');assert.match(own.note,/мягче/);
 assert.deepEqual(errors,[]);
 console.log('Enter stores both rejections and the numbered owner correction without moving cue angle');
 await b.close();
})().catch(err=>{console.error(err);process.exit(1)});
