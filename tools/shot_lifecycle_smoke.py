"""Chromium checks for table recovery after leaving it mid-shot."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def check_shot_lifecycle(browser, url):
    expected = None
    for scenario in ("normal", "slow_exit", "paused_exit", "return", "restore", "p", "replay", "navigate"):
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        failures = []
        page.on("pageerror", lambda error: failures.append(str(error)))
        try:
            page.goto(url)
            page.evaluate("""async () => {
                const {field}=await import('./table.js?v=136');
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:to(1.75,.93),one:to(1.75,.36),two:to(2.5,1.15)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                    layout,initial:layout,heading:-Math.PI/2,mode:'free',power:1,
                    striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
                }));
            }""")
            page.reload()
            expect(page.locator("#labPanel")).to_be_visible()
            table = page.locator("#labTable")
            start = page.locator("#lab-one").get_attribute("transform")
            if scenario.endswith("_exit") or scenario == "replay":
                page.locator("#labFullscreen").click()
                expect(page.locator("body")).to_have_class("labActive labImmersive")
                page.wait_for_function("!!document.fullscreenElement")
            if scenario not in ("normal", "replay", "p"):
                page.locator("#labAnalysisToggle").evaluate("el=>el.click()")
                page.locator("#labAnalysisRate").evaluate(
                    "el=>{el.value='0.1';el.dispatchEvent(new Event('change'))}"
                )
            table.focus()
            page.locator("#labStrike").evaluate("el=>el.click()")
            expect(page.locator("#labLiveReplay")).to_be_visible()
            restore = page.locator("#labReset")
            analysis = page.locator("#labAnalysisState")
            history = "JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]')"
            if scenario in ("paused_exit", "return", "restore", "navigate"):
                page.locator("#labAnalysisPause").evaluate("el=>el.click()")
                expect(analysis).to_contain_text("Пауза")
            if scenario == "replay":
                page.keyboard.press("s")
                expect(table).to_have_attribute("data-replay-phase", "setup")
                page.evaluate("document.exitFullscreen()")
                expect(table).to_have_attribute("data-replay-phase", "flight")
                table.focus()
                page.keyboard.press("Escape")
                expect(table).not_to_have_attribute("data-replay-phase", "flight")
                assert len(page.evaluate(history)) == 1
                assert not failures, failures
                continue
            if scenario.endswith("_exit"):
                page.evaluate("document.exitFullscreen()")
                expect(page.locator("body")).not_to_have_class("labActive labImmersive")
            elif scenario == "return":
                # Headless reliability: drive the same document event and
                # visibility state as backgrounding and returning to this tab.
                page.evaluate("""async()=>{
                    Object.defineProperty(document,'hidden',{configurable:true,value:true});
                    document.dispatchEvent(new Event('visibilitychange'));
                    await new Promise(resolve=>setTimeout(resolve,100));
                    delete document.hidden;
                    document.dispatchEvent(new Event('visibilitychange'));
                }""")
            elif scenario == "navigate":
                page.locator("#labLibrary").evaluate("el=>el.click()")
                expect(page.locator("#labPanel")).to_be_hidden()
                page.locator("#labTab").evaluate("el=>el.click()")
                expect(page.locator("#labPanel")).to_be_visible()
                expect(page.locator("#labStrike")).to_be_enabled()
                assert not page.evaluate(history)
                assert not failures, failures
                continue
            elif scenario in ("restore", "p"):
                expect(restore).to_be_enabled()
                if scenario == "p":
                    page.keyboard.press("p")
                else:
                    restore.click()
                expect(page.locator("#labStrike")).to_be_enabled()
                expect(page.locator("#lab-one")).to_have_attribute("transform", start)
                assert not page.evaluate(history), "Aborted shots must not append history"
                assert not failures, failures
                continue
            if scenario != "normal":
                expect(page.locator("#labAnalysisRate")).to_have_value("1")
                expect(analysis).to_contain_text("Удар в процессе")
            expect(page.locator("#labStrike")).to_be_enabled(timeout=10000)
            entries = page.evaluate(history)
            assert len(entries) == 1, entries
            outcome = entries[0]["after"]
            signature = {key: outcome[key] for key in ("layout", "orientations", "striker", "target")}
            if expected is None:
                expected = signature
            else:
                assert signature == expected, scenario
            assert not failures, failures
        finally:
            page.close()


if __name__ == "__main__":
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=root)) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        check_shot_lifecycle(browser, f"http://127.0.0.1:{server.server_port}/")
        browser.close()
    print("Shot lifecycle checks passed")
