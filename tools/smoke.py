"""Plays the built game in a real browser and saves screenshots. Usage: python3 tools/smoke.py URL"""
import sys, pathlib
from playwright.sync_api import sync_playwright

url = sys.argv[1]
out = pathlib.Path(__file__).resolve().parent.parent / "docs/screenshots"
errors = []

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={"width": 1280, "height": 720})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.on("requestfailed", lambda r: errors.append("failed " + r.url[:100]))
    shot = lambda n: page.screenshot(path=str(out / f"{n}.png"))
    do = lambda name: page.click(f'[data-do="{name}"]')
    act = lambda a: page.click(f'[data-act="{a}"]', force=True)

    page.goto(url); page.wait_for_selector('[data-do="play"]', timeout=20000); page.wait_for_timeout(800); shot("01-main-menu")
    do("play"); page.fill("#name", "Mitali"); shot("02-name"); do("ok"); shot("03-duration"); do("d:1")
    do("back"); shot("04-morning")
    do("recipes"); shot("05-recipes"); do("back")
    do("market"); shot("06-market"); do("back")
    do("upgrades"); shot("07-upgrades"); do("back")
    do("open"); page.wait_for_selector(".ticket", timeout=15000); page.wait_for_timeout(3000)

    def make(rid):
        act(f"select:{rid}")
        start = page.locator(".batch:not(.empty)").count()
        for _ in range(20):
            if page.locator(".batch:not(.empty)").count() > start: return
            need = page.locator(".item.need")
            if need.count(): need.first.click(force=True)
            else: act("stir")
            page.wait_for_timeout(60)
        raise RuntimeError("could not prepare " + rid)

    def cook_all():
        for _ in range(300):
            if not page.locator(".burner[data-i]").count(): return
            for sel in (".burner.perfect .act", ".burner.done .act"):
                if page.locator(sel).count(): page.locator(sel).first.click(force=True)
            page.wait_for_timeout(200)

    names = {"Patishapta": "patishapta", "Chitoi Pitha": "chitoi", "Bhapa Pitha": "bhapa", "Dudh Puli": "dudhPuli"}
    first = page.locator(".ticket .want").first.inner_text().split(" + ")[0]
    rid = names[first]
    make(rid); shot("08-preparing"); act("pour:0"); page.wait_for_timeout(2500); shot("09-cooking")
    cook_all(); page.wait_for_timeout(300); shot("10-ready-to-serve")
    served = False
    for _ in range(3):
        if not page.locator(".ticket").count(): break
        t = page.locator(".ticket").first
        if t.locator(".special").count():
            page.locator(".plate:not(.empty)").first.click(force=True); act("drizzle"); page.wait_for_timeout(200)
        page.locator(".plate:not(.empty)").first.drag_to(t, force=True)
        page.wait_for_timeout(500)
    shot("11-served")
    print("served plates left:", page.locator(".plate:not(.empty)").count(), "money:", page.locator(".money b").inner_text())
    act("books"); shot("12-accounts"); do("back")
    act("pause"); shot("13-pause"); do("resume")
    page.evaluate("1")

    # Mobile landscape
    m = b.new_context(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True, device_scale_factor=2).new_page()
    m.on("pageerror", lambda e: errors.append(str(e)))
    m.goto(url); m.wait_for_selector('[data-do="play"]'); m.tap('[data-do="play"]'); m.tap('[data-do="ok"]'); m.tap('[data-do="d:7"]'); m.tap('[data-do="back"]'); m.tap('[data-do="open"]')
    m.wait_for_selector(".ticket", timeout=15000); m.wait_for_timeout(3000); m.tap('[data-act="select:chitoi"]', force=True); m.wait_for_timeout(300)
    m.screenshot(path=str(out / "14-mobile.png"))
    print("mobile bowl:", m.locator(".bowl b").inner_text())
    b.close()
print("errors:", errors)
