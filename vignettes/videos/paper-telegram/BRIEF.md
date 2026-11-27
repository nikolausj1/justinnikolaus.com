---
workflow: general-video
flow: automation
storyboard: no
message: "A note typed on the web arrives on paper"
destination: website-card
aspect: 1200x800
language: en
length: 9.87s
angle: product-vignette
---

## Intent

The physical printer opens the gallery loop. The web composer follows as the sender types a message. Finish with the original printing GIF from the Paper Telegram web app.

## Assets

- assets/paper-web-2400.mp4: Playwright on papertelegram.com, Vinny picked, Dad, then "I love you two!" typed at a human pace. The form was never submitted. The archived capture is available at `~/_Developer/JustinNikolaus.com/vignettes/videos/paper-telegram/assets/paper-web-2400.mp4`. Copy it into this project’s assets directory when using a fresh worktree.
- assets/printer-cutout.webp is the product photo from Paper Telegram's web app, converted from public/printer-cutout.png.

- The site includes the original `print-clip.gif` from `~/_Developer/Paper Telegram/papertelegram.com/public/` as `site/new/assets/paper-telegram-printing.gif`. Decode that GIF to a seekable local clip before rendering:

  ```sh
  ffmpeg -v error -y -ignore_loop 1 -i ../../../site/new/assets/paper-telegram-printing.gif -vf 'fps=30,format=yuv420p' -an -c:v libx264 -crf 15 -movflags +faststart assets/printing-from-gif.mp4
  ```

## Customizations

- Justin 2026-11-08: use the existing composer capture. The November 27 sequence ends with the project’s original printing GIF.
- No text of any kind in the video. Captions live in the site HTML. Poster is the first frame.

## Notes

- Render with `tools/render.sh paper-telegram` from `vignettes/`. No em dashes anywhere.
