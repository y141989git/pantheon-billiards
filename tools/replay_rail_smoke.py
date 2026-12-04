"""The live replay stays available and a real pot grants a replay on its own rail."""
from playwright.sync_api import expect


def check_replay_rail(browser, url):
    for pocket, width, height, fullscreen in (
        ("TL", 1440, 900, False),
        ("TM", 844, 390, True),
        ("TR", 1440, 900, False),
        ("BL", 390, 844, True),
        ("BM", 1440, 900, False),
        ("BR", 390, 844, True),
    ):
        touch = fullscreen
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=touch,
                                service_workers="block")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            page.goto(url + "#lab")
            page.evaluate("""async id => {
                const {field}=await import('./table.js');
                const {pocketGeometry}=await import('./physics-russian.js?v=155');
                const p=pocketGeometry().find(p=>p.id===id);
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const at=d=>to(p.x-p.nx*d,p.y-p.ny*d);
                const layout={cue:at(.70),one:at(.24)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                    layout,initial:layout,heading:Math.atan2(p.ny,p.nx),mode:'free',power:1.55,
                    striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
                }));
            }""", pocket)
            page.reload()
            if fullscreen:
                page.locator("#labFullscreen").tap()
            table = page.locator("#labTable")
            table.focus()
            page.keyboard.press("Space")
            live = page.locator("#labLiveReplay")
            rail = page.locator("#labRailReplay")
            expect(live).to_be_visible(timeout=5000)
            expect(rail).to_be_visible(timeout=11000)
            expect(live).to_be_hidden()
            expect(rail).to_have_attribute("data-rail-pocket", pocket)
            expect(rail).to_have_accessible_name("Повторить в Slow Mo")
            expect(page.locator("#labMissReview")).to_be_hidden()
            fit = rail.evaluate("""(button,pocket) => {
                const board=document.querySelector('#labTable'),matrix=board.getScreenCTM();
                const {x,y,width,height}=button.getBoundingClientRect();
                const corners=[[x+.1,y+.1],[x+width-.1,y+.1],[x+.1,y+height-.1],[x+width-.1,y+height-.1]];
                const points=corners.map(([a,b])=>new DOMPoint(a,b).matrixTransform(matrix.inverse()));
                const edge=pocket[0]==='T'?53:395;
                const outside=points.every(p=>pocket[0]==='T'?p.y<edge:p.y>edge);
                const label=board.querySelector('[data-pocket-number="'+pocket+'"]')?.getBoundingClientRect();
                const clear=!label||x+width<=label.left||label.right<=x||y+height<=label.top||label.bottom<=y;
                return {outside,wide:button.offsetWidth>5*button.offsetHeight,clear,
                        near:points.every(p=>Math.abs(p.y-edge)<60)};
            }""",pocket)
            assert fit == {"outside": True, "wide": True, "clear": True, "near": True}, (pocket, width, fit)
            if touch:
                rail.tap()
            else:
                rail.focus()
                page.keyboard.press("Space")
            expect(table).to_have_attribute("data-replay-phase","setup",timeout=5000)
            expect(rail).to_be_hidden()
            assert not errors, errors
        finally:
            page.close()
