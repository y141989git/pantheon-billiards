"""Run from the checkout root with Python Playwright and Chromium installed."""
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright
from replay_zoom_smoke import check_replay_zoom, check_contact_spin_toggle
from training_respot_smoke import check_training_respot
from replay_rail_smoke import check_replay_rail
from replay_cue_hold_smoke import check_replay_cue_hold
from table_cue_left_smoke import check_table_cue_left
from match_tv_smoke import check_match_tv
from fine_aim_smoke import check_fine_aim
from early_replay_smoke import check_early_replay
from user_hotkeys_smoke import check_user_hotkeys, check_strike_and_repeat_keys
from table_mode_and_ball_hold_smoke import check_table_mode_and_ball_hold
from simulator_manual_smoke import check_simulator_manual
from pocket_profiles_smoke import check_pocket_profiles
from pocket_interior_experiment_smoke import check_pocket_interior_experiment
from pocket_label_modes_smoke import check_pocket_label_modes
from near_pocket_replay_smoke import check_near_pocket_replay
from aim_preview_smoke import check_aim_preview
from pocket_aim_assist_smoke import check_pocket_aim_assist
from ready_catalog_smoke import check_ready_catalog
from lab_favorite_shots_smoke import check_lab_favorite_shots
from replay_timeline_smoke import check_replay_timeline
from cut_perspective_smoke import check_cut_perspective
from mixed_replay_smoke import check_mixed_replay
from training_retry_cut_smoke import check_training_retry_cut
from charge_recovery_smoke import check_charge_recovery
from quiet_mixed_strike_smoke import check_quiet_mixed_strike
from zone_quick_delete_smoke import check_zone_quick_delete
from appearance_rows_smoke import check_appearance_rows
from stop_endpoint_smoke import check_stop_endpoint
from rail_bridge_smoke import check_rail_bridge
from cut_label_layout_smoke import check_cut_label_layout
from iron_drop_smoke import check_iron_drop
from pocket_gallery_smoke import check_pocket_gallery
from mobile_home_smoke import check_mobile_home
from system_theme_smoke import check_system_theme
from previous_power_smoke import check_previous_power
from upper_bridge_guides_smoke import check_upper_bridge_guides
from mixed_balls_smoke import check_mixed_balls
from settings_search_smoke import check_settings_search
from mobile_contrast_smoke import check_mobile_contrast
from cue_flex_smoke import check_cue_flex
from shot_lifecycle_smoke import check_shot_lifecycle
from spin_effect_smoke import check_spin_effect
from reality_mode_smoke import check_reality_mode
from pocket_autofind_smoke import check_pocket_autofind
from power45_smoke import check_power45
from shift_power_smoke import check_shift_power
from speed_trace_smoke import check_speed_trace
from cloth_roll_smoke import check_cloth_roll
from felt_palette_smoke import check_felt_palette
from break2615_smoke import check_break2615, check_lower_right_break
from zlock_smoke import check_zlock
from dark_contrast_smoke import check_dark_contrast
from quick_pot_smoke import check_quick_pot
from game_training_smoke import check_game_training
from training_pairs_smoke import check_training_pairs
from training_tray_smoke import check_training_tray
from training_quick_smoke import check_training_quick
from ball_marquee_smoke import check_ball_marquee
from fixed_fullscreen_table_smoke import check_fixed_fullscreen_table
from whole_controls_scroll_smoke import check_whole_controls_scroll
from quiet_table_smoke import check_phone_side_layout, check_quiet_table
from quiet_ipad_smoke import check_quiet_ipad, check_quiet_touch_stroke
from table_zoom_smoke import check_table_zoom
from theme_palettes_smoke import check_theme_palettes
from start_skin_popup_smoke import check_start_skin_popup
from window_desk_smoke import check_window_desk
from engine_compare_smoke import check_engine_compare
from fullscreen_release_travel_smoke import check_fullscreen_release_travel
from phone_modes_smoke import check_phone_modes
from auto_pyramid_smoke import check_auto_pyramid
from ball_auto_aim_smoke import check_ball_auto_aim
from table_field_markings_smoke import check_table_field_markings
from stop_shot_101_smoke import check_stop_shot_101
from cue_clock_smoke import check_cue_clock
from sandbox_throw_smoke import check_sandbox_throw
from overhead_catalog_smoke import check_overhead_catalog
from masters_commentary_smoke import check_masters_commentary
from lab_sound_panel_smoke import check_lab_sound_panel
from lab_personal_music_smoke import check_lab_personal_music
from personal_sound_smoke import check_personal_sound
from cueball_move_smoke import check_cueball_move
from chak_chak_smoke import check_chak_chak

