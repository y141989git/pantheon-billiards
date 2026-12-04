"""Fast-cushion experiment is opt-in and isolated to training."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import os
import re
from playwright.sync_api import expect, sync_playwright

def check_fast_rail(browser,url):
    p=browser.new_page(viewport={"width":1440,"height":900},service_workers="block")
    errors=[]
    p.on("pageerror", lambda err: errors.append(str(err)))
    p.goto(url+"#lab")
    status=p.locator("#labStatus")
    toggle=p.locator("#labFastRail")
    expect(toggle).not_to_be_checked()
    def shot(experimental):
        p.evaluate("""()=>{ const layout={cue:[240,224],one:[460,224]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
            mode:'free',layout,initial:layout,striker:'cue',target:'one',power:4.5,
            heading:0,side:0,vertical:0,reality:'exact'
          })); }""")
        p.reload()
        expect(toggle).to_be_checked(checked=experimental)
        expect(p.locator("#labPower")).to_have_value("4.5")
        p.locator("#labStrike").click()
        expected=r"Начальная скорость 5\.24 м/с"
        expect(status).to_contain_text(re.compile(expected),timeout=8000)
        expect(p.locator("#labNext")).to_be_enabled(timeout=25000)
        before=p.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')).at(-1).before")
        assert before["params"]["railFastLossRelief"]==(.5 if experimental else 0),before["params"]
    shot(False)
    # Dispatch as a checkbox change: this configuration lives inside nested settings.
    toggle.evaluate("e=>{e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));}")
    expect(status).to_contain_text("опытный раскат")
    shot(True)
    p.locator(".labToolbarSession [data-session-type=game]").evaluate("e=>e.click()")
    expect(toggle).to_be_disabled()
    assert not errors,errors
    p.close()

if __name__=="__main__":
    root=Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=root)) as host, sync_playwright() as pw:
        Thread(target=host.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        check_fast_rail(browser,f"http://127.0.0.1:{host.server_port}/")
        print("PASS experimental fast cushion browser smoke")
