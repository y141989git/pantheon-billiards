"""Release an object ball through the real simulator, then replay it."""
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
        table.focus();p.keyboard.press("s")
        expect(status).to_contain_text("Slow Mo · бросок рукой",timeout=10000)
        expect(table).to_have_attribute("data-replay-phase","flight")
        table.focus();p.keyboard.press("s")
        expect(p.locator("#labReplay")).to_be_enabled(timeout=8000)
        table.focus();p.keyboard.press("p")
        p.locator('#labSandboxPlace').check()
        fling(22)
        expect(status).to_contain_text("позиция выставлена.")
        p.locator('#labSandboxPlace').uncheck()
        p.keyboard.down('Shift')
        fling(22)
        p.keyboard.up('Shift')
        expect(status).to_contain_text("дуга влево")
        table.focus();p.keyboard.press('p')
        p.locator('#labSandboxScatter').click()
        expect(status).to_contain_text("16 шаров")
        for id in ["cue","one","two","ball15"]:
            expect(p.locator("#lab-"+id)).to_be_visible()
        p.reload()
        expect(sandbox).to_have_attribute("aria-pressed","true")
        assert not errors,errors
    finally:
        p.close()
