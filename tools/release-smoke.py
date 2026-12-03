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
            page.keyboard.press("f")
            assert page.evaluate("document.body.classList.contains('labImmersive') && !document.fullscreenElement")
            native = page.locator("#labNativeFullscreen")
            assert native.evaluate("el => el.nextElementSibling.id") == "labExitFullscreen"
            native.click()
            expect(native).to_have_attribute("aria-pressed", "true")
            assert page.evaluate("document.fullscreenElement === document.documentElement")
            native.click()
            expect(native).to_have_attribute("aria-pressed", "false")
            assert page.evaluate("document.body.classList.contains('labImmersive') && !document.fullscreenElement")
            page.keyboard.press("f")
        realistic = page.get_by_role("button", name="Реалистичная игра с ошибками", exact=True)
        ideal = page.get_by_role("button", name="Идеальная игра на движке", exact=True)
        expect(ideal).to_have_attribute("aria-pressed", "true")
        realistic.click()
        expect(realistic).to_have_attribute("aria-pressed", "true")
        expect(ideal).to_have_attribute("aria-pressed", "false")
        expect(page.locator("#labReality")).to_have_value("realistic")
        ideal.click()
        expect(ideal).to_have_attribute("aria-pressed", "true")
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
        navigate("#mastersTop", "#labMenuMasters")
        capture("masters", "#mastersPanel article svg")
        assert not errors, errors
        page.close()
    browser.close()
    server.shutdown()
