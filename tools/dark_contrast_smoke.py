"""Contrast regression across real dark UI, including the pocket planner top layer."""
from playwright.sync_api import expect

# Measure computed text and every authored sRGB gradient stop of its CSS
# surface. SVG/table artwork, native select dropdowns and images are excluded.
AUDIT = r"""root=>{
const rgb=s=>Array.from(s.matchAll(/[\d.]+/g),m=>Number(m[0]));
const over=([r,g,b,a=1],[x,y,z])=>[r*a+x*(1-a),g*a+y*(1-a),b*a+z*(1-a)];
const light=c=>c.reduce((sum,v,i)=> {const s=v/255;return sum+[.2126,.7152,.0722][i]*(s<=.04045?s/12.92:((s+.055)/1.055)**2.4)},0);
const ratio=(a,b)=>(Math.max(light(a),light(b))+.05)/(Math.min(light(a),light(b))+.05);
const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),items=[];
for(let n;n=w.nextNode();) {const e=n.parentElement,l=n.textContent.trim();if(!l||e.closest('svg,style,script,select,option,[hidden],[aria-hidden=true]')||!e.getClientRects().length)continue;items.push([e,l,null]);}
for(const e of root.querySelectorAll('select,input[placeholder]'))if(e.getClientRects().length&&!e.closest('[hidden]'))items.push([e,e.matches('input')?e.placeholder:e.selectedOptions[0]?.textContent||'',e.matches('input')?'::placeholder':null]);
return items.map(([e,l,p])=>{
let opacity=1;const stack=[];for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.visibility!=='visible')return null;
const fills=Array.from(s.backgroundImage.matchAll(/rgba?\([^)]*\)/g),m=>rgb(m[0]));stack.unshift([rgb(s.backgroundColor),fills]);opacity*=Number(s.opacity);}
let bgs=[[23,30,38]];
for(const [bg,gradient] of stack){bgs=bgs.map(c=>over(bg,c));if(gradient.length)bgs=bgs.flatMap(c=>gradient.map(g=>over(g,c))).slice(0,32);}
const st=getComputedStyle(e,p), fg=rgb(st.color);fg[3]=(fg[3]??1)*opacity*(p?Number(st.opacity):1);const r=Math.min(...bgs.map(bg=>ratio(over(fg,bg),bg)));
let sz=parseFloat(st.fontSize),weight=parseInt(st.fontWeight),large=sz>=24||sz>=18.66&&weight>=700;
return {ratio:r,required:large?3:4.5,label:l.slice(0,64),selector:e.tagName+'#'+e.id+'.'+e.className,disabled:!!e.closest(':disabled,[aria-disabled=true]')};
}).filter(Boolean);
}"""


def _surface(page, selector, minimum=1, include_disabled=False):
    root = page.locator(selector).first
    expect(root).to_be_visible()
    measured = root.evaluate(AUDIT)
    assert len(measured) >= minimum, (selector, len(measured))
    failures = [(r["label"], r["selector"], round(r["ratio"], 2))
                for r in measured if (include_disabled or not r["disabled"])
                and r["ratio"] < r["required"]]
    assert not failures, (selector, failures)
    return len(measured)


def check_dark_contrast(browser, url):
    """Run from ordinary Playwright Chromium; does not use a local binary path."""
    for mobile in (False, True):
        viewport = {"width": 844, "height": 390} if mobile else {"width": 1440, "height": 900}
        page = browser.new_page(viewport=viewport, color_scheme="dark", is_mobile=mobile, has_touch=mobile)
        try:
            page.goto(url + "#lab")
            expect(page.locator("html")).to_have_attribute("data-theme", "dark")
            def click(selector):
                page.locator(selector).first.evaluate("el => el.click()")

            total = _surface(page, ".siteHeader", 4) + _surface(page, "#labPanel", 15)
            for button, panel in (
                ("#labReadyToggle", "#labReadyPositions"),
                ("#labMenuToggle", "#labExtras"),
                ("#labClothToggle", "#labClothMenu"),
                ("#labQuickKeys", "#labHotkeys"),
                ("#labStrokeMenuButton", "#labStrokeDetails"),
                ("#labPositionArchive", "#labPositionDialog"),
            ):
                click(button)
                total += _surface(page, panel, 3)
                page.keyboard.press("Escape")

            if not mobile:
                page.locator("#labFullscreen").click()
                bar = "#labFocusBar"
                page.locator(bar + ' [data-reality="exact"]').hover()
                total += _surface(page, bar + " [role=tooltip]:visible")
                page.locator("#labFocusMenuOpen").click()
                total += _surface(page, "#labFocusMenu", 8)
                page.keyboard.press("Escape")
                page.locator("#labFocusExit").click()

            # This position provides an enabled direct shot and at least one
            # unavailable in-off, exercising the exact reported browser dialog.
            page.evaluate("""async () => {
                const {field}=await import('./table.js');
                const xy=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:xy(3.3027,1.7075),one:xy(.2732,1.6224)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({
                    layout,initial:layout,heading:-2.7,mode:'free',power:1.09,
                    striker:'cue',target:'',side:0,vertical:0,reality:'exact'
                }));
            }""")
            page.reload()
            pocket = page.locator('[data-pocket-hit="BL"]')
            pocket.dispatch_event("dblclick", {"detail": 2})
            dialog = page.locator("#labPocketPlans")
            direct = dialog.get_by_role("button", name="Чужой", exact=True)
            expect(direct).to_be_enabled(timeout=15000)
            expect(dialog.locator(".labPlanChoices button:disabled").first).to_be_visible(timeout=15000)
            assert dialog.evaluate("el => getComputedStyle(el).backgroundColor") == "rgb(23, 30, 38)"
            total += _surface(page, "#labPocketPlans", 8, include_disabled=True)
            if not mobile:
                direct.hover()
                total += _surface(page, "#labPocketPlans", 8, include_disabled=True)
            page.keyboard.press("Tab")
            assert dialog.locator(":focus-visible").first.evaluate(
                "el => getComputedStyle(el).outlineColor") == "rgb(153, 217, 255)"
            page.keyboard.press("Escape")

            for button, panel in (
                ("#libraryTab", "#catalog"),
                (".exerciseOpen", "#playerPanel"),
                ("#manualTab", "#manual"),
                ("#editorTab", "#editor"),
                ("#engineTab", "#enginePanel"),
                ("#historyTab", "#historyPanel"),
                ("#mastersTop", "#mastersPanel"),
                ("#mastersReferencesTab", "#mastersPanel"),
                ('.disciplineSwitch [data-mode=pool]', "#poolPanel"),
            ):
                click(button)
                if panel == "#enginePanel":
                    expect(page.locator("#engineContent h1").first).to_be_visible()
                if panel == "#historyPanel":
                    expect(page.locator("#historyEntries summary").first).to_be_visible()
                if panel == "#mastersPanel":
                    expect(page.locator(".masters-heading")).to_be_visible()
                total += _surface(page, panel, 3)
            print(f"Dark theme {'phone' if mobile else 'desktop'}: {total} text observations checked")
        finally:
            page.close()
