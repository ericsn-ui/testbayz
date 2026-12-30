# Testbayz

Browser-based hardware diagnostics for keyboards, mice, microphones, speakers, webcams, displays, touchscreens, game controllers, and internet connections — built with vanilla HTML, CSS, and ES modules with zero installs, zero accounts, and local-only privacy.

![Testbayz banner](./og-image.png)

## Features

### 11 Hardware Diagnostic Tests
- **Keyboard test (`/keyboard-test/`)** — 6 keyboard layouts, Windows/Mac labels, stuck-key detection, and 5 mechanical/typewriter Web Audio keystroke sound packs (`classic-mechanical`, `cream-thock`, `soft-linear`, `tactile-click`, `vintage-typewriter`) with volume control and preview.
- **Mouse test (`/mouse-test/`)** — Left, middle, right, and side button tracking, scroll wheel detection, 50 ms double-click switch bounce warnings, and cinematic click-pulse/scroll-wave feedback.
- **Microphone test (`/mic-test/`)** — Live waveform and input meter, noise/level/distortion check, 4 read-aloud voice-testing paragraphs, customizable recording durations (5 s presets up to custom seconds/minutes), playback, and local download.
- **Speaker test (`/speaker-test/`)** — Interactive line-art stereo monitor layout, direct L/R/Both playback, blind left-and-right channel verification, pitch/volume sliders, and keyboard shortcuts (`L`, `B`, `R`, `Esc`).
- **Webcam test (`/webcam-test/`)** — Live camera preview, resolution and FPS readout, single vs. side-by-side mirror comparison, `0°`/`90°`/`180°`/`270°` rotation, `1×`–`2×` zoom, vertical flip, framing grid, camera switcher, and PNG snapshot export.
- **Dead pixel test (`/dead-pixel-test/`)** — Full-screen solid colors, gradients, and uniformity checks with fault marking.
- **Touchscreen test (`/touchscreen-test/`)** — Edge-to-edge full-screen grid sweep and multi-touch finger counter.
- **Gamepad test (`/gamepad-test/`)** — Auto-detecting live line-art SVG controller layouts (`Xbox`, `PlayStation DualSense/DualShock`, `Nintendo Switch Pro`, `Generic/MFi`), OS detection, stick drift check, analog trigger fill, and rumble test.
- **Tone generator (`/tone-generator/`)** — Sine, square, triangle, and sawtooth oscillator from 20 Hz to 20 kHz.
- **Screen info (`/screen-info/`)** — Physical/scaled resolution, device pixel ratio, viewport size, color depth, and estimated refresh rate.
- **Internet speed test (`/internet-speed-test/`)** — Damped logarithmic speedometer and live quadratic Bézier throughput wave (`Meter + Wave`, `Meter`, or `Wave`) measuring download, upload, ping, jitter, and loaded ping via Cloudflare (`speed.cloudflare.com`).

### Guided Workflows & Reporting
- **Video Call Check (`/call-check/`)** — Test camera, microphone, and speakers together on one screen before a call.
- **Guided Device Check (`/guided-check/`)** — Step through presets (`Video call`, `Work desk`, or `All`) with per-test pass/fail tracking.
- **Buying Used Check (`/used-device-check/`)** — Physical inspection checklist (Activation Lock, IMEI, battery, ports, body) combined with browser diagnostics for phones, laptops, monitors, and controllers.
- **Shareable Reports (`/report/`)** — Review verdicts and notes, print to PDF, export square/story summary PNG cards, or copy a client-side `#r=...` report link.

### Multi-Page Architecture, SEO & Offline Support
- **27 static HTML pages** generated cleanly across tests, workflows, troubleshooting guides (`/guides/`), FAQ (`/faq/`), About (`/about/`), Privacy (`/privacy/`), and Support (`/support/`).
- **Complete SEO metadata** on every page: canonical URLs, Open Graph and Twitter Cards, pre-rendered semantic fallback HTML, JSON-LD structured data (`WebSite`, `WebApplication`, `AboutPage`, `CollectionPage`, `ItemList`, `HowTo`, `FAQPage`, `BreadcrumbList`), `sitemap.xml`, and `robots.txt`.
- **Offline-capable PWA** via `sw.js` and `manifest.webmanifest` (all tests work offline after first visit except the internet speed test).
- **Oscilloscope Cyan theme** — `#0FD3C5` accent and `#0D2B2F` deep teal core over `#D6DEDE` fog and `#1E1E1E` instrument stages, paired with self-hosted `Michroma` and `Outfit` fonts (SIL Open Font License).

## Project Structure

```text
testbayz/
├── index.html                  # Home page
├── css/                        # Modular stylesheets (base, layout, home, tests, keyboard, report, call-used, content-footer, fonts)
├── js/
│   ├── main.js                 # Entry point, router, Service Worker registration
│   ├── content.js              # Copy, SEO metadata, FAQs, guides, support links, slugs
│   ├── tools.js                # Tool registry, presets, buying-used checks
│   ├── state.js                # Local storage state and lifecycle helpers
│   ├── footer.js               # Interactive dotted TESTBAYZ canvas wordmark
│   ├── pages/                  # Home, tool wrapper, guided/report, call, used, info & support pages
│   └── tests/                  # All 11 test modules + keyboard-sounds.js + gamepad-svg.js
├── fonts/                      # Self-hosted Michroma & Outfit WOFF2 fonts
├── sounds/                     # 5 mechanical/typewriter audio sample packs
├── scripts/
│   └── build-pages.mjs         # Generates all 27 SEO HTML pages, sitemap.xml, and robots.txt
├── <route>/index.html          # Pre-built static pages for every test, workflow, guide & support page
├── manifest.webmanifest        # PWA manifest
├── sw.js                       # Offline Service Worker
├── og-image.svg / og-image.png # Social preview artwork (1200×630)
├── sitemap.xml                 # XML sitemap (26 indexable URLs)
└── robots.txt                  # Crawler directives
```

## Run Locally

No build step or package installation is required to preview the site. Serve the project root with any static HTTP server:

```bash
python3 -m http.server 8123
```

Then open [http://127.0.0.1:8123/](http://127.0.0.1:8123/).

## Rebuild Static Pages & SEO for Your Domain

Canonical URLs, Open Graph tags, `sitemap.xml`, and `robots.txt` default to `https://testbayz.app`. To regenerate all 27 pages for your own domain (requires Node.js 18+):

```bash
SITE_URL=https://yourdomain.com node scripts/build-pages.mjs
```

## Privacy

Camera previews, microphone recordings, keyboard presses, mouse clicks, touch inputs, and controller readings stay strictly in local browser memory. Verdicts, notes, and layout preferences are stored only in `localStorage` and can be wiped in one click from `/privacy/`, `/`, or `/report/`. Outbound network traffic occurs only when you start the Internet Speed Test (`speed.cloudflare.com`).

## Support, Share & Donate

Testbayz is completely free, open source, and built without ads, paywalls, or tracking scripts.

- **Donate / Sponsor:** [Sponsor on GitHub](https://github.com/sponsors/ericsn-ui) to support zero-ad hosting, new hardware diagnostics, and cross-browser maintenance.
- **Share Testbayz:** Send [https://github.com/ericsn-ui/testbayz](https://github.com/ericsn-ui/testbayz) (or use the one-click **Share** & **Copy link** buttons on `/support/` and the home page) to teammates before calls or friends inspecting used hardware.
- **Need help or found a bug?** Check `/guides/` or open an issue at [github.com/ericsn-ui/testbayz/issues](https://github.com/ericsn-ui/testbayz/issues).
