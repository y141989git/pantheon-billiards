"""Exercise the ready straight shots from the desktop and touch UI."""
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
artifacts = root / "physics-accuracy" / "smoke"
artifacts.mkdir(parents=True, exist_ok=True)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width, height, ball_set in [(1440, 900, "super-pro-67"), (844, 390, "premier-68")]:
        touch = width < 1000
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.evaluate("(ballSet)=>localStorage.setItem('onbill-ball-set-v1', ballSet)", ball_set)
        page.reload()
        lab = page.locator("#labPanel")
        if not lab.is_visible():
            page.locator("#labTab").evaluate("el=>el.click()")

        def click(selector):
            control = page.locator(selector)
            control.tap() if touch else control.click()

        click("#labFullscreen")
        for index, (preset,pocket) in enumerate([
            ("middle-up", "Луза 2 (верхняя средняя)"), ("corner-left", "Луза 1 (левая верхняя)"),
            ("middle-down", "Луза 5 (нижняя средняя)"), ("corner-right", "Луза 3 (правая верхняя)"),
            ("middle-angle", "Луза 2 (верхняя средняя)"),
        ]):
            click("#labReadyToggle")
            click('[data-ready-action="advanced"]')
            expect(page.locator(".labLeftColumn #labStraightChoices button")).to_have_count(5)
            if not index:
                page.screenshot(path=artifacts / f"straight-ready-{width}x{height}.png")
            click(f'[data-straight-setup="{preset}"]')
            expect(page.locator("#labReadyPositions")).to_be_hidden()
            status = page.locator("#labStatus")
            expect(status).to_contain_text("Точка в центре битка")
            expect(page.locator("#lab-one")).to_be_visible()
            expect(page.locator("#lab-cue")).to_be_visible()
            expect(page.locator("#labTarget")).to_have_value("one")
            expect(page.locator("#labPower")).to_have_value(re.compile(r"1\.(25|35)"))
            expect(page.locator("#labCueElevation")).to_have_value("0")
            expect(page.locator("#labReality")).to_have_value("exact")
            cue_before = page.locator("#lab-cue").get_attribute("transform")
            white_before = page.locator("#lab-one").get_attribute("transform")
            if preset.startswith("middle-") and preset != "middle-angle":
                cue_x = re.search(r"translate\(([^ ]+)", cue_before)[1]
                object_x = re.search(r"translate\(([^ ]+)", white_before)[1]
                assert cue_x == object_x == "394", (cue_x, object_x)
            page.keyboard.press("Space")
            expect(page.locator("#lab-one")).to_be_hidden(timeout=12000)
            expect(page.locator("#labPocketReport")).to_contain_text(pocket)
            expect(page.locator("#lab-cue")).to_be_visible()
            page.keyboard.press("p")
            expect(page.locator("#lab-one")).to_be_visible()
            expect(page.locator("#lab-cue")).to_have_attribute("transform", cue_before)
            expect(page.locator("#lab-one")).to_have_attribute("transform", white_before)
        assert not errors, errors
        page.close()
    browser.close()
    server.shutdown()
print("All 5 straight layouts pot as intended and P restores on desktop and mobile.")
