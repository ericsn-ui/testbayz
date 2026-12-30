<div align="center">

<img src="./assets/readme-banner.jpg" alt="Testbayz — Check your gear before the call. 11 browser hardware tests. Zero installs. Local-only privacy." width="100%" />

<br />
<br />

# Testbayz

**Fast, private browser hardware diagnostics — zero installs, zero accounts, local-only privacy.**

<p>
  <a href="https://github.com/ericsn-ui/testbayz"><img src="https://img.shields.io/badge/Hardware_Tests-11-0FD3C5?style=for-the-badge&logoColor=0E0E0E" alt="11 Hardware Tests" /></a>
  <a href="https://github.com/ericsn-ui/testbayz"><img src="https://img.shields.io/badge/Static_SEO_Pages-27-1E1E1E?style=for-the-badge&labelColor=0D2B2F" alt="27 Static SEO Pages" /></a>
  <a href="https://github.com/ericsn-ui/testbayz"><img src="https://img.shields.io/badge/Offline_PWA-Ready-1F7A4D?style=for-the-badge" alt="Offline PWA Ready" /></a>
  <a href="https://github.com/sponsors/ericsn-ui"><img src="https://img.shields.io/badge/Sponsor-GitHub_Sponsors-0FD3C5?style=for-the-badge&logo=githubsponsors&logoColor=0E0E0E" alt="Sponsor on GitHub" /></a>
</p>

<p>
  <a href="#hardware-diagnostic-tests">11 Tests</a> &nbsp;·&nbsp;
  <a href="#guided-workflows--reports">Workflows</a> &nbsp;·&nbsp;
  <a href="#run-locally">Run Locally</a> &nbsp;·&nbsp;
  <a href="#seo--multi-page-build">SEO Build</a> &nbsp;·&nbsp;
  <a href="#privacy-architecture">Privacy</a> &nbsp;·&nbsp;
  <a href="#support-share--donate">Support &amp; Donate</a>
</p>

</div>

---

## Why Testbayz?

| Principle | How Testbayz delivers it |
| :--- | :--- |
| **Zero Friction** | Runs directly in Chrome, Edge, Safari, or Firefox — no downloads, drivers, or sign-up walls. |
| **Local-Only Media** | Camera video, microphone audio, keystrokes, clicks, and gamepad readings stay strictly inside browser memory. |
| **Offline-Ready** | Service Worker (`sw.js`) caches the full app shell after the first visit so every hardware test works without Wi-Fi (except Internet speed). |
| **Search-Ready Static Site** | Ships 27 pre-rendered clean-URL HTML pages with canonical tags, Open Graph, Twitter Cards, JSON-LD schemas, `sitemap.xml`, and `robots.txt`. |

---

## Hardware Diagnostic Tests

| Test | Route | What you can check |
| :--- | :--- | :--- |
| **Keyboard** | `/keyboard-test/` | 6 layouts, Windows/Mac labels, stuck-key alerts, and 5 Web Audio mechanical & typewriter sound packs (`classic-mechanical`, `cream-thock`, `soft-linear`, `tactile-click`, `vintage-typewriter`) with volume & preview. |
| **Mouse** | `/mouse-test/` | Left, middle, right, and side buttons, scroll wheel direction, 50 ms double-click switch bounce detection, and cinematic click-pulse/scroll-wave feedback. |
| **Microphone** | `/mic-test/` | Live oscilloscope waveform, input meter, noise/level/distortion check, 4 read-aloud voice scripts, custom recording durations (seconds or minutes), playback, and local download. |
| **Speakers** | `/speaker-test/` | Interactive line-art stereo studio monitor layout, L/R/Both direct playback, blind left-and-right channel check, pitch/volume controls, and keyboard shortcuts (`L`, `B`, `R`, `Esc`). |
| **Webcam** | `/webcam-test/` | Live preview, resolution & FPS readout, Single vs. side-by-side Mirror compare, `0°`/`90°`/`180°`/`270°` rotation, `1×`–`2×` zoom, vertical flip, framing grid, camera switcher, and PNG snapshot export. |
| **Dead Pixels** | `/dead-pixel-test/` | Full-screen solid colors, gradients, uniformity & backlight bleed checks with on-screen fault marking. |
| **Touchscreen** | `/touchscreen-test/` | Edge-to-edge full-screen drag sweep to catch dead touch zones plus live multi-touch finger counter. |
| **Gamepad** | `/gamepad-test/` | Auto-detecting live line-art SVG controller layouts (`Xbox`, `PlayStation DualSense/DualShock`, `Nintendo Switch Pro`, `Generic/MFi`), OS detection, stick drift check, analog trigger fill, and rumble test. |
| **Tone Generator** | `/tone-generator/` | Precision Web Audio oscillator (`sine`, `square`, `triangle`, `sawtooth`) from `20 Hz` to `20 kHz`. |
| **Screen Info** | `/screen-info/` | Physical/scaled resolution, device pixel ratio, viewport size, color depth, and estimated refresh rate. |
| **Internet Speed** | `/internet-speed-test/` | Smooth damped logarithmic speedometer & live quadratic Bézier throughput wave (`Meter + Wave`, `Meter`, or `Wave`) measuring download, upload, ping, jitter, and loaded ping via Cloudflare (`speed.cloudflare.com`). |

