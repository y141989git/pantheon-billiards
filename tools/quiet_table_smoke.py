"""One gesture from the home control; quiet drawers retain the same board."""
import re
from playwright.sync_api import expect

def check_phone_aim_keys(page):
    cdp=page.context.new_cdp_session(page)
    def coords(selector,x=.5,y=.5):
        r=page.locator(selector).bounding_box()
        return {"x":r["x"]+r["width"]*x,"y":r["y"]+r["height"]*y}
    def touch(kind,p=None):
        cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[p] if p else []})
    def heading():
        return float(page.locator("#labAngle").input_value())
    def delta(old,new):
        return (new-old+180)%360-180
    initial=heading()
    for name,direction in [("labPhoneAimRight",1),("labPhoneAimLeft",-1)]:
        base=heading()
        touch("touchStart",coords("#"+name))
        expect(page.locator("#"+name)).to_have_class(re.compile("is-held"))
        first=heading()
        page.wait_for_timeout(320)
        assert delta(first,heading())*direction>.15
        touch("touchEnd")
        expect(page.locator("#"+name)).not_to_have_class(re.compile("is-held"))
        saved=heading()
        assert delta(base,saved)*direction>.15
        page.wait_for_timeout(140)
        assert abs(delta(saved,heading()))<.05
    page.locator("#labAngle").evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));}",str(initial))
    opener=page.locator("#labPhoneTipOpen")
    popup=page.locator("#labPhoneTipPopup")
    digital=page.locator("#labTipLargeDot")
    opener.tap()
    expect(popup).to_be_visible()
    def spot(x,y):
        return page.locator("#labPhoneTipSurface").evaluate("""(e,[x,y])=>{
          const p=new DOMPoint(x,y).matrixTransform(e.getScreenCTM());return {x:p.x,y:p.y};
        }""",[x,y])
    touch("touchStart",spot(50,50))
    touch("touchMove",spot(66,38))
    touch("touchEnd")
    expect(popup).to_be_hidden()
    assert float(digital.get_attribute("cx"))>62
    assert float(digital.get_attribute("cy"))<42
    # One continuous gesture from thumbnail into the enlarged ball.
    touch("touchStart",coords("#labPhoneTipOpen"))
    expect(popup).to_be_visible()
    touch("touchMove",spot(37,62))
    touch("touchEnd")
    expect(popup).to_be_hidden()
    assert float(digital.get_attribute("cx"))<42
    assert float(digital.get_attribute("cy"))>56
    page.locator("#labCenter").evaluate("el=>el.click()")


def check_phone_lanes(page):
    actions=page.locator("#labQuietActions")
    expect(actions).to_be_visible()
    page.evaluate("()=>document.fonts.ready")
    geometry=actions.evaluate('''actions=>{
        const rotated=getComputedStyle(actions.closest('#labPanel')).getPropertyValue('--lab-rotated').trim()==='1';
        const b=id=>{
            const e=actions.querySelector('#'+id),r=e.getBoundingClientRect();
            return {x:rotated?r.top:r.left,y:rotated?innerWidth-r.right:r.top,
                width:rotated?r.height:r.width,height:rotated?r.width:r.height,
                fits:e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1};
        };
        const lane=ids=>{
            const a=ids.map(id=>({id,...b(id)}));
            return {buttons:a,ok:a.every((r,i)=>r.width>=39&&r.height>25&&r.fits&&
                Math.abs(r.x-a[0].x)<1&&Math.abs(r.width-a[0].width)<1&&
                (!i||a[i-1].y+a[i-1].height<=r.y+1))};
        };
        return {viewport:[innerWidth,innerHeight],rotated,
            right:lane(['labQuietClose','labQuietMenu','labQuietModes','labQuietRight','labPhoneAimRight','labPhoneAimLeft','labStrike']),
            left:lane(['labQuietGuides','labQuietBack','labQuietForward','labQuietReplay','labQuietBottom','labPhoneTipOpen']),
            strikeRounded:parseFloat(getComputedStyle(actions.querySelector('#labStrike')).borderRadius)};
    }''')
    assert geometry["right"]["ok"] and geometry["left"]["ok"] and geometry["strikeRounded"]<12,geometry
    board=page.locator("#labTable")
    board.evaluate("el=>Promise.allSettled(el.parentElement.getAnimations().map(a=>a.finished))")
    before=board.bounding_box()
    trigger=page.locator("#labQuietModes")
    popup=page.locator("#labPhoneModes")
    for mode in ["game","sandbox","training"]:
        trigger.tap()
        expect(trigger).to_have_attribute("aria-expanded","true")
        expect(popup).to_be_visible()
        option=popup.locator(f'[data-session-type="{mode}"]')
        option.tap()
        expect(popup).to_be_hidden()
        expect(option).to_have_attribute("aria-pressed","true")
        after=board.bounding_box()
        assert all(abs(after[k]-before[k])<1 for k in before),(mode,before,after)
    striker=page.locator("#labStriker")
    assert striker.evaluate('''e=>{
        const color=document.querySelector('#lab-'+CSS.escape(e.value))?.dataset.matchColor;
        const ball=document.querySelector('#labPhoneTipOpen svg circle');
        return !!color&&ball.getAttribute('fill')==='url(#lab-'+color+')';
    }''')



