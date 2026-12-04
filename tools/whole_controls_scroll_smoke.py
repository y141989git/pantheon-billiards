"""Native scrolling in the left console, independent of the board and right pane."""
from playwright.sync_api import expect


def check_whole_controls_scroll(browser, url):
    for width,height,touch in [(2048,1332,False),(1366,768,False),(844,390,True)]:
        page=browser.new_page(viewport={"width":width,"height":height}, has_touch=touch, is_mobile=touch)
        try:
            page.goto(url+"#lab")
            panel=page.locator("#labPanel")
            scope=".labGameBottom" if touch else "#labDeskToolsScroll"
            expect(panel).to_be_visible()
            scroller=panel.locator(scope)
            if not touch:
                expect(scroller).to_be_hidden()
                page.locator("#labPull").hover()
                page.mouse.wheel(0,320)
                page.wait_for_function("window.scrollY>10")
                page.evaluate("window.scrollTo(0,0)")
            page.locator("#labFullscreen").click()
            page.wait_for_function("""() => document.body.classList.contains('labImmersive')
              && document.querySelector('#labPanel').matches('.labLandscape,.labOrganizerActive')""")
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            get_state=lambda: scroller.evaluate("""el=>{
              const q=s=>document.querySelector(s),b=s=>{const {x,y,width,height}=q(s).getBoundingClientRect();return {x,y,width,height}};
              return {board:b('#labTable'),right:b('#labGameTools'),railScroll:q('#labGameTools').scrollTop,
                power:b('#labPull'),side:b('#labMouseStroke'),button:b('#labStrike'),top:el.scrollTop,
                viewport:el.getBoundingClientRect().toJSON(),powerValue:q('#labPower').value,aim:q('#labAngle').value};
            }""")
            base=get_state()
            assert base["power"]["y"]+base["power"]["height"]<=base["side"]["y"]+1,(width,base)
            for key in ("power","button","side"):
                a=base[key]
                assert a["height"]>0 and base["viewport"]["top"]-1<=a["y"] and a["y"]+a["height"]<=base["viewport"]["bottom"]+2,(width,key,base)
            assert scroller.evaluate("el=>el.scrollHeight>el.clientHeight"),(width,base)
            for target in ("#labPull","#labMouseStroke", ".labGameBottom > .labControls button" if touch else "#labDeskToolsScroll .labControls button"):
                node=panel.locator(target+":visible").first
                # Reveal a lower button if it is initially clipped by the phone's short console.
                node.scroll_into_view_if_needed()
                start=get_state()
                y=node.bounding_box()["y"]+node.bounding_box()["height"]*.5
                x=node.bounding_box()["x"]+node.bounding_box()["width"]*.5
                assert start["viewport"]["top"]<=y<=start["viewport"]["bottom"],(width,target,start)
                delta=80 if start["top"]<5 else -80
                # A non-cancelable desktop wheel with no native movement is
                # the case where Chromium can leave this panel stationary.
                cancelable=touch or target!="#labPull"
                assert node.evaluate("""(el,[x,y,delta,cancelable])=>{
                    const hit=document.elementFromPoint(x,y);
                    if(!el.contains(hit))return false;
                    const accepted=hit.dispatchEvent(new WheelEvent('wheel',{
                      bubbles:true,cancelable,deltaY:delta
                    }));
                    return accepted!==cancelable;
                }""",[x,y,delta,cancelable]),(width,target)
                page.wait_for_function("([s,t])=>Math.abs(document.querySelector(s).scrollTop-t)>3",arg=[scope,start["top"]],timeout=4500)
                after=get_state()
                assert after["board"]==start["board"] and after["right"]==start["right"] and after["railScroll"]==start["railScroll"],(width,target,start,after)
                assert abs((after["power"]["y"]-start["power"]["y"])+(after["top"]-start["top"]))<1,(width,target,start,after)
                assert (after["powerValue"],after["aim"])==(base["powerValue"],base["aim"]),(width,target,start,after)
                scroller.evaluate("el=>el.scrollTop=0")
            page.locator("#labPull").hover()
            page.mouse.wheel(100,0)
            page.wait_for_timeout(90)
            assert get_state()["top"]==0
            assert page.locator("#labPull").evaluate("el=>el.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,ctrlKey:true,deltaY:100}))")
            assert get_state()["top"]==0
            if touch:
                cdp=page.context.new_cdp_session(page)
                r=page.locator("#labPull").bounding_box()
                p={"x":r["x"]+r["width"]/2,"y":r["y"]+r["height"]/2}
                cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[p]})
                for dy in (8,18,30,50):
                    cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{**p,"y":p["y"]-dy}]})
                cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
                page.wait_for_function("document.querySelector('.labGameBottom').scrollTop>3")
                assert get_state()["powerValue"]==base["powerValue"]
        finally:
            page.close()
