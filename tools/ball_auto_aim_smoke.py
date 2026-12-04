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
            const layout={cue:xy(.65,.30),one:xy(.285,.18),two:xy(.105,1.55)};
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
        expect(status).to_contain_text("Автоматический режим · чужой · Луза 1", timeout=14000)
        expect(striker).to_have_value("cue")
        expect(obj).to_have_attribute("transform", before)
        obj.click(click_count=3)
        expect(striker).to_have_value("one")
        expect(status).to_contain_text("Новый биток")
        page.wait_for_timeout(420)  # A triple click must not leave the double-click calculation queued.
        expect(status).to_contain_text("Новый биток")
        assert not errors, errors
    finally:
        page.close()
