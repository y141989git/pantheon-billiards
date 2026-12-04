"""Verify the cosmetic cloth preset, persistent selection and fullscreen badge."""
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / "physics-accuracy" / "smoke"
out.mkdir(parents=True, exist_ok=True)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def inert_geometry(table):
    return table.evaluate("""el=>[...el.querySelectorAll('[data-pocket-hit],[data-liverpool-cushion]')]
        .map(n=>[n.getAttribute('d'),n.getAttribute('cx'),n.getAttribute('cy'),n.getAttribute('r')])""")


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width, height, touch in [(1440, 900, False), (990, 536, False), (844, 390, True), (390, 844, True)]:
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        lab, table, badge = (page.locator(f"#{name}") for name in ("labPanel", "labTable", "labFullscreenVersion"))
        if not lab.is_visible():
            page.locator("#labTab").evaluate("el=>el.click()")
        version = page.locator("#labRelease").text_content()
        assert re.fullmatch(r"v\d+\.\d+", version), version
        expect(badge).to_be_hidden()
        prior = inert_geometry(table)
        ball_pos = page.locator("#lab-cue").get_attribute("transform")
        cloth_button = page.locator("#labClothToggle")
        model = page.locator("#labTableModel")
        cloth_button.click()
        page.locator("#labClothPreset").select_option("mustard")
        expect(table).to_have_attribute("data-cloth-theme", "mustard")
        expect(table.locator("#lab-cloth stop").first).to_have_attribute("stop-color", "#b29869")
        model.select_option("liverpool-iii")
        expect(table).to_have_attribute("data-cloth-theme", "mustard")
        expect(table.locator("#lab-liverpool-felt stop").first).to_have_attribute("stop-color", "#a88b5d")
        liverpool_cloth = page.locator("#labLiverpoolCloth")
        expect(liverpool_cloth).to_have_value("mustard")
        liverpool_cloth.select_option("tournament")
        expect(table.locator("#lab-liverpool-felt stop").first).to_have_attribute("stop-color", "#1b896e")
        liverpool_cloth.select_option("mustard")
        assert prior == inert_geometry(table)
        assert ball_pos == page.locator("#lab-cue").get_attribute("transform")
        page.locator("#labClothClose").click()
        page.reload()
        expect(table).to_have_attribute("data-table-model", "liverpool-iii")
        expect(table).to_have_attribute("data-cloth-theme", "mustard")
        toggle = page.locator("#labFullscreen")
        toggle.tap() if touch else toggle.click()
        expect(badge).to_be_visible()
        expect(badge.locator('#labFullscreenVersionNumber')).to_have_text(version.removeprefix('v'))
        pos = badge.bounding_box()
        root_pos = lab.bounding_box()
        assert 0 <= pos["x"] <= width and 0 <= pos["y"] <= height, (pos, root_pos)
        if not touch:
            bar=page.locator("#labFocusBar").bounding_box()
            assert pos["x"] < 24 and bar["y"] <= pos["y"] < bar["y"]+bar["height"], (pos,bar)
        elif width >= height:
            assert 0 <= pos["x"] - root_pos["x"] <= 10 and 0 <= pos["y"] - root_pos["y"] <= 10, pos
        else:  # Portrait fallback rotates the whole workspace, not just the board.
            assert width - (pos["x"] + pos["width"]) <= 10 and pos["y"] <= 21, (pos, root_pos)
        if not touch:
            page.locator("#labSidebarAppearance summary").click()
            fast_cloth = page.locator("#labSidebarLiverpoolCloth")
            expect(fast_cloth).to_have_value("mustard")
            fast_cloth.select_option("tournament")
            expect(table).to_have_attribute("data-cloth-theme", "green")
            fast_cloth.select_option("mustard")
            expect(table).to_have_attribute("data-cloth-theme", "mustard")
        page.screenshot(path=out / f"visual-table-{width}x{height}.png")
        assert not errors, errors
        page.close()
    browser.close()
    server.shutdown()
print("Cosmetic cloth and fullscreen version: desktop and mobile checks passed.")
