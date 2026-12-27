"""Records docs/demo.gif: one order prepared, cooked and served.
Usage: python3 tools/record_demo.py URL   (needs Playwright and Pillow)."""
import io
import pathlib
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

WIDTH = 640
FRAME_MS = 200
out = pathlib.Path(__file__).resolve().parent.parent / "docs/demo.gif"
frames = []

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 720})

    def record(count=1):
        for _ in range(count):
            shot = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
            frames.append(shot.resize((WIDTH, WIDTH * 9 // 16), Image.LANCZOS))
            page.wait_for_timeout(FRAME_MS)

    def tap(action):
        page.click(f'[data-act="{action}"]', force=True)
        record(2)

    def press(name):
        page.click(f'[data-do="{name}"]')

    page.goto(sys.argv[1])
    page.wait_for_selector('[data-do="play"]')
    for button in ("play", "ok", "d:1", "back", "open"):
        press(button)
    page.wait_for_selector(".ticket", timeout=15000)
    record(8)

    recipes = {"Patishapta": "patishapta", "Chitoi Pitha": "chitoi", "Bhapa Pitha": "bhapa"}
    wanted = page.locator(".ticket .want").first.inner_text().split(" + ")[0]
    tap(f"select:{recipes[wanted]}")
    while not page.locator(".batch:not(.empty)").count():
        need = page.locator(".item.need")
        if need.count():
            need.first.click(force=True)
            record(2)
        else:
            tap("stir")
    tap("pour:0")
    for _ in range(150):
        if not page.locator(".burner[data-i]").count():
            break
        ready = page.locator(".burner.perfect .act, .burner.done .act")
        if ready.count():
            ready.first.click(force=True)
        record()
    ticket = page.locator(".ticket").first
    if ticket.locator(".special").count():
        page.locator(".plate:not(.empty)").first.click(force=True)
        tap("drizzle")
    for _ in range(3):
        if not page.locator(".plate:not(.empty)").count() or not page.locator(".ticket").count():
            break
        page.locator(".ticket").first.click(force=True)
        record(3)
    record(10)
    browser.close()

# Share one palette across frames so colours do not flicker.
palette = frames[len(frames) // 2].quantize(colors=128)
paletted = [f.quantize(palette=palette, dither=Image.Dither.NONE) for f in frames]
paletted[0].save(out, save_all=True, append_images=paletted[1:], duration=FRAME_MS + 60, loop=0, optimize=True)
print(f"{out.name}: {len(frames)} frames, {out.stat().st_size // 1024} KB")
