"""Training-only marquee, keyboard deletion and alternate free-cloth stroke."""
from playwright.sync_api import expect


def check_ball_marquee(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        page.goto(url + "#lab")
        page.evaluate("""async() => {
          const {field}=await import('./table.js?v=175');
          const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={cue:to(.7,.82),one:to(2.15,.42),two:to(2.30,.72),ball3:to(3.1,1.3)};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
            {layout,initial:layout,heading:0,mode:'free',power:2,striker:'cue',
             target:'',side:0,vertical:0,reality:'exact'}));
        }""")
        page.reload()
        board = page.locator("#labTable")
        expect(board).to_be_visible()
        board.evaluate("el=>el.scrollIntoView({block:'center'})")
        def positions():
            board.evaluate("el=>el.scrollIntoView({block:'center'})")
            return board.evaluate("""async el => {
          const {field}=await import('./table.js?v=175');
          return [[1.87,.27],[2.67,.88],[1.29,1.25],[1.02,1.25]].map(([x,y])=>{
            const p=new DOMPoint(field.x+x*field.w/3.5,field.y+y*field.h/1.75).matrixTransform(el.getScreenCTM());
            return [p.x,p.y];
          });
        }""")
        rect = board.locator("[data-ball-marquee]")
        rings = board.locator("[data-boxed-ball]")
        cue, one, two, three = (board.locator("#lab-"+k) for k in ("cue","one","two","ball3"))
        panel = page.locator("#labPanel")
        training = panel.locator(".labToolbarSession [data-session-type=training]")
        game = panel.locator(".labToolbarSession [data-session-type=game]")

        def select(reverse=False):
            a,b = positions()[:2]
            if reverse:
                a,b=b,a
            page.mouse.move(*a)
            page.mouse.down()
            page.mouse.move(*b, steps=7)
            expect(rect).to_be_visible()
            expect(rings).to_have_count(2)
            page.mouse.up()
            expect(rect).to_be_hidden()
            expect(rings).to_have_count(2)

        select()
        page.evaluate("document.body.insertAdjacentHTML('beforeend','<input id=marquee-edit-test value=123>')")
        editor=page.locator("#marquee-edit-test")
        editor.focus()
        page.keyboard.press("End")
        page.keyboard.press("Backspace")
        expect(editor).to_have_value("12")
        expect(rings).to_have_count(2)
        board.focus()
        page.keyboard.press("Escape")
        expect(rings).to_have_count(0)
        expect(one).to_be_visible()
        select(reverse=True)
        page.keyboard.press("h")
        expect(two).to_have_css("display","none")
        expect(one).to_be_visible()
        expect(three).to_be_visible()
        expect(rings).to_have_count(1)
        page.keyboard.press("Backspace")
        expect(one).to_have_css("display","none")
        expect(rings).to_have_count(0)
        expect(cue).to_be_visible()
        expect(three).to_be_visible()
        expect(page.locator("#labStatus")).to_contain_text("убран на полку")
        page.reload()
        expect(one).to_have_css("display","none")
        expect(two).to_have_css("display","none")
        expect(cue).to_be_visible()
        expect(three).to_be_visible()

        # Restore the same fixture as a second position and verify Delete removes the group at once.
        page.evaluate("""async() => {
          const {field}=await import('./table.js?v=175');
          const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={cue:to(.7,.82),one:to(2.15,.42),two:to(2.30,.72),ball3:to(3.1,1.3)};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
            {layout,initial:layout,heading:0,mode:'free',power:2,striker:'cue',
             target:'',side:0,vertical:0,reality:'exact'}));
        }""")
        page.reload()
        board.evaluate("el=>el.scrollIntoView({block:'center'})")
        select()
        game.click()
        expect(rings).to_have_count(0)
        points=positions()
        page.mouse.move(*points[0]);page.mouse.down()
        page.mouse.move(*points[1],steps=7);page.mouse.up()
        expect(rect).to_be_hidden()
        page.keyboard.press("Delete")
        page.keyboard.press("Backspace")
        page.keyboard.press("h")
        expect(three).to_be_visible()
        expect(one).to_be_visible()
        expect(two).to_be_visible()
        training.click()
        board.evaluate("el=>el.scrollIntoView({block:'center'})")
        select()
        page.keyboard.press("Delete")
        expect(one).to_have_css("display","none")
        expect(two).to_have_css("display","none")
        expect(three).to_be_visible()
        expect(page.locator("#labStatus")).to_contain_text("Убрано шаров: 2")
        page.keyboard.press("h")
        expect(three).to_have_css("display","none")
        expect(cue).to_be_visible()

        # The alternate drag still starts a cue backswing, not a selection.
        points=positions()
        page.keyboard.down("Alt")
        try:
            page.mouse.move(*points[2]);page.mouse.down()
            page.mouse.move(*points[3],steps=7)
            expect(board).to_have_class("tableStrokeActive")
            expect(rect).to_be_hidden()
            page.mouse.up()
        finally:
            page.keyboard.up("Alt")
    finally:
        page.close()
