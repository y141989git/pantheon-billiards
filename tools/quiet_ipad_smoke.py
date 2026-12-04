"""Tablet controls and both Slow Mo lenses coexist without cropping the table."""
from playwright.sync_api import expect


def check_quiet_ipad(browser, url):
    page = browser.new_page(viewport={"width":1180,"height":820},device_scale_factor=2,
                            is_mobile=True,has_touch=True,service_workers="block")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    try:
        page.goto(url)
        page.locator("#coachToggle").tap()
        page.locator("#labQuietToggleMobile").tap()
        root=page.locator("#labPanel")
        board=page.locator("#labTable")
        full=board.bounding_box()
        columns=[page.locator(i) for i in ("#labQuietCut","#labQuietTip","#labMouseStrokePanel",".labPullShot")]
        rects=[c.bounding_box() for c in columns]
        assert all(r["y"]>=full["y"]+full["height"]-1 and r["y"]+r["height"]<820 for r in rects),rects
        assert rects[0]["x"]+rects[0]["width"]<=rects[1]["x"] and rects[1]["x"]+rects[1]["width"]<=rects[2]["x"],rects
        assert rects[2]["x"]==rects[3]["x"] and rects[2]["y"]+rects[2]["height"]<rects[3]["y"],rects
        strip=page.locator("#labQuietCommandStrip")
        assert rects[3]["y"]+rects[3]["height"]<strip.bounding_box()["y"]
        expect(page.locator("#labQuietToggleMobile")).to_have_attribute("aria-label","Стол")
        tile=page.locator("#labQuietTipBall")
        loc=tile.bounding_box()
        tile.tap(position={"x":loc["width"]*.7,"y":loc["height"]*.34})
        assert float(page.locator("#labTipLargeDot").get_attribute("cx"))>50
        cut=page.locator("#labQuietCutGraphic")
        expect(cut).to_have_attribute("aria-disabled","false")
        point=cut.evaluate("""el=>[110,123.44].map(x=>{
          const p=new DOMPoint(x,43).matrixTransform(el.getScreenCTM());return {x:p.x,y:p.y};
        })""")
        cdp=page.context.new_cdp_session(page)
        cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[point[0]]})
        cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[point[1]]})
        cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        expect(page.locator("#labQuietCutValue")).to_contain_text("79%")
        assert float(page.locator("#labQuietCutGhost").get_attribute("cx"))>120
        quiet_cue=page.locator("#labQuietCutGhost")
        quiet_target=cut.locator("circle:not([id])")
        assert quiet_cue.get_attribute("cy")==quiet_target.get_attribute("cy")=="43"
        page.locator('#labQuietCut input[value="depth"]').tap()
        expect(cut).to_have_attribute("data-cut-view","depth")
        expect(quiet_cue).to_have_attribute("cy","64")
        assert float(quiet_target.get_attribute("cy"))<51
        assert float(quiet_target.get_attribute("r"))<float(quiet_cue.get_attribute("r"))
        expect(cut.locator("[data-cut-footprint]")).to_be_visible()
        expect(page.locator("#labCutGhost")).to_have_attribute("cy","64")
        expect(page.locator("#labQuietCutValue")).to_have_text("79%")
        page.locator("#labQuietRight").tap()
        normal=page.locator("#labCutPanel")
        expect(normal.locator('input[value="depth"]')).to_be_checked()
        normal.locator('input[value="level"]').tap()
        expect(quiet_cue).to_have_attribute("cy","43")
        expect(normal.locator("#labCutGhost")).to_have_attribute("cy","43")
        expect(page.locator("#labQuietCutValue")).to_have_text("79%")
        page.locator("#labQuietRight").tap()
        guides=page.locator("#labQuietGuides")
        guides.tap()
        expect(root).to_have_attribute("data-guide-mode","off")
        layer=page.locator("#labTable [data-quiet-guide]")
        expect(layer).to_have_css("visibility","hidden")
        guides.tap()
        expect(root).to_have_attribute("data-guide-mode","short")
        paths=page.locator("#labTable [data-quiet-guide] polyline")
        page.wait_for_function("document.querySelector('#labTable [data-quiet-guide] polyline')!==null")
        expect(layer).to_have_css("visibility","visible")
        assert paths.evaluate_all("els=>els.every(e=>e.getTotalLength()<80 && getComputedStyle(e).visibility==='visible')")
        guides.tap()
        expect(root).to_have_attribute("data-guide-mode","full")
        assert page.locator("#labGuideAppearanceMode").input_value()=="full"
        assert paths.evaluate_all("els=>els.some(e=>e.getTotalLength()>80 && getComputedStyle(e).visibility==='visible')")
        board.focus()
        page.keyboard.press("Enter")
        expect(page.locator("#labNext")).to_be_enabled(timeout=20000)
        page.locator("#labQuietBack").tap()
        expect(page.locator("#labStatus")).to_contain_text("исходная позиция")
        page.locator("#labQuietForward").tap()
        expect(page.locator("#labStatus")).to_contain_text("после последнего удара")
        page.locator("#labQuietReplay").tap()
        replay=page.locator("#labReplayDock")
        expect(replay).to_be_visible(timeout=7000)
        expect(replay.locator("#labContactLens")).to_be_visible()
        expect(replay.locator("#labMissLens")).to_be_visible()
        page.wait_for_function("""()=>{
          const b=document.querySelector('#labTable').getBoundingClientRect();
          const d=document.querySelector('#labReplayDock').getBoundingClientRect();
          return b.left>=0 && b.right<d.left && d.right<=innerWidth;
        }""")
        during=board.bounding_box()
        assert 0<=during["x"]<=full["x"]+2 and during["width"]<full["width"]*.86
        assert board.evaluate("""el=>{
          const v=el.viewBox.baseVal,m=el.getScreenCTM(),d=document.querySelector('#labReplayDock').getBoundingClientRect();
          const a=new DOMPoint(v.x,v.y).matrixTransform(m),b=new DOMPoint(v.x+v.width,v.y+v.height).matrixTransform(m);
          return a.x>=-1&&a.y>=0&&b.x<d.left&&b.y<=innerHeight;
        }""")
        page.locator("#labQuietReplay").tap()
        expect(replay).to_be_hidden(timeout=12000)
        page.wait_for_function("document.querySelector('#labTable').getBoundingClientRect().width>innerWidth*.96")
        assert not errors,errors
    finally:
        page.close()


