"""The last committed shot stays visible while preparing or cancelling a new one."""
import re
from playwright.sync_api import expect


def check_previous_power(browser,url):
    page=browser.new_page(viewport={"width":1240,"height":800},service_workers="block")
    try:
        page.goto(url)
        mark=page.locator("#labPreviousForce")
        power=page.locator("#labPower")
        pull=page.locator("#labPull")
        expect(power).to_have_value("2.5")
        expect(mark).to_be_hidden()
        page.locator("#labTable").focus()
        def choose(value):
            power.evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));}",value)
        choose(1.25)
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
        expect(mark).to_be_visible()
        expect(pull).to_have_attribute("aria-valuetext",re.compile("Предыдущий удар: 1,25"))
        assert "72.222" in mark.evaluate("el=>el.style.left")
        page.keyboard.press("q")
        expect(mark).to_be_visible()
        expect(pull).to_have_attribute("aria-valuetext",re.compile("Предыдущий удар: 1,25"))
        choose(.6)
        expect(pull).to_have_attribute("aria-valuetext",re.compile(r"^0,6 .*Предыдущий удар: 1,25"))
        page.keyboard.down("Space")
        expect(page.locator("#labStrike")).to_have_class(re.compile("isCharging"))
        expect(pull).to_have_attribute("aria-valuetext",re.compile("Предыдущий удар: 1,25"))
        page.keyboard.press("Escape")
        page.keyboard.up("Space")
        expect(pull).to_have_attribute("aria-valuetext",re.compile("Предыдущий удар: 1,25"))
        choose(.6)
        page.keyboard.press("Space")
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
        expect(pull).to_have_attribute("aria-valuetext",re.compile("Предыдущий удар: 0,6"))
    finally:
        page.close()