---

## Guided Workflows & Reports

| Workflow | Route | Best for |
| :--- | :--- | :--- |
| **Video Call Check** | `/call-check/` | Verifying camera, microphone, and speakers together on one screen two minutes before a Zoom, Meet, or Teams call. |
| **Guided Device Check** | `/guided-check/` | Stepping through `Video call`, `Work desk`, or `All` presets with pass/fail verdicts and notes. |
| **Buying Used Check** | `/used-device-check/` | Inspecting second-hand phones, laptops, monitors, or controllers (Activation Lock, IMEI, battery, ports, body + browser tests). |
| **Diagnostic Report** | `/report/` | Printing to PDF, exporting square (`1:1`) or story (`9:16`) PNG summary cards, or copying a client-side `#r=...` report link. |
| **Troubleshooting Guides** | `/guides/` | 6 step-by-step fix guides for silent mics, black webcams, missing audio, dead keys, double-clicking mice, and choppy video calls. |

---

## Run Locally

No build step or `npm install` is needed. Serve the repository root with any static HTTP server:

```bash
git clone https://github.com/ericsn-ui/testbayz.git
cd testbayz
python3 -m http.server 8123
```

Open **[http://127.0.0.1:8123/](http://127.0.0.1:8123/)** in your browser.

---

## SEO & Multi-Page Build

Canonical URLs, Open Graph tags, `sitemap.xml`, and `robots.txt` default to `https://testbayz.app`. Regenerate all **27 static HTML pages** for your own domain (Node.js 18+):

```bash
SITE_URL=https://yourdomain.com node scripts/build-pages.mjs
```

<details>
<summary><strong>View Project Structure</strong></summary>

```text
testbayz/
├── index.html                    # Home page
├── assets/
│   └── readme-banner.jpg         # Widescreen README hero showcase
├── css/                          # Modular stylesheets (Oscilloscope Cyan #0FD3C5 + Deep Teal #0D2B2F)
├── js/
│   ├── main.js                   # Entry point, router, Service Worker registration
│   ├── content.js                # Copy, SEO metadata, FAQs, guides, support links, slugs
│   ├── tools.js                  # Tool registry, presets, buying-used checks
│   ├── state.js                  # Local storage state & lifecycle helpers
│   ├── footer.js                 # Interactive dotted TESTBAYZ canvas wordmark
│   ├── pages/                    # Home, tool wrapper, guided/report, call, used, info & support
│   └── tests/                    # All 11 test modules + keyboard-sounds.js + gamepad-svg.js
├── fonts/                        # Self-hosted Michroma & Outfit WOFF2 (SIL OFL)
├── sounds/                       # 5 mechanical & typewriter audio sample packs
├── scripts/
│   └── build-pages.mjs           # Generates all 27 SEO HTML pages, sitemap.xml, and robots.txt
├── <route>/index.html            # Pre-built static pages for every test, workflow, guide & support
├── manifest.webmanifest          # PWA manifest
├── sw.js                         # Offline Service Worker
├── og-image.png / og-image.svg   # Social share artwork (1200×630)
├── sitemap.xml                   # XML sitemap (26 indexable URLs)
└── robots.txt                    # Crawler directives
```

</details>

---

## Privacy Architecture

- **Hardware feeds stay local:** Camera video, microphone audio, key presses, mouse events, touch traces, and gamepad axes never leave your browser.
- **One-click storage wipe:** Saved verdicts, history, notes, and layouts stay in `localStorage` only and can be cleared anytime from `/privacy/`, `/`, or `/report/`.
- **Single external diagnostic:** Outbound network traffic occurs only when you start the Internet Speed Test (`speed.cloudflare.com`).
- **Hash-only shared links:** Shared report links store data inside the URL `#r=...` fragment, which browsers never send to web servers.

---

## Support, Share & Donate

Testbayz is completely free, open source, and built without ads, paywalls, or tracking scripts.

<div align="center">

| Support & Feedback | Share Testbayz | Donate & Sponsor |
| :---: | :---: | :---: |
| Found a hardware bug or want a new keyboard/controller layout?<br /><br />[**Open a GitHub Issue →**](https://github.com/ericsn-ui/testbayz/issues) | Help a teammate before a call or a friend buying a used laptop.<br /><br />[**Share Repo Link →**](https://github.com/ericsn-ui/testbayz) | Keep Testbayz fast, independent, and 100% ad-free.<br /><br />[**Sponsor on GitHub →**](https://github.com/sponsors/ericsn-ui) |

</div>
