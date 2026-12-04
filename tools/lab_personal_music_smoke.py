"""Five built-ins auto-advance and personal audio stays in this browser."""
import io
import math
import struct
import wave
from playwright.sync_api import expect


def wav_bytes():
    buf=io.BytesIO()
    with wave.open(buf,"wb") as w:
        w.setparams((1,2,8000,0,"NONE","not compressed"))
        w.writeframes(b"".join(struct.pack("<h",int(1400*math.sin(n/12))) for n in range(16000)))
    return buf.getvalue()


def check_lab_personal_music(browser,url):
    context=browser.new_context(viewport={"width":1440,"height":900},service_workers="block")
    page=context.new_page()
    page.add_init_script("""(() => {
      const revoke=URL.revokeObjectURL.bind(URL);window.onbillRevoked=[];
      URL.revokeObjectURL=url=>{window.onbillRevoked.push(url);revoke(url);};
    })()""")
    try:
        page.goto(url+"#lab")
        opener=page.locator("[data-lab-music]:visible")
        opener.click()
        panel=page.get_by_role("dialog",name="Звуки")
        track=panel.locator("#labMusicTrack")
        audio=page.locator("audio[data-lab-soundtrack]")
        play=panel.get_by_role("button",name="Включить музыку")
        pause=panel.get_by_role("button",name="Поставить музыку на паузу")
        expect(audio).to_have_count(0)
        play.click()
        expect(pause).to_be_visible(timeout=9000)
        assert audio.evaluate("a=>a.loop") is False
        for expected in ["beach","tournament","midnight-chalk","blue-velvet","bar"]:
            # Trigger the exact end event, not a percent-based timer that
            # assumes the built-in recordings are still a few seconds long.
            audio.evaluate("a=>a.dispatchEvent(new Event('ended'))")
            expect(track).to_have_value(expected)
            expect(pause).to_be_visible(timeout=9000)
        pause.click()

        panel.get_by_text("Моя музыка",exact=True).first.click()
        personal=panel.locator("#labPersonalMusicFiles")
        old_urls=[]
        page.on("request",lambda req: old_urls.append(req.url) if "Ночная" in req.url else None)
        personal.set_input_files([{"name":"Ночная партия.wav","mimeType":"audio/wav","buffer":wav_bytes()},
                                  {"name":"не-аудио.exe","mimeType":"application/octet-stream","buffer":b"bad"}])
        state=panel.locator("#labPersonalMusicStatus")
        expect(state).to_contain_text("Добавлено: 1.")
        expect(state).to_contain_text("Неподдерживаемый формат: 1.")
        selected=track.locator("optgroup[label='Моя музыка'] option").get_attribute("value")
        assert selected.startswith("local.")
        expect(audio).to_have_count(1)  # paused built-in only after import
        track.select_option(selected)
        assert page.evaluate("JSON.parse(localStorage.getItem('onbill-lab-audio-v1')).track")=="bar"
        expect(audio).to_have_count(0)
        play.click()
        expect(pause).to_be_visible(timeout=9000)
        src=audio.evaluate("a=>a.src")
        assert src.startswith("blob:") and audio.evaluate("a=>a.loop")
        assert not old_urls
        audio.evaluate("a=>a.dispatchEvent(new Event('ended'))")
        expect(track).to_have_value(selected)
        track.select_option("beach")
        assert page.evaluate("url=>window.onbillRevoked.includes(url)",src)
        track.select_option(selected)
        expect(pause).to_be_visible(timeout=9000)
        page.reload()
        opener.click()
        expect(track).to_have_value(selected)
        expect(play).to_be_visible()
        expect(audio).to_have_count(0)
        play.click()
        expect(pause).to_be_visible(timeout=9000)
        panel.get_by_text("Моя музыка",exact=True).first.click()
        expect(panel.locator("#labPersonalMusicList")).to_contain_text("Ночная партия")
        panel.get_by_role("button",name="Удалить трек: Ночная партия").click()
        expect(track).to_have_value("beach")
        expect(audio).to_have_count(0)
        expect(state).to_contain_text("Исходный файл не изменён.")
        page.reload()
        opener.click()
        expect(track.locator("optgroup[label='Моя музыка'] option")).to_have_count(0)
        expect(audio).to_have_count(0)

        effect=panel.get_by_role("checkbox",name="Эффекты игры")
        snap_switch=panel.get_by_role("checkbox",name="Щелчки пальцами после забития")
        effect.uncheck()
        expect(snap_switch).to_be_disabled()
        with page.expect_request("**/assets/pocket-snaps-five.mp3"):
            panel.get_by_role("button",name="Прослушать щелчки пальцами").click()
        expect(effect).not_to_be_checked()
        expect(snap_switch).not_to_be_checked()
    finally:
        context.close()
