"""Holding Shift must show the live first contact, not the uncompensated cue axis."""
import re
from playwright.sync_api import expect


def check_fine_aim(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    try:
        # Even with no preview worker reply, the on-table marker and cut dial are live.
        page.add_init_script("""(() => {
          const NativeWorker = globalThis.Worker;
          globalThis.Worker = class extends NativeWorker {
            constructor(url, options) {
              super(url, options);
              if (/\\/aim-worker\\.js(?:\\?|$)/.test(String(url))) this.postMessage = () => {};
            }
          };
        })();""")
        page.goto(url + "#lab")
        page.evaluate("""async() => {
          const {field}=await import('./table.js?v=175');
          const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
          const layout={cue:to(.7,.875),one:to(2.45,.875)};
          sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify(
            {layout,initial:layout,heading:-.0374,mode:'free',power:3.93,striker:'cue',
             target:'one',side:-.425,vertical:-.463,reality:'exact'}));
        }""")
        page.reload()
        board = page.locator("#labTable")
        expect(board).to_be_visible()
        page.evaluate("""() => {
          const el=document.querySelector('#labSquirt');
          el.value=1.8;
          el.dispatchEvent(new Event('change'));
        }""")
        cut = page.locator("#labCutValue")
        dial = page.locator("#labCutGhost")
        handle = board.locator("[data-aim-handle]")
        cue = board.locator("#lab-cue")
        target = board.locator("#lab-one")
        def snap():
            assert dial.evaluate("(el)=>getComputedStyle(el).visibility") == "visible"
            assert handle.evaluate("(el)=>getComputedStyle(el).display") != "none"
            return int(re.search(r"(\d+)%", cut.inner_text())[1]), float(dial.get_attribute("cx")), cue.get_attribute("transform"), target.get_attribute("transform")
        board.focus()
        page.keyboard.press("Shift+ArrowLeft")
        before = snap()
        page.keyboard.down("Shift")
        page.keyboard.down("ArrowLeft")
        try:
            page.wait_for_timeout(1800)
            during = snap()
            assert 0 < abs(during[1] - before[1]) < 2, (before, during)
            assert during[0] != before[0], (before, during)
            assert during[2:] == before[2:], (before, during)
        finally:
            page.keyboard.up("ArrowLeft")
            page.keyboard.up("Shift")
        after = snap()
        assert abs(after[1] - during[1]) < .16, (during, after)
        # Drag from the contact handle with Shift, then release Shift mid-drag.
        xy = handle.bounding_box()
        page.mouse.move(xy["x"]+xy["width"]/2, xy["y"]+xy["height"]/2)
        page.keyboard.down("Shift")
        page.mouse.down()
        try:
            page.mouse.move(xy["x"]+xy["width"]/2, xy["y"]+xy["height"]/2+18, steps=6)
            mouse = snap()
            assert .15 < abs(mouse[1] - after[1]) < 10, (after, mouse)
            page.keyboard.up("Shift")
            page.mouse.move(xy["x"]+xy["width"]/2, xy["y"]+xy["height"]/2+18.3)
            released = snap()
            assert abs(released[1] - mouse[1]) < 2, (mouse, released)
            assert released[2:] == before[2:]
        finally:
            page.keyboard.up("Shift")
            page.mouse.up()
    finally:
        page.close()
