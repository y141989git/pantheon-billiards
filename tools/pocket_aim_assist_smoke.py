"""A confirmed object route eases manual input, with a persistent escape hatch."""
import math
from playwright.sync_api import expect


def check_pocket_aim_assist(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900},service_workers="block")
    page_errors=[]
    page.on("pageerror",lambda e:page_errors.append(str(e)))
    try:
        page.goto(url+"#lab")
        page.evaluate("""async() => {
          const {field}=await import('./table.js');
          const {straightSetup}=await import('./straight-setups.js');
          const {equipmentPhysics}=await import('./equipment-profiles.js');
          const setup=straightSetup('middle-up',equipmentPhysics({ballSet:'super-pro-67'}));
          const layout=Object.fromEntries(setup.balls.map(b=>[b.id,[field.x+b.x*field.w/3.5,field.y+b.y*field.h/1.75]]));
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',
            striker:'cue',target:'one',...setup.preset,reality:'exact'}));
        }""")
        page.reload()
        table=page.locator("#labTable")
        route=table.locator('[data-aim-assist-ball="object"]')
        expect(route).to_have_attribute("data-aim-assist-pocket","TM",timeout=12000)
        expect(route).to_have_attribute("stroke","#a4f6b1")

        # Use fixed coordinates centred on the physical cue ball during this gesture.
        project=table.evaluate(r"""svg=>{
          const cue=svg.querySelector('[data-ball="cue"]'),m=svg.getScreenCTM();
          const [x,y]=cue.getAttribute('transform').match(/translate\(([\d.]+) ([\d.]+)/).slice(1).map(Number);
          const xy=(x,y)=>new DOMPoint(x,y).matrixTransform(m);
          const c=xy(x,y),q=xy(x+80,y-80);
          return [c.x,c.y,q.x-c.x,c.y-q.y];
        }""")
        x,y,sx,sy=project
        page.mouse.move(x,y-sy)
        page.mouse.down()
        page.mouse.move(x+sx*math.sin(.004),y-sy*math.cos(.004))
        value=table.locator('[data-turn="front"]').evaluate(r'''e=>Math.atan2(
            Number(e.getAttribute('y2'))-Number(e.getAttribute('y1')),
            Number(e.getAttribute('x2'))-Number(e.getAttribute('x1')))''')
        assert 0 < value+math.pi/2 < .004*.9, value
        page.mouse.move(x+sx*math.sin(.04),y-sy*math.cos(.04))
        value=float(page.locator("#labAngle").input_value())
        assert abs(value-(-90+math.degrees(.04))) < .16, value
        page.mouse.up()

        page.locator("#labSettingsToggle").click()
        toggle=page.locator("#labAimAssist")
        expect(toggle).to_be_checked()
        toggle.uncheck()
        page.keyboard.press("Escape")
        expect(page.locator("#labPocketMode")).to_be_disabled()
        expect(route).to_have_count(0)
        ball=page.locator("#lab-one")
        ball.dblclick()
        expect(page.locator("#labStatus")).to_contain_text("прицел в лоб")
        expect(page.locator("#labTarget")).to_have_value("one")
        page.locator("#labTable [data-pocket-hit=TM]").dblclick()
        expect(page.get_by_role("dialog").filter(has_text="Варианты удара")).to_have_count(0)
        page.reload()
        page.locator("#labSettingsToggle").click()
        expect(toggle).not_to_be_checked()
        toggle.check()
        page.keyboard.press("Escape")
        expect(page.locator("#labPocketMode")).to_be_enabled()
        expect(route).to_have_attribute("data-aim-assist-pocket","TM",timeout=12000)
        assert not page_errors,page_errors
    finally:
        page.close()
