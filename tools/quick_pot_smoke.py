"""Exercise the actual quick-mode follow-up and keep the pocket picker independent."""
from playwright.sync_api import expect


def check_quick_pot(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url + "#lab")
        page.evaluate("""async () => {
            const {field} = await import('./table.js');
            const scale=field.w/3.5;
            const balls={cue:[1.75,.86],one:[1.75,1.26],two:[1.75,.62],ball3:[.13,.18]};
            const layout=Object.fromEntries(Object.entries(balls).map(([id,[x,y]])=>[id,[field.x+x*scale,field.y+y*scale]]));
            localStorage.setItem('onbill-speed-mode-v1','on');
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                layout,initial:layout,heading:Math.PI/2,mode:'free',power:2,striker:'cue',
                target:'one',side:0,vertical:0,reality:'exact'
            }));
        }""")
        page.reload()
        table = page.locator("#labTable")
        status = page.locator("#labStatus")
        expect(page.locator("#labTarget")).to_have_value("one")
        expect(page.locator("#labPower")).to_have_value("2")
        expect(page.locator("#lab-ball3")).to_be_visible()
        table.focus()
        page.keyboard.press("Space")
        expect(status).to_contain_text("Начальная скорость",timeout=7000)
        page.keyboard.press("Space")
        expect(status).to_contain_text("Угол резки 0°",timeout=12000)
        expect(status).to_contain_text("Удар подтверждён расчётом")
        expect(page.locator("#labTarget")).to_have_value("two")
        expect(page.locator("#lab-one")).to_be_hidden()
        expect(page.locator("#labPower")).to_have_value("2")
        table.focus()
        page.keyboard.press("Space")
        expect(status).to_contain_text("Начальная скорость",timeout=7000)
        page.keyboard.press("Space")
        expect(page.locator("#lab-two")).to_be_hidden(timeout=12000)
        expect(page.locator("#lab-ball3")).to_be_visible()
        assert not errors, errors
    finally:
        page.close()
