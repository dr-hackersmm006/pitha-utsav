"""Render the app icon (drawn in src/art/food.ts) to PNG. Run: python3 tools/make_icons.py"""
import re, pathlib, subprocess
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
js = "import {appIcon} from './src/art/food.ts'; console.log(appIcon())"
svg = subprocess.run(["npx", "--yes", "tsx", "-e", js], cwd=root, capture_output=True, text=True, check=True).stdout
with sync_playwright() as p:
    b = p.chromium.launch()
    for size in (192, 512):
        page = b.new_page(viewport={"width": size, "height": size})
        page.set_content(f"<style>body{{margin:0}}svg{{width:{size}px;height:{size}px;display:block}}</style>{svg}")
        page.screenshot(path=str(root / f"public/icons/icon-{size}.png"))
    b.close()
