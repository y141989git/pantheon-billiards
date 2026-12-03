"""Run from the checkout root with Python Playwright and Chromium installed."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
output = root / "physics-accuracy" / "smoke"
output.mkdir(parents=True, exist_ok=True)
with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width, height in [(1440, 900), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        def capture(name, selector):
            element = page.locator(selector).first
            expect(element).to_be_visible()
            element.scroll_into_view_if_needed()
            page.screenshot(path=output / f"{width}-{name}.png")
        def navigate(desktop, compact):
            if page.locator(desktop).is_visible():
                page.locator(desktop).click()
            else:
                page.locator("#labMenuToggle").click()
                page.locator(compact).click()

        navigate("#labLibrary", "#labMenuLibrary")
        capture("catalog", ".exerciseOpen")
        page.locator(".exerciseOpen").first.click()
        capture("exercise", "#table circle")
        page.locator("#play").click()
        expect(page.locator("#labPanel")).to_be_visible()
        capture("simulator", "#labTable circle")
        if width >= 1024:
            page.keyboard.press("p")
            expect(page.locator("#labReality")).to_be_enabled()
            native = page.locator("#labNativeFullscreen")
            assert native.evaluate("el => el.nextElementSibling.id") == "labExitFullscreen"
            native.click()
            page.wait_for_function("document.fullscreenElement === document.documentElement")
            expect(page.locator("#labFocusBar")).to_be_visible()
            expect(page.locator(".labGameTop")).to_be_hidden()
            board = page.locator("#labTable")
            for selector in ("#labMouseStrokePanel", ".labPullShot"):
                bounds = page.locator(selector).evaluate("el => [el.getBoundingClientRect().bottom, innerHeight]")
                assert bounds[0] <= bounds[1], (selector, bounds)
            page.screenshot(path=output / f"{width}-focus-desk.png")
            page.locator("#labRevealHeader").click()
            expect(page.locator(".labGameTop")).to_be_visible()
            assert board.evaluate("el => el.clientHeight") > 0
            bounds = page.locator(".labPullShot").bounding_box()
            assert bounds["y"] + bounds["height"] <= page.evaluate("innerHeight")
            page.locator("#labRevealHeader").click()
            menu = page.locator("#labFocusMenu")
            page.locator("#labFocusMenuOpen").click()
            expect(menu).to_be_visible()
            expect(menu.locator("#labFocusVersion")).to_contain_text("Версия")
            expect(menu.get_by_role("button", name="Физический движок")).to_be_visible()
            page.screenshot(path=output / f"{width}-focus-menu.png")
            menu.get_by_role("button", name="Реалистичная игра с ошибками", exact=True).click()
            expect(menu).to_be_hidden()
            expect(page.locator("#labReality")).to_have_value("realistic")
            page.locator("#labFocusMenuOpen").click()
            menu.get_by_role("button", name="Идеальная игра на движке", exact=True).click()
            page.locator("#labFocusMenuOpen").click()
            page.keyboard.press("Escape")
            expect(menu).to_be_hidden()
            if page.evaluate("Boolean(document.fullscreenElement)"):
                page.locator("#labFocusExit").click()
            page.wait_for_function("!document.fullscreenElement && !document.body.classList.contains('labImmersive')")
            # Some headless browsers restore their window asynchronously on exit.
            page.set_viewport_size({"width": width, "height": height})
            page.locator("#labTable").focus()
            page.keyboard.press("f")
            page.wait_for_function("document.body.classList.contains('labImmersive')")
            expect(page.locator("#labFocusBar")).to_be_visible()
            assert not page.evaluate("Boolean(document.fullscreenElement)")
            for test_width, test_height in [(1366, 768), (1500, 620), (1920, 800)]:
                page.set_viewport_size({"width": test_width, "height": test_height})
                for header_open in (False, True):
                    if header_open:
                        page.locator("#labRevealHeader").click()
                    for selector in ("#labTable", "#labMouseStrokePanel", ".labPullShot"):
                        bounds = page.locator(selector).bounding_box()
                        assert bounds and bounds["height"] > 0 and bounds["y"] >= 0
                        assert bounds["y"] + bounds["height"] <= test_height, (test_width, test_height, header_open, selector, bounds)
                    assert page.locator("#labTable").evaluate("el => { const m = el.getScreenCTM(); return m && Math.abs(m.a-m.d)<1e-5; }")
                page.locator("#labRevealHeader").click()
            page.set_viewport_size({"width": width, "height": height})
            page.locator("#labFocusExit").click()
            expect(page.locator("#labFocusBar")).to_be_hidden()
        realistic = page.get_by_role("button", name="Реалистичная игра с ошибками", exact=True)
        ideal = page.get_by_role("button", name="Идеальная игра на движке", exact=True)
        expect(ideal).to_have_attribute("aria-pressed", "true")
        realistic.click()
        expect(realistic).to_have_attribute("aria-pressed", "true")
        expect(ideal).to_have_attribute("aria-pressed", "false")
        expect(page.locator("#labReality")).to_have_value("realistic")
        ideal.click()
        expect(ideal).to_have_attribute("aria-pressed", "true")
        tips = page.get_by_role("group", name="Накат и оттяжка по диаметру наклейки")
        expect(tips.get_by_role("button")).to_have_count(4)
        one = tips.get_by_role("button", name="Накат на одну наклейку", exact=True)
        deep = tips.get_by_role("button", name="Глубокая оттяжка", exact=True)
        power = page.locator("#labPower").input_value()
        one.click()
        expect(one).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#labTipMM")).to_contain_text("12.5 мм по вертикали")
        deep.click()
        expect(deep).to_have_attribute("aria-pressed", "true")
        expect(one).to_have_attribute("aria-pressed", "false")
        expect(page.locator("#labPower")).to_have_value(power)
        row = page.locator("#labCueElevationRow")
        elevation = page.locator("#labCueElevation")
        expect(row).not_to_have_class("labElevationLabel isRaised")
        elevation.focus()
        elevation.press("End")
        expect(row).to_have_class("labElevationLabel isRaised")
        expect(page.locator("#labCueElevationValue")).to_have_text("45°")
        expect(page.locator("#labCueElevationHelp")).to_contain_text("Подскок")
        elevation.press("Home")
        expect(row).not_to_have_class("labElevationLabel isRaised")
        expect(page.locator("#labCueElevationValue")).to_have_text("0°")
        if width >= 1000:
            expect(page.locator("#labPocketChooser")).to_have_count(0)
            picker = page.locator("#labPocketMode")
            if picker.is_enabled():
                picker.click()
                expect(picker).to_have_attribute("aria-pressed", "true")
                page.keyboard.press("Escape")
                expect(picker).to_have_attribute("aria-pressed", "false")
        if width >= 1024:
            page.locator("#labFreeMode").click()
            page.locator("[data-tip-length='1']").click()
            page.locator("#labAngle").evaluate("el => { el.value = 168.5; el.dispatchEvent(new Event('input')); }")
            page.locator("#labCueElevation").evaluate("el => { el.value = 4; el.dispatchEvent(new Event('input')); }")
            page.locator("#labPower").evaluate("el => { el.value = 3.6; el.dispatchEvent(new Event('input')); }")
            def shot_settings():
                return page.evaluate("""() => {
                    const value = id => document.getElementById(id).value;
                    const transform = id => document.getElementById(id).getAttribute('transform');
                    return {
                        angle: value('labAngle'), power: value('labPower'), elevation: value('labCueElevation'),
                        cue: transform('lab-cue'), object: transform('lab-one'),
                        tip: document.getElementById('labTipMM').textContent
                    };
                }""")
            preset = shot_settings()
            assert preset['power'] == '3.6' and preset['elevation'] == '4' and '12.5' in preset['tip'], preset
            page.locator("#labStrike").click()
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            page.keyboard.press("p")
            expect(page.locator("#labStatus")).to_contain_text("настройки перед последним ударом восстановлены")
            assert shot_settings() == preset, [shot_settings(), preset]
            manual = page.locator("#labMouseStroke")
            manual.scroll_into_view_if_needed()
            coords = manual.evaluate("""el => [140, 400, 40].map(x => {
                const p = new DOMPoint(x, 56).matrixTransform(el.getScreenCTM());
                return [p.x, p.y];
            })""")
            page.mouse.move(*coords[0])
            page.mouse.down()
            page.mouse.move(*coords[1])
            page.wait_for_timeout(240)
            page.mouse.move(*coords[2])
            page.mouse.up()
            expect(page.locator("#labStatus")).to_contain_text("Удар мышью")
            gesture_power = page.locator("#labPower").input_value()
            assert 0 < float(gesture_power) <= 4
            page.keyboard.press("p")
            expect(page.locator("#labStatus")).to_contain_text("настройки перед последним ударом восстановлены")
            assert shot_settings() == {**preset, "power": gesture_power}, [shot_settings(), preset, gesture_power]
        navigate("#mastersTop", "#labMenuMasters")
        capture("masters", "#mastersPanel article svg")
        assert not errors, errors
        page.close()
    browser.close()
    server.shutdown()
