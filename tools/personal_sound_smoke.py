"""Short WAV library stays in this browser and falls back per category."""
import io
import math
import struct
import wave
from playwright.sync_api import expect


def check_personal_sound(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(url+"#lab")
        expand=lambda: (page.locator("#labSettingsToggle").click(),
                        page.locator("#labPanel button[data-sound-open]:visible").click())
        expand()
        state=page.locator("#labImpactBankState")
        expect(state).to_have_text("Личных звуков пока нет.")
        raw=io.BytesIO()
        with wave.open(raw,"wb") as w:
            w.setparams((1,2,48000,0,"NONE","not compressed"))
            w.writeframes(b"".join(struct.pack("<h",int(9000*math.sin(i/19)*math.exp(-i/470))) for i in range(1800)))
        data=raw.getvalue()
        page.locator("#labImpactFiles").set_input_files([
            {"name":"OnBill-cue-tip.wav","mimeType":"audio/wav","buffer":data},
            {"name":"OnBill-single-ball-contact.wav","mimeType":"audio/wav","buffer":data}])
        expect(state).to_contain_text("Наклейка: 1 · Шары: 1 · Разбой: 0.")
        toggle=page.locator("#labPersonalSound")
        expect(toggle).to_be_checked()
        page.reload()
        expand()
        expect(state).to_contain_text("Наклейка: 1 · Шары: 1")
        expect(toggle).to_be_checked()
        toggle.uncheck()
        expect(toggle).not_to_be_checked()
        page.locator("#labClearImpactBank").click()
        expect(state).to_contain_text("Личный набор удалён")
        expect(toggle).to_be_disabled()
        assert not errors, errors
    finally:page.close()
