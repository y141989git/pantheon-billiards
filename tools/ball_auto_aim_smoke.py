"""One, two and three clicks use different commands and never execute a shot."""
from playwright.sync_api import expect


def check_ball_auto_aim(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900}, service_workers="block")
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    try:
        page.goto(url + "#lab")
        page.evaluate("""async () => {
            const {field}=await import('./table.js?v=166');
            const xy=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:xy(.95,.85),one:xy(.265,.28),two:xy(.105,1.55)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:1,mode:'free',power:2.2,
                striker:'cue',target:'',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        obj=page.locator("#lab-one")
        striker=page.locator("#labStriker")
        status=page.locator("#labStatus")
        obj.click()
        expect(page.locator("#labTarget")).to_have_value("one")
        expect(status).to_contain_text("прицел в лоб")
        page.wait_for_timeout(380)  # Deliberately separate one-click and double-click actions.
        before=obj.get_attribute("transform")
        obj.dblclick()
        notice=page.locator("#labRailNotice")
        expect(notice).to_have_text("Анализирую варианты…")
        expect(notice).to_have_attribute("data-rail-pocket","TL")
        assert notice.evaluate("e=>{const b=e.getBoundingClientRect(),m=document.querySelector('#labTable').getScreenCTM();return b.width>b.height && b.bottom<=new DOMPoint(52,53).matrixTransform(m).y+1;}")
        expect(status).to_contain_text("Автоматический режим · чужой · Луза 1", timeout=14000)
        expect(striker).to_have_value("cue")
        expect(notice).to_be_hidden()
        expect(obj).to_have_attribute("transform", before)
        obj.dblclick()
        expect(status).to_contain_text("Автоматический режим · свояк · Луза 1", timeout=14000)
        expect(striker).to_have_value("cue")
        expect(obj).to_have_attribute("transform", before)
        expect(notice).to_be_hidden()
        obj.click(click_count=3)
        expect(striker).to_have_value("one")
        expect(status).to_contain_text("Новый биток")
        page.wait_for_timeout(420)  # A triple click must not leave the double-click calculation queued.
        expect(status).to_contain_text("Новый биток")
        assert not errors, errors
    finally:
        page.close()
