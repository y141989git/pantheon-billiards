"""Desktop and tablet checks for the public Simulator entry point."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def test_pool(browser, url, mobile):
    page = browser.new_page(viewport={"width": 820 if mobile else 1440, "height": 900},
                            has_touch=mobile, is_mobile=mobile, service_workers="block")
    errors=[]
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    expect(page.locator("#labTable")).to_be_visible()
    expect(page.locator("#labGameCategoryRussian")).to_have_attribute("aria-pressed","true")
    if mobile:
        page.locator('header [data-mode="pool"]').click()
    else:
        page.locator("#labSettingsToggle").click()
        expect(page.locator("#labGameCategoryPool")).to_be_visible()
        page.locator("#labGameCategoryPool").click()
    expect(page.locator("#poolHeading")).to_contain_text("Американский пул")
    expect(page.locator("#labTable")).to_be_hidden()
    expect(page.locator("#poolObjects [data-pool-ball]")).to_have_count(16)
    expect(page.locator("#poolCueInfo")).to_contain_text("147,3 см")
    assert page.locator("#poolShaft").count()==1
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    if not mobile:
        page.screenshot(path="/tmp/onbill-pool-preview.png", full_page=False)
        page.locator("#poolStrike").click()
        expect(page.locator("#poolPlayResult")).to_have_text("Удар…")
        expect(page.locator("#poolReplay")).to_be_enabled(timeout=21000)
        page.locator("#poolReplay").click()
        expect(page.locator("#poolPlayResult")).to_have_text("Удар…")
        page.locator("#poolRack").click()
        expect(page.locator("#poolObjects [data-pool-ball]")).to_have_count(16)
    page.locator("#poolClear").click()
    page.keyboard.press("n")
    expect(page.locator("#poolObjects [data-pool-ball='0']")).to_be_visible()
    page.locator("#poolRack").click()
    page.locator("#poolPalette [data-ball='4']").click()
    expect(page.locator("#poolPlayMode")).to_have_text("Расстановка")
    expect(page.locator("#poolSelection")).to_contain_text("№4")
    page.locator("#poolGameCategoryRussian").click()
    expect(page.locator("#labTable")).to_be_visible()
    expect(page.locator("#poolPanel")).to_be_hidden()
    page.goto(url+"#pool")
    expect(page.locator("#poolHeading")).to_contain_text("Американский пул")
    page.reload()
    expect(page.locator("#poolGameCategoryPool")).to_be_visible()
    assert not errors, errors
    page.close()

if __name__=="__main__":
    root=Path(__file__).resolve().parent.parent
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=root))
    Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        args={"headless":True,"args":["--no-sandbox"]}
        if os.environ.get("CHROME_BINARY"):
            args["executable_path"]=os.environ["CHROME_BINARY"]
        browser=p.chromium.launch(**args)
        for mobile in (True, False):
            test_pool(browser,f"http://127.0.0.1:{server.server_port}/",mobile)
        browser.close()
    print("Pool desktop and tablet smoke passed")
