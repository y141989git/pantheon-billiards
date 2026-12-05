"""One windowed desk toolbar, with the top table and natural lower scroll."""
import re

from playwright.sync_api import expect


def check_window_desk(browser, url):
    for width, height in ((840, 540), (1024, 640), (1440, 900)):
        page = browser.new_page(viewport={"width": width, "height": height},
                                service_workers="block")
        try:
            page.goto(url + "#lab")
            panel = page.locator("#labPanel")
            expect(panel).to_have_class(re.compile(r"\blabWindowDesk\b"))
            expect(page.locator("body > header")).to_be_visible()
            expect(panel.locator(".labGameTop")).to_be_hidden()
            expect(panel.locator(".labAimToolbar > .labGameNav")).to_be_visible()
            expect(panel.get_by_role("button", name="Реальный", exact=True)).to_be_visible()

            layout = page.evaluate("""() => {
                const b=s=>document.querySelector(s).getBoundingClientRect();
                const rail=b('#labTable [data-rail-furniture]>rect'), board=b('.labBoardWrap');
                const force=b('.labPullShot'), side=b('#labMouseStrokePanel');
                const bar=b('.labAimToolbar'), header=b('.siteHeader'), hit=b('#labStrike');
                const tools=b('#labGameTools');
                return {toolsBelow:tools.top>=board.bottom,headerGap:board.top-header.bottom, fill:rail.width/board.width,
                        order:board.bottom<=force.top&&force.bottom<=side.top,
                        hit:hit.top>=force.top&&hit.right<=force.right,
                        clientWidth:document.documentElement.clientWidth,innerWidth,
                        scrollWidth:document.scrollingElement.scrollWidth,
                        toolbarOverflow:[...document.querySelectorAll('.labAimToolbar button')]
                            .filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>bar.right+.5)
                            .map(e=>[e.id||e.textContent.trim(),e.getBoundingClientRect().right,bar.right])};
            }""")
            assert 0 < layout["headerGap"] < 65 and layout["fill"] > .8, (width, height, layout)
            assert layout["order"] and layout["toolsBelow"] and layout["hit"], (width, height, layout)
            assert layout["scrollWidth"] <= layout["clientWidth"] and not layout["toolbarOverflow"], (width, height, layout)

            force = panel.locator("#labPull")
            settings = panel.locator("#labSettingsToggle")
            settings.click()
            expect(panel.locator("#labMenuLibrary")).to_be_visible()
            expect(panel.locator("#labMenuEngine")).to_be_visible()
            panel.locator("#labExtrasClose").click()
            initial = panel.locator("#labPower").input_value()
            page.evaluate("""() => {
                window.deskWheelHits=[];
                document.addEventListener('wheel',e=>{
                    if(e.isTrusted)deskWheelHits.push(e.target.closest('#labPull,#labMouseStrokePanel')?.id);
                },{capture:true,passive:true});
            }""")
            force.hover()
            page.mouse.wheel(0, 380)
            page.wait_for_function("window.scrollY > 20")
            assert page.evaluate("deskWheelHits.at(-1)")=="labPull"
            expect(panel.locator("#labPower")).to_have_value(initial)
            page.evaluate("window.scrollTo(0,0)")

            panel.locator("#labFullscreen").click()
            page.wait_for_function("document.fullscreenElement === document.documentElement")
            focus = panel.locator("#labFocusBar")
            expect(focus).to_be_visible()
            expect(panel).not_to_have_class(re.compile(r"\blabWindowDesk\b"))
            scope = panel.locator("#labDeskToolsScroll")
            expect(scope).to_be_visible()
            # At large desktop sizes all real tools may fit; add a tall probe to
            # exercise the very same scroll lane instead of guessing its height.
            scope.evaluate("""e=>{
                const extra=document.createElement('div');
                extra.style.cssText='height:700px;min-height:700px;grid-column:1/-1';
                e.append(extra);
            }""")
            console_bounds = lambda: [
                panel.locator(selector).bounding_box()
                for selector in (".labBoardWrap", ".labPullShot", "#labMouseStrokePanel")
            ]
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            fixed_bounds = console_bounds()
            force.hover()
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(r))")
            page.mouse.wheel(0, 240)
            page.wait_for_function("document.querySelector('#labDeskToolsScroll').scrollTop > 100", timeout=5000)
            assert page.evaluate("deskWheelHits.at(-1)")=="labPull"
            expect(panel.locator("#labPower")).to_have_value(initial)
            actual_bounds=console_bounds()
            assert actual_bounds[0]==fixed_bounds[0] and all(a["y"]<b["y"] for a,b in zip(actual_bounds[1:],fixed_bounds[1:])), (width,height,fixed_bounds,actual_bounds)

            y = scope.evaluate("e=>e.scrollTop")
            tested = force.evaluate("""e=>e.dispatchEvent(new WheelEvent('wheel',{
                bubbles:true,cancelable:true, deltaY:80,ctrlKey:true
            }))""")
            assert tested and y == scope.evaluate("e=>e.scrollTop"), (width, height, tested)
            scope.evaluate("el=>el.scrollTop=0")
            panel.locator("#labMouseStrokePanel").hover()
            page.mouse.wheel(0, 180)
            page.wait_for_function("document.querySelector('#labDeskToolsScroll').scrollTop > 20")
            assert page.evaluate("deskWheelHits.at(-1)")=="labMouseStrokePanel"
            assert console_bounds()[0] == fixed_bounds[0]
            focus.locator("#labFocusExit").click()
            expect(panel).to_have_class(re.compile(r"\blabWindowDesk\b"))
            expect(panel.locator(".labAimToolbar > .labGameNav")).to_be_visible()
        finally:
            page.close()
