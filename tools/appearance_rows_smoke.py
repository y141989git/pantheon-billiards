"""Appearance is compact, contrast-safe, and wear changes the cloth pixels."""
import base64
from playwright.sync_api import expect


def check_appearance_rows(browser, url):
    for w,h,touch,theme in [(1440,900,False,"dark"),(390,844,True,"light"),(844,390,True,"dark")]:
        page=browser.new_page(viewport={"width":w,"height":h},has_touch=touch,
                              color_scheme=theme,service_workers="block")
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        try:
            page.goto(url+"#lab")
            if touch and page.locator("#labFullscreen").is_visible():
                page.locator("#labFullscreen").tap()
            toggle=page.locator("#labClothToggle")
            if touch and not toggle.is_visible():
                page.locator("#labMenuToggle").tap()
            toggle.click()
            menu=page.locator("#labClothMenu")
            table=page.locator("#labTable")
            expect(menu.get_by_role("heading",name="Сукно")).to_be_visible()
            close=menu.locator("#labClothClose")
            assert close.evaluate("""el=>{
              const r=el.getBoundingClientRect();
              return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            }"""),(w,h,"mobile header covered the appearance close button")
            assert menu.locator("section h3").all_text_contents()==["Сукно","Стол и лузы","Освещение","Окружение","Кий"]
            layout=menu.evaluate(r"""(menu) => {
              const lum = value => {
                const c=value.match(/[\d.]+/g).slice(0,3).map(n=>Number(n)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
                return c[0]*.2126+c[1]*.7152+c[2]*.0722;
              };
              const bg=lum(getComputedStyle(menu).backgroundColor);
              const contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
              return [...menu.querySelectorAll('.labAppearanceRow')].filter(row=>row.clientWidth).map(row=>{
                const [label,control]=row.children,a=label.getBoundingClientRect(),b=control.getBoundingClientRect();
                const css=getComputedStyle(control),controlsBG=css.backgroundColor;
                // The mobile portrait fallback rotates the whole DOM, so
                // offsetLeft/Top test its intrinsic reading order.
                return {label:label.textContent,align:control.offsetLeft>label.offsetLeft,
                  gap:row.scrollWidth-row.clientWidth,labelContrast:contrast(lum(getComputedStyle(label).color),bg),
                  controlContrast:control.matches('select,input[type=number]')?contrast(lum(css.color),lum(controlsBG)):5};
              });
            }""")
            assert layout and all(item["align"] and item["gap"]<=1 and item["labelContrast"]>=4.5 and
                                  item["controlContrast"]>=4.5 for item in layout),(w,h,layout)
            wear=menu.locator("#labClothWearLevel")
            expect(wear).to_be_in_viewport()
            assert wear.locator("option").all_text_contents()==["По модели стола","Новое","Чуть потёртое","В хлам"]
            wear.select_option("clean")
            expect(table.locator("#lab-clothWear")).to_be_hidden()
            wear.select_option("worn")
            expect(table.locator("#lab-clothWear")).to_be_visible()
            expect(menu.locator("#labClothWearHelp")).to_contain_text("выбеленные дорожки")
            expect(table.locator("[data-felt-heavy-marks]")).to_be_hidden()
            wear.select_option("burned")
            expect(table.locator("[data-felt-heavy-marks]")).to_be_visible()
            expect(table.locator("[data-felt-heavy-marks] > ellipse")).to_have_count(115)
            expect(table.locator("[data-felt-corner-lane]")).to_have_count(4)
            expect(menu.locator("#labClothWearHelp")).to_contain_text("белые точки")
            if not touch:
                board_bbox=table.bounding_box()
                opening=table.locator("[data-pocket-shape]").evaluate_all("(n)=>n.map(p=>p.dataset.openingMm)")
                cfg=menu.locator("#labClothRoll").input_value()
                def wear_image():
                    return base64.b64encode(table.screenshot()).decode("ascii")

                def changed_fraction(first,second,threshold):
                    # Native SVG screenshots rather than just DOM attributes;
                    # sample only the left-hand felt, away from the settings.
                    return page.evaluate("""async ([from,to,change])=>{
                      const extract=async str=>{
                        const img=new Image();img.src="data:image/png;base64,"+str;await img.decode();
                        const x=Math.floor(img.width*.15),y=Math.floor(img.height*.22);
                        const canvas=document.createElement("canvas");
                        canvas.width=Math.floor(img.width*.33);canvas.height=Math.floor(img.height*.48);
                        const ctx=canvas.getContext("2d");ctx.drawImage(img,-x,-y);
                        return ctx.getImageData(0,0,canvas.width,canvas.height).data;
                      };
                      const [a,b]=await Promise.all([extract(from),extract(to)]);let changed=0;
                      for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>=change)changed++;
                      return changed*4/a.length;
                    }""", [first,second,threshold])
                for model,color in [("standard",None),("standard","#9b8054"),("liverpool-iii","#9b8054")]:
                    menu.locator("#labTableModel").select_option(model)
                    if color:
                        advanced=menu.locator("#labFeltAdvanced")
                        if not advanced.evaluate("el=>el.open"):
                            advanced.locator("summary").click()
                        menu.locator("#labFeltHex").fill(color)
                        expect(table).to_have_attribute("data-custom-felt",color)
                    wear.select_option("clean")
                    clean=wear_image()
                    wear.select_option("worn")
                    worn=wear_image()
                    visible=changed_fraction(clean,worn,9)
                    assert visible>.08,(model,color,visible)
                    wear.select_option("burned")
                    burned=wear_image()
                    assert changed_fraction(worn,burned,2)>.015,(model,color)
                assert table.bounding_box()==board_bbox
                assert table.locator("[data-pocket-shape]").evaluate_all("(n)=>n.map(p=>p.dataset.openingMm)")==opening
                assert cfg==menu.locator("#labClothRoll").input_value()
            assert not errors,errors
        finally:
            page.close()
