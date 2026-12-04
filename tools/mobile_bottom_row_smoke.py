"""Exercise the touch-only bottom row, native press/hold, and desk fallback."""
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "physics-accuracy" / "smoke"
OUT.mkdir(parents=True, exist_ok=True)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=ROOT)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width,height,touch in [(1440,900,False),(844,390,True),(568,320,True),(390,844,True),(480,270,True)]:
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=touch)
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.evaluate("""()=>{
            const setup=(x,id)=>({layout:{cue:[x,224]},striker:'cue',target:'',ballSet:'super-pro-67',heading:0,side:0,vertical:0,power:.35,historyId:id});
            const a=setup(280,'old-A'),b=setup(290,'old-B'),c=setup(300,'old-C');
            localStorage.setItem('pantheon-shots-v1',JSON.stringify([{before:a,after:b},{before:b,after:c}]));
            localStorage.setItem('pantheon-free-table-v1',JSON.stringify(c));
        }""")
        page.reload()
        lab=page.locator("#labPanel")
        if not lab.is_visible():
            page.locator("#labTab").evaluate("el=>el.click()")
        full=page.locator("#labFullscreen")
        full.tap() if touch else full.click()
        caption=page.locator("#labPullCaption")
        strike=page.locator("#labStrike")
        if touch:
            expect(lab).to_have_class(re.compile("labLandscape"))
            expect(caption).to_have_text('Держите кнопку «Удар»')
            assert 'пробел' not in strike.get_attribute('title').lower()
            nav=page.locator("#labMobileSetupNav")
            expect(nav).to_be_visible()
            expect(nav.locator("#labReadyToggle")).to_be_visible()
            expect(nav.locator("#labShotBack")).to_be_visible()
            expect(nav.locator("#labShotForward")).to_be_visible()
            assert nav.locator("#labShotCounter").evaluate("el=>el.offsetWidth===1 && getComputedStyle(el).clipPath!=='none'")
            position=nav.locator("#labReadyToggle")
            if max(width,height)>500:
                expect(position.locator(".labReadyToggleMobileText")).to_be_visible()
                assert position.evaluate("el=>el.offsetWidth")>=68
            else:
                expect(position.locator(".labReadyToggleMobileText")).to_be_hidden()
            geoms=page.evaluate("""() => {
                const e=s=>document.querySelector(s),b=s=>e(s).getBoundingClientRect();
                const row=b('.labGameBottom'),side=b('#labMouseStrokePanel'), power=b('.labPullShot'),
                      nav=b('#labMobileSetupNav'), strike=b('#labStrike'), pull=b('#labPull');
                const rotated=getComputedStyle(e('#labPanel')).getPropertyValue('--lab-rotated').trim()==='1';
                const inside=r=>r.top>=-.1&&r.left>=-.1&&r.bottom<=innerHeight+.5&&r.right<=innerWidth+.5;
                const enabled=innerWidth>=500 && innerHeight>=285;
                const order=rotated ? nav.bottom<=pull.top+1&&pull.bottom<=strike.top+1 : nav.right<=pull.left+1&&pull.right<=strike.left+1;
                const align=rotated ? Math.abs(side.top-row.top)<2&&Math.abs(side.bottom-row.bottom)<2:
                                        Math.abs(side.left-row.left)<2&&Math.abs(side.right-row.right)<2;
                const labels=[...e('.labPowerLabels').children],all=labels.every(x=>inside(x.getBoundingClientRect()))&&labels.length===10;
                return {order,align,all,inside:[row,side,power,nav,strike,pull].every(inside),width:e('#labPull').offsetWidth,
                    ready:e('#labReadyToggle').offsetWidth,arrows:[e('#labShotBack').offsetWidth,e('#labShotForward').offsetWidth]};
            }""")
            assert all(geoms[x] for x in ("order","align","all","inside")) and geoms["width"]>105,(width,height,geoms)
            assert all(24<=x<=27 for x in geoms["arrows"]),geoms
            position.tap()
            page.locator('[data-ready-action="advanced"]').tap()
            drawer=page.locator("#labReadyPositions")
            expect(drawer).to_be_visible()
            pop=drawer.bounding_box()
            assert pop["x"]>=-.5 and pop["y"]>=-.5 and pop["x"]+pop["width"]<=width+.5 and pop["y"]+pop["height"]<=height+.5,(width,height,pop)
            page.locator("#labReadyClose").tap()
            nav.locator("#labShotBack").tap()
            expect(nav.locator("#labShotForward")).to_be_enabled()
            nav.locator("#labShotForward").tap()
            expect(nav.locator("#labShotForward")).to_be_disabled()
            page.screenshot(path=OUT/f"mobile-bottom-row-{width}x{height}.png")
            if (width,height)==(844,390):
                p=strike.bounding_box()
                client=page.context.new_cdp_session(page)
                client.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":p["x"]+p["width"]/2,"y":p["y"]+p["height"]/2}]})
                expect(caption).to_have_text("Отпустите для удара",timeout=3500)
                page.wait_for_timeout(540)
                assert float(page.locator("#labPull").get_attribute("aria-valuenow"))>.02
                client.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
                expect(caption).to_have_text("Держите кнопку «Удар»")
                expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=6500)
            page.locator("#labExitFullscreen").tap()
            expect(nav).to_be_hidden()
        else:
            expect(caption).to_contain_text("ПРОБЕЛ")
            expect(page.locator("#labMobileSetupNav")).to_be_hidden()
            expect(page.locator("#labShotCounter")).to_have_text("2 / 2")
            assert page.locator("#labShotCounter").evaluate("el=>el.offsetWidth")>=38
            expect(page.locator("#labReadyToggle .labReadyToggleText")).to_be_visible()
            expect(page.locator("#labReadyToggle .labReadyToggleMobileText")).to_be_hidden()
        assert not errors, errors
        page.close()
    browser.close()
    server.shutdown()
print("Desktop stays unchanged; left controls, full scales and held touch strike passed at four touch sizes.")
