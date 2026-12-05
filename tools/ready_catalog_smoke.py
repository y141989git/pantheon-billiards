"""Browser smoke for replace/append placements and scalable cards."""
from playwright.sync_api import expect

def assert_compact_catalog(page, dialog, columns, mobile=False):
    tabs=dialog.locator(".labReadyGrid")
    tiles=dialog.get_by_role("button", name="Плитками")
    if tiles.get_attribute("aria-pressed") != "true":
        tiles.click()
        dialog.locator(".labReadyCatalogClose").focus()
    assert tabs.evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")==columns
    close=dialog.locator(".labReadyCatalogClose")
    expect(close).to_be_visible()
    expect(close).to_be_focused()
    inner=dialog.locator(".labReadyCatalogBody")
    b=dialog.bounding_box()
    v=page.viewport_size
    assert b["x"]>=0 and b["y"]>=0 and b["x"]+b["width"]<=v["width"]+.5 and b["y"]+b["height"]<=v["height"]+.5,(v,b)
    board=page.locator("#labTable")
    canvas=board.bounding_box()
    if not mobile:
        assert .46*canvas["width"]<=b["width"]<=max(360,.57*canvas["width"]), (b,canvas)
    closer=close.bounding_box()
    assert closer["y"]-b["y"]<15 and b["x"]+b["width"]-closer["x"]-closer["width"]<16,(b,closer)
    inner.evaluate("e=>e.scrollTop=e.scrollHeight")
    assert inner.evaluate("e=>e.scrollTop")>50
    assert board.bounding_box()==canvas and close.bounding_box()==closer
    inner.evaluate("e=>e.scrollTop=0")

def check_iron_ready_shot(browser,url):
    # Open an actual ready position and compare the same line under two
    # powers. The browser report is populated by the physical pocket event.
    iron=browser.new_page(viewport={"width":1440,"height":900})
    try:
        iron.goto(url)
        iron.locator("#labTab").evaluate("el=>el.click()")
        dialog=iron.locator("#labReadyCatalog")
        ready=iron.locator("#labReadyToggle")
        card=dialog.locator('[data-ready-card="iron-finish"]')
        table=iron.locator("#labTable")
        for power,is_iron in ((4.5,True),(1,False)):
            if is_iron:
                ready.click()
            else:
                iron.locator("#labFullscreen").click()
                iron.locator("#labQuietToggle").click()
                expect(iron.locator("#labQuietActions")).to_be_visible()
                iron.locator("#labQuietMenu").click()
                iron.locator('[data-focus-action="labReadyToggle"]').click()
            expect(card).to_contain_text("На забой · под железо")
            card.click()
            expect(dialog).to_be_hidden()
            expect(iron.locator("#labPower")).to_have_value("4.5")
            expect(iron.locator("#labStatus")).to_contain_text("удар не выполнен")
            if power!=4.5:
                iron.locator("#labPower").evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));}",str(power))
            table.focus()
            iron.keyboard.press("Space")
            report=iron.locator("#labPocketReport")
            expect(report).to_contain_text("Луза 3",timeout=12000)
            if is_iron:
                expect(report).to_contain_text("под железо",timeout=12000)
            expect(iron.locator("#labNext")).to_be_enabled(timeout=12000)
            if not is_iron:
                expect(report).not_to_contain_text("под железо")
    finally:
        iron.close()


