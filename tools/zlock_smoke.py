"""The physical Z key relocates the striker without changing its planned cut."""
import re
from playwright.sync_api import expect


def check_zlock(browser, url):
    p = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        p.add_init_script("Object.defineProperty(Navigator.prototype, 'platform', {get: ()=>'MacIntel'}); Object.defineProperty(Navigator.prototype, 'userAgentData', {get: ()=>({platform:'macOS'})});")
        errors=[]
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.goto(url.rstrip('/')+'/#lab')
        p.evaluate("""async () => {
          const {field}=await import('./table.js');
          const layout={cue:[field.x+135,field.y+165],one:[field.x+400,field.y+135],two:[field.x+350,field.y+235]};
          const {cutAim}=await import('./physics-russian.js');
          const heading=cutAim(layout.cue,layout.one,field.w/3500*33.5,-.48).angle;
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading,mode:'free',power:1.5,striker:'cue',target:'one',side:.18,vertical:-.2,reality:'exact'}));
        }""")
        p.reload()
        ball=p.locator('#lab-cue');other=p.locator('#lab-one');third=p.locator('#lab-two');table=p.locator('#labTable');power=p.locator('#labPower');target=p.locator('#labTarget');status=p.locator('#labStatus')
        expect(ball).to_be_visible()
        def xy(node):
         return tuple(map(float,re.search(r'translate\(([^ ]+) ([^)]+)\)',node.get_attribute('transform')).groups()))
        def settings():
         return (target.input_value(),p.locator('#labCut').input_value(),power.input_value(),p.locator('#labTipLargeDot').get_attribute('cx'),p.locator('#labTipLargeDot').get_attribute('cy'))
        table.focus()
        before=xy(ball); obj=xy(other); thirdBase=xy(third); original=settings(); expect(target).to_have_value('one')
        angle=p.locator('#labAngleValue').inner_text()
        p.keyboard.down('z'); expect(status).to_contain_text('Резка зафиксирована')
        p.keyboard.down('ArrowUp')
        p.wait_for_function("""y => {const t=document.querySelector('#lab-cue').transform.baseVal.getItem(0);return t.matrix.f<y-10;}""", arg=before[1])
        p.keyboard.up('ArrowUp')
        assert xy(ball)[1]<before[1]-10 and xy(ball)[0]==before[0]
        assert settings()==original and xy(other)==obj and xy(third)==thirdBase and angle!=p.locator('#labAngleValue').inner_text()
        box=table.bounding_box()
        p.mouse.move(box['x']+box['width']*.43,box['y']+box['height']*.49)
        before=xy(ball); p.mouse.move(box['x']+box['width']*.46,box['y']+box['height']*.52,steps=4)
        assert xy(ball)[0]>before[0] and xy(ball)[1]>before[1]
        assert settings()==original and xy(other)==obj and xy(third)==thirdBase
        p.keyboard.up('z'); before=xy(ball)
        p.mouse.move(box['x']+box['width']*.48,box['y']+box['height']*.54)
        assert xy(ball)==before
        # Literal Cyrillic key label with physical KeyZ must activate the same mode.
        p.evaluate("""() => document.querySelector('#labTable').dispatchEvent(new KeyboardEvent('keydown',{code:'KeyZ',key:'я',bubbles:true,cancelable:true}))""")
        p.keyboard.press('ArrowDown'); assert xy(ball)[1]>before[1]
        p.evaluate("""() => document.querySelector('#labTable').dispatchEvent(new KeyboardEvent('keyup',{code:'KeyZ',key:'я',bubbles:true}))""")
        p.keyboard.down('z');p.keyboard.down('ArrowRight');p.wait_for_timeout(275);p.evaluate("window.dispatchEvent(new Event('blur'))")
        frozen=xy(ball);p.wait_for_timeout(250);assert xy(ball)==frozen
        p.keyboard.up('ArrowRight');p.keyboard.up('z')
        p.evaluate("const d=document.createElement('dialog'); d.id='ztest';d.innerHTML='<input>';document.body.append(d);d.showModal();")
        p.keyboard.down('z');p.keyboard.press('ArrowDown');p.keyboard.up('z');assert xy(ball)==frozen
        p.evaluate("document.querySelector('#ztest').remove()")
        table.focus()
        p.keyboard.press('Control+ArrowDown');assert xy(ball)[1]>frozen[1]
        p.evaluate("""async () => {
          const {field}=await import('./table.js');
          const r=field.w/3500*33.5;
          const layout={cue:[field.x+140,field.y+115],one:[field.x+400,field.y+115],two:[field.x+130,field.y+115+2*r+.8]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',power:1.5,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
        }""")
        p.reload();table.focus(); expect(target).to_have_value('one')
        frozen=xy(ball); p.keyboard.down('z');p.keyboard.down('ArrowDown');p.wait_for_timeout(900);p.keyboard.up('ArrowDown');p.keyboard.up('z')
        assert ((xy(ball)[0]-xy(third)[0])**2+(xy(ball)[1]-xy(third)[1])**2)**.5>=float(ball.locator('circle[stroke]').first.get_attribute('r'))*2
        p.evaluate("""async () => {
          const {field}=await import('./table.js');
          const layout={cue:[field.x+450,field.y+110],one:[field.x+110,field.y+110],two:[field.x+300,field.y+110]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',power:1.5,striker:'one',target:'two',side:0,vertical:0,reality:'exact'}));
        }""")
        p.reload();table.focus();expect(target).to_have_value('two')
        frozen=xy(ball);before=xy(other);p.keyboard.down('z');p.keyboard.press('ArrowDown');p.keyboard.up('z')
        assert xy(ball)==frozen and xy(other)[1]>before[1] and target.input_value()=='two'
        assert not errors, errors
    finally:
        p.close()
