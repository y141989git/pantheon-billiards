"""Release an object ball through the real simulator, then replay it."""
from math import cos,sin,pi
from playwright.sync_api import expect


def check_sandbox_throw(browser, url):
    p = browser.new_page(viewport={"width":1440,"height":900})
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    try:
        p.goto(url+"#lab")
        expect(p.locator("#labPanel")).to_be_visible()
        p.evaluate("""async()=>{
          const {field}=await import('./table.js?v=160');
          const S=field.w/3.5;
          const layout={one:[field.x+S*.60,field.y+S*.60],cue:[field.x+S*1.12,field.y+S*.60]};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',power:2,striker:'cue',target:'one',reality:'exact'}));
        }""")
        p.reload()
        sandbox=p.locator(".labToolbarSession [data-session-type=sandbox]")
        sandbox.click()
        expect(sandbox).to_have_attribute("aria-pressed","true")
        panel=p.locator("#labSandboxOptions")
        expect(panel).to_be_visible()
        hand=panel.get_by_role('button',name='Бросок рукой')
        spring=panel.get_by_role('button',name='Резинка')
        expect(hand).to_have_attribute('aria-pressed','true')
        expect(spring).to_have_attribute('aria-pressed','false')
        expect(p.locator("#lab-stick")).to_have_css("display","none")
        expect(p.locator("#labMouseStrokePanel")).to_be_hidden()
        table=p.locator("#labTable")
        status=p.locator("#labStatus")
        expect(p.locator("#lab-one")).to_be_visible()
        def table_pos(x,y):
            return table.evaluate("""(n,[x,y])=>{
              const g=n.querySelector('#lab-one'),c=g.querySelector('circle');
              const t=g.transform.baseVal.getItem(0).matrix;
              let q=new DOMPoint(t.e+x,t.f+y).matrixTransform(n.getScreenCTM());return [q.x,q.y];
            }""",[x,y])
        def fling(xdelta=41):
            x,y=table_pos(0,0)
            p.mouse.move(x,y);p.mouse.down()
            for i in range(1,5):
                p.wait_for_timeout(26)
                p.mouse.move(x+(i/4)*(xdelta/41)*55,y)
            p.mouse.up()
        fling()
        expect(status).to_contain_text("Бросок · Белый 1")
        expect(status).to_contain_text("м/с")
        expect(p.locator("#labContacts")).not_to_have_text("0",timeout=8000)
        table.focus();p.keyboard.press("r")
        expect(status).to_contain_text("Slow Mo · бросок рукой",timeout=10000)
        expect(table).to_have_attribute("data-replay-phase","flight")
        table.focus();p.keyboard.press("r")
        expect(p.locator("#labReplay")).to_be_enabled(timeout=8000)
        table.focus();p.keyboard.press("q")
        p.locator('#labSandboxPlace').check()
        fling(22)
        expect(status).to_contain_text("позиция выставлена.")
        p.locator('#labSandboxPlace').uncheck()
        p.keyboard.down('Shift')
        fling(22)
        p.keyboard.up('Shift')
        expect(status).to_contain_text("дуга влево")
        table.focus();p.keyboard.press('q')
        p.locator('#labSpinEffect').evaluate("el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}")
        for direction,name in [(1,'cw'),(-1,'ccw')]:
            x,y=table_pos(0,0)
            r=20
            p.mouse.move(x,y);p.mouse.down()
            for i in range(1,25):
                a=direction*2*pi*i/24
                p.mouse.move(x-r+r*cos(a),y+r*sin(a))
                p.wait_for_timeout(12)
            p.mouse.up()
            expect(status).to_contain_text("Шар крутится на месте")
            ring=p.locator('#labTable [data-spin-ball="one"]')
            expect(ring).to_have_attribute("data-spin-direction",name)
            x_after,y_after=table_pos(0,0)
            assert abs(x_after-x)<3 and abs(y_after-y)<3
            table.focus();p.keyboard.press('q')
        # Short flick under one ball diameter, far less than a table traverse.
        x,y=table_pos(0,0)
        p.mouse.move(x,y);p.mouse.down()
        p.wait_for_timeout(12)
        p.mouse.move(x-13,y)
        p.mouse.up()
        expect(status).to_contain_text("Бросок · Белый 1")
        table.focus();p.keyboard.press('q')
        spring.click()
        expect(spring).to_have_attribute("aria-pressed","true")
        expect(hand).to_have_attribute("aria-pressed","false")
        spring.click()  # Re-selecting a method must not deselect it.
        expect(spring).to_have_attribute("aria-pressed","true")
        x,y=table_pos(0,0)
        p.mouse.move(x,y);p.mouse.down()
        p.mouse.move(x+55,y,steps=4)
        elastic=table.locator('[data-sandbox-elastic]')
        expect(elastic).not_to_have_attribute("display","none")
        assert abs(table_pos(0,0)[0]-x)<3
        p.wait_for_timeout(150)  # Paused hold still fires in spring mode.
        p.mouse.up()
        expect(elastic).to_have_attribute("display","none")
        expect(status).to_contain_text("Резинка · Белый 1")
        p.wait_for_function("""x=>{
          const svg=document.querySelector('#labTable'),g=svg.querySelector('#lab-one'),m=g.transform.baseVal.getItem(0).matrix;
          return new DOMPoint(m.e,m.f).matrixTransform(svg.getScreenCTM()).x < x-4;
        }""",arg=x)
        table.focus();p.keyboard.press('q')
        hand.click()
        expect(hand).to_have_attribute("aria-pressed","true")
        expect(spring).to_have_attribute("aria-pressed","false")
        spring.click()
        p.locator('#labSandboxPlace').check()
        expect(hand).to_have_attribute("aria-pressed","true")
        expect(spring).to_have_attribute("aria-pressed","false")
        expect(p.locator('#labSandboxPlace')).to_be_checked()
        hand.click()
        expect(p.locator('#labSandboxPlace')).not_to_be_checked()
        p.locator('#labClear').evaluate('el=>el.click()')
        p.locator('#labSandboxScatter').click()
        expect(status).to_contain_text("16 на столе")
        for id in ["cue","one","two","ball15"]:
            expect(p.locator("#lab-"+id)).to_be_visible()
        spring.click()
        expect(status).to_contain_text('Рассыпка завершена',timeout=20000)
        p.locator(".labToolbarSession [data-session-type=training]").click()
        expect(panel).to_be_hidden()
        sandbox.click()
        expect(hand).to_have_attribute("aria-pressed","true")
        expect(spring).to_have_attribute("aria-pressed","false")
        p.reload()
        expect(sandbox).to_have_attribute("aria-pressed","true")
        expect(hand).to_have_attribute("aria-pressed","true")
        assert not errors,errors
    finally:
        p.close()

    for width,height in [(1024,768),(844,390),(390,844)]:
        page=browser.new_page(viewport={"width":width,"height":height},is_mobile=True,has_touch=True)
        try:
            page.goto(url+"#lab")
            page.locator("#labFullscreen").tap()
            root=page.locator("#labPanel")
            sandbox=root.locator(".labToolbarSession [data-session-type=sandbox]")
            if root.locator("#labPhoneModesToggle").is_visible():
                root.locator("#labPhoneModesToggle").tap()
            sandbox.tap()
            methods=root.locator("#labSandboxLaunch")
            hand=methods.get_by_role("button",name="Бросок рукой")
            spring=methods.get_by_role("button",name="Резинка")
            expect(hand).to_be_in_viewport(ratio=.95)
            expect(spring).to_be_in_viewport(ratio=.95)
            expect(hand).to_have_attribute("aria-pressed","true")
            # The launch selector is anchored below the table, not in the
            # scrollable settings dock. Tapping switches modes directly.
            assert methods.evaluate("e=>!!e.closest('.labGameBottom')")
            spring.tap()
            expect(hand).to_have_attribute("aria-pressed","false")
            expect(spring).to_have_attribute("aria-pressed","true")
            hand.tap()
            expect(hand).to_have_attribute("aria-pressed","true")
            expect(spring).to_have_attribute("aria-pressed","false")
        finally:
            page.close()
