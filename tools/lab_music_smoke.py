"""Check opt-in soundtrack, navigation, keyboard, mobile, and failure."""
from playwright.sync_api import expect

TRACK = "**/assets/after-the-break-lofi.mp3"

def check_lab_music(browser, url):
    def music(page):
        return page.locator("[data-lab-music]:visible")

    for width, height, touch in [(1440, 900, False), (844, 390, True), (390, 844, True), (480, 270, True)]:
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch,
                                service_workers="block")
        requests, errors = [], []
        page.on("request", lambda req: requests.append(req.url) if "after-the-break-lofi.mp3" in req.url else None)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        panel = page.locator("#labPanel")
        if not panel.is_visible():
            page.locator("#labTab").evaluate("el=>el.click()")
        page.wait_for_load_state("networkidle")
        assert not requests, requests
        assert not panel.locator("audio").count()
        if touch:
            page.locator("#labFullscreen").tap()
        expect(music(page)).to_have_count(1)
        expect(music(page)).to_have_accessible_name("Включить музыку: После разбоя")
        click = lambda target: target.tap() if touch else target.click()
        shot_status = panel.locator("#labStatus").text_content()
        if not touch:
            music(page).focus()
            page.keyboard.press("Space")
        else:
            click(music(page))
        expect(music(page)).to_have_attribute("data-music-state", "playing")
        expect(music(page)).to_have_accessible_name("Поставить музыку на паузу: После разбоя")
        audio = panel.locator("audio")
        assert requests and audio.evaluate("a=>a.loop && !a.paused && a.duration>20 && a.duration<30 && Math.abs(a.volume-0.2)<1e-4")
        assert panel.locator("#labStatus").text_content() == shot_status
        if touch:
            click(page.locator("#labExitFullscreen"))
        else:
            click(page.locator("#labFullscreen"))
        expect(music(page)).to_have_count(1)
        expect(music(page)).to_have_attribute("data-music-state", "playing")
        if not touch:
            click(page.locator("#labRevealHeader"))
            expect(music(page)).to_have_count(1)
            music(page).focus()
            page.keyboard.press("Enter")
        else:
            click(music(page))
        expect(music(page)).to_have_attribute("data-music-state", "paused")
        assert audio.evaluate("a=>a.paused")
        click(music(page))
        expect(music(page)).to_have_attribute("data-music-state", "playing")
        if not touch:
            click(page.locator("#labFocusExit"))
        page.locator("#historyTab").evaluate("b=>b.click()")
        expect(panel).to_be_hidden()
        assert audio.evaluate("a=>a.paused")
        assert not errors, errors
        page.close()

    page = browser.new_page(service_workers="block")
    page.route(TRACK, lambda route: route.abort())
    page.goto(url)
    music(page).click()
    expect(music(page)).to_have_attribute("data-music-state", "error")
    expect(page.locator("#labMusicStatus")).to_contain_text("Не удалось включить музыку")
    page.unroute(TRACK)
    music(page).click()
    expect(music(page)).to_have_attribute("data-music-state", "playing")
