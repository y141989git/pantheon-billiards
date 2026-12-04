"""Verify ten-shot migration, actual recording, replace, arrows, series and touch."""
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
    record = "JSON.parse(localStorage.getItem('pantheon-shots-v1'))"
    for width,height,touch in [(1440,900,False), (844,390,True), (568,320,True), (390,844,True)]:
        page = browser.new_page(viewport={"width":width,"height":height},has_touch=touch)
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.evaluate("""()=>{
            const pose=(x,i)=>({ballSet:'super-pro-67',layout:{cue:[x,224]},striker:'cue',
              target:'',heading:0,side:0,vertical:0,power:.33,historyId:'old-'+i});
            const old = Array.from({length:5},(_,i)=>({before:pose(200+i*8,i),after:pose(232+i*8,i)}));
            localStorage.setItem('pantheon-shots-v1',JSON.stringify(old));
            localStorage.setItem('pantheon-free-table-v1',JSON.stringify(old[4].after));
            localStorage.setItem('onbill-speed-mode-v1','on');
        }""")
        page.reload()
        lab=page.locator("#labPanel")
        if not lab.is_visible():
            page.locator("#labTab").evaluate("el=>el.click()")
        full=page.locator("#labFullscreen")
        full.tap() if touch else full.click()
        counter=page.locator(".labLeftColumn #labShotCounter")
        expect(counter).to_be_visible()
        expect(counter).to_have_text("5 / 5")
        expect(page.locator("#labShotHistory")).to_have_attribute("data-viewing","false")
        assert [e["before"]["historyId"] for e in page.evaluate(record)]==[f"old-{i}" for i in range(5)]
        back,forward=[page.locator("#labShot"+s) for s in ("Back","Forward")]
        series=page.locator("#labSeriesReplay")
        if touch:
            expect(page.locator(".labLeftColumn #labShotBack")).to_be_visible()
            expect(page.locator(".labLeftColumn #labShotForward")).to_be_visible()
            expect(page.locator("#labLandscapeDock #labSeriesReplay")).to_be_visible()
            expect(page.locator("#labPull")).to_be_in_viewport()
            back.tap()
            assert page.locator("#lab-cue").get_attribute("transform").startswith("translate(232 ")
            assert page.locator("#labPull").evaluate("el=>el.offsetWidth")>115
            expect(counter).to_have_attribute("title",re.compile("Исходная позиция"))
            expect(page.locator("#labShotHistory")).to_have_attribute("data-viewing","true")
            forward.tap()
            assert page.locator("#lab-cue").get_attribute("transform").startswith("translate(264 ")
            assert page.locator("#labPull").evaluate("el=>el.offsetWidth")>115
            page.screenshot(path=artifacts / f"shot-history-{width}x{height}.png")
        else:
            # Real completed shots progressively fill the migrated five-shot ledger, not just pre-seeded records.
            def shoot():
                older=page.evaluate(record)[-1]["before"]["historyId"]
                page.locator("#labPower").evaluate("el=>{el.value=.22;el.dispatchEvent(new Event('input'))}")
                page.keyboard.press("Space")
                expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=6000)
                page.keyboard.press("Space")
                page.wait_for_function(f"older=>({record}).at(-1).before.historyId!==older",arg=older,timeout=10000)
            for i in range(6):
                shoot()
                expect(counter).to_have_text(f"{min(10,6+i)} / {min(10,6+i)}")
            kept=page.evaluate(record)
            assert [e["before"]["historyId"] for e in kept[:4]]==[f"old-{i}" for i in range(1,5)]
            expect(counter).to_have_attribute("title",re.compile("сохранено 10"))
            page.keyboard.press("[")
            expect(counter).to_have_attribute("title",re.compile("Исходная позиция удара 10"))
            shoot()
            edited=page.evaluate(record)
            assert len(edited)==10 and edited[:9]==kept[:9] and edited[-1]["before"]["historyId"]!=kept[-1]["before"]["historyId"]
            page.keyboard.press("[")
            page.keyboard.press("[")
            expect(counter).to_have_text("9 / 10")
            page.keyboard.press("]")
            expect(counter).to_have_text("10 / 10")
            page.keyboard.press("]")
            expect(forward).to_be_disabled()
            series.click()
            expect(series).to_contain_text("Остановить серию")
            series.click()
            expect(series).to_contain_text("Повтор серии")
            assert page.evaluate(record)==edited
            page.screenshot(path=artifacts / f"shot-history-{width}x{height}.png")
            page.reload()
            expect(counter).to_have_text("10 / 10")
        assert not errors, errors
        page.close()
    browser.close()
    server.shutdown()
print("Ten-shot storage, no duplicate replay, bracket/series and mobile controls passed.")
