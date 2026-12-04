"""One shared responsive homepage launch, with settings and opt-out of motion."""
import re
from playwright.sync_api import expect


def check_mobile_home(browser,url):
    for width,height in ((320,700),(393,873),(430,900),(1240,800)):
        width_is_phone=width<500
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=width_is_phone,
                              reduced_motion="reduce" if width==320 else "no-preference",
                              service_workers="block")
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        try:
            page.add_init_script('Object.defineProperty(document, "fullscreenEnabled", {configurable:true,get:()=>false})')
            page.goto(url)
            header=page.locator("body > .siteHeader")
            table=header.get_by_role("button",name="Симулятор",exact=True)
            expect(table).to_be_visible()
            assert table.evaluate("el=>el.offsetWidth>185 && el.offsetHeight>=46")
            assert header.evaluate("""el=>{
                const clip=el.getBoundingClientRect(),nav=el.querySelector('.disciplineSwitch');
                const bounds=e=>e.getBoundingClientRect();
                const cta=bounds(el.querySelector('#coachToggle')),n=bounds(nav);
                if(el.scrollWidth>el.clientWidth+1||clip.right>innerWidth+1)return false;
                if(innerWidth>=840?cta.left<n.right:cta.bottom>n.top)return false;
                return [...nav.querySelectorAll('button'),el.querySelector('#homeSettingsToggle')].every(b=>{
                    const r=bounds(b);
                    return r.right<=clip.right+1&&b.scrollWidth<=b.clientWidth+1;
                });
            }"""),width
            if width==320:
                page.locator("#engineTab").evaluate("el=>el.click()")
                expect(page.locator("#engineContent")).to_be_visible()
            settings=header.get_by_role("button",name="Настройки",exact=True)
            settings.click()
            menu=page.locator("#homeSettings")
            expect(menu).to_be_visible()
            menu.get_by_role("button",name="Ночная").click()
            expect(page.locator("html")).to_have_attribute("data-theme","dark")
            menu.get_by_role("button",name="Дневная").click()
            expect(page.locator("html")).to_have_attribute("data-theme","light")
            menu.get_by_role("button",name="Игра").click()
            menu.get_by_role("button",name="Идеальный").click()
            expect(menu.get_by_role("button",name="Игра")).to_have_attribute("aria-pressed","true")
            expect(menu.get_by_role("button",name="Идеальный")).to_have_attribute("aria-pressed","true")
            page.keyboard.press("Escape")
            expect(menu).to_be_hidden()
            expect(settings).to_be_focused()
            table.tap() if width_is_phone else table.press("Space")
            if width!=320:
                expect(table).to_have_attribute("aria-busy","true",timeout=350)
                assert table.locator(".homeStruckBall").evaluate("e=>getComputedStyle(e).animationName")=="homeDeflect"
            expect(page.locator("body")).to_have_class(re.compile("labImmersive"))
            if width_is_phone: expect(page.locator("#labPanel")).to_have_class(re.compile("labLandscape"))
            expect(page.locator("#labPanel")).to_have_attribute("data-session-type","game")
            expect(page.locator("#labReality")).to_have_value("exact")
            expect(header).to_be_hidden()
            page.locator("#labExitFullscreen").tap() if width_is_phone else page.keyboard.press("Escape")
            expect(header).to_be_visible()
            expect(table).to_be_visible()
            assert page.locator("#labFullscreen").count()==1
            assert not errors,errors
        finally:
            page.close()
