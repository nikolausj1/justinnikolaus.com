#!/usr/bin/env python3
"""Build the 1200x630 link preview image for /apps (site/apps/og-v2.jpg).

Run from anywhere:  python3 tools/apps-og/build.py
Needs Google Chrome (headless render) and sips (macOS).

Edit ROWS when the lineup changes. Icons come from site/apps/icons/, so only apps with an icon appear.

Messages and other apps cache a preview by its image URL, and the site caches images for a week. If the
image changes after it has shipped, bump NAME (og-v3.jpg), delete the old file and update the og:image
tag in site/apps/index.html.
"""
import pathlib, subprocess, sys, tempfile

REPO = pathlib.Path(__file__).resolve().parents[2]
SITE = REPO / "site"
NAME = "og-v2.jpg"
OUT = SITE / "apps" / (sys.argv[1] if len(sys.argv) > 1 else NAME)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ICONS = SITE / "apps" / "icons"

# Honeycomb of 3, 4 and 3.
ROWS = [
    ["pitch-minutes", "mosaic", "math-ninja"],
    ["addition-adventure", "patio-finder", "foresome", "zenith"],
    ["wine-cellar", "wizard-scorekeeper", "multiplication-odyssey"],
]

missing = [f"{n}.webp" for row in ROWS for n in row if not (ICONS / f"{n}.webp").exists()]
if missing:
    sys.exit("Missing icons: " + ", ".join(missing))

icons = "".join('<div class="row">' + "".join(f'<img src="file://{ICONS}/{n}.webp">' for n in row) + "</div>" for row in ROWS)
html = f"""<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:"Archivo Black";src:url("file://{SITE}/games/archivo-black-latin.woff2") format("woff2")}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body{{width:1200px;height:630px;overflow:hidden}}
body{{position:relative;background:#0b1020;color:#eef2ff;font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;-webkit-font-smoothing:antialiased}}
.bg{{position:absolute;inset:0;background:radial-gradient(ellipse 1000px 760px at 6% -5%,#1b4a66 0%,transparent 68%),radial-gradient(ellipse 760px 640px at 102% 80%,#45234f 0%,transparent 70%)}}
.left{{position:absolute;left:76px;top:0;bottom:0;width:450px;display:flex;flex-direction:column;justify-content:center}}
.s{{font-size:54px;line-height:1.14;font-weight:700;letter-spacing:-.022em;color:#c3cde8}}
.s b{{color:#fff;font-weight:800}}
.icons{{position:absolute;right:70px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:24px}}
.row{{display:flex;justify-content:center;gap:24px}}
.row img{{display:block;width:130px;height:130px;border-radius:22.5%;box-shadow:0 0 0 1.5px #ffffff30,0 18px 36px #02040c99}}
</style><div class="bg"></div>
<div class="left"><p class="s">Apps, games,<br>and websites by<br><b>Justin Nikolaus</b></p></div>
<div class="icons">{icons}</div>"""

with tempfile.TemporaryDirectory() as tmp:
    page, shot = pathlib.Path(tmp, "og.html"), pathlib.Path(tmp, "og@2x.png")
    page.write_text(html)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--allow-file-access-from-files",
                    "--force-device-scale-factor=2", "--window-size=1200,630", "--virtual-time-budget=6000",
                    f"--screenshot={shot}", f"file://{page}"], check=True, capture_output=True)
    subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "90", "-z", "630", "1200", str(shot), "--out", str(OUT)],
                   check=True, capture_output=True)
print(f"wrote {OUT.relative_to(REPO)} ({OUT.stat().st_size} bytes)")
