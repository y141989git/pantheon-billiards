"""Fullscreen session switches may not resize or translate the playing surface."""
from playwright.sync_api import expect


SNAPSHOT = """() => {
    const svg=document.querySelector('#labTable'), b=svg.getBoundingClientRect(), m=svg.getScreenCTM();
    const well=svg.querySelector('[data-pocket-shape=BL]').getBoundingClientRect();
    const cloth=svg.querySelector('[data-cloth-nap=pyramid]').getBoundingClientRect();
    return [...[b,well,cloth].flatMap(r=>[r.x,r.y,r.width,r.height]),m.a,m.b,m.c,m.d,m.e,m.f];
}"""


def check_fixed_fullscreen_table(browser, url):
    for width, height, touch in ((1366, 768, False), (1024, 640, False),
                                 (844, 390, True), (390, 844, True)):
        page=browser.new_page(viewport={"width":width,"height":height}, has_touch=touch,
                              is_mobile=touch)
        try:
            page.goto(url)
            screen=page.locator("#labPanel")
            if not screen.is_visible():
                page.locator("#coachToggle").click()
            page.locator("#labFullscreen").click()
            page.wait_for_function("""touch=>document.body.classList.contains('labImmersive') &&
                document.querySelector('#labPanel').classList.contains(touch?'labLandscape':'labOrganizerActive')""", arg=touch)
            if not touch:
                expect(page.locator("#labFocusBar")).to_be_visible()
            # This also accommodates Chromium's two-frame native-fullscreen resize.
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            base=page.evaluate(SNAPSHOT)
            assert all(x>0 for x in (base[2],base[3],base[10],base[11])), base

            def unchanged(label):
                page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                now=page.evaluate(SNAPSHOT)
                assert max(abs(a-b) for a,b in zip(base,now)) < 0.1, (width,height,label,base,now)

            def essentials_fit(label):
                result=page.evaluate("""()=>{
                    const lower=document.querySelector('.labGameBottom').getBoundingClientRect();
                    const inside=r=>r.width>0&&r.height>0&&r.left>=Math.max(0,lower.left)-1&&r.top>=Math.max(0,lower.top)-1&&
                        r.right<=Math.min(innerWidth,lower.right)+1&&r.bottom<=Math.min(innerHeight,lower.bottom)+1;
                    return ['#labPull','#labStrike','#labMouseStroke'].map(id=>[id,inside(document.querySelector(id).getBoundingClientRect())]);
                }""")
                assert all(visible for _,visible in result), (width,height,label,result)

            essentials_fit("initial")
            for selector, value in (("data-session-type","game"), ("data-reality","realistic"),
                                    ("data-reality","exact"), ("data-session-type","sandbox")):
                button=screen.locator(f'button[{selector}="{value}"]:visible').first
                (button.tap if touch else button.click)()
                expect(button).to_have_attribute("aria-pressed","true")
                unchanged(value)
                essentials_fit(value)
            lower=screen.locator(".labGameBottom")
            assert lower.evaluate("""el=>{
                const top=e=>e.offsetTop;
                const force=el.querySelector('.labPullShot'), side=el.querySelector('#labMouseStrokePanel');
                return top(force)<top(side) && force.offsetWidth>50 && side.offsetWidth>50;
            }"""), (width,height,"power must precede side view")
            if not touch:
                assert lower.evaluate("""el=>{
                    const sandbox=el.querySelector('#labSandboxOptions'),ready=el.querySelector('#labReadyToggle');
                    return getComputedStyle(el).overflowY==='auto' && el.scrollHeight>el.clientHeight &&
                           sandbox.offsetTop<ready.offsetTop+ready.offsetParent.offsetTop;
                }"""), (width,height,"sandbox controls must use the scrollable lower console")
                scroll_top=lower.evaluate("(el)=>{el.scrollTop=el.scrollHeight;return el.scrollTop}")
                assert scroll_top>0, scroll_top
                unchanged("lower scroll")
                lower.evaluate("el=>el.scrollTop=0")
            else:
                tools=screen.locator("#labGameTools")
                expect(tools.locator("#labSandboxOptions")).to_be_visible()
                assert tools.evaluate("el=>{el.scrollTop=el.scrollHeight;return el.scrollTop}")>0
                unchanged("mobile dock scroll")
                tools.evaluate("el=>el.scrollTop=0")
            screen.locator('button[data-session-type="training"]:visible').first.click()
            unchanged("training")
            essentials_fit("training")
            if not touch:
                ready=screen.locator("#labReadyToggle")
                ready.click()
                drawer=screen.locator("#labReadyPositions")
                expect(drawer).to_be_visible()
                # A non-clipped part above the viewport of the lower console can receive pointer clicks.
                drawer.locator("#labReadyClose").click()
                expect(drawer).to_be_hidden()
                screen.locator("#labStrokeMenuButton").click()
                stroke=screen.locator("#labStrokeDetails")
                expect(stroke).to_be_visible()
                stroke.locator("#labStrokeDetailsClose").click()
                expect(stroke).to_be_hidden()
                unchanged("lower popups")
        finally:
            page.close()
