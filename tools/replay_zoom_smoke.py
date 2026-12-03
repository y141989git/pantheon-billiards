"""Browser checks for the public Slow Mo controls, called by release smoke."""
from playwright.sync_api import expect


def check_replay_zoom(browser, url, output):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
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
        page.locator("#labSettingsToggle").click()
        zoom = page.locator("#labReplayZoom")
        expect(zoom).to_be_checked()
        page.keyboard.press("Escape")
        table = page.locator("#labTable")
        table.focus()
        balls = [page.locator("#lab-" + ball_id) for ball_id in ("cue", "one", "two")]
        initial = [ball.get_attribute("transform") for ball in balls]
        page.keyboard.press("Space")
        expect(page.locator("#labMissReview")).to_have_attribute("data-outcome", "pot", timeout=12000)
        expect(page.locator("#labMissReview")).to_be_visible()
        page.keyboard.press("s")
        expect(table).to_have_attribute("data-replay-phase", "setup")
        for ball, saved in zip(balls, initial):
            expect(ball).to_be_visible()
            rounded = lambda value: [round(float(x), 6) for x in value.split(")")[0][10:].split()]
            assert rounded(ball.get_attribute("transform")) == rounded(saved)
        expect(table.locator("#lab-stick")).to_be_visible()
        expect(table.locator('[data-cue-hand=bridge]')).to_be_visible()
        assert table.locator("[data-replay-aim]").evaluate("el=>getComputedStyle(el).display") != "none"
        expect(lens := page.locator("#labMissLens")).to_be_hidden()
        page.keyboard.press("s")
        expect(table).not_to_have_attribute("data-replay-phase", "setup")
        page.keyboard.press("s")
        expect(table).to_have_attribute("data-replay-phase", "setup")
        expect(table).to_have_attribute("data-replay-phase", "flight", timeout=5000)
        assert table.locator("[data-replay-aim]").evaluate("el=>getComputedStyle(el).display") == "none"
        expect(lens).to_have_attribute("data-focus", "contact", timeout=7500)
        expect(lens).to_be_visible()
        expect(lens.locator("figcaption")).to_contain_text("Касание шаров")
        page.screenshot(path=output / "replay-contact-lens.png")
        expect(lens).to_have_attribute("data-focus", "pocket", timeout=8500)
        expect(lens).to_be_visible()
        expect(lens.locator("figcaption")).to_contain_text("Вход в лузу")
        page.screenshot(path=output / "replay-pocket-lens.png")
        page.locator("#labMissLensClose").click()
        expect(lens).to_be_hidden()
        expect(page.locator("#labReplay")).to_contain_text("Завершить")
        page.keyboard.press("s")
        page.locator("#labSettingsToggle").click()
        zoom.uncheck()
        expect(zoom).not_to_be_checked()
        page.keyboard.press("Escape")
        page.evaluate("""() => {
            const lens = document.querySelector('#labMissLens');
            window.replayZoomAppeared = false;
            new MutationObserver(() => { if(!lens.hidden) window.replayZoomAppeared = true; })
                .observe(lens, {attributeFilter:['hidden']});
        }""")
        page.locator("#labReplay").click()
        expect(page.locator("#labReplay")).to_contain_text("Завершить")
        expect(page.locator("#labReplay")).not_to_contain_text("Завершить", timeout=18000)
        assert not page.evaluate("window.replayZoomAppeared")
        page.reload()
        expect(zoom).not_to_be_checked()
    finally:
        page.close()
