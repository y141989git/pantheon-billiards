"""Model and wear are decorative; real title-grabs work for anchored menus and dialogs."""
from playwright.sync_api import expect

def check_start_skin_popup(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900})
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    def drag(popup,head):
        old=popup.bounding_box()
        r=head.bounding_box()
        assert old and r
        x,y=r["x"]+min(20,r["width"]/3),r["y"]+r["height"]/2
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+92,y+44,steps=6)
        page.mouse.up()
        expect(popup).to_have_attribute("data-popup-moved","")
        after=popup.bounding_box()
        assert abs(after["x"]-old["x"])+abs(after["y"]-old["y"])>24,(old,after)
        assert after["x"]>=0 and after["y"]>=0 and after["x"]+after["width"]<=1440.5 and after["y"]+after["height"]<=900.5,after
    try:
        page.goto(url+"#lab")
        board=page.locator("#labTable")
        before=board.locator("[data-pocket-shape]").evaluate_all("(xs)=>xs.map(x=>x.dataset.openingMm)")
        page.locator("#labClothToggle").click()
        menu=page.locator("#labClothMenu")
        expect(menu).to_be_visible()
        drag(menu,menu.locator(".labExtrasHead"))
        menu.locator("#labTableModel").select_option("start-classic")
        expect(board).to_have_attribute("data-table-model","start-classic")
        expect(board.locator('[data-rail-furniture="start-classic"]')).to_be_visible()
        expect(board.locator("[data-start-white-rails]")).to_be_visible()
        expect(board.locator("[data-felt-wear-pocket]")).to_have_count(6)
        expect(board).to_have_attribute("data-cloth-wear","burned")
        wear=menu.locator("#labClothWearLevel")
        wear.select_option("clean")
        expect(board.locator("[data-pocket-felt-wear]")).to_have_attribute("opacity","0")
        wear.select_option("burned")
        expect(board.locator("[data-pocket-felt-wear]")).to_have_attribute("opacity",".86")
        assert board.locator("[data-pocket-shape]").evaluate_all("(xs)=>xs.map(x=>x.dataset.openingMm)")==before
        menu.locator("#labClothClose").click()
        expect(menu).to_be_hidden()
        page.locator("#labReadyToggle").click()
        modal=page.locator("#labReadyCatalog")
        expect(modal).to_be_visible()
        drag(modal,modal.locator("header"))
        modal.locator(".labReadyCatalogClose").click()
        expect(modal).to_be_hidden()
        page.locator("#coachToggle").click()
        page.locator("#labFocusMenuOpen").click()
        focus=page.locator("#labFocusMenu")
        expect(focus).to_be_visible()
        drag(focus,focus.locator(".labFocusMenuHead"))
        focus.locator("#labFocusMenuClose").click()
        expect(focus).to_be_hidden()
        page.reload()
        expect(board).to_have_attribute("data-table-model","start-classic")
        expect(board).to_have_attribute("data-cloth-wear","burned")
        assert not errors,errors
    finally:
        page.close()
