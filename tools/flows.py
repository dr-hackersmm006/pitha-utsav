"""Year rollover, continue, bankruptcy/restart, unlocks and offline play.
Usage: python3 tools/flows.py DEV_URL PREVIEW_URL  (the dev build exposes window.game)."""
import sys, json, pathlib
from playwright.sync_api import sync_playwright

url = sys.argv[1]
out = pathlib.Path(__file__).resolve().parent.parent / "docs/screenshots"
errors = []
KEY = "pitha-utsav-save-v1"

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1280, "height": 720})
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    do = lambda n: page.click(f'[data-do="{n}"]')
    saved = lambda: json.loads(page.evaluate(f"localStorage.getItem('{KEY}')") or "null")
    page.goto(url); page.wait_for_selector('[data-do="play"]')
    do("play"); page.fill("#name", "Mitali"); do("ok"); do("d:1"); do("back"); do("open")

    def finish_day():
        page.evaluate("game.time = 500")  # skip to closing time
        page.wait_for_selector(".modal", timeout=30000)

    finish_day()
    print("summary:", page.locator(".card h2").inner_text())
    do("next"); s = saved(); print("after year 1:", s["year"], s["day"], s["money"])
    page.reload(); page.wait_for_selector('[data-do="cont"]'); print("continue button:", page.locator('[data-do="cont"]').inner_text())

    # Force a late-game save to check unlocks, extra burners and a busy stall.
    s["money"] = 3000; s["totals"]["served"] = 70; s["year"] = 3
    s["upgrades"] = {"tawa": 1, "steamer": 1, "brass": 1, "cooler": 1, "decor": 3, "counter": 1, "bench": 1}
    page.evaluate(f"localStorage.setItem('{KEY}', {json.dumps(json.dumps(s))})")
    page.reload(); page.wait_for_selector('[data-do="cont"]'); do("cont"); do("open")
    page.wait_for_timeout(45000)
    print("tickets:", page.locator(".ticket").count(), "burners:", page.locator(".burner").count(), "plates:", page.locator(".plate").count())
    page.screenshot(path=str(out / "15-busy-evening.png"))

    # Bankruptcy at closing time.
    s["money"] = 5; s["totals"]["served"] = 0
    page.evaluate(f"localStorage.setItem('{KEY}', {json.dumps(json.dumps(s))})")
    page.reload(); page.wait_for_selector('[data-do="cont"]'); do("cont"); do("open"); finish_day()
    print("end:", page.locator(".card h2").inner_text()); page.screenshot(path=str(out / "16-game-over.png"))
    print("save cleared:", saved() is None)
    do("restart"); print("restart:", page.locator(".card h2").inner_text(), saved()["money"])

    # Offline / installable.
    c2 = b.new_context(); q = c2.new_page(); q.goto(sys.argv[2]); q.wait_for_selector('[data-do="play"]')
    q.evaluate("navigator.serviceWorker.ready.then(()=>1)"); q.wait_for_timeout(1500)
    c2.set_offline(True); q.reload(); q.wait_for_selector('[data-do="play"]', timeout=15000); print("offline reload: ok")
    cdp = c2.new_cdp_session(q)
    print("install errors:", cdp.send("Page.getInstallabilityErrors")["installabilityErrors"])
    b.close()
print("errors:", errors)
