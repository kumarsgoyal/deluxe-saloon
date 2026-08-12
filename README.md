# Deluxe Saloon

> A nostalgic 90s Bollywood radio that plays at Indian barber shops.

Inspired by [saloon.wtf](https://saloon.wtf/) — a single-page ambient music experience built with plain HTML, CSS, and JavaScript. No frameworks, no build step.

---

## Features

- **13-track curated playlist** of 90s Bollywood classics — Kumar Sanu, Alka Yagnik, Sadhana Sargam, Divya Bharti and more
- **Custom player** — play/pause, prev/next, seek bar, volume slider with speaker icon toggle
- **Spinning vinyl disc** with album art while playing
- **Live IST clock** with blinking colon
- **Fake online counter** that fluctuates realistically (because everyone's always here)
- **Day / Night toggle** with smooth crossfade between two barber shop scenes
- **Rain effect** — 200 canvas-animated raindrops
- **Keyboard shortcuts** — `Space`/`K` play/pause, `N`/`P` next/prev, `←`/`→` seek 10s
- Fully **mobile responsive** with touch seek and volume support
- Links to **Spotify** and **YouTube Music** playlists

---

## Tech Stack

| Layer  | Choice |
|--------|--------|
| Markup | HTML5  |
| Style  | CSS3 (no framework) |
| Logic  | Vanilla JS (ES2020) |
| Audio  | YouTube IFrame API |
| Host   | GitHub Pages |

---

## Run Locally

No build step needed — just open the file.

```bash
git clone https://github.com/kumarsgoyal/deluxe-saloon.git
cd deluxe-saloon
open index.html        # macOS
# or
xdg-open index.html    # Linux
```

Or use any static file server:

```bash
npx serve .
```

---

## Deploy to GitHub Pages

1. Push to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, root `/`
4. Your site will be live at `https://kumarsgoyal.github.io/deluxe-saloon`

---

## Credits

- Inspired by [saloon.wtf](https://saloon.wtf/) — the original desi barber shop radio
- Album art sourced from saloon.wtf covers with YouTube thumbnail fallback
- Background illustrations via AI generation

---

## License

[MIT](LICENSE)