def check_quiet_touch_stroke(browser, url):
    for degrees in (0,180):
        page=browser.new_page(viewport={"width":1180,"height":820},has_touch=True,is_mobile=True,service_workers="block")
        try:
            page.goto(url)
            page.locator("#coachToggle").tap()
            page.locator("#labQuietToggleMobile").tap()
            page.locator("#labAngle").evaluate("(el,a)=>{el.value=a;el.dispatchEvent(new Event('input',{bubbles:true}));}",degrees)
            points=page.locator("#labTable").evaluate("""(el,d)=>{
              const cue=el.querySelector('#lab-'+document.querySelector('#labStriker').value);
              const o=cue.transform.baseVal.getItem(0).matrix;
              const s=d===0?-1:1;
              return [65,106,65,41].map(rear=>{
                const q=new DOMPoint(o.e+s*rear,o.f+16).matrixTransform(el.getScreenCTM());
                return {x:q.x,y:q.y};
              });
            }""",degrees)
            dev=page.context.new_cdp_session(page)
            def touch(event,point=None):
                dev.send("Input.dispatchTouchEvent",{"type":event,"touchPoints":[] if point is None else [point]})
            touch("touchStart",points[0]);touch("touchMove",points[1])
            expect(page.locator("#labStatus")).to_contain_text("Замах на столе")
            expect(page.locator("#labTable [data-ball-marquee]")).to_be_hidden()
            page.wait_for_timeout(160)
            touch("touchMove",points[2]);touch("touchMove",points[3]);touch("touchEnd")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=6000)
        finally:
            page.close()
