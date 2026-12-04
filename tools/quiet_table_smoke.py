"""One gesture from the home control; quiet drawers retain the same board."""
import re
from playwright.sync_api import expect

def check_quiet_table(browser, url):
    for w,h,touch in [(1440,900,False),(390,844,True),(844,390,True)]:
        page=browser.new_page(viewport={"width":w,"height":h},is_mobile=touch,has_touch=touch)
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        try:
            page.add_init_script("localStorage.setItem('onbill-table-cue-mode-v1','on')")
            page.goto(url)
            panel=page.locator("#labPanel")
            launch=page.locator("#coachToggle")
            launch.tap() if touch else launch.click()
            expect(panel).to_be_visible()
            expect(page.locator("body")).to_have_class(re.compile("labImmersive"))
            if touch: expect(panel).to_have_class(re.compile("labLandscape"))
            toggle=page.locator("#labQuietToggleMobile" if touch else "#labQuietToggle")
            expect(toggle).to_be_visible()
            toggle.tap() if touch else toggle.click()
            expect(panel).to_have_class(re.compile("labQuiet"))
            cue=panel.locator("#lab-stick")
            expect(cue).to_be_visible()
            assert panel.evaluate("el=>getComputedStyle(el).backgroundImage.includes('repeating-linear-gradient')")
            assert panel.evaluate("el=>getComputedStyle(el).backgroundColor")=="rgb(32, 38, 42)"
            console=panel.locator("#labQuietConsole")
            tool=panel.locator("#labGameTools")
            expect(console).to_be_hidden()
            expect(tool).to_be_hidden()
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            board=panel.locator("#labTable")
            actual=board.bounding_box()
            assert actual["width"]>w*.7 and actual["height"]>h*.55,(w,h,actual)
            for btn,area in [(page.locator("#labQuietRight"),tool),(page.locator("#labQuietBottom"),console)]:
                btn.tap() if touch else btn.click()
                expect(btn).to_have_attribute("aria-expanded","true")
                expect(area).to_be_visible()
                control="#labCutValue" if area==tool else "#labPull"
                page.wait_for_function("""selector=>{
                    const e=document.querySelector(selector);
                    if(!e)return false;
                    const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
                    return x>0&&x<innerWidth&&y>0&&y<innerHeight
                         &&e.contains(document.elementFromPoint(x,y));
                }""",arg=control,timeout=5000)
                assert actual==board.bounding_box(),(w,h)
                btn.tap() if touch else btn.click()
                expect(area).to_be_hidden()
                expect(btn).to_have_attribute("aria-expanded","false")
            for control in ["#labQuietRight","#labQuietBottom"]:
                btn=page.locator(control)
                btn.tap() if touch else btn.click()
                expect(btn).to_have_attribute("aria-expanded","true")
            initial_striker=page.locator("#labStriker").input_value()
            initial_position=page.locator("#lab-"+initial_striker).get_attribute("transform")
            if touch:
                strike=page.locator("#labQuietStrike #labStrike")
                expect(strike).to_be_visible()
                expect(strike).to_have_text("Удар")
                rect=strike.bounding_box()
                assert abs(rect["width"]-rect["height"])<1,(w,h,rect)
                cdp=page.context.new_cdp_session(page)
                cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":rect["x"]+rect["width"]/2,"y":rect["y"]+rect["height"]/2}]})
                expect(strike).to_have_class(re.compile("isCharging"))
                page.wait_for_function("parseFloat(document.querySelector('#labPower').value)>.35")
                assert not page.locator("#labStatus").text_content().startswith("Начальная скорость")
                cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
            else:
                board.focus()
                page.keyboard.down("Space")
                expect(page.locator("#labStrike")).to_have_class(re.compile("isCharging"))
                page.wait_for_function("parseFloat(document.querySelector('#labPower').value)>.35")
                page.keyboard.up("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=9000)
            for control in ["#labQuietRight","#labQuietBottom"]:
                expect(page.locator(control)).to_have_attribute("aria-expanded","false")
            expect(page.locator("#labNext")).to_be_enabled(timeout=13000)
            expect(cue).to_be_visible()
            assert page.locator("#lab-"+initial_striker).get_attribute("transform")!=initial_position
            assert page.evaluate("""() => {
                const b=document.getElementById('lab-'+document.getElementById('labStriker').value);
                const c=document.getElementById('lab-stick');
                const o=e=>e.transform.baseVal.getItem(0).matrix;
                const m=o(b),n=o(c);
                return Math.hypot(m.e-n.e,m.f-n.f)<35;
            }""")
            expect(panel.locator("[data-table-cue]")).to_be_hidden()
            assert page.evaluate("localStorage.getItem('onbill-table-cue-mode-v1')")=="on"
            restore=page.locator("#labQuietExit")
            restore.tap() if touch else restore.click()
            expect(panel).not_to_have_class(re.compile("labQuiet"))
            expect(page.locator("body")).to_have_class(re.compile("labImmersive"))
            expect(panel.locator(".labPullShot #labStrike")).to_be_visible()
            if not touch:
                page.locator("#labFocusMenuOpen").click()
                page.locator('[data-focus-action="labClothToggle"]').click()
                floor=page.locator("#labFloorCover")
                expect(floor).to_be_visible()
                floor.select_option("wine")
                assert panel.evaluate("el=>getComputedStyle(el).backgroundColor")=="rgb(64, 38, 46)"
                page.reload()
                expect(panel).to_have_attribute("data-floor-cover","wine")
            assert not errors,errors
        finally:
            page.close()
