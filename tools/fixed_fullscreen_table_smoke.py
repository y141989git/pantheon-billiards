"""Fullscreen session switches may not resize or translate the playing surface."""
from playwright.sync_api import expect


SNAPSHOT = """() => {
    const svg=document.querySelector('#labTable'), b=svg.getBoundingClientRect(), m=svg.getScreenCTM();
    const well=svg.querySelector('[data-pocket-shape=BL]').getBoundingClientRect();
    const cloth=svg.querySelector('[data-cloth-nap=pyramid]').getBoundingClientRect();
    return [...[b,well,cloth].flatMap(r=>[r.x,r.y,r.width,r.height]),m.a,m.b,m.c,m.d,m.e,m.f];
}"""


def check_fixed_fullscreen_table(browser, url):
    for width, height, touch, mobile in ((1366, 768, False, False), (1024, 640, False, False),
                                        (844, 390, True, True), (390, 844, True, True),
                                        (1280, 800, True, True), (1024, 768, True, True),
                                        (1024, 768, True, False), (1366, 600, True, True)):
        tablet=touch and width>=721 and height>=551
        page=browser.new_page(viewport={"width":width,"height":height}, has_touch=touch,
                              is_mobile=mobile)
        try:
            page.goto(url)
            screen=page.locator("#labPanel")
            if not screen.is_visible():
                page.locator("#labTab").evaluate("el=>el.click()")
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

            lower=screen.locator(".labGameBottom")
            essentials_fit("initial")
            if not touch:
                placement=page.evaluate("""()=>{
                  const q=s=>document.querySelector(s),b=s=>q(s).getBoundingClientRect();
                  const side=b('#labMouseStroke'), power=b('.labPullShot'), sc=b('#labDeskToolsScroll');
                  const badge=b('#labFullscreenVersion'), bar=b('#labFocusBar'), table=b('#labTable');
                  return {sc:sc.top,side:side.bottom,power:power.bottom,sideTop:side.top,
                    badge:badge.left,bar:bar.bottom,board:table.top,
                    contained:q('#labDeskToolsScroll').contains(q('.labGameBottom .labControls'))};
                }""")
                assert placement["contained"] and placement["power"] <= placement["sideTop"] + 1 and placement["sc"] <= placement["sideTop"] + 1, (width,height,placement)
                assert placement["badge"] < 24 and placement["bar"] <= placement["board"] + 1, (width,height,placement)
            if tablet:
                fit=page.evaluate("""()=>{
                  const b=s=>document.querySelector(s).getBoundingClientRect();
                  const left=b('.labLeftColumn'), right=b('#labGameTools'), table=b('#labTable');
                  const frame=b('#labTable [data-rail-furniture]>rect'), power=b('.labPullShot');
                  const side=b('#labMouseStrokePanel'), hit=b('#labStrike'), pull=b('#labPull');
                  const setup=b('#labMobileSetupNav');
                  return {fill:frame.width/left.width, sidebarGap:right.left-frame.right,
                          controlGap:power.top-frame.bottom, leftGap:table.left-left.left,
                          aligned:Math.abs(power.left-frame.left)<8&&Math.abs(hit.right-frame.right)<8,
                          order:pull.top===hit.top&&power.bottom<=side.top&&side.bottom<=setup.top
                                &&setup.bottom<=innerHeight+1};
                }""")
                assert fit["fill"] > .98 and 0 <= fit["sidebarGap"] < 11, (width,height,fit)
                assert 0 <= fit["controlGap"] < 14 and abs(fit["leftGap"]) < 1, (width,height,fit)
                assert fit["aligned"] and fit["order"], (width,height,fit)
            assert lower.evaluate("""el=>{
                const top=e=>e.offsetTop;
                const force=el.querySelector('.labPullShot'), side=el.querySelector('#labMouseStrokePanel');
                return top(force)<top(side) && force.offsetWidth>50 && side.offsetWidth>50;
            }"""), (width,height,"power must precede side view")
            for selector, value in (("data-session-type","game"), ("data-reality","realistic"),
                                    ("data-reality","exact"), ("data-session-type","sandbox")):
                modes=screen.locator("#labPhoneModesToggle")
                if modes.is_visible():
                    modes.tap()
                    button=screen.locator(f'#labPhoneModes button[{selector}="{value}"]')
                else:
                    button=screen.locator(f'button[{selector}="{value}"]:visible').first
                (button.tap if touch else button.click)()
                expect(button).to_have_attribute("aria-pressed","true")
                unchanged(value)
                if value=="sandbox":
                    expect(screen.locator("#labSandboxOptions")).to_be_visible()
                    expect(screen.locator(".labPullShot")).to_be_hidden()
                    expect(screen.locator("#labMouseStrokePanel")).to_be_hidden()
                else:
                    essentials_fit(value)
            if not touch:
                screen.locator('button[data-session-type="training"]:visible').first.click()
                unchanged("training before tools scroll")
            scroller=screen.locator("#labGameTools" if touch else "#labDeskToolsScroll")
            assert scroller.evaluate("""el=>{
                const probe=document.createElement('div');probe.id='labScrollTestExtra';
                probe.style.cssText='height:650px;min-height:650px;flex:none';el.append(probe);
                el.scrollTop=el.scrollHeight;return getComputedStyle(el).overflowY==='auto'&&el.scrollTop>0;
            }"""), (width,height,"extra lower controls must be scrollable")
            unchanged("lower scroll")
            if not touch:
                assert page.evaluate("""() => {
                  const b=id=>document.getElementById(id).getBoundingClientRect();
                  return b('labMouseStroke').bottom<b('labDeskToolsScroll').top;
                }""")
            scroller.evaluate("el=>{el.querySelector('#labScrollTestExtra').remove();el.scrollTop=0;}")
            if screen.locator("#labPhoneModesToggle").is_visible():
                screen.locator("#labPhoneModesToggle").tap()
            screen.locator('button[data-session-type="training"]:visible').first.click()
            unchanged("training")
            essentials_fit("training")
            if tablet:
                screen.locator("#labReadyToggle").tap()
                screen.locator('[data-ready-action="advanced"]').tap()
                drawer=screen.locator("#labReadyPositions")
                expect(drawer).to_be_visible()
                drawer.locator("#labReadyClose").tap()
                expect(drawer).to_be_hidden()
                screen.locator("#labStrokeMenuButton").tap()
                stroke=screen.locator("#labStrokeDetails")
                expect(stroke).to_be_visible()
                stroke.locator("#labStrokeDetailsClose").tap()
                expect(stroke).to_be_hidden()
                unchanged("tablet popups")
            if not touch:
                ready=screen.locator("#labReadyToggle")
                ready.click()
                screen.locator('[data-ready-action="advanced"]').click()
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
                # Native fullscreen resize with the main header visible must
                # not push the power or the side view below the viewport.
                page.set_viewport_size({"width":1500,"height":620})
                screen.locator("#labRevealHeader").click()
                expect(screen.locator(".labGameTop")).to_be_visible()
                page.wait_for_function("document.querySelector('#labDeskToolsScroll').scrollTop<1")
                page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                essentials_fit("wide/short with header")
        finally:
            page.close()
