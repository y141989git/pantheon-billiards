const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1120,height:760},serviceWorkers:'block'});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.goto((process.env.APP||'http://127.0.0.1:8080/')+'#lab');
  await page.evaluate(async()=>{
   const {field}=await import('./table.js?v=117');
   const point=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
   const layout={cue:point(.42,.8),one:point(.487,.8),
    two:point(1.8,1.15),ball3:point(1.867,1.15),ball4:point(1.934,1.15),
    ball5:point(2.1,.6),ball6:point(2.1676,.6),
    ball7:point(2.8,1.5),ball8:point(2.862075,1.5)};
   const mixedBalls={ball8:{profile:'pool-57',number:8}};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',heading:0,power:1.2,striker:'cue',immersive:true,ballSet:'67',mixedBalls}));
  });
  await page.reload();
  const marks=page.locator('[data-touching-ball-group]');
  await marks.first().waitFor();
  const all=await marks.evaluateAll(groups=>groups.map(g=>({
   ids:g.dataset.touchingBallGroup.split(' '),caption:g.querySelector('text').textContent,
   box:[g.querySelector('rect').x.baseVal.value,g.querySelector('rect').y.baseVal.value,g.querySelector('rect').width.baseVal.value,g.querySelector('rect').height.baseVal.value]
  })));
  assert.deepEqual(all.map(g=>g.ids.sort()),[['cue','one'],['ball3','ball4','two'],['ball7','ball8']]);
  assert(all.every(g=>g.caption==='Слипшиеся шары'));
  const overlaps=await marks.evaluateAll(groups=>{
   const balls=[...groups[0].ownerSVGElement.querySelectorAll('[data-ball]')].filter(b=>getComputedStyle(b).display!=='none');
   return groups.some(g=>{
    const {x,y,width,height}=g.querySelector('rect').getBBox();
    return balls.some(b=>{
     const m=b.transform.baseVal.consolidate()?.matrix;if(!m)return false;
     const r=b.querySelector('circle[stroke]').r.baseVal.value*m.a;
     return Math.hypot(m.e-Math.max(x,Math.min(x+width,m.e)),m.f-Math.max(y,Math.min(y+height,m.f)))<r;
    });
   });
  });
  assert.equal(overlaps,false);
  // The markup must disappear for the moving position, not retain pre-shot contacts.
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>document.querySelectorAll('[data-touching-ball-group]').length===0);
  assert.deepEqual(errors,[]);console.log('plaque: exact pair, chained group, mixed radii, near gap excluded, clear while rolling, no occlusion');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
