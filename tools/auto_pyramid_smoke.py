"""Spectator mode through normal home/phone/fullscreen controls."""
import re
from playwright.sync_api import expect


def check_auto_pyramid(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":920},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    try:
        page.goto(url+"#lab")
        page.locator("#homeSettingsToggle").click()
        page.locator("[data-home-session=auto]").click()
        panel=page.locator("#labAutoPyramid")
        expect(panel).to_be_visible(timeout=8000)
        choose=panel.locator("#labAutoPyramidReality")
        expect(choose).to_have_value("realistic")
        score=panel.locator("#labAutoPyramidScore")
        phase=panel.locator("#labAutoPyramidPhase")
        start=panel.locator("#labAutoPyramidStart")
        pause=panel.locator("#labAutoPyramidPause")
        skip=panel.locator("#labAutoPyramidSkip")
        page.wait_for_timeout(800)
        expect(start).to_be_visible()
        expect(score).to_have_text("0 / 15")
        assert page.locator("#labStriker option").count()<16, "mode selection alone must not make a new rack"
        choose.select_option("exact")
        start.click()
        expect(page.locator("#labStriker option")).to_have_count(16)
        expect(phase).to_contain_text("Разбой")
        expect(skip).to_be_visible(timeout=7000)
        pause.click()
        skip.click()
        expect(phase).to_contain_text("Пауза после удара 1")
        page.wait_for_timeout(950)
        expect(phase).to_contain_text("Пауза после удара 1")
        pause.click()
        for shot in (2,3,4):
            expect(phase).to_contain_text(f"Удар {shot} ·",timeout=11000)
            expect(skip).to_be_enabled(timeout=7000)
            if shot==4:
                pause.click()
            skip.click()
        expect(phase).to_have_text("Пауза после удара 4.",timeout=10000)
        n_potted,n_remaining=page.evaluate("""() => [
            parseInt(document.querySelector('#labAutoPyramidScore').textContent,10),
            document.querySelectorAll('#labStriker option').length
        ]""")
        assert n_potted>0 and n_remaining==16-n_potted,(n_potted,n_remaining)
        choose.select_option("realistic")
        pause.click()
        expect(phase).to_contain_text("Удар 5 ·",timeout=11000)
        expect(skip).to_be_visible(timeout=7000)
        expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=5000)
        expect(page.locator("#labStatus")).to_contain_text("Реалистичный режим",timeout=5000)
        panel.locator("#labAutoPyramidExit").click()
        expect(panel).to_be_hidden(timeout=5000)
        expect(page.locator("#labStatus")).to_contain_text("Авторежим выключен")
        final_count=page.locator("#labStriker option").count()
        history=page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')).map(s=>s.before.execution.seed)")
        assert len(history)==5 and all(seed is None for seed in history[:-1]) and isinstance(history[-1],int),history
        page.wait_for_timeout(1300)
        assert page.locator("#labStriker option").count()==final_count
        assert page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')).length")==5
        expect(page.locator("#labPanel")).to_have_attribute("data-session-type","training")
        assert not errors,errors
    finally:
        page.close()

    phone=browser.new_page(viewport={"width":852,"height":390},has_touch=True,is_mobile=True,service_workers="block")
    try:
        phone.goto(url+"#lab")
        phone.locator("#labFullscreen").tap()
        phone.locator("#labQuietToggleMobile").tap()
        phone.locator("#labQuietModes").tap()
        phone.locator("#labPhoneModes [data-session-type=auto]").tap()
        expect(phone.locator("#labPanel")).not_to_have_class(re.compile(r"\blabQuiet\b"))
        expect(phone.locator("#labAutoPyramid")).to_be_visible()
        expect(phone.locator("#labAutoPyramidStart")).to_be_visible()
        expect(phone.locator("#labAutoPyramidReality")).to_have_value("realistic")
    finally:
        phone.close()
