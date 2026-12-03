"""A readable phone homepage, with one direct launch for the Russian table."""
from playwright.sync_api import expect


def check_mobile_home(browser,url):
    for width,height in ((320,700),(393,873),(430,900)):
        page=browser.new_page(viewport={"width":width,"height":height},has_touch=True)
        try:
            page.add_init_script('Object.defineProperty(document, "fullscreenEnabled", {configurable:true,get:()=>false})')
            page.goto(url)
            header=page.locator("body > .siteHeader")
            table=header.get_by_role("button",name="Стол",exact=True)
            expect(table).to_be_visible()
            assert table.evaluate("el=>el.offsetWidth>=innerWidth-24 && el.offsetHeight>=44")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2")
            assert header.evaluate("""el=>{
                const clip=el.getBoundingClientRect();
                const bounds=e=>e.getBoundingClientRect();
                const dock=bounds(el.querySelector('#mobileTableDock'));
                const nav=bounds(el.querySelector('.disciplineSwitch'));
                if(!(dock.bottom<=nav.top&&el.scrollWidth<=el.clientWidth+1&&clip.right<=innerWidth+1))return false;
                for(const b of el.querySelectorAll('.disciplineSwitch button')){
                    const x=bounds(b);
                    if(x.right>clip.right+1||b.scrollWidth>b.clientWidth+1) return false;
                    for(const n of b.childNodes){
                        if(n.nodeType!==3||!n.textContent.trim())continue;
                        const range=new Range();range.selectNode(n);
                        if([...range.getClientRects()].some(t=>t.left<x.left-1||t.right>x.right+1||t.bottom>x.bottom+1))return false;
                    }
                }
                return true;
            }"""),width
            # Open from another page as well as the initial workspace.
            if width==320:
                page.locator("#engineTab").evaluate("el=>el.click()")
                expect(page.locator("#engineContent")).to_be_visible()
            table.tap()
            expect(page.locator("body")).to_have_class(__import__('re').compile("labImmersive"))
            expect(page.locator("#labPanel")).to_have_class(__import__('re').compile("labLandscape"))
            expect(header).to_be_hidden()
            page.locator("#labExitFullscreen").tap()
            expect(header).to_be_visible()
            expect(table).to_be_visible()
            assert page.locator("#labFullscreen").count()==1
        finally:
            page.close()
