"""Real clean, strong entries traverse the visible rear wall before sinking."""
import re
from playwright.sync_api import expect

def check_iron_drop(browser,url):
 for skin,pocket in [('standard','TM'),('liverpool-iii','BR')]:
  page=browser.new_page(viewport={'width':1440,'height':900})
  page.goto(url+'#lab')
  opening, normal, event=page.evaluate("""async ([pocket,skin])=>{
   const phys=await import('./physics-russian.js?v=155'),table=await import('./table.js?v=175');
   const p=phys.pocketGeometry().find(p=>p.id===pocket),dist=.40,k=1000*table.scale;
   const point=(x,y)=>[table.field.x+k*x,table.field.y+k*y];
   const start=[p.x-dist*p.nx,p.y-dist*p.ny];
   const angle=Math.atan2(p.ny,p.nx);const layout={cue:point(...start)};
   sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',params:{cueElevation:0,squirtDegrees:0},striker:'cue',heading:angle,power:4,side:0,vertical:0,reality:'exact',tableModel:skin}));
   localStorage.setItem('onbill-table-model',skin);
   return [point(p.x,p.y),[p.nx,p.ny],point(p.x+(p.depth-phys.MODEL.radius)*p.nx,p.y+(p.depth-phys.MODEL.radius)*p.ny)];
  }""",[pocket,skin])
  page.reload()
  expect(page.locator('#labTable')).to_have_attribute('data-table-model',skin)
  page.evaluate("""() => {
   const ball=document.querySelector('#lab-cue');window.samples=[];
   new MutationObserver(()=>{if(ball.style.display==='none')return;
     const transform=ball.getAttribute('transform');
     const clip=ball.hasAttribute('clip-path');
     const opacity=ball.getAttribute('opacity');
     if(transform)window.samples.push([transform,clip,opacity]);
   }).observe(ball,{attributes:true});
  }""")
  page.locator('#labTable').focus()
  page.keyboard.press('Space')
  expect(page.locator('#labPocketReport')).to_contain_text('под железо',timeout=12000)
  expect(page.locator('#labTable [data-pocket-contour="pot"]')).to_have_count(0)
  expect(page.locator('#labTable [data-pocket-contour="focus"]')).to_have_count(6)
  expect(page.locator('#labNext')).to_be_enabled(timeout=12000)
  raw=page.evaluate('window.samples')
  def entry(t):
   return [float(v) for v in re.findall(r'[-+]?[0-9]*\.?[0-9]+(?:e[-+]?\d+)?',t)]
  frames=[(sum((xy-opening[i])*normal[i] for i,xy in enumerate(entry(t)[:2])), entry(t)[2], clip) for t,clip,op in raw if len(entry(t))==3]
  physical=sum((xy-opening[i])*normal[i] for i,xy in enumerate(event))
  full=max((far for far,scale,clip in frames if scale>.99 and not clip))
  assert not any(clip for _,_,clip in frames), "the ball outline must not be masked"
  first_sink=next(i for i,(far,scale,clip) in enumerate(frames) if scale<.99)
  assert full>physical+2,(skin,pocket,full,physical,frames[-22:])
  assert first_sink>0 and frames[first_sink][0]<full,(skin,pocket,frames[-22:])
  print(skin,pocket,'full-size center traversed',round(full-physical,2),'SVG pixels beyond physical capture; then visibly sunk')
  page.close()
