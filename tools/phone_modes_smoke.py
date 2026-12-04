"""Phone fullscreen: modes are separate from settings and never shift the table."""
import re
from playwright.sync_api import expect


def check_phone_modes(browser,url):
    for width,height in ((667,375),(915,412),(360,800)):
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=True,is_mobile=True,service_workers="block")
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        try:
            page.goto(url+"#lab")
            page.locator("#labFullscreen").tap()
            root=page.locator("#labPanel")
            expect(root).to_have_class(re.compile("labLandscape"))
            toggle=root.locator("#labPhoneModesToggle")
            settings=root.locator("#labMenuToggle")
            menu=root.locator("#labPhoneModes")
            expect(toggle).to_be_visible()
            expect(settings).to_be_visible()
            expect(menu).to_be_hidden()
            assert toggle.evaluate("""el=>{
              const m=document.querySelector('#labMenuToggle');
              return el.offsetLeft+el.offsetWidth<=m.offsetLeft&&el.parentElement===m.parentElement;
            }""")
            assert root.locator('.labToolbarSession [data-session-type]:visible').count()==0
            assert root.locator('#labLandscapeDock [data-lab-music]').count()==1
            board=root.locator("#labTable")
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            rect=board.bounding_box()
            for selector,state in (("session-type","game"),("reality","realistic"),("reality","exact"),
                                   ("session-type","sandbox"),("session-type","training")):
                toggle.tap()
                expect(toggle).to_have_attribute("aria-expanded","true")
                expect(menu).to_be_visible()
                assert menu.evaluate("""el=>{
                    const r=el.offsetWidth;return r>0&&el.scrollWidth<=el.clientWidth+1&&
                      [...el.querySelectorAll('[data-session-type],[data-reality]')].every(
                        b=>b.scrollWidth<=b.clientWidth+1&&b.offsetWidth<=r&&b.offsetHeight>=31);
                }"""),(width,height,selector,state)
                option=menu.locator(f'[data-{selector}="{state}"]')
                option.tap()
                expect(menu).to_be_hidden()
                expect(option).to_have_attribute("aria-pressed","true")
                current=board.bounding_box()
                assert all(abs(rect[k]-current[k])<1 for k in rect),(width,height,selector,state,rect,current)
            right=root.locator("#labGameTools")
            right.evaluate("el=>{el.scrollTop=el.scrollHeight;}")
            assert right.evaluate("el=>el.scrollTop>0&&el.scrollWidth<=el.clientWidth+1")
            assert all(abs(rect[k]-board.bounding_box()[k])<1 for k in rect),(width,height)
            assert root.locator("#labLandscapeDock .labAimToolbar").evaluate(
                """el=>[...el.querySelectorAll('button:not([hidden])')].filter(b=>b.offsetWidth>0)
                    .every(b=>b.offsetWidth<=el.clientWidth&&b.scrollWidth<=b.clientWidth+1)""")
            toggle.tap()
            expect(menu).to_be_visible()
            menu.locator("#labPhoneModesClose").tap()
            expect(menu).to_be_hidden()
            settings.tap()
            expect(root.locator("#labExtras")).to_be_visible()
            expect(menu).to_be_hidden()
            expect(root.locator("#labMobileQuickActions")).to_be_visible()
            root.locator("#labExtrasClose").tap()
            expect(root.locator("#labExtras")).to_be_hidden()
            assert not errors,errors
        finally:
            page.close()
