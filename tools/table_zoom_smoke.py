"""Wheel, Safari-style events and two-finger pinch only change the visual camera."""
import math
import re
from playwright.sync_api import expect

def check_table_zoom(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900}, service_workers="block")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    mouse_state="JSON.parse(localStorage.getItem('pantheon-free-table-v1')).layout"
    try:
        page.goto(url+"#lab")
        board=page.locator("#labTable")
        expect(board).to_be_visible()
        native=board.get_attribute("viewBox")
        state=page.evaluate(mouse_state)
        wheel="""(e,delta)=>{const r=e.getBoundingClientRect();return e.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width*.5,clientY:r.top+r.height*.5,ctrlKey:true,deltaY:delta,bubbles:true,cancelable:true}));}"""
        assert board.evaluate(wheel,-350)
        expect(board).to_have_attribute("viewBox",native)
        page.locator("#labFullscreen").click()
        expect(page.locator("body")).to_have_class(re.compile("labImmersive"))
        board.focus()
        cue=board.locator("#lab-cue")
        felt=board.locator("[data-closeup-cloth]")
        expect(felt).to_be_hidden()
        project="""(e,p)=>{const q=new DOMPoint(...p).matrixTransform(e.getScreenCTM());return [q.x,q.y];}"""
        pos=state["cue"]
        a=board.evaluate(project,pos)
        assert not board.evaluate(wheel,-340)
        assert float(board.get_attribute("viewBox").split()[2])==382
        b=board.evaluate(project,pos)
        assert math.dist(a,b)>10
        expect(felt).to_be_visible()
        expect(cue.locator("[data-table-closeup]")).to_be_visible()
        assert page.evaluate(mouse_state)==state
        assert page.evaluate("window.visualViewport.scale")==1
        # A non-centred grab does not snap the ball centre onto the cursor.
        a=board.evaluate(project,[pos[0]+2,pos[1]])
        b=board.evaluate(project,[pos[0]+5,pos[1]])
        page.mouse.move(*a)
        page.mouse.down()
        page.mouse.move(*b,steps=4)
        page.mouse.up()
        shifted=page.evaluate(mouse_state)
        assert abs(shifted["cue"][0]-pos[0]-3)<.15 and abs(shifted["cue"][1]-pos[1])<.15,(state,shifted)
        assert shifted["one"]==state["one"]
        page.locator("#labZoomReset").click()
        expect(board).to_have_attribute("viewBox",native)
        expect(felt).to_be_hidden()
        assert page.evaluate(mouse_state)==shifted
        board.evaluate("""e=>{const r=e.getBoundingClientRect();for(const [type,scale] of [['gesturestart',1],['gesturechange',1.6],['gestureend',1.6]]){
          const evt=new Event(type,{bubbles:true,cancelable:true});
          Object.assign(evt,{scale,clientX:r.left+r.width/2,clientY:r.top+r.height/2});
          e.dispatchEvent(evt);
        }}""")
        assert abs(float(board.get_attribute("viewBox").split()[2])-764/1.6)<.01
        page.locator("#labQuietToggle").click()
        expect(board).to_have_attribute("viewBox",native)
        assert board.evaluate(wheel,-350)
        expect(board).to_have_attribute("viewBox",native)
        assert not errors,errors
    finally:
        page.close()

    for width,height in [(844,390),(390,844)]:
        page=browser.new_page(viewport={"width":width,"height":height},is_mobile=True,has_touch=True,service_workers="block")
        errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
        try:
            page.goto(url)
            page.locator("#coachToggle").tap()
            expect(page.locator("body")).to_have_class(re.compile(r"\blabImmersive\b"))
            expect(page.locator("#labPanel")).to_have_class(re.compile(r"\blabLandscape\b"))
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            board=page.locator("#labTable")
            expect(board).to_be_visible()
            native=board.get_attribute("viewBox")
            ready=page.eval_on_selector("#labTable", """e=>{const v=e.viewBox.baseVal,m=e.getScreenCTM(); const p=new DOMPoint(v.x+v.width*.5,v.y+v.height*.54).matrixTransform(m);return {x:p.x,y:p.y};}""")
            original=page.evaluate(mouse_state)
            cdp=page.context.new_cdp_session(page)
            def fingers(dist):
                return [{"x":ready["x"]+sign*dist,"y":ready["y"],"id":i+1} for i,sign in enumerate([-1,1])]
            cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":fingers(32)})
            cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":fingers(75)})
            page.wait_for_function("document.querySelector('#labTable').viewBox.baseVal.width<=382.01")
            expect(page.locator("#labZoomReset")).to_be_visible()
            cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":fingers(26)})
            expect(board).to_have_attribute("viewBox",native)
            cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
            assert page.evaluate(mouse_state)==original
            assert not errors,errors
        finally:
            page.close()