root = Path(__file__).resolve().parents[1]
output = root / "physics-accuracy" / "smoke"
output.mkdir(parents=True, exist_ok=True)
with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root)) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    check_engine_compare(browser, f"http://127.0.0.1:{server.server_port}/")
    check_window_desk(browser, f"http://127.0.0.1:{server.server_port}/")
    for width, height in [(1440, 900), (390, 844)]:
        page = browser.new_page(viewport={"width": width, "height": height}, has_touch=width < 1024)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        if width >= 1024:
            # At 80% a 992px-wide content area exposes ~1240 CSS pixels.
            page.set_viewport_size({"width":1240,"height":800})
            expect(page.locator(".siteTagline")).to_have_text("Катай по красоте")
            expect(page.locator(".siteBrand img")).to_have_attribute("alt","OnBill")
            page.wait_for_function("document.querySelector('.siteBrand img').naturalWidth > 0")
            header=page.evaluate("""() => {
                const b=s=>document.querySelector(s).getBoundingClientRect();
                const center=s=>b(s).y+b(s).height/2;
                return {rows:['.siteBrand','#coachToggle','#mastersTop','#homeSettingsToggle'].map(center),
                        height:b('.siteHeader').height,over:document.documentElement.scrollWidth>innerWidth};
            }""")
            assert max(header["rows"])-min(header["rows"])<=3 and header["height"]<=70 and not header["over"], header
            expect(page.locator("#labPanel")).to_have_class(re.compile(r"\blabWindowDesk\b"))
            expect(page.locator(".labGameTop")).to_be_hidden()
            expect(page.locator(".labAimToolbar > .labGameNav")).to_be_visible()
            assert page.locator("#labRelease").text_content().removeprefix('v')==page.locator(".headerVersion").text_content()
            left=page.locator("#siteSidebarToggle")
            expect(left).to_have_attribute("aria-expanded","true")
            initial_x=page.locator("main").bounding_box()["x"]
            left.click()
            expect(left).to_have_attribute("aria-expanded","false")
            expect(page.locator("#siteSidebarContent")).to_be_hidden()
            assert initial_x-page.locator("main").bounding_box()["x"]>80
            page.reload()
            expect(left).to_have_attribute("aria-expanded","false")
            left.click()
            expect(left).to_have_attribute("aria-expanded","true")
            expect(page.locator("#siteSidebarContent")).to_be_visible()
            page.evaluate("document.documentElement.style.zoom='80%'")
            assert page.evaluate("""() => {
                const y=e=>{const b=e.getBoundingClientRect();return b.top+b.height/2};
                return Math.abs(y(document.querySelector('.siteBrand'))-y(document.querySelector('#mastersTop')))<4
            }""")
            page.evaluate("document.documentElement.style.removeProperty('zoom')")
            page.set_viewport_size({"width":width,"height":height})
        if width >= 1024:
            nap=page.locator("#labTable [data-cloth-nap=pyramid]")
            expect(nap).to_be_visible()
            expect(page.locator("#lab-clothWeave path")).to_have_count(2)
            expect(page.locator("#lab-clothWear > ellipse")).to_have_count(2)
            page.locator("#labClothToggle").click()
            page.locator("#labClothWearLevel").select_option("clean")
            expect(page.locator("#lab-clothWear")).to_be_hidden()
            expect(nap).to_be_visible()
            page.locator("#labClothWearLevel").select_option("worn")
            expect(page.locator("#lab-clothWear")).to_be_visible()
            table=page.locator("#labTable")
            model=page.locator("#labTableModel")
            expect(model).to_have_value("standard")
            cue=table.locator("#lab-cue")
            cue_transform=cue.get_attribute("transform")
            model.select_option("liverpool-iii")
            expect(table).to_have_attribute("data-table-model","liverpool-iii")
            expect(nap).to_be_hidden()
            expect(table.locator("[data-cloth-nap=liverpool]")).to_be_visible()
            # At the throat and 8 SVG units into the pocket both sides clear the
            # same 82 mm opening. A cushion still exists just outside the jaw.
            assert table.evaluate("""async el=>{
                const {field,middleGap}=await import('./table.js?v=132');
                const c=field.x+field.w/2,m=middleGap/2;
                const pt=(x,y)=>new DOMPoint(x,y).matrixTransform(el.getScreenCTM());
                const paths=[...el.querySelectorAll('[data-liverpool-cushion]')];
                const filled=(x,y)=>paths.some(p=>p.isPointInFill(pt(x,y).matrixTransform(p.getScreenCTM().inverse())));
                return [field.y,field.y-8,field.y+field.h+8,field.y+field.h].every(y=>
                    [c-m+.10,c,c+m-.10].every(x=>!filled(x,y))) &&
                    filled(c-m-12,field.y-8) && filled(c+m+12,field.y+field.h+8);
            }""")
            expect(page.locator("#labClassicFinishes")).to_be_hidden()
            assert cue.get_attribute("transform")==cue_transform
            assert table.locator("[data-pocket-hit]").count()==6
            expect(table.locator("[data-pocket-shape] [data-table-decor=liverpool-iii] [data-pocket-surface]")).to_have_count(6)
            page.keyboard.press("Escape")
            table.screenshot(path=output / f"{width}-liverpool-iii.png")
            prior=table.get_attribute("viewBox")
            for pocket, crop in [("corner","21 22 107 62"),("middle","340 22 108 62")]:
                table.evaluate("(el,crop)=>el.setAttribute('viewBox',crop)",crop)
                table.screenshot(path=output / f"{width}-liverpool-{pocket}.png")
            table.evaluate("(el,prior)=>el.setAttribute('viewBox',prior)",prior)
            page.reload()
            expect(table).to_have_attribute("data-table-model","liverpool-iii")
            # Switch back without discarding the previous standard finish.
            page.locator("#labClothToggle").click()
            expect(model).to_have_value("liverpool-iii")
            model.select_option("standard")
            expect(table).to_have_attribute("data-table-model","standard")
            expect(nap).to_be_visible()
            expect(page.locator("#lab-clothWear")).to_be_visible()
            page.keyboard.press("Escape")
            for mode,table,material in [("russian","#labTable","pyramid"),("pool","#poolTable","pool")]:
                if mode=="pool":
                    page.locator("header [data-mode=pool]").click()
                surface=page.locator(f"{table} [data-cloth-nap={material}]")
                expect(surface).to_be_visible()
                board=page.locator(table)
                before=board.get_attribute("viewBox")
                board.evaluate("el=>el.setAttribute('viewBox','170 160 240 132')")
                board.screenshot(path=output / f"{width}-cloth-{material}-zoom.png")
                board.evaluate("(el,v)=>el.setAttribute('viewBox',v)",before)
            page.locator("header [data-mode=russian]").click()
            page.locator("#labTab").evaluate("el=>el.click()")
        if width >= 1024:
            page.set_viewport_size({"width":990,"height":536})
            page.evaluate("window.scrollTo(0,0)")
            page.wait_for_function("""() => {
                const b=s=>document.querySelector(s).getBoundingClientRect();
                return b('#labTable').top>=0 && b('#labTable').height>155 && b('#labStrike').bottom<=innerHeight-2
                       && b('#labMouseStroke').height<=80 && b('.labPullShot').bottom<=innerHeight
                       && b('#labTipLarge').height>35 && b('#labTipLarge').top<innerHeight-35;
            }""",timeout=6000)
            page.screenshot(path=output / f"{width}-native-zoom-fit.png")
            page.set_viewport_size({"width":width,"height":height})
        if width >= 1024:
            to_table=page.locator("#labFullscreen")
            expect(to_table).to_have_text("Стол")
            page.locator("#labPull").focus()
            page.keyboard.press("f")
            expect(page.locator("#labFocusBar")).to_be_visible()
            page.keyboard.press("f")
            expect(page.locator("#labFocusBar")).to_be_hidden()
            page.locator("#labClear").evaluate("el=>el.click()")
            for ball in ("cue","one","two","ball3","ball4"):
                expect(page.locator(f"#lab-{ball}")).to_be_hidden()
                page.keyboard.press("n")
                expect(page.locator(f"#lab-{ball}")).to_be_visible()
            page.locator("#labClear").evaluate("el=>el.click()")
            page.keyboard.press("n")
            page.locator("#labAngle").evaluate("el=>{el.value=0;el.dispatchEvent(new Event('input'))}")
            page.locator("#labPower").evaluate("el=>{el.value=1;el.dispatchEvent(new Event('input'))}")
            page.keyboard.press("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            expect(page.locator("[data-session-cloth] [data-cloth-launch]")).to_have_count(0)
            page.keyboard.press("q")
            page.locator("#labPower").evaluate("el=>{el.value=4;el.dispatchEvent(new Event('input'))}")
            page.keyboard.press("Space")
            expect(page.locator("[data-session-cloth] [data-cloth-launch]")).to_have_count(1)
            page.keyboard.press("q")
            expect(page.locator("[data-session-cloth] [data-cloth-launch]")).to_have_count(1)
            page.reload()
            expect(page.locator("[data-session-cloth] [data-cloth-launch]")).to_have_count(0)
            page.locator("header [data-mode=pool]").click()
            page.locator("#labTab").evaluate("el=>el.click()")
            page.locator("#poolClear").click()
            for ball in range(3):
                page.keyboard.press("n")
                expect(page.locator(f'#poolTable [data-pool-ball="{ball}"]')).to_be_visible()
            page.locator("header [data-mode=russian]").click()
            page.locator("#labTab").evaluate("el=>el.click()")
            page.evaluate("localStorage.removeItem('pantheon-free-table-v1'); sessionStorage.removeItem('pantheon-lab-reload-v1')")
            page.reload()
        def capture(name, selector):
            element = page.locator(selector).first
            expect(element).to_be_visible()
            element.scroll_into_view_if_needed()
            page.screenshot(path=output / f"{width}-{name}.png")
        def navigate(desktop, compact):
            if page.locator(desktop).is_visible():
                page.locator(desktop).click()
            else:
                page.locator("#labSettingsToggle:visible, #labMenuToggle:visible").click()
                page.locator(compact).click()

        navigate("#labLibrary", "#labMenuLibrary")
        capture("catalog", ".exerciseOpen")
        page.locator(".exerciseOpen").first.click()
        capture("exercise", "#table circle")
        page.locator("#play").click()
        expect(page.locator("#labPanel")).to_be_visible()
        capture("simulator", "#labTable circle")
        # The catalog Play action launches a real shot. Return to its start
        # on both viewports before independent tests of the aiming controls.
        page.locator("#labTable").focus()
        page.keyboard.press("q")
        expect(page.locator("#labReality")).to_be_enabled()
        if width >= 1024:
            expect(page.locator("#labNativeFullscreen")).to_have_count(0)
            page.locator("#labFullscreen").click()
            page.wait_for_function("document.fullscreenElement === document.documentElement")
            expect(page.locator("#labFocusBar")).to_be_visible()
            expect(page.locator(".labGameTop")).to_be_hidden()
            board = page.locator("#labTable")
            for selector in ("#labMouseStrokePanel", ".labPullShot"):
                bounds = page.locator(selector).evaluate("el => [el.getBoundingClientRect().bottom, innerHeight]")
                assert bounds[0] <= bounds[1], (selector, bounds)
            # Test the user-visible geometry, not the old absolute overlay implementation.
            expect(page.locator("#labFocusBar #labFullscreenVersion")).to_be_visible()
            assert board.evaluate("""el=>{
                const b=el.getBoundingClientRect(),nav=document.querySelector('#labFocusBar').getBoundingClientRect();
                return b.top>=nav.bottom-1&&b.top<65;
            }""")
            expect(page.locator("body > header")).to_be_hidden()
            assert page.locator("#labDeskToolsScroll").evaluate("""el=>{
                const r=el.getBoundingClientRect(),side=document.querySelector('#labMouseStroke').getBoundingClientRect();
                return el.clientHeight>0&&r.top<=side.top&&r.bottom<=innerHeight+1&&
                    getComputedStyle(el).overflowY==='auto'&&!!el.querySelector('.labControls');
            }""")
            rail = page.locator("#labGameTools")
            expect(rail.locator("#labCutPanel strong").first).to_have_text("Резка")
            expect(rail.locator("#labCutPanel strong").first).to_have_attribute("title", "Наложение шаров")
            assert rail.evaluate("""el => {
                const b=el.getBoundingClientRect(), q=el.querySelector('#labSidebarQuick').getBoundingClientRect();
                return el.scrollHeight>el.clientHeight && b.bottom<=innerHeight+1 && q.top>=b.top && q.bottom<=b.bottom;
            }""")
            quick_speed=rail.locator("#labSidebarSpeed")
            quick_speed.check()
            expect(page.locator("#labSpeedMode")).to_be_checked()
            quick_speed.uncheck()
            expect(page.locator("#labSpeedMode")).not_to_be_checked()
            rail.locator("#labSidebarAppearance summary").click()
            rail.locator("#labSidebarTable").select_option("liverpool-iii")
            expect(page.locator("#labTable")).to_have_attribute("data-table-model","liverpool-iii")
            rail.locator("#labSidebarTable").select_option("standard")
            rail.locator("#labSidebarAppearance summary").click()
            rail.locator("#labSidebarEdit").click()
            rail.locator('[data-sidebar-order=quick] button[data-move=up]').click()
            assert rail.evaluate("el=>[...el.children].findIndex(x=>x.id==='labSidebarQuick')<[...el.children].findIndex(x=>x.id==='labTipPopup')")
            assert page.evaluate("JSON.parse(localStorage.getItem('onbill-sidebar-layout-v1'))[1]")=="quick"
            rail.locator("#labSidebarReset").click()
            rail.locator("#labSidebarEdit").click()
            rail.evaluate("el=>el.scrollTop=0")
            page.screenshot(path=output / f"{width}-focus-desk.png")
            page.locator("#labRevealHeader").click()
            expect(page.locator(".labGameTop")).to_be_visible()
            assert board.evaluate("el => el.clientHeight") > 0
            bounds = page.locator(".labPullShot").bounding_box()
            assert bounds["y"] + bounds["height"] <= page.evaluate("innerHeight")
            page.locator("#labRevealHeader").click()
            menu = page.locator("#labFocusMenu")
            page.locator("#labFocusMenuOpen").click()
            expect(menu).to_be_visible()
            expect(menu.locator("#labFocusVersion")).to_contain_text("Версия")
            expect(menu.get_by_role("button", name="Физический движок")).to_be_visible()
            page.screenshot(path=output / f"{width}-focus-menu.png")
            menu.get_by_role("button", name="Реальный", exact=True).click()
            expect(menu).to_be_hidden()
            expect(page.locator("#labReality")).to_have_value("realistic")
            page.locator("#labFocusMenuOpen").click()
            menu.get_by_role("button", name="Идеальная игра на движке", exact=True).click()
            page.locator("#labFocusMenuOpen").click()
            page.keyboard.press("Escape")
            expect(menu).to_be_hidden()
            if page.evaluate("Boolean(document.fullscreenElement)"):
                page.locator("#labFocusExit").click()
            page.wait_for_function("!document.fullscreenElement && !document.body.classList.contains('labImmersive')")
            # Some headless browsers restore their window asynchronously on exit.
            page.set_viewport_size({"width": width, "height": height})
            page.locator("#labTable").focus()
            page.keyboard.press("f")
            page.wait_for_function("document.body.classList.contains('labImmersive')")
            expect(page.locator("#labFocusBar")).to_be_visible()
            page.wait_for_function("document.fullscreenElement === document.documentElement")
            for test_width, test_height in [(1024, 640), (1366, 768), (1500, 620), (1920, 800)]:
                page.set_viewport_size({"width": test_width, "height": test_height})
                for header_open in (False, True):
                    if header_open:
                        page.locator("#labRevealHeader").click()
                    for selector in ("#labTable", "#labMouseStrokePanel", ".labPullShot"):
                        bounds = page.locator(selector).bounding_box()
                        assert bounds and bounds["height"] > 0 and bounds["y"] >= 0
                        assert bounds["y"] + bounds["height"] <= test_height, (test_width, test_height, header_open, selector, bounds)
                    assert page.locator("#labTable").evaluate("el => { const m = el.getScreenCTM(); return m && Math.abs(m.a-m.d)<1e-5; }")
                    fit=page.evaluate("""() => {
                        const b=s=>document.querySelector(s).getBoundingClientRect();
                        const left=b('.labLeftColumn'), rail=b('#labTable [data-rail-furniture] > rect'), side=b('#labMouseStrokePanel'), scale=b('.labPullShot');
                        return {use:rail.width/left.width,ordered:rail.bottom<=scale.top+1 && scale.bottom<=side.top+1,
                                full:rail.left>=left.left && rail.right<=left.right && side.bottom<=innerHeight};
                    }""")
                    assert fit["ordered"] and fit["full"], (test_width,test_height,header_open,fit)
                    if test_width==1024 and not header_open:
                        assert fit["use"]>.92,fit
                page.locator("#labRevealHeader").click()
            page.set_viewport_size({"width": width, "height": height})
            page.locator("#labFocusExit").click()
            expect(page.locator("#labFocusBar")).to_be_hidden()
        else:
            expect(page.locator("#labNativeFullscreen")).to_have_count(0)
            page.locator("#labFullscreen").tap()
            page.wait_for_function("document.fullscreenElement === document.documentElement")
            expect(page.locator("#labPanel")).to_have_class(re.compile("labLandscape"))
            mobile = """() => {
                const b=s=>document.querySelector(s), panel=b('#labPanel');
                const board=b('.labBoardWrap'), right=b('#labGameTools'), left=b('.labLeftColumn');
                const side=b('#labMouseStrokePanel'), pull=b('.labPullShot');
                return {rotated:getComputedStyle(panel).getPropertyValue('--lab-rotated').trim()==='1',
                        left: left.offsetWidth, right: right.offsetWidth, wide: panel.clientWidth > panel.clientHeight,
                        board:board.clientHeight, side: side.clientHeight, pull:pull.clientHeight,
                        ordered: board.getBoundingClientRect().right <= right.getBoundingClientRect().left+1 ||
                           board.getBoundingClientRect().bottom <= right.getBoundingClientRect().top+1,
                        separate:pull.getBoundingClientRect().bottom<=side.getBoundingClientRect().top+1 ||
                           pull.getBoundingClientRect().left>=side.getBoundingClientRect().right-1,
                        static:getComputedStyle(b('#labCutPanel')).position!=='absolute'};
            }"""
            data=page.evaluate(mobile)
            assert all(data[k] for k in ("rotated","wide","ordered","separate","static")),data
            assert data["left"]>data["right"] and data["board"]>140 and data["side"]>25 and data["pull"]>24,data
            nav=page.locator("#labGameTools>.labGameTop .labGameNav")
            controls=nav.locator("button:visible")
            expect(controls).to_have_count(5)
            assert set(controls.evaluate_all("nodes=>nodes.map(b=>b.id)"))=={
                "labPhoneModesToggle","labMenuToggle","labQuietToggleMobile","labThemeCompact","labExitFullscreen",
            }
            expect(nav.locator("#labThemeCompact")).to_have_accessible_name("Оформление сайта")
            expect(nav.locator("#labPhoneModesToggle")).to_have_accessible_name("Режимы")
            expect(page.locator("#labLandscapeDock button[data-lab-music]:visible")).to_have_accessible_name("Звуки")
            page.locator("#labMenuToggle").tap()
            expect(page.locator("#labExtras")).to_be_visible()
            expect(page.locator("#labMobileQuickActions button:visible")).to_have_count(7)
            expect(page.locator("#labExtras #labBallSet")).to_be_visible()
            overlay=page.locator("#labExtras").evaluate("el=>[el.clientWidth,el.clientHeight,el.parentElement.clientWidth,el.parentElement.clientHeight]")
            assert overlay[0]>.80*overlay[2] and overlay[1]>.80*overlay[3],overlay
            page.locator("#labExtrasClose").tap()
            page.screenshot(path=output / f"{width}-table-portrait-fallback.png")
            page.set_viewport_size({"width":844,"height":390})
            page.wait_for_function("getComputedStyle(document.querySelector('#labPanel')).getPropertyValue('--lab-rotated').trim()!=='1'")
            data=page.evaluate(mobile)
            assert all(data[k] for k in ("wide","ordered","separate","static")),data
            expect(page.locator("#labExitFullscreen")).to_be_visible()
            expect(page.locator(".labScaleLane .labPowerLabels span:visible")).to_have_count(10)
            expect(page.locator(".labScaleLane .labPowerLabels span:visible").first).to_have_text("4,5")
            expect(page.locator(".labScaleLane .labPowerLabels span:visible").last).to_have_text("0")
            expect(page.locator("#labMobileSetupNav #labReadyToggle")).to_be_visible()
            expect(page.locator("#labPullCaption")).to_contain_text("Держите кнопку")
            assert page.evaluate("""() => {
                const b=s=>document.querySelector(s).getBoundingClientRect();
                return b('#labMobileSetupNav').right<=b('.labPullShot').left+1 && b('#labStrike').right<=innerWidth &&
                       b('#labShotCounter').width<=2;
            }""")
            alignment=page.evaluate("""() => {
                const b=s=>document.querySelector(s).getBoundingClientRect();
                const rail=b('#labTable [data-rail-furniture] > rect');
                const power=b('#labPanel .labGameBottom'),side=b('#labMouseStrokePanel');
                const nav=b('#labGameTools>.labGameTop'),cut=b('#labCutPanel');
                return {rail:[rail.left,rail.right,rail.height],power:[power.left,power.right,power.bottom],
                        side:[side.left,side.right],outer:innerHeight,nav:nav.bottom,cut:cut.top};
            }""")
            rail,power,side=alignment["rail"],alignment["power"],alignment["side"]
            assert abs(rail[0]-power[0])<8 and abs(rail[1]-power[1])<8,alignment
            assert rail[0]<14 and rail[2]>300 and power[2]<=alignment["outer"]+1,alignment
            assert abs(side[0]-power[0])<2 and abs(side[1]-power[1])<2,alignment
            assert alignment["nav"]<=alignment["cut"] and alignment["cut"]-alignment["nav"]<14,alignment
            page.screenshot(path=output / f"{width}-table-landscape.png")
            expect(page.locator(".labLeftColumn #labReadyToggle")).to_be_visible()
            page.locator("#labReadyToggle").tap()
            page.locator('[data-ready-action="advanced"]').tap()
            expect(page.locator(".labLeftColumn #labReadyPositions")).to_be_visible()
            expect(page.locator("#labReadyArchiveMobile #labPositionArchive")).to_be_visible()
            page.locator("#labReadyClose").tap()
            expect(page.locator("#labReadyPositions")).to_be_hidden()
            page.locator("#labExitFullscreen").tap()
            page.wait_for_function("!document.fullscreenElement && !document.body.classList.contains('labImmersive')")
            page.set_viewport_size({"width":width,"height":height})
        realistic = page.get_by_role("button", name="Реальный", exact=True)
        ideal = page.get_by_role("button", name="Идеальная игра на движке", exact=True)
        expect(ideal).to_have_attribute("aria-pressed", "true")
        realistic.click()
        expect(realistic).to_have_attribute("aria-pressed", "true")
        expect(ideal).to_have_attribute("aria-pressed", "false")
        expect(page.locator("#labReality")).to_have_value("realistic")
        ideal.click()
        expect(ideal).to_have_attribute("aria-pressed", "true")
        tips = page.get_by_role("group", name="Накат и оттяжка по диаметру наклейки")
        expect(tips.get_by_role("button")).to_have_count(4)
        one = tips.get_by_role("button", name="Накат на одну наклейку", exact=True)
        deep = tips.get_by_role("button", name="Глубокая оттяжка", exact=True)
        power = page.locator("#labPower").input_value()
        one.click()
        expect(one).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#labTipMM")).to_contain_text("12.5 мм по вертикали")
        deep.click()
        expect(deep).to_have_attribute("aria-pressed", "true")
        expect(one).to_have_attribute("aria-pressed", "false")
        expect(page.locator("#labPower")).to_have_value(power)
        row = page.locator("#labCueElevationRow")
        elevation = page.locator("#labCueElevation")
        expect(row).not_to_have_class("labElevationLabel isRaised")
        expect(elevation).to_be_visible()
        expect(elevation).to_be_enabled()
        if width < 1024:
            elevation.dispatch_event("keydown", {"key":"End","bubbles":True,"cancelable":True})
        else:
            elevation.focus()
            elevation.press("End")
        expect(row).to_have_class("labElevationLabel isRaised")
        expect(page.locator("#labCueElevationValue")).to_have_text("45°")
        expect(page.locator("#labCueElevationHelp")).to_contain_text("Подскок")
        if width < 1024:
            elevation.dispatch_event("keydown", {"key":"Home","bubbles":True,"cancelable":True})
        else:
            elevation.press("Home")
        expect(row).not_to_have_class("labElevationLabel isRaised")
        expect(page.locator("#labCueElevationValue")).to_have_text("0°")
        if width >= 1000:
            expect(page.locator("#labPocketChooser")).to_have_count(0)
            picker = page.locator("#labPocketMode")
            if picker.is_enabled():
                picker.click()
                expect(picker).to_have_attribute("aria-pressed", "true")
                page.keyboard.press("Escape")
                expect(picker).to_have_attribute("aria-pressed", "false")
        if width >= 1024:
            page.locator("#labFreeMode").click()
            page.locator("[data-tip-length='1']").click()
            page.locator("#labAngle").evaluate("el => { el.value = 168.5; el.dispatchEvent(new Event('input')); }")
            page.locator("#labCueElevation").evaluate("el => { el.value = 4; el.dispatchEvent(new Event('input')); }")
            page.locator("#labPower").evaluate("el => { el.value = 3.6; el.dispatchEvent(new Event('input')); }")
            def shot_settings():
                return page.evaluate("""() => {
                    const value = id => document.getElementById(id).value;
                    const transform = id => document.getElementById(id).getAttribute('transform');
                    return {
                        angle: value('labAngle'), power: value('labPower'), elevation: value('labCueElevation'),
                        cue: transform('lab-cue'), object: transform('lab-one'),
                        tip: document.getElementById('labTipMM').textContent
                    };
                }""")
            preset = shot_settings()
            assert preset['power'] == '3.6' and preset['elevation'] == '4' and '12.5' in preset['tip'], preset
            page.locator("#labStrike").click()
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            page.keyboard.press("q")
            expect(page.locator("#labStatus")).to_contain_text("настройки перед последним ударом восстановлены")
            assert shot_settings() == preset, [shot_settings(), preset]
            manual = page.locator("#labMouseStroke")
            manual.scroll_into_view_if_needed()
            coords = manual.evaluate("""el => { const ball=el.querySelector('[data-cue-ball]'), x=Number(ball.getAttribute('cx')), r=Number(ball.getAttribute('r')); return [x+r,x+r+9*r,x-5*r].map(x => {
                const p = new DOMPoint(x, 44).matrixTransform(el.getScreenCTM());
                return [p.x, p.y];
            })}""")
            page.mouse.move(*coords[0])
            page.mouse.down()
            page.mouse.move(*coords[1])
            page.wait_for_timeout(240)
            page.mouse.move(*coords[2])
            page.mouse.up()
            expect(page.locator("#labStatus")).to_contain_text("Удар мышью")
            gesture_power = page.locator("#labPower").input_value()
            assert 0 < float(gesture_power) <= 4
            page.keyboard.press("q")
            expect(page.locator("#labStatus")).to_contain_text("настройки перед последним ударом восстановлены")
            assert shot_settings() == {**preset, "power": gesture_power}, [shot_settings(), preset, gesture_power]
        side_menu=page.locator("#labStrokeMenuButton")
        side_menu.click()
        expect(page.locator("#labStrokeDetails")).to_be_visible()
        expect(page.locator("#labBridgeLength")).to_be_visible()
        page.locator("#labStrokeDetailsClose").click()
        expect(page.locator("#labStrokeDetails")).to_be_hidden()
        expect(page.locator("#labMouseStroke [data-side-bridge]")).to_contain_text("Мост → биток")
        if width >= 1024:
            left_deep=page.locator("[data-side-tip-length='-2']")
            left_deep.click()
            expect(left_deep).to_have_attribute("aria-pressed","true")
            expect(page.locator("#labTipMM")).to_contain_text("-21.3 мм по горизонтали")
            tip=page.locator("#labTipLarge")
            dot=tip.evaluate("""el=>{const p=new DOMPoint(54,48).matrixTransform(el.getScreenCTM());return [p.x,p.y]}""")
            page.mouse.dblclick(*dot)
            expect(page.locator("#labTipLargeDot")).to_have_attribute("cx","50")
            expect(page.locator("#labTipLargeDot")).to_have_attribute("cy","50")
            side_data=page.evaluate("""async () => {
                const b=document.querySelector('[data-cue-bridge]'), t=document.querySelector('[data-cue-motion]');
                const top=document.querySelector('[data-cue-hand="bridge"]'),fingers=document.querySelector('[data-grip-fingers]');
                const power=document.querySelector('#labPower'), box=s=>document.querySelector(s).getBoundingClientRect();
                const set=v=>{power.value=v;power.dispatchEvent(new Event('input'))};
                const delay=ms=>new Promise(r=>setTimeout(r,ms));
                const y=n=>n.dataset.tipX?Number(n.dataset.tipX):n.transform.baseVal.getItem(0).matrix.e;
                set(3.49);await delay(400);const before=[y(b),y(t),top.getAttribute('transform'),fingers.getAttribute('transform')];
                set(4);const immediate=[y(b),y(t)];await delay(85);const mid=[y(b),y(t)];
                await delay(350);const after=[y(b),y(t),top.getAttribute('transform'),fingers.getAttribute('transform')];
                const xy=()=>['#labMouseStroke','.labPullShot'].map(s=>box(s).y);
                const start=xy();document.querySelector('#labStatus').textContent='Очень длинная строка '.repeat(60);
                document.querySelector('#labAutoAimStatus').textContent='Проверка положения шкалы '.repeat(60);
                document.querySelector('#labRouteSequence').textContent='Длинный маршрут '.repeat(60);
                return {before,immediate,mid,after,start,end:xy(),widths:[box('#labMouseStroke').width,box('.labPullShot').width]};
            }""")
            assert side_data["immediate"] == side_data["before"][:2], side_data
            assert all(side_data["before"][i] < side_data["mid"][i] < side_data["after"][i] for i in range(2)), side_data
            assert side_data["before"][2] != side_data["after"][2] and side_data["start"]==side_data["end"], side_data
            assert side_data["before"][3] != side_data["after"][3], side_data
            assert abs(side_data["widths"][0]-side_data["widths"][1])<=2.1, side_data
            page.locator("#labAngle").evaluate("(el) => { el.value = 180; el.dispatchEvent(new Event('input')); }")
            expect(page.locator("#labCutValue")).to_have_text("100%")
            page.locator("#labAngle").evaluate("(el) => { el.value = 178.5; el.dispatchEvent(new Event('input')); }")
            # At 4° the curved contact is produced asynchronously by the worker.
            # Assert the final integer percentage, not a transient empty label.
            expect(page.locator("#labCutValue")).to_have_text(re.compile(r"^(?:(?:Л|П) · )?\d+%$"),timeout=5000)
            page.evaluate("""async () => {
                const {field}=await import('./table.js?v=117');
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:to(1,.8),one:to(1.1,.8)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',power:2,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
            }""")
            page.reload()
            expect(page.locator("#labMouseStroke [data-side-distance]")).to_have_text("Биток → чужой: 10 см (1,5 шаров)")
            near=page.locator("#labMouseStroke [data-side-target]")
            expect(near).to_be_visible()
            info=page.evaluate("""() => {
                const s=document.querySelector('#labMouseStroke'), num=(a,k)=>Number(s.querySelector(a).getAttribute(k));
                const ball=num('[data-cue-ball]','cx'), r=num('[data-cue-ball]','r'), target=num('[data-side-target]','cx');
                const tip=s.querySelector('[data-cue-motion]');
                const before=Number(tip.dataset.tipY);
                document.querySelector('[data-tip-length="1"]').click();
                const after=Number(tip.dataset.tipY);
                document.querySelector('#labCueElevation').focus();
                document.querySelector('#labCueElevation').value=45;
                document.querySelector('#labCueElevation').dispatchEvent(new Event('input'));
                const butt=new DOMPoint(0,1550*.36).matrixTransform(tip.transform.baseVal.getItem(0).matrix);
                return {ball,r,target,width:s.viewBox.baseVal.width,before,after,butt:[butt.x,butt.y]};
            }""")
            assert abs((info["ball"]-info["target"])/info["r"] - .10/.0335)<.01,info
            support=page.locator("#labMouseStroke [data-side-support-point]")
            expect(support).to_be_visible()
            expect(page.locator("#labMouseStroke [data-side-next]")).to_contain_text("До объекта:")
            expect(page.locator("#labMouseStroke [data-side-spin-marker]:visible").first).to_be_visible()

            assert abs(info["ball"]/info["width"]-.34)<.005 and info["after"]<info["before"],info
            assert info["ball"]<info["butt"][0]<info["width"] and 0<info["butt"][1]<info["after"],info
            page.locator("#labCueElevation").press("Home")
            page.locator("#labCenter").evaluate("el=>el.click()")
            top_bridge=page.locator('[data-cue-hand="bridge"]')
            side_bridge=page.locator('#labMouseStroke [data-cue-bridge]')
            def click_bridge(bridge):
                bridge.scroll_into_view_if_needed()
                xy=bridge.evaluate("""el=>{
                    const r=el.getBoundingClientRect();
                    for (const y of [.70,.58,.78,.48,.34,.87,.22]) for (const x of [.34,.45,.25,.60,.72,.15,.83]) {
                        const p=[r.left+x*r.width,r.top+y*r.height],hit=document.elementFromPoint(...p);
                        if(hit&&el.contains(hit))return p;
                    }
                    return null;
                }""")
                assert xy is not None, "The visible bridge has no clickable painted point"
                page.mouse.dblclick(*xy)
            expect(top_bridge).to_have_attribute("data-bridge-type","open")
            grip_base=page.locator("#labMouseStroke [data-side-bridge-base]")
            grip_base.scroll_into_view_if_needed()
            start=grip_base.evaluate("""el=>{const b=el.getBBox(),m=el.getScreenCTM();const p=new DOMPoint(b.x+b.width*.52,b.y+b.height*.7).matrixTransform(m);return [p.x,p.y];}""")
            page.mouse.move(*start)
            expect(page.locator("#labMouseStroke [data-side-bridge-hint]")).to_be_visible()
            old=float(page.locator("#labBridgeLength").input_value())
            page.mouse.down()
            page.mouse.move(start[0]+34,start[1],steps=8)
            page.mouse.up()
            assert float(page.locator("#labBridgeLength").input_value())>old
            page.locator("#labBridgeLength").evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('change'))}",str(old))
            click_bridge(top_bridge)
            expect(top_bridge).to_have_attribute("data-bridge-type","closed")
            expect(side_bridge).to_have_attribute("data-bridge-type","closed")
            click_bridge(side_bridge)
            expect(top_bridge).to_have_attribute("data-bridge-type","open")
            expect(side_bridge).to_have_attribute("data-bridge-type","open")
            hands=page.locator("#labShowCueHands")
            expect(hands).to_be_checked()
            expect(page.locator("#labMouseStroke [data-cue-grip]")).to_be_visible()
            page.locator("#labSettingsToggle").click()
            expect(hands).to_be_visible()
            hands.click()
            page.locator("#labExtrasClose").click()
            expect(top_bridge).to_be_hidden()
            expect(page.locator('[data-cue-hand="grip"]')).to_be_hidden()
            expect(side_bridge).to_be_hidden()
            expect(page.locator("#labMouseStroke [data-cue-grip]")).to_be_hidden()
            expect(page.locator("#labMouseStroke [data-side-model=striker]")).to_be_visible()
            expect(page.locator("#labMouseStroke [data-side-model=target] [data-surface] g")).to_have_count(2)
            page.reload()
            expect(hands).not_to_be_checked()
            page.locator("#labSettingsToggle").click()
            hands.click()
            page.locator("#labExtrasClose").click()
            expect(side_bridge).to_be_visible()
            page.screenshot(path=output / f"{width}-side-view.png")
            # These legacy pocket fixtures assert the raw physics outcome.
            # The separate training-respot smoke covers default continuation.
            page.locator("#labTrainingRespot").evaluate("el=>{el.checked=false;el.dispatchEvent(new Event('change'));}")
            for mode,potted,tip_mm in [("#labRandomObject","one","0.0"),("#labRandomSelf","cue","12.5")]:
                page.locator("#labReadyToggle").click()
                page.locator('[data-ready-action="advanced"]').click()
                expect(page.locator(".labGameBottom #labReadyPositions")).to_be_visible()
                page.locator(mode).click()
                expect(page.locator("#labReadyPositions")).to_be_hidden()
                expect(page.locator("#labStatus")).to_contain_text("Удар выставлен",timeout=12000)
                expect(page.locator("#labTipMM")).to_contain_text("0.0 мм по горизонтали")
                expect(page.locator("#labTipMM")).to_contain_text(f"{tip_mm} мм по вертикали")
                page.keyboard.press("Space")
                expect(page.locator(f"#lab-{potted}")).to_be_hidden(timeout=12000)
                page.keyboard.press("q")
                expect(page.locator("#labStatus")).to_contain_text("восстановлены")
        if width >= 1024:
            page.evaluate("""async () => {
                const {field}=await import('./table.js?v=117'),{MODEL}=await import('./physics-russian.js?v=100');
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:to(2.9,.38),one:to(.32,1.56)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:2.7146057912131543,mode:'free',power:2,striker:'cue',target:'one',side:0,vertical:0,reality:'realistic',params:{...MODEL,cueElevation:0,squirtDegrees:0}}));
            }""")
            page.reload()
            page.locator("#labClothToggle").click()
            page.locator("#labTableModel").select_option("liverpool-iii")
            page.keyboard.press("Escape")
            page.evaluate("Math.random=()=>1/4294967296")
            expect(page.locator("#labPower")).to_have_value("2")
            expect(page.locator("#labReality")).to_have_value("realistic")
            page.keyboard.press("Space")
            expect(page.locator("#labMouseStroke [data-side-model=striker]")).to_be_hidden(timeout=2500)
            cut_readout=page.locator("#labCutValue")
            expect(cut_readout).to_have_attribute("data-cut-source","actual",timeout=4500)
            expect(cut_readout).to_have_text(re.compile(r"^Факт · (?:(?:Л|П) · )?\d+%$"))
            # Read the impact label within a frame: on a slow runner an
            # extra round trip may occur after the balls have already stopped.
            samples=cut_readout.evaluate('''async el=>{
                const read=()=>[el.dataset.cutSource,el.textContent];
                const atImpact=read(); await new Promise(requestAnimationFrame);
                return [atImpact,read()];
            }''')
            if samples[0][0]==samples[1][0]=="actual":
                assert samples[0][1]==samples[1][1], samples
            review=page.locator("#labMissReview")
            expect(review).to_be_visible(timeout=14000)
            expect(page.locator("#labMissReason")).to_contain_text("губку")
            page.screenshot(path=output / f"{width}-miss-review.png")
            slow_button=page.locator("#labMissReplay")
            slow_button.hover()
            expect(slow_button).to_have_attribute("aria-keyshortcuts","S")
            expect(slow_button).to_have_attribute("title",re.compile(r"Slow Mo.*(?:S|Ы)",re.IGNORECASE))
            page.keyboard.press("r")
            expect(review).to_be_hidden()
            lens=page.locator("#labMissLens")
            expect(lens).to_be_visible(timeout=12000)
            expect(page.locator("#labMissLensTable")).to_have_attribute("data-table-model","liverpool-iii")
            expect(page.locator("#labMissLensTable [data-cloth-nap=liverpool]")).to_be_visible()
            zoom=page.locator("#labMissLensTable").evaluate("""el=>{
                const board=document.querySelector('#labTable');
                const f=x=>Math.min(x.clientWidth/x.viewBox.baseVal.width,x.clientHeight/x.viewBox.baseVal.height);
                return f(el)/f(board)
            }""")
            assert abs(zoom-2)<.02,zoom
            page.wait_for_function("""() => {
                const top=document.querySelector('#lab-one [data-surface] g'), zoom=document.querySelector('#review-one [data-surface] g');
                return top?.getAttribute('transform') && zoom?.getAttribute('transform')===top?.getAttribute('transform');
            }""",timeout=5000)

            page.screenshot(path=output / f"{width}-miss-lens.png")
            page.locator("#labTable").dispatch_event("keydown", {"key":"ы","bubbles":True,"cancelable":True})
            expect(lens).to_be_hidden()
            expect(review).to_be_visible()
            page.locator("#labMissClose").click()
            expect(review).to_be_hidden()
            page.locator("#labClothToggle").click()
            page.locator("#labTableModel").select_option("standard")
            page.keyboard.press("Escape")
            back=page.locator("#labShotBack")
            forward=page.locator("#labShotForward")
            expect(back).to_be_enabled()
            expect(forward).to_be_disabled()
            page.keyboard.press("[")
            expect(forward).to_be_enabled()
            page.keyboard.press("]")
            expect(forward).to_be_disabled()
            page.evaluate("document.body.insertAdjacentHTML('beforeend', '<input id=historyTyping>')")
            page.locator("#historyTyping").focus()
            page.keyboard.type("[]")
            expect(page.locator("#historyTyping")).to_have_value("[]")
            expect(forward).to_be_disabled()
            page.locator("#historyTyping").evaluate("el=>el.remove()")

        if width >= 1024:
            page.evaluate("""async () => {
                const {field}=await import('./table.js?v=122');
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:to(1.1,.9),one:to(.7,1.3)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:Math.PI*.75,mode:'free',power:2,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
            }""")
            page.reload()
            table=page.locator("#labTable")
            setting=page.locator("#labTableStroke")
            expect(setting).to_be_checked()
            points=table.evaluate("""async el=>{
                const {field}=await import('./table.js?v=122');
                const s=field.w/3.5,uv=Math.SQRT1_2;
                return [0,.5,.006,.48,-.17].map(t=>{
                    const p=new DOMPoint(field.x+(1.40+t*uv)*s,field.y+(1.16-t*uv)*s).matrixTransform(el.getScreenCTM());
                    return [p.x,p.y]
                });
            }""")
            aim=page.locator("#labAngle").input_value()
            page.keyboard.down("Alt")
            page.mouse.move(*points[0]);page.mouse.down()
            page.mouse.move(*points[1],steps=9)
            expect(page.locator("#labStatus")).to_contain_text("Замах на столе")
            page.wait_for_timeout(140)
            page.mouse.move(*points[2],steps=7)
            page.wait_for_timeout(160)
            expect(page.locator("#labStatus")).to_contain_text("Замах на столе")
            page.mouse.move(*points[3],steps=8)
            page.wait_for_timeout(200)
            page.mouse.move(*points[4],steps=4);page.mouse.up();page.keyboard.up("Alt")
            expect(page.locator("#labStatus")).to_contain_text("Удар мышью")
            expect(page.locator("#labAngle")).to_have_value(aim)
            page.keyboard.press("q")
            expect(page.locator("#labStatus")).to_contain_text("восстановлены")
            gesture=page.locator("#labTableStrokeMode")
            expect(gesture).to_have_value("manual")
            gesture.select_option("release")
            force=page.locator("#labPower")
            force.evaluate("el=>{el.value=2.42;el.dispatchEvent(new Event('input'))}")
            page.mouse.click(*points[0])
            expect(page.locator("#labStatus")).not_to_contain_text("Начальная скорость")
            x0,y0=points[0]
            x1,y1=points[1]
            short=[x0+(x1-x0)*.24,y0+(y1-y0)*.24]
            page.keyboard.down("Alt")
            page.mouse.move(*points[0]);page.mouse.down()
            page.mouse.move(*short,steps=6);page.mouse.up();page.keyboard.up("Alt")
            expect(page.locator("#labStatus")).to_contain_text("Удар не выполнен")
            expect(force).to_have_value("2.42")
            page.keyboard.down("Alt")
            page.mouse.move(*points[0]);page.mouse.down()
            page.mouse.move(*points[1],steps=9)
            expect(page.locator("#labStatus")).to_contain_text("Мост достигнут")
            page.mouse.move(*points[2],steps=7)
            page.mouse.up();page.keyboard.up("Alt")
            expect(page.locator("#labStatus")).to_contain_text("Удар не выполнен")
            page.keyboard.down("Alt")
            page.mouse.move(*points[0]);page.mouse.down()
            page.mouse.move(*points[1],steps=14)
            page.wait_for_timeout(200)
            expect(page.locator("#labStatus")).to_contain_text("Мост достигнут")
            page.mouse.up();page.keyboard.up("Alt")
            expect(page.locator("#labStatus")).to_contain_text("Отпускание кия · сила по шкале 2,42")
            expect(force).to_have_value("2.42")
            page.keyboard.press("q")
            expect(page.locator("#labStatus")).to_contain_text("восстановлены")
            page.reload()
            expect(gesture).to_have_value("release")
            gesture.select_option("manual")
            setting.evaluate("el=>el.click()")
            expect(setting).not_to_be_checked()
            page.keyboard.down("Alt")
            page.mouse.move(*points[0]);page.mouse.down()
            page.mouse.move(*points[1],steps=8);page.mouse.move(*points[4],steps=8);page.mouse.up();page.keyboard.up("Alt")
            expect(page.locator("#labStatus")).not_to_contain_text("Начальная скорость")
            page.reload()
            expect(setting).not_to_be_checked()
            setting.evaluate("el=>el.click()")
        if width >= 1024:
            def load_speed_fixture(enable):
                page.evaluate("""async enable=>{
                    const {field}=await import('./table.js?v=122');
                    const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                    const layout={cue:to(1.05,.81),one:to(2.4,.4),two:to(.32,1.56)};
                    localStorage.setItem('onbill-speed-mode-v1',enable?'on':'off');
                    sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:0,mode:'free',power:1.28,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
                }""",enable)
                page.reload()
                expect(page.locator("#labPower")).to_have_value("1.28")
            positions=lambda: page.evaluate("""()=>['cue','one','two'].map(id=>{
                const b=document.getElementById('lab-'+id);
                return b.style.display==='none'?null:b.getAttribute('transform');
            })""")
            load_speed_fixture(False)
            page.keyboard.press("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            expect(page.locator("#labStatus")).to_contain_text("Следующий удар готов",timeout=17000)
            normal=positions()
            load_speed_fixture(True)
            expect(page.locator("#labSpeedMode")).to_be_checked()
            expect(page.locator("#labSpeedMode")).to_have_attribute("title",__import__("re").compile("пробел ещё раз"))
            page.keyboard.press("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            page.keyboard.press("Space")
            page.wait_for_function("""() => {
                const s=document.querySelector('#labStatus').textContent;
                return s.includes('Положение после остановки')||s.includes('Ближайший прямой чужой')||s.includes('Удар выставлен.');
            }""",timeout=5000)
            assert positions()==normal, (normal,positions())
            page.wait_for_function("""() => !document.querySelector('#labStatus').textContent.includes('Подбираю ближайшего')""",timeout=9000)
            page.locator("#labSpeedMode").evaluate("el=>el.click()")
        if width >= 1024:
            page.evaluate("""async () => {
                const {field}=await import('./table.js?v=122'),{MODEL}=await import('./physics-russian.js?v=100');
                const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                const layout={cue:to(3.2238239757,.8417047184),two:to(3.1282245827,1.6035007610),one:to(1.5,.65)};
                sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:1.64,mode:'free',power:4,striker:'cue',target:'one',side:-.503,vertical:-.165,reality:'exact',params:{...MODEL,cueElevation:0,squirtDegrees:1.8}}));
            }""")
            page.reload()
            page.locator('[data-pocket-hit="BR"]').dblclick()
            menu=page.locator("#labPocketPlans")
            left=menu.get_by_role("button",name="Свой 1",exact=True)
            alternate=menu.get_by_role("button",name="Свой · другой винт",exact=True)
            expect(left).to_be_enabled(timeout=14000)
            expect(left).to_contain_text("Белый 2")
            expect(left).to_contain_text("левый нижний винт")
            expect(alternate).to_contain_text(__import__("re").compile(r"центр битка|накат|оттяжка"))
            expect(alternate).not_to_contain_text(__import__("re").compile(r"левый|правый"))
            alternate.click()
            expect(page.locator("#labStatus")).to_contain_text("прицел, сила и точка выставлены")
            page.keyboard.press("Space")
            expect(page.locator("#lab-cue")).to_be_hidden(timeout=12000)
            page.keyboard.press("q")
        if width >= 1024:
            def load_pocket_fixture():
                page.evaluate("""async () => {
                    const {field} = await import('./table.js?v=117');
                    const convert = ([x,y]) => [field.x+x*field.w/3.5,field.y+y*field.h/1.75];
                    const layout = {
                        cue: convert([.6479190750187263,.8326101195788942]),
                        one: convert([.5598778735473752,.39910722841508683])
                    };
                    sessionStorage.setItem('pantheon-lab-reload-v1', JSON.stringify({
                        layout,initial:layout,heading:Math.atan2(.39910722841508683-.8326101195788942,.5598778735473752-.6479190750187263),mode:'free',
                        power:1.7,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'
                    }));
                }""")
                page.reload()
                expect(page.locator("#labPower")).to_have_value("1.7")
            for option, potted in [("Чужой","one"),("Свой 1","cue"),("Свой 2","cue")]:
                load_pocket_fixture()
                pocket = page.locator('[data-pocket-hit="TL"]')
                menu = page.locator("#labPocketPlans")
                locate_ball = lambda key: page.locator(f"#lab-{key}")
                centers = [locate_ball(k).get_attribute("transform") for k in ("cue","one")]
                pocket.dblclick()
                expect(menu).to_be_visible()
                expect(menu.get_by_role("button", name=option, exact=True)).to_be_enabled()
                if option == "Чужой":
                    page.screenshot(path=output / f"{width}-pocket-plans.png")
                    menu.get_by_role("button", name="Закрыть варианты удара").click()
                    expect(menu).to_be_hidden()
                    assert centers == [locate_ball(k).get_attribute("transform") for k in ("cue","one")]
                    pocket.focus()
                    page.keyboard.press("Enter")
                    expect(menu.get_by_role("button", name=option, exact=True)).to_be_enabled()
                menu.get_by_role("button", name=option, exact=True).click()
                expect(menu).to_be_hidden()
                expect(page.locator("#labStatus")).to_contain_text("прицел, сила и точка выставлены")
                assert centers == [locate_ball(k).get_attribute("transform") for k in ("cue","one")]
                page.locator("#labStrike").click()
                expect(locate_ball(potted)).to_be_hidden(timeout=10000)
                expect(page.locator("#labStatus")).to_contain_text("Забито:", timeout=18000)
                page.locator("#labTable").focus()
                page.keyboard.press("q")
                assert centers == [locate_ball(k).get_attribute("transform") for k in ("cue","one")]
        else:
            page.locator("#labFreeMode").click()
            expect(page.locator("#labStatus")).to_contain_text("Готово к удару")
            pocket = page.locator('[data-pocket-hit="TL"]')
            pocket.scroll_into_view_if_needed()
            center = pocket.bounding_box()
            assert center
            x,y = center["x"]+center["width"]/2,center["y"]+center["height"]/2
            menu = page.locator("#labPocketPlans")
            assert page.evaluate("([x,y]) => document.elementFromPoint(x,y)?.closest('[data-pocket-hit]')?.getAttribute('data-pocket-hit')", [x,y]) == "TL"
            page.touchscreen.tap(x,y)
            assert not menu.is_visible()
            page.touchscreen.tap(x,y)
            expect(menu).to_be_visible()
            menu.get_by_role("button", name="Закрыть варианты удара").tap()
            expect(menu).to_be_hidden()
        if page.locator("#labFreeMode").is_visible():
            page.locator("#labFreeMode").click()
        if width >= 1024:
            board = page.locator("#labTable")
            power = page.locator("#labPower")
            angle = page.locator("#labAngle")
            power.evaluate("el => { el.value = 1.80; el.dispatchEvent(new Event('input')); }")
            board.focus()
            aim = angle.input_value()
            page.keyboard.press("ArrowUp")
            assert abs(float(power.input_value()) - 1.85) < .001
            assert angle.input_value() == aim
            page.keyboard.down("ArrowUp")
            page.wait_for_timeout(240)
            early = float(power.input_value())
            page.wait_for_timeout(240)
            later = float(power.input_value())
            page.keyboard.up("ArrowUp")
            assert 1.90 <= early < later < 2.8, (early,later)
            after_hold = float(power.input_value())
            page.wait_for_timeout(120)
            assert float(power.input_value()) == after_hold and angle.input_value() == aim
            page.keyboard.press("ArrowDown")
            assert abs(float(power.input_value())-(after_hold-.05)) < .001
            assert angle.input_value() == aim
            previous_power = power.input_value()
            page.keyboard.press("ArrowLeft")
            assert angle.input_value() != aim
            assert power.input_value() == previous_power
        if width >= 1024:
            shot = page.locator("#labStrike")
            slider = page.locator("#labPull")
            power = page.locator("#labPower")
            layout = shot.evaluate("""el => {
                const b=el.getBoundingClientRect(),s=document.getElementById('labPull').getBoundingClientRect();
                return [b.left,s.right,b.top,s.top,b.width,s.width];
            }""")
            assert layout[0]>=layout[1] and abs(layout[2]-layout[3])<=1 and layout[4]<layout[5]/2, layout
            def set_force(v):
                power.evaluate("(el,v) => { el.value=v; el.dispatchEvent(new Event('input')); }",str(v))
            def rollback():
                page.keyboard.press("q")
                expect(page.locator("#labStatus")).to_contain_text("настройки перед последним ударом восстановлены")
            set_force(3.2)
            shot.click()
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            assert abs(float(power.input_value())-3.2)<.01
            rollback()
            set_force(3.2)
            shot.scroll_into_view_if_needed()
            b=shot.bounding_box()
            page.mouse.move(b["x"]+b["width"]/2,b["y"]+b["height"]/2)
            page.mouse.down()
            page.wait_for_timeout(450)
            held_force=float(power.input_value())
            assert 0<held_force<1.6, held_force
            page.mouse.up()
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            assert held_force<=float(power.input_value())<1.8
            rollback()
            set_force(2.6)
            checkbox=page.locator("#labMouseStrokeEnabled")
            enabled=checkbox.is_checked()
            page.locator("#labStrokeMenuButton").click()
            checkbox.focus()
            page.keyboard.press("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            assert checkbox.is_checked()==enabled
            assert abs(float(power.input_value())-2.6)<.01
            # Space while the balls are already moving must not restore the position.
            page.keyboard.press("Space")
            expect(shot).to_be_disabled()
            rollback()
            set_force(2.3)
            slider.focus()
            page.keyboard.press("Space")
            expect(page.locator("#labStatus")).to_contain_text("Начальная скорость")
            assert abs(float(power.input_value())-2.3)<.01
            rollback()
            page.evaluate("""() => {
                const editor=document.createElement('input');
                editor.type='text';editor.id='stroke-space-test-input';
                document.getElementById('labPanel').append(editor);
                editor.focus({preventScroll:true});
            }""")
            page.keyboard.press("Space")
            expect(page.locator("#stroke-space-test-input")).to_have_value(" ")
            expect(shot).to_be_enabled()
            page.locator("#stroke-space-test-input").evaluate("el=>el.remove()")
            set_force(3.0)
            shot.scroll_into_view_if_needed()
            b=shot.bounding_box()
            page.mouse.move(b["x"]+b["width"]/2,b["y"]+b["height"]/2)
            page.mouse.down()
            page.wait_for_timeout(350)
            assert float(power.input_value())<1.6
            page.keyboard.press("Escape")
            page.mouse.up()
            expect(page.locator("#labStatus")).to_contain_text("Набор силы отменён")
            assert abs(float(power.input_value())-3.0)<.01
            expect(shot).to_be_enabled()
        ball = page.locator("#lab-cue circle[stroke]")
        white = page.locator("#lab-one")
        expect(ball).to_have_attribute("fill", "url(#lab-yellow)")
        radius = ball.get_attribute("r")
        expect(white.locator("[data-surface] text").first).to_have_text("1")
        expect(white.locator("[data-surface] circle").first).to_be_visible()
        def cue_settings():
            desktop = page.locator("#labSettingsToggle")
            (desktop if desktop.is_visible() else page.locator("#labMenuToggle")).click()
            expect(page.locator("#labBallAppearance")).to_be_visible()
        cue_settings()
        page.get_by_role("radio", name="Бордовый биток").check()
        expect(ball).to_have_attribute("fill", "url(#lab-burgundy)")
        expect(page.locator("#labStrike")).to_have_attribute("data-ball-color","burgundy")
        expect(page.locator("#lab-cue [data-surface]")).to_have_css("visibility","hidden")
        expect(page.locator("#labTipLargeBall")).to_have_attribute("fill", "url(#labTipBurgundy)")
        expect(page.locator("#labCutGhost")).to_have_attribute("fill", "url(#labCutBurgundy)")
        expect(page.locator("#labMouseStroke [data-side-model=striker] circle[stroke]")).to_have_attribute("fill","url(#lab-burgundy)")
        expect(ball).to_have_attribute("r", radius)
        page.locator("#labExtrasClose").click()
        page.reload()
        expect(page.locator("#lab-cue circle[stroke]")).to_have_attribute("fill", "url(#lab-burgundy)")
        if width >= 1024:
            page.locator("#labReadyToggle").click()
            page.locator('[data-ready-action="advanced"]').click()
            page.locator("#labPyramid").click()
            expect(page.locator("#lab-ball6 [data-surface] line")).to_have_count(2)
            expect(page.locator("#lab-ball9 [data-surface] line")).to_have_count(2)
            page.locator("#labTable").scroll_into_view_if_needed()
            page.screenshot(path=output / f"{width}-burgundy-and-ivory.png")
        cue_settings()
        page.get_by_role("radio", name="Текущий биток").check()
        expect(page.locator("#lab-cue circle[stroke]")).to_have_attribute("fill", "url(#lab-yellow)")
        expect(page.locator("#lab-cue [data-surface]")).to_have_css("visibility","visible")
        page.locator("#labExtrasClose").click()
        navigate("#mastersTop", "#labMenuMasters")
        capture("masters", "#mastersPanel article svg")
        assert not errors, errors
        page.close()
    page=browser.new_page(viewport={"width":1440,"height":900})
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.evaluate("localStorage.setItem('onbill-ball-set-v1','premier-68')")
    for offset,entry,color in [(0.005,"clean","#adf48a"),(0.010,"jaw","#ffe9a2"),(0.035,None,None)]:
        page.evaluate("""async off=>{
            const {field}=await import('./table.js?v=132');
            const to=(x,y)=>[field.x+x*field.w/3.5,field.y+y*field.h/1.75];
            const layout={cue:to(1.75+off,.63),one:to(1.75+off,.28)};
            sessionStorage.setItem('pantheon-lab-reload-v1',JSON.stringify({layout,initial:layout,heading:-Math.PI/2,
                mode:'free',power:3.8,striker:'cue',target:'one',side:0,vertical:0,reality:'exact'}));
            localStorage.setItem('onbill-table-model','liverpool-iii');
        }""",offset)
        page.reload()
        expect(page.locator("#labTable")).to_have_attribute("data-table-model","liverpool-iii")
        if entry:
            glow=page.locator(f'#labTable [data-pocket-shape="TM"] [data-pocket-preview="{entry}"]')
            expect(glow).to_have_attribute("fill",color,timeout=10000)
            expect(glow).to_have_attribute("data-near-pocket-preview","")
            expect(glow).to_have_attribute("opacity",".88")
        else:
            page.locator("#labPredict").click()
            expect(page.locator("#labStatus")).to_contain_text("без забитых шаров",timeout=10000)
            expect(page.locator("#labTable [data-pocket-preview]")).to_have_count(0)
    page.close()
    page=browser.new_page(viewport={"width":1440,"height":900})
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    svg=page.locator("#labTable")
    switch=page.locator("#labBallSet")
    expect(svg).to_have_attribute("data-ball-set","super-pro-67")
    expect(page.locator("#labBallDimensions")).to_contain_text("67 мм · 256 г")
    expect(page.locator("#lab-cue circle[stroke]")).to_have_attribute("r",re.compile(r"^6[.]546"))
    original_center=page.locator("#lab-cue").get_attribute("transform")
    page.locator("#labSettingsToggle").click()
    expect(switch).to_have_value("super-pro-67")
    switch.select_option("premier-68")
    expect(svg).to_have_attribute("data-ball-set","premier-68")
    expect(page.locator("#labBallDimensions")).to_contain_text("68 мм · 280 г")
    expect(page.locator("#lab-cue circle[stroke]")).to_have_attribute("r",re.compile(r"^6[.]644"))
    expect(page.locator("#lab-cue")).to_have_attribute("transform",original_center)
    page.locator("#labReadyToggle").click()
    page.locator('[data-ready-action="advanced"]').click()
    page.locator("#labPyramid").click()
    page.locator("#labSettingsToggle").click()
    switch.select_option("super-pro-67")
    expect(svg).to_have_attribute("data-ball-set","super-pro-67")
    expect(page.locator("#lab-ball15")).to_be_visible()
    page.reload()
    expect(svg).to_have_attribute("data-ball-set","super-pro-67")
    page.close()
    for report_width in (390,1440):
        page=browser.new_page(viewport={"width":report_width,"height":820})
        page.goto(f"http://127.0.0.1:{server.server_port}/#equipment-report")
        report=page.locator("#engineEquipmentReport")
        expect(report).to_be_visible(timeout=12000)
        expect(report.get_by_role("table")).to_have_count(2)
        expect(report.get_by_role("table").first).to_contain_text("3,170")
        expect(report.get_by_role("table").last).to_contain_text("59,04")
        expect(report.locator("svg")).to_have_count(2)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        page.locator("#engineOpenHistory").click()
        expect(page.locator("#historyEntries")).to_contain_text("0.137")
        page.locator("#historyToEquipment").click()
        expect(report).to_be_visible()
        if report_width>1024:
            page.locator("#engineBack").click()
            page.locator("#labClothToggle").click()
            page.locator("#labCueEquipment").select_option("terzyan")
            expect(page.locator("#labCueSpecs")).to_contain_text("161 см · 698 г")
            expect(page.locator("#labCueMass")).to_have_value("698")
            page.locator("#labCueMass").fill("730")
            page.locator("#labCueMass").press("Tab")
            expect(page.locator("#labCueSpecs")).to_contain_text("730 г")
            page.locator("#labCueEquipment").select_option("standard")
            expect(page.locator("#labCueMass")).to_have_value("700")
            page.locator("#labClothClose").click()
            page.locator("#labSettingsToggle").click()
            page.locator("#labEquipmentReport").click()
            expect(report).to_be_visible()
            assert page.evaluate("location.hash")=="#equipment-report"
        page.close()
    page=browser.new_page(viewport={"width":1440,"height":900})
    page.goto(f"http://127.0.0.1:{server.server_port}/")
    page.locator("#labClothToggle").click()
    type_light,tint=page.locator("#labLampStyle"),page.locator("#labLampTint")
    table=page.locator("#labTable")
    for mode,k in [("three",3),("four",4),("perimeter",0)]:
        type_light.select_option(mode)
        expect(page.locator("html")).to_have_attribute("data-lamp","on")
        active=table.locator(f'[data-lamp-layout="{mode}"]:visible')
        expect(active).to_have_count(1)
        expect(active.locator("ellipse")).to_have_count(k)
    tint.select_option("warm")
    expect(page.locator("html")).to_have_attribute("data-lamp-tint","warm")
    page.locator("#labTableModel").select_option("liverpool-iii")
    expect(table.locator('[data-lamp-layout="perimeter"]:visible')).to_have_count(1)
    page.reload()
    expect(page.locator("html")).to_have_attribute("data-lamp-style","perimeter")
    expect(page.locator("html")).to_have_attribute("data-lamp-tint","warm")
    page.locator("#labClothToggle").click()
    page.locator("#labLampToggle").click()
    expect(table.locator("[data-table-lamp]:visible")).to_have_count(0)
    page.locator("#labClothClose").click()
    expect(page.locator("#labPhotoPosition")).to_contain_text("Сделать фото расстановки")
    expect(page.locator("#labPositionArchive")).to_contain_text("Архив фото расстановок")
    page.locator("#labReadyToggle").click()
    page.locator('[data-ready-action="advanced"]').click()
    expect(page.locator(".labLeftColumn #labReadyPositions")).to_be_visible()
    page.locator("#labFrenchDrill summary").click()
    page.locator("#labFrenchFollow").click()
    expect(page.locator("#labStatus")).to_contain_text("верхний левый винт")
    expect(page.locator("#labPower")).to_have_value("2.8")
    expect(page.locator("#lab-cue")).to_be_visible()
    page.keyboard.press("Space")
    expect(page.locator("#lab-cue")).to_be_hidden(timeout=11000)
    expect(page.locator("#lab-one")).to_be_visible()
    page.close()
    guide_page=browser.new_page(viewport={"width":1440,"height":900})
    guide_page.goto(f"http://127.0.0.1:{server.server_port}/#calibration-guide")
    guide=guide_page.locator("#engineCalibrationGuide")
    expect(guide).to_be_visible()
    for phrase in ("Трение качения","Трение скольжения","Упругость борта","Сохранить калибровку"):
        expect(guide).to_contain_text(phrase)
    guide_page.locator("#engineBack").click()
    guide_page.locator("#labSettingsToggle").click()
    guide_page.get_by_text("Калибровка стола и силы", exact=True).click()
    guide_page.locator("#labCalibrationGuide").click()
    expect(guide).to_be_focused()
    guide_page.close()
    for width, height, touch in [(1440,900,False),(390,844,True)]:
        p=browser.new_page(viewport={"width":width,"height":height},has_touch=touch)
        p.goto(f"http://127.0.0.1:{server.server_port}/#engine-realism")
        section=p.locator("#engine-realism")
        expect(section).to_be_focused()
        expect(section.get_by_role("heading", name="Что добавляет реалистичности")).to_be_visible()
        expect(section).to_contain_text("нижней оттяжке")
        expect(section).to_contain_text("не добавляет битку скорости или вращения")
        p.locator("#engineBack").click()
        expect(section).to_be_hidden()
        assert p.evaluate("location.hash")==""
        p.close()
    for width,height,touch in [(1440,900,False),(390,844,True)]:
        p=browser.new_page(viewport={"width":width,"height":height},has_touch=touch)
        url=f"http://127.0.0.1:{server.server_port}/"
        p.goto(url+"#master-references/ga-normal-cushion")
        expect(p.locator(".masters-heading")).to_have_text("Эталонные удары")
        expect(p.locator(".masters-option:not([hidden])")).to_have_count(7)
        expect(p.locator('.masters-option[data-shot-id="ga-normal-cushion"][aria-pressed="true"]')).to_have_count(1)
        p.locator(".masters-catalog-masters").click()
        expect(p.locator(".masters-heading")).to_have_text("Удары мастеров")
        expect(p.locator(".masters-option:not([hidden])")).to_have_count(6)
        expect(p.locator('.masters-option[data-shot-id="ga-normal-cushion"]')).to_be_hidden()
        p.close()
    check_settings_search(browser, f"http://127.0.0.1:{server.server_port}/")
    check_mobile_contrast(browser, f"http://127.0.0.1:{server.server_port}/", output)
    check_cue_flex(browser, f"http://127.0.0.1:{server.server_port}/")
    check_shot_lifecycle(browser, f"http://127.0.0.1:{server.server_port}/")
    check_spin_effect(browser, f"http://127.0.0.1:{server.server_port}/")
    check_reality_mode(browser, f"http://127.0.0.1:{server.server_port}/")
    check_pocket_autofind(browser, f"http://127.0.0.1:{server.server_port}/")
    check_power45(browser, f"http://127.0.0.1:{server.server_port}/")
    check_shift_power(browser, f"http://127.0.0.1:{server.server_port}/")
    check_speed_trace(browser, f"http://127.0.0.1:{server.server_port}/")
    check_cloth_roll(browser, f"http://127.0.0.1:{server.server_port}/")
    check_felt_palette(browser, f"http://127.0.0.1:{server.server_port}/")
    check_break2615(browser, f"http://127.0.0.1:{server.server_port}/")
    check_lower_right_break(browser, f"http://127.0.0.1:{server.server_port}/")
    check_zlock(browser, f"http://127.0.0.1:{server.server_port}/")
    check_quick_pot(browser, f"http://127.0.0.1:{server.server_port}/")
    check_game_training(browser, f"http://127.0.0.1:{server.server_port}/")
    check_training_pairs(browser, f"http://127.0.0.1:{server.server_port}/")
    check_training_tray(browser, f"http://127.0.0.1:{server.server_port}/")
    check_training_quick(browser, f"http://127.0.0.1:{server.server_port}/")
    check_training_respot(browser, f"http://127.0.0.1:{server.server_port}/")
    check_ball_marquee(browser, f"http://127.0.0.1:{server.server_port}/")
    check_fixed_fullscreen_table(browser, f"http://127.0.0.1:{server.server_port}/")
    check_whole_controls_scroll(browser, f"http://127.0.0.1:{server.server_port}/")
    check_quiet_table(browser, f"http://127.0.0.1:{server.server_port}/")
    check_phone_side_layout(browser, f"http://127.0.0.1:{server.server_port}/")
    check_quiet_ipad(browser, f"http://127.0.0.1:{server.server_port}/")
    check_quiet_touch_stroke(browser, f"http://127.0.0.1:{server.server_port}/")
    check_table_zoom(browser, f"http://127.0.0.1:{server.server_port}/")
    check_theme_palettes(browser, f"http://127.0.0.1:{server.server_port}/")
    check_start_skin_popup(browser, f"http://127.0.0.1:{server.server_port}/")
    check_fullscreen_release_travel(browser, f"http://127.0.0.1:{server.server_port}/")
    check_phone_modes(browser, f"http://127.0.0.1:{server.server_port}/")
    check_auto_pyramid(browser, f"http://127.0.0.1:{server.server_port}/")
    check_ball_auto_aim(browser, f"http://127.0.0.1:{server.server_port}/")
    check_table_field_markings(browser, f"http://127.0.0.1:{server.server_port}/")
    check_stop_shot_101(browser, f"http://127.0.0.1:{server.server_port}/")
    check_cue_clock(browser, f"http://127.0.0.1:{server.server_port}/")
    check_sandbox_throw(browser, f"http://127.0.0.1:{server.server_port}/")
    check_overhead_catalog(browser, f"http://127.0.0.1:{server.server_port}/")
    check_masters_commentary(browser, f"http://127.0.0.1:{server.server_port}/")
    check_lab_sound_panel(browser, f"http://127.0.0.1:{server.server_port}/")
    check_lab_personal_music(browser, f"http://127.0.0.1:{server.server_port}/")
    check_dark_contrast(browser, f"http://127.0.0.1:{server.server_port}/")
    check_personal_sound(browser, f"http://127.0.0.1:{server.server_port}/")
    check_cueball_move(browser, f"http://127.0.0.1:{server.server_port}/")
    check_chak_chak(browser, f"http://127.0.0.1:{server.server_port}/")
    check_mobile_home(browser, f"http://127.0.0.1:{server.server_port}/")
    check_previous_power(browser, f"http://127.0.0.1:{server.server_port}/")
    check_upper_bridge_guides(browser, f"http://127.0.0.1:{server.server_port}/")
    check_mixed_balls(browser, f"http://127.0.0.1:{server.server_port}/")
    check_pocket_gallery(browser, f"http://127.0.0.1:{server.server_port}/", output)
    check_pocket_profiles(browser, f"http://127.0.0.1:{server.server_port}/")
    check_pocket_label_modes(browser, f"http://127.0.0.1:{server.server_port}/")
    check_iron_drop(browser, f"http://127.0.0.1:{server.server_port}/")
    check_user_hotkeys(browser, f"http://127.0.0.1:{server.server_port}/")
    check_table_mode_and_ball_hold(browser, f"http://127.0.0.1:{server.server_port}/")
    check_strike_and_repeat_keys(browser, f"http://127.0.0.1:{server.server_port}/")
    check_simulator_manual(browser, f"http://127.0.0.1:{server.server_port}/")
    check_early_replay(browser, f"http://127.0.0.1:{server.server_port}/")
    check_replay_zoom(browser, f"http://127.0.0.1:{server.server_port}/", output)
    check_contact_spin_toggle(browser, f"http://127.0.0.1:{server.server_port}/")
    check_replay_rail(browser, f"http://127.0.0.1:{server.server_port}/")
    check_replay_cue_hold(browser, f"http://127.0.0.1:{server.server_port}/")
    check_table_cue_left(browser, f"http://127.0.0.1:{server.server_port}/")
    check_match_tv(browser, f"http://127.0.0.1:{server.server_port}/")
    check_fine_aim(browser, f"http://127.0.0.1:{server.server_port}/")
    check_near_pocket_replay(browser, f"http://127.0.0.1:{server.server_port}/")
    check_aim_preview(browser, f"http://127.0.0.1:{server.server_port}/")
    check_pocket_aim_assist(browser, f"http://127.0.0.1:{server.server_port}/")
    check_ready_catalog(browser, f"http://127.0.0.1:{server.server_port}/")
    check_lab_favorite_shots(browser, f"http://127.0.0.1:{server.server_port}/")
    check_replay_timeline(browser, f"http://127.0.0.1:{server.server_port}/")
    check_cut_perspective(browser, f"http://127.0.0.1:{server.server_port}/")
    check_mixed_replay(browser, f"http://127.0.0.1:{server.server_port}/")
    check_training_retry_cut(browser, f"http://127.0.0.1:{server.server_port}/")
    check_system_theme(browser, f"http://127.0.0.1:{server.server_port}/")
    check_charge_recovery(browser, f"http://127.0.0.1:{server.server_port}/")
    check_quiet_mixed_strike(browser, f"http://127.0.0.1:{server.server_port}/")
    check_pocket_interior_experiment(browser, f"http://127.0.0.1:{server.server_port}/")
    check_zone_quick_delete(browser, f"http://127.0.0.1:{server.server_port}/")
    check_appearance_rows(browser, f"http://127.0.0.1:{server.server_port}/")
    check_stop_endpoint(browser, f"http://127.0.0.1:{server.server_port}/")
    check_rail_bridge(browser, f"http://127.0.0.1:{server.server_port}/")
    check_cut_label_layout(browser, f"http://127.0.0.1:{server.server_port}/")
    browser.close()
    server.shutdown()