def check_ready_catalog(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    free = "JSON.parse(localStorage.getItem('pantheon-free-table-v1'))"
    try:
        page.goto(url)
        page.locator("#labTab").evaluate("el=>el.click()")
        ready = page.locator("#labReadyToggle")
        dialog = page.locator("#labReadyCatalog")
        ready.click()
        expect(dialog).to_be_visible()
        expect(dialog.locator("[data-ready-card]")).to_have_count(18)
        expect(dialog.locator("[data-ready-card] svg")).to_have_count(18)
        expect(ready).to_have_css("background-color", "rgb(221, 245, 157)")
        assert_compact_catalog(page, dialog, 3)
        page.keyboard.press("Escape")
        expect(dialog).to_be_hidden()
        expect(ready).to_be_focused()
        before = page.evaluate(free)["layout"]
        ready.click()
        append=dialog.locator("#labReadyAddExisting")
        expect(append).not_to_be_checked()
        append.check()
        dialog.locator('[data-ready-card="half-top"]').click()
        expect(dialog).to_be_hidden()
        after = page.evaluate(free)
        added = set(after["layout"]) - set(before)
        assert len(added) == 2 and after["striker"] in added and after["target"] in added, after
        assert {k: after["layout"][k] for k in before} == before, after
        expect(page.locator("#labCutValue")).to_contain_text("50%")
        expect(page.locator("#labStatus")).to_contain_text("удар не выполнен")
        ready.click()
        scatter=dialog.locator('[data-ready-card="scatter"]')
        expect(scatter).to_contain_text("Любая позиция")
        # Choose the high end of the count range once without fixing locations.
        page.evaluate("""() => {
          const real=Math.random.bind(Math);
          let first=true;
          Math.random=()=>{if(!first)return real();first=false;Math.random=real;return .99999};
        }""")
        scatter.click()
        expect(dialog).to_be_hidden()
        stored=page.evaluate(free)
        assert len(stored["layout"])==16,stored
        assert all(stored["layout"][k]==v for k,v in after["layout"].items())
        shortcut=page.locator("#labReadyNextVariant")
        all_ready=page.locator("#labReadyAll")
        expect(shortcut).to_have_text("Любая позиция")
        assert all_ready.bounding_box()["x"]>shortcut.bounding_box()["x"]
        expect(all_ready).to_have_css("background-color","rgb(201, 238, 118)")
        all_ready.click()
        expect(dialog).to_be_visible()
        expect(all_ready).to_have_attribute("aria-expanded","true")
        expect(append).to_be_checked()
        expect(scatter).to_be_disabled()
        expect(dialog.locator(".labReadyAddHint")).to_contain_text("Свободных шаров: 0")
        assert page.evaluate(free)==stored
        append.uncheck()
        scatter.click()
        expect(dialog).to_be_hidden()
        first_random=page.evaluate(free)["layout"]
        shortcut.click()
        second_random=page.evaluate(free)["layout"]
        assert len(first_random)!=len(second_random) and first_random!=second_random
        all_ready.click()
        expect(all_ready).to_have_attribute("aria-expanded","true")
        expect(dialog.locator('[data-ready-card="stop-top"]')).to_be_enabled()
        dialog.locator('[data-ready-card="stop-top"]').click()
        expect(dialog).to_be_hidden()
        replacement=page.evaluate(free)
        assert sorted(replacement["layout"])==["cue","one"]
        stored=replacement
        ready.click()
        dialog.locator('[data-ready-action="advanced"]').click()
        expect(page.locator("#labReadyPositions")).to_be_visible()
        expect(page.locator("#labBreak2615")).to_be_visible()
        page.locator("#labReadyClose").click()
        ready.click()
        dialog.locator('[data-ready-card="exercises"]').click()
        expect(page.locator("#labExercisePicker")).to_be_visible()
        page.locator("#labExerciseClose").click()
        page.locator('button[data-session-type="game"]:visible').first.click()
        ready.click()
        dialog.locator('[data-ready-card="french-left"]').click()
        expect(dialog.locator(".labReadyCatalogStatus")).to_contain_text("доступно в тренировке")
        assert page.evaluate(free) == stored
        dialog.locator(".labReadyCatalogClose").click()
        page.locator('button[data-session-type="training"]:visible').first.click()
        page.locator("#labClear").click()
        ready.click()
        abricol=dialog.locator('[data-ready-card="any-abricol"]')
        expect(abricol).to_have_attribute("title",__import__("re").compile(r"сначала касается борта"))
        append.check()
        abricol.click()
        expect(dialog).to_be_hidden(timeout=12000)
        first=page.evaluate(free)
        expect(page.locator("#labStatus")).to_contain_text("подтверждено в идеальном режиме")
        quick=page.locator("#labGameTools #labReadyNextVariant")
        expect(quick).to_have_text("Любой абриколь")
        expect(quick).to_be_enabled()
        later=quick.bounding_box()
        sidebar=page.locator("#labGameTools").bounding_box()
        assert 0<=later["y"]-sidebar["y"]<100,(later,sidebar)
        ready.click()
        abricol.click()
        expect(dialog).to_be_hidden(timeout=12000)
        second=page.evaluate(free)
        assert len(second["layout"])==4 and all(second["layout"][k]==v for k,v in first["layout"].items()),(first,second)
        assert abs(second["angle"]-first["angle"])>.02 or abs(second["power"]-first["power"])>.02
        page.locator("#labTable").focus()
        page.keyboard.press("Space")
        expect(quick).to_be_disabled()
        expect(page.locator("#labNext")).to_be_enabled(timeout=22000)
        played=page.evaluate(free)
        assert second["striker"] not in played["layout"],second
        expect(page.locator("#labPocketReport")).to_contain_text("→ Луза")
        expect(quick).to_be_enabled()
        quick.click()
        expect(page.locator("#labStatus")).to_contain_text("предыдущих шаров упражнения заменено: 1",timeout=12000)
        carried=page.evaluate(free)
        other={k:v for k,v in played["layout"].items() if k in first["layout"]}
        assert len(carried["layout"])==len(other)+2 and all(carried["layout"][k]==v for k,v in other.items()),(played,carried)
        assert carried["angle"]!=second["angle"]
        expect(dialog).to_be_hidden()
        expect(page.locator("#labStrike")).to_be_enabled()

        # Replacing a drill ball manually with a ball with the very same ID
        # must not convey ownership to the replacement.
        # For an abricol the initial cue ray aims at the cushion, so the
        # visible direct-aim select (and its saved value) may be blank.
        original_target=next(k for k in carried["layout"] if k not in other and k!=carried["striker"])
        page.locator("#labTable").focus()
        page.keyboard.press("b")
        assert original_target not in page.evaluate(free)["layout"]
        page.keyboard.press("n")
        manual=page.evaluate(free)["layout"].get(original_target)
        assert manual is not None
        quick.click()
        expect(page.locator("#labStatus")).to_contain_text("предыдущих шаров упражнения заменено: 1",timeout=12000)
        assert page.evaluate(free)["layout"][original_target]==manual

        # A restored history snapshot is not the previous shortcut-owned pair.
        page.locator("#labShotBack").click()
        restored=page.evaluate(free)["layout"]
        quick.click()
        expect(page.locator("#labStatus")).to_contain_text("добавлено шаров: 2",timeout=12000)
        latest=page.evaluate(free)["layout"]
        assert len(latest)==len(restored)+2 and all(latest[k]==v for k,v in restored.items()),(restored,latest)
        page.locator('button[data-session-type="game"]:visible').first.click()
        expect(quick).to_be_disabled()
        assert not errors, errors
    finally:
        page.close()

    check_iron_ready_shot(browser,url)

    # The reported case was fullscreen at 2048×1332.
    desktop=browser.new_page(viewport={"width":2048,"height":1332})
    try:
        desktop.goto(url)
        desktop.locator("#labTab").evaluate("el=>el.click()")
        desktop.locator("#labFullscreen").click()
        expect(desktop.locator("body")).to_have_class(__import__("re").compile(r"\blabImmersive\b"))
        desktop.locator("#labReadyToggle").click()
        dialog=desktop.locator("#labReadyCatalog")
        expect(dialog).to_be_visible()
        assert_compact_catalog(desktop, dialog, 3)
        dialog.locator(".labReadyCatalogClose").click()
        expect(dialog).to_be_hidden()
    finally:
        desktop.close()

    for width, height in ((844, 390), (390, 844), (320, 680)):
        page=browser.new_page(viewport={"width": width, "height":height}, has_touch=True, is_mobile=True)
        try:
            page.goto(url)
            page.locator("#labTab").evaluate("el=>el.click()")
            page.locator("#labFullscreen").click()
            expect(page.locator("#labPanel")).to_have_class(__import__("re").compile(r"\blabLandscape\b"))
            page.locator("#labReadyToggle").tap()
            dialog=page.locator("#labReadyCatalog")
            expect(dialog).to_be_visible()
            assert_compact_catalog(page, dialog, 1 if width<=350 else 2, mobile=True)
            dialog.locator('[data-ready-card="stop-top"]').tap()
            expect(dialog).to_be_hidden()
            expect(page.locator("#labStatus")).to_contain_text("Клапштос")
        finally:
            page.close()
