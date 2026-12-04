"""Live pocket profile control, calibrated drawing and actual change in pot."""
from playwright.sync_api import expect


def check_pocket_labels(table, skin):
    problems = table.evaluate("""async (svg, skin)=>{
      const {setPocketLabels,field}=await import('./table.js');
      const expected=[['TL','1'],['TM','2'],['TR','3'],['BR','4'],['BM','5'],['BL','6']];
      const tags=[...svg.querySelectorAll('[data-pocket-number]')];
      if(tags.length!==expected.length)return ['count'];
      const original=svg.dataset.pocketLabels;
      const problems=['rim','inside','felt'].flatMap(mode=>{
        setPocketLabels(svg,mode);
        return expected.flatMap(([id,n],i)=>{
        const tag=tags[i], well=svg.querySelector('[data-pocket-shape="'+id+'"] [data-table-decor="'+skin+'"] [data-pocket-surface]');
        const key=mode+' '+id;
        if(!well||tag.dataset.pocketNumber!==id||tag.textContent!==String(n))return [key+': label'];
        const css=getComputedStyle(tag), b=tag.getBBox();
        if(css.pointerEvents!=='none'||parseFloat(css.fontSize)<8||b.width<=0||tag.hasAttribute('transform'))return [key+': style'];
        const toWell=well.getScreenCTM().inverse(), fromTag=tag.getScreenCTM();
        const inside=(x,y)=>{
          const point=svg.createSVGPoint();point.x=x;point.y=y;
          return well.isPointInFill(point.matrixTransform(fromTag).matrixTransform(toWell));
        };
        const onFelt=(x,y)=>x>field.x&&x<field.x+field.w&&y>field.y&&y<field.y+field.h;
        return [0.2,0.5,0.8].every(f=>[0.2,0.5,0.8].every(g=>{
          const x=b.x+b.width*f,y=b.y+b.height*g;
          if(mode==='inside')return inside(x,y);
          if(mode==='rim')return !inside(x,y)&&!onFelt(x,y);
          return !inside(x,y)&&onFelt(x,y);
        }))?[]:[key+': misplaced'];
        });
      });
      setPocketLabels(svg,original);
      return problems;
    }""", skin)
    assert not problems, (skin, problems)


def check_pocket_profiles(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":900})
    page.add_init_script("""(() => {
        window.applauseRequests = 0;
        window.potFlashes = [];
        const animate = Element.prototype.animate;
        Element.prototype.animate = function(frames, opts) {
            if (this.dataset.pocketContour === 'pot') {
                const shape = this.closest('[data-pocket-shape]');
                window.potFlashes.push({id:shape.dataset.pocketShape,
                  glow:getComputedStyle(this).stroke, path:this.getAttribute('d'),
                  cavity:shape.querySelector('[data-pocket-surface]').getAttribute('d')});
            }
            return animate.call(this, frames, opts);
        };
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function() {
            if (this.hasAttribute('data-lab-applause')) {
                window.applauseRequests++;
                return Promise.resolve();
            }
            return play.call(this);
        };
    })()""")
    try:
        page.goto(url)
        table=page.locator("#labTable")
        expect(table.locator('[data-pocket-shape=TM]')).to_have_attribute("data-opening-mm","82")
        expected={"strict":("71","81"),"normal":("72","82"),"worn":("79","90")}
        hit=table.locator('[data-pocket-hit="BR"]')
        page.keyboard.press("Tab")
        hit.focus()
        expect(hit).to_have_css("outline-style","none")
        expect(table.locator('[data-pocket-shape="BR"] [data-pocket-contour="focus"]')).to_have_css("opacity","1")
        expect(table.locator('[data-pocket-shape="TL"] [data-pocket-contour="focus"]')).to_have_css("opacity","0")
        table.focus()
        for profile,(corner,middle) in expected.items():
            page.locator("#labClothToggle").click()
            page.locator("#labPocketProfile").select_option(profile)
            expect(table.locator('[data-pocket-shape=TL]')).to_have_attribute("data-opening-mm",corner)
            expect(table.locator('[data-pocket-shape=TM]')).to_have_attribute("data-opening-mm",middle)
            check_pocket_labels(table, "standard")
            page.keyboard.press("Escape")
        page.reload()
        expect(table.locator('[data-pocket-shape=TM]')).to_have_attribute("data-opening-mm","90")
        page.locator("#labClothToggle").click()
        model=page.locator("#labTableModel")
        model.select_option("liverpool-iii")
        expect(table.locator('[data-pocket-shape=TM]')).to_have_attribute("data-opening-mm","90")
        check_pocket_labels(table, "liverpool-iii")
        assert table.evaluate("""svg=>{
          const p=svg.querySelector('[data-pocket-shape=TM]'), band=p.querySelector('[data-table-pocket-highlight]').getBBox();
          return band.height<3 && band.width < +p.dataset.openingMm*684/3500;
        }""")
        page.keyboard.press("Escape")
        for profile in ("strict","normal"):
            page.evaluate("""async profile=>{
                const {field}=await import('./table.js?v=144');
                const {speedForPower}=await import('./physics-russian.js?v=137');
                const {equipmentPhysics}=await import('./equipment-profiles.js?v=133');
                const cfg=equipmentPhysics({ballSet:'super-pro-67'});
                const angle=-155*Math.PI/180,u=[Math.cos(angle),Math.sin(angle)];
                const a=.025455844,o=-.001;
                const x=a-u[0]*.47+u[1]*o,y=a-u[1]*.47-u[0]*o;
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:to(x-.23*u[0],y-.23*u[1]),one:to(x,y)};
                let lo=0,hi=4;for(let i=0;i<32;i++){const m=(lo+hi)/2;if(speedForPower(m,1,cfg)<1.8)lo=m;else hi=m;}
                localStorage.setItem('onbill-pocket-profile-v1',profile);
                localStorage.setItem('onbill-lab-audio-v1',JSON.stringify({applause:true}));
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,mode:'free',params:{pocketProfile:profile,rubberCompression:0,cueElevation:0,squirtDegrees:0},striker:'cue',target:'one',heading:angle,power:(lo+hi)/2,side:0,vertical:0,reality:'exact'}));
            }""",profile)
            page.reload()
            expect(table.locator('[data-pocket-shape=TM]')).to_have_attribute("data-opening-mm",expected[profile][1])
            table.focus()
            page.keyboard.press("Space")
            expect(page.locator("#labNext")).to_be_enabled(timeout=22000)
            report=page.locator("#labPocketReport").text_content()
            assert ("Белый 1 → Луза 1 (левая верхняя)" in report)==(profile=="normal"),(profile,report)
            plays = page.evaluate("window.applauseRequests")
            assert plays == int(page.locator("#labPotted").text_content() != "0"), (profile, report, plays)
            flashes=page.evaluate("window.potFlashes")
            assert len(flashes)==int(page.locator("#labPotted").text_content()), (profile, flashes)
            for flash in flashes:
                assert flash["path"]==flash["cavity"] and flash["glow"]=="rgb(169, 251, 121)", flash
            if profile=="normal":
                assert any(f["id"]=="TL" for f in flashes), flashes
        # Fullscreen mirror operates on the same option and updates the canvas.
        page.locator("#labFullscreen").click()
        page.locator("#labSidebarAppearance summary").click()
        page.locator("#labSidebarPocketProfile").select_option("strict")
        expect(table.locator('[data-pocket-shape=BM]')).to_have_attribute("data-opening-mm","81")
    finally:
        page.close()