def check_quiet_table(browser, url):
    for w,h,touch in [(1440,900,False),(390,844,True),(844,390,True)]:
        page=browser.new_page(viewport={"width":w,"height":h},is_mobile=touch,has_touch=touch)
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        try:
            page.add_init_script("localStorage.setItem('onbill-table-cue-mode-v1','on')")
            page.goto(url)
            panel=page.locator("#labPanel")
            launch=page.locator("#coachToggle")
            launch.tap() if touch else launch.click()
            expect(panel).to_be_visible()
            expect(page.locator("body")).to_have_class(re.compile("labImmersive"))
            if touch: expect(panel).to_have_class(re.compile("labLandscape"))
            toggle=page.locator("#labQuietToggleMobile" if touch else "#labQuietToggle")
            expect(toggle).to_be_visible()
            toggle.tap() if touch else toggle.click()
            expect(panel).to_have_class(re.compile("labQuiet"))
            cue=panel.locator("#lab-stick")
            expect(cue).to_be_visible()
            assert panel.evaluate("el=>getComputedStyle(el).backgroundImage.includes('repeating-linear-gradient')")
            assert panel.evaluate("el=>getComputedStyle(el).backgroundColor")=="rgb(32, 38, 42)"
            console=panel.locator("#labQuietConsole")
            tool=panel.locator("#labGameTools")
            expect(console).to_be_hidden() if touch else expect(console).to_be_visible()
            expect(tool).to_be_hidden()
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            board=panel.locator("#labTable")
            board.evaluate("el=>Promise.allSettled(el.parentElement.getAnimations().map(a=>a.finished))")
            actual=board.bounding_box()
            assert actual["width"]>w*.7 and actual["height"]>h*.55,(w,h,actual)
            if touch:
                assert board.evaluate("""svg=>{
                  const root=document.querySelector('#labPanel'),rotated=getComputedStyle(root).getPropertyValue('--lab-rotated').trim()==='1';
                  const v=svg.viewBox.baseVal,m=svg.getScreenCTM();
                  const a=new DOMPoint(v.x,v.y).matrixTransform(m),b=new DOMPoint(v.x+v.width,v.y+v.height).matrixTransform(m);
                  const axis=rotated?'y':'x',cross=rotated?'x':'y',long=Math.max(innerHeight,innerWidth),short=Math.min(innerWidth,innerHeight);
                  const lo=Math.min(a[axis],b[axis]),hi=Math.max(a[axis],b[axis]);
                  const shortLo=Math.min(a[cross],b[cross]),shortHi=Math.max(a[cross],b[cross]);
                  const buttons=['labQuietMenu','labQuietClose','labQuietGuides','labQuietBack','labQuietForward','labQuietReplay','labQuietRight','labQuietBottom','labStrike','labPhoneAimLeft','labPhoneAimRight','labPhoneTipOpen'];
                  if(lo<-.5||hi>long+.5||shortLo<-.5||shortHi>short+.5||shortHi-shortLo<short*.94)return false;
                  return buttons.every(id=>{
                    const el=document.getElementById(id),r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
                    return r.width>0&&r.height>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
                       && (rotated?y<=lo||y>=hi:x<=lo||x>=hi);
                  });
                }"""),(w,h,actual)
                check_phone_aim_keys(page)
            if not touch:
                dock=console.bounding_box()
                assert actual["y"]+actual["height"]<dock["y"],(actual,dock)
            for btn,area in [(page.locator("#labQuietRight"),tool),(page.locator("#labQuietBottom"),console)]:
                btn.tap() if touch else btn.click()
                expect(btn).to_have_attribute("aria-expanded","true")
                expect(area).to_be_visible()
                control="#labCutValue" if area==tool else "#labPull"
                page.wait_for_function("""selector=>{
                    const e=document.querySelector(selector);
                    if(!e)return false;
                    const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
                    return x>0&&x<innerWidth&&y>0&&y<innerHeight
                         &&e.contains(document.elementFromPoint(x,y));
                }""",arg=control,timeout=5000)
                assert actual==board.bounding_box(),(w,h)
                btn.tap() if touch else btn.click()
                expect(area).to_be_hidden() if area==tool or touch else expect(area).to_be_visible()
                expect(btn).to_have_attribute("aria-expanded","false")
            for control in ["#labQuietRight","#labQuietBottom"]:
                btn=page.locator(control)
                btn.tap() if touch else btn.click()
                expect(btn).to_have_attribute("aria-expanded","true")
            side=page.locator("#labMouseStrokePanel")
            power=console.locator(".labPullShot")
            expect(side).to_be_visible()
            expect(power).to_be_visible()
            assert side.evaluate("(e,p)=>e.offsetTop<p.offsetTop || e.offsetLeft<p.offsetLeft",power.element_handle()),(w,h,side.bounding_box(),power.bounding_box(),side.evaluate("e=>getComputedStyle(e).gridArea"),power.evaluate("e=>getComputedStyle(e).gridArea"))
            if not touch:
                # Click the cloth outside the two drawers; both close, never hiding the actual cue.
                board.click(position={"x":actual["width"]*.22,"y":actual["height"]*.56})
                expect(console).to_be_hidden() if touch else expect(console).to_be_visible()
                expect(tool.locator("#labCutGraphic")).to_be_hidden()
                expect(cue).to_be_visible()
                page.locator("#labQuietRight").click()
                page.locator("#labQuietBottom").click()
                tip=page.locator("#labTipLarge")
                t=tip.bounding_box()
                page.mouse.move(t["x"]+t["width"]*.5,t["y"]+t["height"]*.5)
                page.mouse.down()
                expect(panel).to_have_attribute("data-quiet-focus","tip")
                expect(tip).to_be_visible()
                expect(page.locator("#labCutGraphic")).to_have_css("pointer-events","none")
                page.mouse.up()
                expect(panel).not_to_have_attribute("data-quiet-focus","tip")
                page.locator("#labQuietPinSide").click()
                expect(page.locator("#labQuietPinSide")).to_have_attribute("aria-pressed","true")
            initial_striker=page.locator("#labStriker").input_value()
            initial_position=page.locator("#lab-"+initial_striker).get_attribute("transform")
            if touch:
                page.locator("#labQuietBottom").tap()
                compact_strike=page.locator("#labQuietStrike #labStrike")
                expect(compact_strike).to_be_visible()
                expect(compact_strike).to_have_text("Удар")
                assert compact_strike.evaluate("e=>parseFloat(getComputedStyle(e).borderRadius)<=9")
                page.locator("#labQuietBottom").tap()
                strike=console.locator("#labStrike")
                expect(strike).to_be_visible()
                page.wait_for_function("""()=>{const b=document.querySelector('#labQuietConsole #labStrike'),r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));}""")
                rect=strike.bounding_box()
                cdp=page.context.new_cdp_session(page)
                cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":rect["x"]+rect["width"]/2,"y":rect["y"]+rect["height"]/2}]})
                expect(strike).to_have_class(re.compile("isCharging"))
                page.wait_for_function("parseFloat(document.querySelector('#labPower').value)>.35")
                assert not page.locator("#labStatus").text_content().startswith("Начальная скорость")
                cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
            else:
                board.focus()
                page.keyboard.down("Space")
                expect(page.locator("#labStrike")).to_have_class(re.compile("isCharging"))
                expect(panel).to_have_attribute("data-quiet-focus","power")
                expect(side).to_be_hidden()
                page.wait_for_function("parseFloat(document.querySelector('#labPower').value)>.35")
                page.keyboard.up("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость",timeout=9000)
            expect(page.locator("#labQuietRight")).to_have_attribute("aria-expanded","false")
            expect(page.locator("#labQuietBottom")).to_have_attribute("aria-expanded","false" if touch else "true")
            expect(power).to_be_hidden() if touch else expect(power).to_be_visible()
            if not touch: expect(side).to_be_visible()
            expect(page.locator("#labNext")).to_be_enabled(timeout=13000)
            expect(panel.locator("[data-table-cue]")).to_be_visible()
            page.locator("#labLiftCue").evaluate("(e)=>e.click()")
            expect(cue).to_be_visible(timeout=5000)
            assert page.locator("#lab-"+initial_striker).get_attribute("transform")!=initial_position
            assert page.evaluate("""() => {
                const b=document.getElementById('lab-'+document.getElementById('labStriker').value);
                const c=document.getElementById('lab-stick');
                const o=e=>e.transform.baseVal.getItem(0).matrix;
                const m=o(b),n=o(c);
                return Math.hypot(m.e-n.e,m.f-n.f)<35;
            }""")
            expect(panel.locator("[data-table-cue]")).to_be_hidden()
            assert page.evaluate("localStorage.getItem('onbill-table-cue-mode-v1')")=="on"
            menu_button=page.locator("#labQuietMenu")
            menu_button.tap() if touch else menu_button.click()
            menu=page.locator("#labFocusMenu")
            expect(menu).to_be_visible()
            if not touch:
                board_rect=board.bounding_box()
                page.mouse.click(board_rect["x"]+8,board_rect["y"]+8)
                expect(menu).to_be_hidden()
                menu_button.click()
            restore=menu.locator('[data-focus-action="labQuietExit"]')
            restore.tap() if touch else restore.click()
            expect(panel).not_to_have_class(re.compile("labQuiet"))
            expect(page.locator("body")).to_have_class(re.compile("labImmersive"))
            expect(panel.locator(".labPullShot #labStrike")).to_be_visible()
            if not touch:
                page.locator("#labFocusMenuOpen").click()
                page.locator('[data-focus-action="labClothToggle"]').click()
                floor=page.locator("#labFloorCover")
                expect(floor).to_be_visible()
                floor.select_option("wine")
                assert panel.evaluate("el=>getComputedStyle(el).backgroundColor")=="rgb(64, 38, 46)"
                page.reload()
                expect(panel).to_have_attribute("data-floor-cover","wine")
            assert not errors,errors
        finally:
            page.close()

def check_phone_side_layout(browser,url):
    for w,h in [(667,375),(844,390),(390,844),(640,320)]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=True,is_mobile=True,service_workers="block")
        try:
            page.goto(url+"#lab")
            page.locator("#labFullscreen").tap()
            nav=page.locator("#labGameTools>.labGameTop .labGameNav")
            expect(nav.locator("button:visible")).to_have_count(5)
            page.evaluate("()=>document.fonts.ready")
            stats=nav.evaluate('''nav=>{
                const buttons=[...nav.querySelectorAll('button')].filter(e=>e.offsetWidth>0);
                const bounds=nav.getBoundingClientRect();
                return buttons.map(e=>{const r=e.getBoundingClientRect();return {id:e.id, height:e.offsetHeight, scroll:e.scrollWidth, width:e.clientWidth,
                  ok:Math.abs(e.offsetHeight-buttons[0].offsetHeight)<=1&&e.scrollWidth<=e.clientWidth+1&&
                  r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1};});
            }''')
            assert len(stats)==5 and all(b['ok'] for b in stats),(w,h,stats)
            page.locator("#labQuietToggleMobile").tap()
            check_phone_lanes(page)
        finally:
            page.close()
