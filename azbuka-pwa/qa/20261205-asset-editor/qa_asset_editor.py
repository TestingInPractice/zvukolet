import json
import re
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
BASE_URL = "http://127.0.0.1:4173/"
IMAGE_FILE = ROOT / "public" / "images" / "б.svg"
LETTER_AUDIO_FILE = ROOT / "public" / "audio" / "letter-б.wav"
RHYME_AUDIO_FILE = ROOT / "public" / "audio" / "rhyme-б.wav"
MELODY_AUDIO_FILE = ROOT / "public" / "audio" / "melody-б.wav"

console_messages = []
page_errors = []
failed_requests = []


def wait_for_hash_path(page, path):
    page.wait_for_function(
        "path => decodeURIComponent(location.hash) === path",
        arg=path,
    )


def wait_for_played_mode(page, mode):
    page.wait_for_function(
        """mode => {
            const debug = document.querySelector('pre');
            const text = document.body.innerText;
            return Boolean(debug
                && debug.textContent.includes(`"mode": "${mode}"`)
                && debug.textContent.includes('встроенный файл')
                && text.includes('Аудио воспроизведено'));
        }""",
        arg=mode,
    )


def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1280, "height": 800},
            device_scale_factor=1,
        )
        page = context.new_page()
        page.set_default_timeout(8000)
        page.on("console", lambda message: console_messages.append({
            "type": message.type,
            "text": message.text,
        }))
        page.on("pageerror", lambda error: page_errors.append(str(error)))
        page.on("requestfailed", lambda request: failed_requests.append({
            "url": request.url,
            "failure": request.failure,
        }))

        page.goto(f"{BASE_URL}?qa=asset-editor-20261205", wait_until="networkidle")
        page.get_by_role("button", name="Включить", exact=True).click()
        expect(page).to_have_url(re.compile(r"#/phone$"))

        page.get_by_role("button", name="Наборы слов", exact=True).click()
        wait_for_hash_path(page, "#/constructor")

        page.locator('button[aria-label^="Буква а:"]').click()
        wait_for_hash_path(page, "#/constructor/а")

        file_inputs = page.locator('input[type="file"]')
        expect(file_inputs).to_have_count(4)
        file_input_count = file_inputs.count()
        expect(page.get_by_text("Выбрать файл", exact=True)).to_have_count(4)

        image_preview = page.locator('img[alt="Картинка"]')
        expect(image_preview).to_have_attribute("src", re.compile(r"/images/"))
        initial_audio_sources = page.locator("audio").evaluate_all(
            "nodes => nodes.map(node => node.getAttribute('src'))"
        )
        assert len(initial_audio_sources) == 3, initial_audio_sources

        file_inputs.nth(0).set_input_files(str(IMAGE_FILE))
        expect(image_preview).to_have_attribute("src", re.compile(r"^data:image/svg\+xml"))
        image_data_url = image_preview.get_attribute("src")

        file_inputs.nth(1).set_input_files(str(LETTER_AUDIO_FILE))
        file_inputs.nth(2).set_input_files(str(RHYME_AUDIO_FILE))
        file_inputs.nth(3).set_input_files(str(MELODY_AUDIO_FILE))
        expect(page.locator("audio").nth(0)).to_have_attribute("src", re.compile(r"^data:audio/"))
        expect(page.locator("audio").nth(1)).to_have_attribute("src", re.compile(r"^data:audio/"))
        expect(page.locator("audio").nth(2)).to_have_attribute("src", re.compile(r"^data:audio/"))
        uploaded_audio_sources = page.locator("audio").evaluate_all(
            "nodes => nodes.map(node => node.getAttribute('src'))"
        )
        assert len(uploaded_audio_sources) == 3, uploaded_audio_sources
        assert all(source.startswith("data:audio/") for source in uploaded_audio_sources), uploaded_audio_sources

        assert image_data_url.startswith("data:image/svg+xml")
        page.screenshot(path=str(OUT / "editor-after-upload.png"), full_page=True)

        page.get_by_role("button", name="Сохранить", exact=True).click()
        wait_for_hash_path(page, "#/constructor")

        stored = page.evaluate(
            "() => JSON.parse(localStorage.getItem('kidsphone-azbuka:content-library:v1'))"
        )
        active_set = next(entry for entry in stored["sets"] if entry["id"] == stored["activeSetId"])
        letter = next(entry for entry in active_set["pack"]["letters"] if entry["letterId"] == "а")
        stored_bindings = {
            "imagePrefix": letter["alphabet"]["imageKey"][:24],
            "imageLength": len(letter["alphabet"]["imageKey"]),
            "letterAudioPrefix": letter["alphabet"]["letterAudioKey"][:16],
            "letterAudioLength": len(letter["alphabet"]["letterAudioKey"]),
            "rhymeAudioPrefix": letter["rhyme"]["audioKey"][:16],
            "rhymeAudioLength": len(letter["rhyme"]["audioKey"]),
            "melodyAudioPrefix": letter["melody"]["audioKey"][:16],
            "melodyAudioLength": len(letter["melody"]["audioKey"]),
        }
        assert letter["alphabet"]["imageKey"].startswith("data:image/svg+xml"), stored_bindings
        assert letter["alphabet"]["letterAudioKey"].startswith("data:audio/"), stored_bindings
        assert letter["rhyme"]["audioKey"].startswith("data:audio/"), stored_bindings
        assert letter["melody"]["audioKey"].startswith("data:audio/"), stored_bindings

        page.get_by_role("button", name="Назад", exact=True).click()
        wait_for_hash_path(page, "#/phone")
        page.get_by_role("button", name="Буква а", exact=True).click()
        wait_for_hash_path(page, "#/view/а")
        wait_for_played_mode(page, "alphabet")

        view_image = page.locator('img[alt="Картинка для буквы а"]')
        expect(view_image).to_have_attribute("src", re.compile(r"^data:image/svg\+xml"))
        page.wait_for_function(
            """() => {
                const image = document.querySelector('img[alt="Картинка для буквы а"]');
                return Boolean(image && image.complete && image.naturalWidth > 0);
            }"""
        )
        view_image_state = view_image.evaluate(
            "node => ({ naturalWidth: node.naturalWidth, naturalHeight: node.naturalHeight })"
        )
        alphabet_debug = page.locator("pre").text_content() or ""
        assert "встроенный файл" in alphabet_debug, alphabet_debug
        assert "base64" not in alphabet_debug, alphabet_debug
        page.screenshot(path=str(OUT / "view-with-uploaded-assets.png"), full_page=True)

        page.get_by_role("button", name="Назад к клавиатуре", exact=True).click()
        page.get_by_role("button", name="Стихотворение", exact=True).click()
        page.get_by_role("button", name="Буква а", exact=True).click()
        wait_for_hash_path(page, "#/view/а")
        wait_for_played_mode(page, "rhyme")
        expect(page.get_by_text("Ананас растет на юге.", exact=True)).to_be_visible()
        rhyme_debug = page.locator("pre").text_content() or ""
        assert "встроенный файл" in rhyme_debug, rhyme_debug
        assert "base64" not in rhyme_debug, rhyme_debug
        page.screenshot(path=str(OUT / "view-rhyme-uploaded.png"), full_page=True)

        page.get_by_role("button", name="Назад к клавиатуре", exact=True).click()
        page.get_by_role("button", name="Музыка", exact=True).click()
        page.get_by_role("button", name="Буква а", exact=True).click()
        wait_for_hash_path(page, "#/view/а")
        wait_for_played_mode(page, "music")
        expect(page.get_by_text("Мелодия «А»", exact=True)).to_be_visible()
        music_debug = page.locator("pre").text_content() or ""
        assert "встроенный файл" in music_debug, music_debug
        assert "base64" not in music_debug, music_debug
        page.screenshot(path=str(OUT / "view-music-uploaded.png"), full_page=True)

        page.reload(wait_until="networkidle")
        page.get_by_role("button", name="Включить", exact=True).click()
        page.get_by_role("button", name="Буква а", exact=True).click()
        wait_for_hash_path(page, "#/view/а")
        wait_for_played_mode(page, "alphabet")
        expect(page.locator('img[alt="Картинка для буквы а"]')).to_have_attribute(
            "src",
            re.compile(r"^data:image/svg\+xml"),
        )
        reload_text = page.locator("body").inner_text()
        assert "Ананас" in reload_text, reload_text
        page.screenshot(path=str(OUT / "view-after-reload.png"), full_page=True)

        result = {
            "url": BASE_URL,
            "viewport": "1280x800",
            "editor": {
                "fileInputs": file_input_count,
                "initialAudioSources": initial_audio_sources,
                "uploadedImageDataUrlLength": len(image_data_url),
                "uploadedAudioDataUrlLengths": [len(source) for source in uploaded_audio_sources],
            },
            "storedBindings": stored_bindings,
            "view": {
                "imageNaturalSize": view_image_state,
                "alphabetAudioMessage": "Аудио воспроизведено",
                "rhymeAudioMessage": "Аудио воспроизведено",
                "musicAudioMessage": "Аудио воспроизведено",
                "debugUsesCompactLabel": True,
            },
            "reload": {
                "imageStillEmbedded": True,
                "word": "Ананас",
            },
            "consoleMessages": console_messages,
            "pageErrors": page_errors,
            "failedRequests": failed_requests,
        }
        (OUT / "qa-result.json").write_text(
            json.dumps(result, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        assert not page_errors, page_errors
        assert not [message for message in console_messages if message["type"] == "error"], console_messages
        assert not failed_requests, failed_requests

        browser.close()


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"QA FAILED: {exc}", file=sys.stderr)
        raise
