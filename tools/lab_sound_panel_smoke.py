"""Browser coverage for one consolidated, opt-in simulator audio panel."""
import re
from playwright.sync_api import expect


def check_lab_sound_panel(browser, url):
    suffixes = (
        "after-the-break-lofi.mp3",
        "billiards-beach-lofi.mp3",
        "billiards-tournament-lofi.mp3",
        "onbill-midnight-chalk.mp3",
        "onbill-blue-velvet.mp3",
    )
    for width, height, touch in ((1370, 900, False), (390, 760, True), (820, 390, True)):
        page = browser.new_page(viewport={"width": width, "height": height},
                                has_touch=touch, service_workers="block")
        music_requests = []
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda req: music_requests.append(req.url) if
                any(item in req.url for item in suffixes) else None)
        page.goto(url + "#lab")
        if touch:
            page.locator("#labFullscreen").tap()
        operator = "tap" if touch else "click"
        opener = page.locator("[data-lab-music]:visible")
        expect(opener).to_have_count(1)
        expect(opener).to_have_accessible_name("Звуки")
        expect(opener).to_have_attribute("aria-expanded", "false")
        assert not music_requests
        getattr(opener, operator)()
        panel = page.get_by_role("dialog", name="Звуки")
        expect(panel).to_be_visible()
        expect(opener).to_have_attribute("aria-expanded", "true")
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        frame=page.evaluate("""()=>{
         const a=[...document.querySelectorAll('[data-lab-music]')].find(x=>x.getClientRects().length).getBoundingClientRect();
         const b=document.querySelector('#labSoundPanel').getBoundingClientRect();
         return {width:innerWidth,height:innerHeight,x:b.left,right:b.right,top:b.top,bottom:b.bottom,anchorBottom:a.bottom};
        }""")
        assert frame['x']>=7 and frame['right']<=frame['width'] and frame['bottom']<=frame['height'], frame
        if width>1000:assert frame['x']>width*.55, frame
        if frame['height']-frame['anchorBottom']>189:assert frame['top']>=frame['anchorBottom'], frame
        track = panel.locator("#labMusicTrack")
        expect(track.locator("option")).to_have_text(["Бильярд в баре", "Бильярд на пляже", "Бильярд на соревнованиях", "Мел после полуночи · лоуфай-джаз", "Синий бархат · смуз-джаз"])
        assert not music_requests

        # A modal keyboard action does not launch a shot. The legacy lab
        # key handler must not see the play button's native activation.
        if not touch:
            play = panel.get_by_role("button", name="Включить музыку")
            play.focus()
            page.keyboard.press("Space")
        else:
            panel.get_by_role("button", name="Включить музыку").tap()
        playing = panel.get_by_role("button", name="Поставить музыку на паузу")
        expect(playing).to_be_visible(timeout=9000)
        expect(panel.locator("#labSoundPlaybackStatus")).to_contain_text("Бильярд в баре")
        assert any(suffixes[0] in item for item in music_requests)
        volume = panel.get_by_role("slider", name="Громкость музыки")
        volume.evaluate("e => {e.value=37;e.dispatchEvent(new Event('input',{bubbles:true}));}")
        expect(panel.locator("#labMusicVolumeValue")).to_have_text("37%")
        assert abs(page.locator("audio[data-lab-soundtrack]").evaluate("e => e.volume") - .37) < .001

        track.select_option("beach")
        expect(panel.locator("#labSoundPlaybackStatus")).to_contain_text("Бильярд на пляже", timeout=9000)
        expect(page.locator("audio[data-lab-soundtrack]")).to_have_attribute("src",re.compile(suffixes[1]))
        assert page.locator("audio[data-lab-soundtrack]").count() == 1
        getattr(playing, operator)()
        expect(panel.get_by_role("button", name="Включить музыку")).to_be_visible()
        track.select_option("tournament")
        assert not any(suffixes[2] in item for item in music_requests)
        getattr(panel.get_by_role("button", name="Включить музыку"), operator)()
        expect(panel.locator("#labSoundPlaybackStatus")).to_contain_text("Бильярд на соревнованиях", timeout=9000)

        if not touch or width > height:
            for mid, title, filename, runtime in (
                    ("midnight-chalk", "Мел после полуночи", suffixes[3], 312.77),
                    ("blue-velvet", "Синий бархат", suffixes[4], 296.78)):
                track.select_option(mid)
                expect(panel.locator("#labSoundPlaybackStatus")).to_contain_text(title, timeout=10000)
                jazz = page.locator("audio[data-lab-soundtrack]")
                expect(jazz).to_have_attribute("src", re.compile(filename))
                page.wait_for_function(
                    """d=>{const a=document.querySelector('[data-lab-soundtrack]');
                       return !!a && !a.loop && !a.paused && Math.abs(a.duration-d)<1 && a.currentTime>.04}""",
                    arg=runtime, timeout=10000)
                assert jazz.count()==1

        effect = panel.get_by_role("checkbox", name="Эффекты игры")
        applause = panel.get_by_role("checkbox", name="Щелчки пальцами после забития")
        expect(effect).to_be_checked()
        expect(applause).not_to_be_checked()
        effect.uncheck()
        expect(applause).to_be_disabled()
        expect(panel.locator("[data-lab-sound-preview]")).to_have_count(5)
        getattr(panel.get_by_role("button",name="Прослушать: Удар кия"), operator)()
        expect(effect).not_to_be_checked()
        effect.check()
        applause.check()
        # A toggle alone never plays applause.
        assert not page.locator("audio[data-lab-applause]").count()

        before=page.locator("#labStatus").text_content()
        if touch:page.touchscreen.tap(3, height//2)
        else:page.mouse.click(3,height//2)
        expect(panel).to_be_hidden()
        assert page.locator("#labStatus").text_content()==before
        getattr(opener,operator)()
        expect(panel).to_be_visible()
        page.keyboard.press("Escape")
        expect(panel).to_be_hidden()
        expect(opener).to_have_attribute("aria-expanded", "false")
        assert page.locator("audio[data-lab-soundtrack]").evaluate("e => !e.paused")
        if touch:
            page.locator("#labExitFullscreen").tap()
        page.locator("#labLibrary").evaluate("b=>b.click()")
        expect(page.locator("#labPanel")).to_be_hidden()
        page.wait_for_function("document.querySelector('audio[data-lab-soundtrack]').paused")
        assert not errors, errors
        page.close()
