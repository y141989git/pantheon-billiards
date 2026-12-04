"""Table shortcuts and stationary mouse/touch activation of an existing ball."""
import re
from playwright.sync_api import expect


def check_table_mode_and_ball_hold(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900}, service_workers="block")
    try:
        page.add_init_script("""if(!localStorage.getItem('onbill-hotkeys-v1'))
          localStorage.setItem('onbill-hotkeys-v1',JSON.stringify({labContactGuides:'KeyG'}))""")
        page.goto(url+"#lab")
        panel=page.locator("#labPanel")
        board=page.locator("#labTable")
        striker=page.locator("#labStriker")
        one=page.locator("#lab-one")
        cue=page.locator("#lab-cue")
        quiet=re.compile(r"\blabQuiet\b")
        immersed=re.compile(r"\blabImmersive\b")
        body=page.locator("body")
        expect(board).to_be_visible()
        board.focus()
        page.keyboard.press("g")
        expect(panel).to_have_class(quiet)
        # Bottom controls share artwork and live values with the right drawer.
        pairs=page.evaluate("""() => {
          const large=document.querySelector('#labTipLarge');
          const small=document.querySelector('#labQuietTipBall');
          const geometry=n=>[...n.querySelectorAll('path,line,text')].map(e=>[e.tagName,e.getAttribute('d'),e.textContent]);
          const cut=n=>[...n.querySelectorAll('circle')].map(e=>e.getAttribute('r'));
          return {art:[geometry(large),geometry(small)],
                  circles:[cut(document.querySelector('#labCutGraphic')),cut(document.querySelector('#labQuietCutGraphic'))]};
        }""")
        assert pairs["art"][0] and pairs["art"][0]==pairs["art"][1],pairs
        assert pairs["circles"][0] and pairs["circles"][0]==pairs["circles"][1],pairs
        tip=page.locator("#labQuietTipBall")
        t=tip.bounding_box()
        tip.click(position={"x":t["width"]*.64,"y":t["height"]*.45})
        dot=lambda sel:page.locator(sel).evaluate("e=>['cx','cy','r'].map(k=>Number(e.getAttribute(k)))")
        assert dot("#labQuietTipDot")==dot("#labTipLargeDot")
        assert dot("#labQuietTipDot")[0]>50
        page.keyboard.press("f")
        expect(panel).not_to_have_class(quiet)
        expect(body).to_have_class(immersed)
        board.evaluate("""e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'п',bubbles:true,cancelable:true}))""")
        expect(panel).to_have_class(quiet)
        page.keyboard.press("g")
        expect(panel).not_to_have_class(quiet)
        expect(body).to_have_class(immersed)
        page.keyboard.press("f")
        expect(body).not_to_have_class(immersed)
        page.keyboard.press("g")
        expect(panel).to_have_class(quiet)
        page.keyboard.press("g")
        expect(body).not_to_have_class(immersed)
        expect(panel).not_to_have_class(quiet)
        expect(striker).to_have_value("cue")
        one.scroll_into_view_if_needed()
        box=one.bounding_box()
        center=(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
        # A transparent cue-aim stroke can cover the SVG ball but the
        # table's pointer handler must still resolve the ball at this point.
        page.mouse.click(*center)
        expect(striker).to_have_value("cue")
        expect(page.locator("#labTarget")).to_have_value("one")
        page.wait_for_timeout(360)
        for _ in range(3):
            page.mouse.click(*center)
        expect(striker).to_have_value("one")
        position=cue.bounding_box()
        x,y=position["x"]+position["width"]/2,position["y"]+position["height"]/2
        page.mouse.move(x,y)
        page.mouse.down()
        expect(striker).to_have_value("cue",timeout=1600)
        page.mouse.up()
        expect(striker).to_have_value("cue")
        assert await_shots(page)==0

        b=one.bounding_box()
        x,y=b["x"]+b["width"]/2,b["y"]+b["height"]/2
        old=one.get_attribute("transform")
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+36,y+19,steps=4)
        page.wait_for_timeout(630)
        page.mouse.up()
        expect(striker).to_have_value("cue")
        assert old!=one.get_attribute("transform")
    finally:
        page.close()

    for view in ({"width":844,"height":390},{"width":1024,"height":768}):
        page=browser.new_page(viewport=view,has_touch=True,is_mobile=True,service_workers="block")
        try:
            page.goto(url+"#lab")
            expect(page.locator("#labTable")).to_be_visible()
            page.locator("#labFullscreen").tap()
            page.wait_for_function("document.querySelector('#labPanel').classList.contains('labLandscape')")
            striker=page.locator("#labStriker")
            one=page.locator("#lab-one")
            client=page.context.new_cdp_session(page)
            b=one.bounding_box()
            p={"x":b["x"]+b["width"]/2,"y":b["y"]+b["height"]/2,"id":1}
            client.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[p]})
            expect(striker).to_have_value("one",timeout=1800)
            client.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
            expect(striker).to_have_value("one")
            expect(page.locator("#labAnchorMenu")).to_be_hidden()
            # Cancellation by a second finger may not select the ball on release.
            box=page.locator("#lab-cue").bounding_box()
            a={"x":box["x"]+box["width"]/2,"y":box["y"]+box["height"]/2,"id":1}
            other={"x":a["x"]+34,"y":a["y"]+32,"id":2}
            client.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[a]})
            client.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[a,other]})
            page.wait_for_timeout(620)
            client.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
            expect(striker).to_have_value("one")
            assert await_shots(page)==0
        finally:
            page.close()


def await_shots(page):
    return page.evaluate("JSON.parse(localStorage.getItem('pantheon-shots-v1')||'[]').length")
