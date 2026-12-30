/* Site content, metadata, FAQs, guides and URL slugs */

export const CONTENT = {
  "home": {
    "title": "Online Keyboard, Mic and Webcam Test | Testbayz",
    "description": "Test your keyboard, mouse, mic, speakers, webcam, screen and internet speed in your browser. Nothing to install and no account.",
    "faq": [
      [
        "Do I need to install anything or sign up?",
        "No. Each test runs in your web browser, and there is no account."
      ],
      [
        "Is my camera or microphone data uploaded?",
        "No. Camera video and microphone audio stay in your browser. The speed test sends random test data when you press Start, and the privacy page explains any visit statistics."
      ],
      [
        "Which browser should I use?",
        "Testbayz was built and tested in a Chromium browser, so Chrome or Edge is the safest choice. Other browsers may be missing features such as controller rumble."
      ],
      [
        "Where are my results saved?",
        "In this browser on this device, with the last ten results of each test so you can compare. Choose Clear my results and history on the home page to remove them."
      ],
      [
        "Does it work offline?",
        "After one visit, the tests open without a connection. The internet speed test always needs one."
      ]
    ]
  },
  "used": {
    "faq": [
      [
        "Do I open this on my device or the one I am buying?",
        "For a phone, tablet or laptop, open it on the one you are buying. For a monitor or controller, connect it to your own device."
      ],
      [
        "What is an account lock?",
        "Phones can stay tied to the last owner’s account even after a reset. Apple calls this Activation Lock, and Android has a similar protection linked to the Google Account. Ask the seller to remove their account before you pay."
      ],
      [
        "Can this tell me if a phone is stolen?",
        "No. Compare the IMEI with the box or receipt, and ask your network or local regulator whether the phone is blocked."
      ],
      [
        "What can’t this check find?",
        "Water damage, past repairs and battery wear can be hidden from a browser. Ask the seller about them, and ask whether you can return it."
      ],
      [
        "Will my results stay on the seller’s device?",
        "They are saved in that browser until you clear them. Send yourself the report, then choose Clear results from this device at the bottom of the report."
      ]
    ],
    "sources": [
      [
        "Apple: if you want to buy a preowned iPhone",
        "https://support.apple.com/104999"
      ],
      [
        "Apple: Activation Lock for iPhone and iPad",
        "https://support.apple.com/me-en/108794"
      ],
      [
        "Google: Android device protection",
        "https://support.google.com/android/answer/9459346"
      ]
    ]
  },
  "tools": {
    "keyboard": {
      "slug": "keyboard-test",
      "title": "Keyboard Test Online: Check Every Key | Testbayz",
      "description": "Press each key and watch it light up. Six layouts, Windows or Mac labels, and help finding dead or stuck keys.",
      "h1": "Keyboard test",
      "faq": [
        [
          "How do I know if a key is broken?",
          "A working key lights up while you press it and turns white when you let go. If it never lights up, try another port or computer to see whether the fault follows the keyboard."
        ],
        [
          "Why does my Fn key not light up?",
          "The keyboard handles Fn itself, so the browser never receives it. Some media and system keys behave the same way."
        ],
        [
          "Can I test a Mac keyboard?",
          "Yes. Choose Mac under the layout options to see Command, Option and Control labels."
        ]
      ]
    },
    "mouse": {
      "slug": "mouse-test",
      "title": "Mouse Test: Buttons, Scroll and Double-Click | Testbayz",
      "description": "Check left, middle, right and side buttons, the scroll wheel and unwanted double-clicks in your browser.",
      "h1": "Mouse test",
      "faq": [
        [
          "How can I tell if my mouse double-clicks by itself?",
          "Click slowly in the box. If one press counts twice within 50 ms, Testbayz warns you, and a second time points to a worn switch."
        ],
        [
          "Does it work with a trackpad?",
          "Yes, for clicks and scrolling. Middle, back and forward need hardware that has those buttons."
        ],
        [
          "Why does my Back button not register?",
          "Mouse software can reassign side buttons, or your system may use them before the browser does."
        ]
      ]
    },
    "mic": {
      "slug": "mic-test",
      "title": "Mic Test Online: Check Your Microphone | Testbayz",
      "description": "See your microphone level, record five seconds and play it back. Audio stays on your device.",
      "h1": "Microphone test",
      "faq": [
        [
          "Is my voice uploaded?",
          "No. The level meter and recording stay in your browser, and the recording is discarded when you leave the page."
        ],
        [
          "Why is my microphone not detected?",
          "Check the browser permission, the selected input, your system privacy settings and any mute switch."
        ],
        [
          "Can I hear how I sound?",
          "Yes. Start the microphone, record five seconds, then press play."
        ]
      ]
    },
    "speaker": {
      "slug": "speaker-test",
      "title": "Speaker Test: Left and Right Channels | Testbayz",
      "description": "Check speakers and headphones for a silent side, swapped sides or mono sound with a quick left and right test.",
      "h1": "Speaker test",
      "faq": [
        [
          "How do I check left and right?",
          "Start the left and right check. Two tones play in a random order, you say where you heard each, and Testbayz tells you if a side is silent or swapped."
        ],
        [
          "Why do both sides play the same sound?",
          "Mono audio may be turned on in your system, or your device may mix both channels into one speaker."
        ],
        [
          "What volume should I use?",
          "Start low and raise it slowly. Every tone stops by itself."
        ]
      ]
    },
    "webcam": {
      "slug": "webcam-test",
      "title": "Webcam Test: Preview Your Camera Online | Testbayz",
      "description": "Preview your camera, check resolution and frame rate, and save a snapshot. Video stays on your device.",
      "h1": "Webcam test",
      "faq": [
        [
          "Is my video recorded or uploaded?",
          "No. The preview stays on your device. A picture is saved only when you choose Save snapshot."
        ],
        [
          "Why is my camera picture black?",
          "Another app may be using the camera, the lens cover may be closed, or permission may be blocked."
        ],
        [
          "What does the resolution tell me?",
          "It is the size of the picture your browser received, which can be smaller than the most your camera supports."
        ]
      ]
    },
    "pixel": {
      "slug": "dead-pixel-test",
      "title": "Dead Pixel Test: Check Your Screen | Testbayz",
      "description": "Find dead or stuck pixels, backlight glow, banding and uneven patches with full-screen tests. Mark each fault you find.",
      "h1": "Dead pixel test",
      "faq": [
        [
          "What is the difference between a dead and a stuck pixel?",
          "A dead pixel usually stays black. A stuck pixel keeps showing one color when the screen around it changes."
        ],
        [
          "How do I spot one?",
          "Go through each color full screen and look closely for a dot that does not match."
        ],
        [
          "What is backlight glow?",
          "Light leaking around the edges of an LCD screen, easiest to see on black in a dim room. A little is normal, while bright patches may be a fault."
        ],
        [
          "Can this test repair a pixel?",
          "No. It only helps you find one. Check your warranty terms if you do."
        ]
      ]
    },
    "touch": {
      "slug": "touchscreen-test",
      "title": "Touchscreen Test: Find Unresponsive Spots | Testbayz",
      "description": "Test your whole touchscreen, edge to edge, for areas that ignore touch, and check how many fingers register.",
      "h1": "Touchscreen test",
      "faq": [
        [
          "How do I test my touchscreen?",
          "Start the full-screen test and drag your finger slowly over every square. Squares turn cyan as they register, and Testbayz shows any it missed."
        ],
        [
          "Why were some squares skipped?",
          "A fast drag can jump over squares. Run the test again slowly. If the same squares are missed twice, that area is probably faulty."
        ],
        [
          "Can I try it without a touchscreen?",
          "Yes, you can drag with a mouse, but that does not test a screen for touch."
        ]
      ]
    },
    "gamepad": {
      "slug": "gamepad-test",
      "title": "Gamepad Tester: Buttons, Sticks and Rumble | Testbayz",
      "description": "Check your controller for stick drift in three seconds, then test every button and rumble in your browser.",
      "h1": "Gamepad test",
      "faq": [
        [
          "Why is my controller not showing?",
          "Connect it, then press any button. Browsers hide controllers until you do."
        ],
        [
          "What is stick drift?",
          "It is when a stick reports movement while you are not touching it. The drift check measures how far each stick rests from center."
        ],
        [
          "Why does my controller show numbers instead of button names?",
          "Names appear when the browser recognizes the controller layout. Otherwise Testbayz numbers the buttons in the order the browser reports them."
        ]
      ]
    },
    "tone": {
      "slug": "tone-generator",
      "title": "Online Tone Generator: 20 Hz to 20 kHz | Testbayz",
      "description": "Play sine, square, triangle or sawtooth tones at any pitch from 20 Hz to 20 kHz.",
      "h1": "Online tone generator",
      "faq": [
        [
          "What can I use a tone generator for?",
          "Finding rattles, comparing speakers and checking which pitches your setup can play."
        ],
        [
          "Why can I not hear very high or low tones?",
          "Small speakers cannot reproduce every pitch, and hearing range differs from person to person."
        ],
        [
          "Is it safe at high volume?",
          "Start quietly. Loud tones can damage hearing and speakers, even when a high pitch does not seem loud."
        ]
      ]
    },
    "screen": {
      "slug": "screen-info",
      "title": "Screen Resolution and Refresh Rate Checker | Testbayz",
      "description": "See your screen resolution, pixel ratio, window size, color depth and estimated refresh rate.",
      "h1": "Screen resolution and refresh rate",
      "faq": [
        [
          "What is the difference between screen size and scaled size?",
          "Scaled size is what your system lays pages out in. Screen size multiplies it by the pixel ratio to estimate physical pixels."
        ],
        [
          "How is the refresh rate measured?",
          "By timing how often the browser draws a new frame. Power saving can lower the reading."
        ],
        [
          "Why does it differ from my screen’s specifications?",
          "Browser zoom and system scaling change these values. Set zoom to 100% and check again."
        ]
      ]
    },
    "speed": {
      "slug": "internet-speed-test",
      "title": "Internet Speed and Ping Test | Testbayz",
      "description": "Measure download, upload, ping and jitter, and find out if your connection can handle HD group video calls.",
      "h1": "Internet speed test",
      "faq": [
        [
          "How is speed measured?",
          "Testbayz times downloads and uploads of test data to Cloudflare’s speed test server. Ping is the time a very small request takes to go there and back."
        ],
        [
          "What is ping while busy?",
          "The delay while your line is full. If it climbs a lot, calls can break up when someone else is downloading."
        ],
        [
          "How much data does it use?",
          "Up to about 55 MB each run, less on slow connections. Take care on a capped mobile plan."
        ],
        [
          "Why is the result different from other speed tests?",
          "Tests use different servers and methods. This one uses a single connection, so very fast lines may read lower. Wi-Fi and other devices also affect it."
        ]
      ]
    }
  },
  "pages": {
    "used": {
      "slug": "used-device-check",
      "title": "Used Phone and Laptop Check Before You Buy | Testbayz",
      "description": "Buying second-hand? Check a used phone, laptop, monitor or controller before you pay, then keep a report of every fault."
    },
    "faq": {
      "slug": "faq",
      "title": "FAQ: Testing Your Devices Online | Testbayz",
      "description": "Answers about privacy, browsers, saved results and each Testbayz device test."
    },
    "about": {
      "slug": "about",
      "title": "About Testbayz: Free Browser Hardware & Device Diagnostics",
      "description": "Learn how Testbayz tests keyboards, microphones, webcams, speakers, screens, gamepads and internet speed directly in your browser with zero installs and local-only privacy."
    },
    "privacy": {
      "slug": "privacy",
      "title": "Privacy Policy: Local-Only Device Testing | Testbayz",
      "description": "See exactly what stays on your device and what leaves it on Testbayz. Camera video, microphone audio and key presses never leave your browser."
    },
    "support": {
      "slug": "support",
      "title": "Support, Share & Donate | Testbayz",
      "description": "Support Testbayz: share free browser hardware tests with friends and teams, report bugs on GitHub, or sponsor ongoing development."
    },
    "run": {
      "slug": "guided-check",
      "title": "Guided Device Check | Testbayz",
      "description": "Step through your camera, mic, speakers and more before a call."
    },
    "report": {
      "slug": "report",
      "title": "Your Device Check Report | Testbayz",
      "description": "Review and share your device test results."
    },
    "guides": {
      "slug": "guides",
      "title": "Device Troubleshooting Guides: Fix Mic, Camera & Hardware Issues | Testbayz",
      "description": "Step-by-step troubleshooting guides to fix silent microphones, black webcams, missing audio, stuck keyboard keys, double-clicking mice and choppy video calls."
    },
    "call": {
      "slug": "call-check",
      "title": "Video Call Check: Camera, Mic, Speakers | Testbayz",
      "description": "Check your camera, microphone and speakers on one screen before a video call. Nothing to install and nothing uploaded."
    }
  },
  "guidesFaq": [
    [
      "Should I test my hardware before changing system settings?",
      "Yes. Running a quick browser test first isolates whether the fault is inside your hardware, operating system permissions, or a single call app like Zoom, Google Meet or Microsoft Teams."
    ],
    [
      "Do these guides work on both Windows 11 and macOS?",
      "Yes. Each troubleshooting guide lists concrete steps for Windows 11, macOS System Settings and Chromium browser permissions, plus links to official Microsoft, Apple and Google documentation."
    ],
    [
      "How can I share proof of a hardware fault with IT support or a seller?",
      "Run the matching test or a Guided check, mark each result with an optional note, then open Your report to print a PDF or copy a self-contained report link."
    ]
  ],
  "about": {
    "h1": "About Testbayz",
    "intro": "Fast, private hardware diagnostics that run straight in your browser. Check keyboards, microphones, webcams, speakers, displays, controllers and internet stability in seconds with nothing to install.",
    "pillars": [
      {
        "icon": "browser",
        "title": "Browser-native Web APIs",
        "text": "Built directly on standard MediaDevices, Web Audio, Gamepad, Pointer and Fullscreen browser APIs — no drivers, installers or extensions."
      },
      {
        "icon": "suite",
        "title": "11 diagnostic tools in one bay",
        "text": "Test keyboard keys, mouse switches, mic clarity, stereo speakers, webcam framing, dead pixels, multi-touch, stick drift, tones, refresh rate and speed."
      },
      {
        "icon": "report",
        "title": "Guided checks & shareable reports",
        "text": "Run a pre-call check or a buying-used hardware inspection, save notes locally and export a clean pass/fail report for IT support or warranty claims."
      },
      {
        "icon": "offline",
        "title": "Offline-ready after first visit",
        "text": "Once opened, the app shell caches locally so you can test laptops, repair-bench machines and second-hand phones even without Wi-Fi."
      }
    ],
    "sections": [
      {
        "id": "what-it-does",
        "h2": "What Testbayz checks",
        "paragraphs": [
          "Testbayz is a free online hardware diagnostic suite built for quick verification before important moments: joining a video call on Zoom, Google Meet or Microsoft Teams, inspecting a second-hand laptop or smartphone before paying, checking a newly delivered mechanical keyboard or mouse, or diagnosing gamepad stick drift.",
          "Every tool focuses on actionable pass-or-fail evidence rather than cluttered graphs. You can test individual components directly, launch the one-screen Video Call Check, or step through a Guided Check that compiles every result and note into a single printable or linkable report."
        ]
      },
      {
        "id": "how-it-works",
        "h2": "How browser hardware diagnostics work",
        "paragraphs": [
          "Modern web browsers expose direct, permission-gated access to local hardware. Testbayz uses the MediaDevices API for live camera previews and microphone input meters, the Web Audio API for stereo channel isolation and 20 Hz to 20 kHz tone generation, Pointer and Keyboard events for double-click and stuck-key detection, and the Gamepad API for real-time stick drift and rumble checks.",
          "Because every diagnostic executes client-side on your CPU and browser engine, readings respond with low latency and require zero cloud processing. The sole exception is the Internet Speed Test, which exchanges temporary measurement packets with Cloudflare’s global edge network to calculate download, upload, ping, jitter and loaded latency."
        ]
      },
      {
        "id": "who-uses-it",
        "h2": "Built for remote work, IT helpdesks and second-hand buyers",
        "bullets": [
          "Remote workers & presenters: confirm webcam framing, mirror orientation, mic clarity and call bandwidth two minutes before joining a meeting.",
          "Used-device buyers & sellers: follow the Buying Used checklist to catch Activation Lock, dead screen zones, blown speakers or worn mouse switches on the spot.",
          "IT support & repair technicians: ask users to run a guided check and send a hash-encoded diagnostic summary instead of guessing over chat.",
          "Gamers & creators: spot controller stick drift, verify mechanical key switches and acoustic profiles, and inspect monitors for dead pixels or backlight bleed."
        ]
      },
      {
        "id": "honest-limits",
        "h2": "Honest limits: what a browser cannot detect",
        "paragraphs": [
          "A web browser sees only the inputs and outputs exposed by your operating system. Passing every test on Testbayz confirms that your OS and browser can communicate cleanly with your hardware, but it cannot inspect internal battery wear, liquid damage, overheating, BIOS locks or hardware-level Fn keys that never reach the browser.",
          "Testbayz is a diagnostic reference, not a repair utility. When a test points to a consistent hardware fault across two devices or ports, check your warranty coverage or manufacturer support documentation."
        ]
      }
    ],
    "specs": [
      ["Diagnostic tools", "11 interactive tests"],
      ["Workflows", "Call check, Guided check, Buying used"],
      ["Account required", "None"],
      ["Downloads / installs", "None (runs in browser)"],
      ["Recommended browsers", "Chrome, Edge, Safari, Firefox"],
      ["Offline support", "All tests except Internet speed"]
    ],
    "faq": [
      [
        "Is Testbayz completely free to use?",
        "Yes. All 11 hardware tests, troubleshooting guides, guided checklists and shareable diagnostic reports are free with no account, paywall or usage limits."
      ],
      [
        "Does Testbayz work on Windows, Mac, Chromebook, iPhone and Android?",
        "Yes. Testbayz runs on desktop and mobile browsers across Windows 11, macOS, Linux, ChromeOS, Android and iOS. Chromium browsers (Chrome and Edge) support the broadest set of hardware APIs, including controller vibration."
      ],
      [
        "Why does Testbayz not require a download or browser extension?",
        "Modern browsers already include secure, permission-controlled APIs for audio, video, input devices, displays and gamepads. Running directly in the browser eliminates installer risk and works immediately on locked-down work laptops."
      ],
      [
        "Can I trust Testbayz results for warranty or IT support tickets?",
        "Yes. Every test records concrete measurements such as resolution, frame rate, stick drift magnitude, double-click intervals or speed benchmarks. You can print the report to PDF or copy a self-contained report link to attach to a support ticket."
      ]
    ]
  },
  "privacy": {
    "h1": "Privacy policy",
    "intro": "Plain answers on what stays on your device, what leaves it, and how to wipe your local test history in one click. Hardware diagnostics belong on your machine, not on a remote server.",
    "pillars": [
      {
        "icon": "lock",
        "title": "Media stays on your device",
        "text": "Webcam video, microphone recordings, key presses, mouse clicks and controller inputs are processed exclusively inside your browser."
      },
      {
        "icon": "shield",
        "title": "No accounts, ads or trackers",
        "text": "Zero sign-up forms, zero advertising pixels, zero third-party tracking cookies and zero cross-site fingerprinting."
      },
      {
        "icon": "hash",
        "title": "URL-hash report sharing",
        "text": "Shared reports encode results after the # fragment. Browsers never transmit URL fragments to web servers during page loads."
      },
      {
        "icon": "wipe",
        "title": "Instant local storage control",
        "text": "Saved pass/fail marks, notes and layout preferences stay in your browser’s localStorage until you clear them yourself."
      }
    ],
    "matrix": [
      ["Webcam preview & snapshots", "Browser memory only", "No", "Stop camera or close tab"],
      ["Microphone & voice recordings", "Browser memory only", "No", "Discarded on page leave"],
      ["Keyboard, mouse, touch & gamepad", "Browser memory only", "No", "Cleared on refresh"],
      ["Test verdicts, notes & layout", "Browser localStorage", "No", "Use Clear local data button"],
      ["Shared report links (#r=...)", "Inside URL fragment only", "Only when you send the link", "Do not share or strip notes"],
      ["Internet speed test", "Live test session", "Yes — speed.cloudflare.com (IP address)", "Do not run speed test"],
      ["Offline app shell", "Browser Cache Storage", "No", "Clear site data in browser"]
    ],
    "sections": [
      {
        "id": "stays-local",
        "h2": "What stays on your device",
        "paragraphs": [
          "Camera previews, microphone waveforms, voice test recordings, keyboard key presses, mouse click timings, touchscreen traces and gamepad stick readings are handled entirely in local browser memory. None of this hardware data is transmitted to Testbayz servers.",
          "When you save a webcam snapshot or download a microphone test clip, your browser creates the file locally from memory and writes it directly to your Downloads folder."
        ]
      },
      {
        "id": "local-storage",
        "h2": "Local storage and offline cache",
        "paragraphs": [
          "To keep your checklist progress across pages and let you compare the last ten runs of each test, Testbayz saves lightweight JSON entries in your browser’s localStorage (keys: testbay, testbay-meta, testbay-history, testbay-layout, testbay-run and testbay-draft).",
          "A lightweight Service Worker also caches the static HTML, CSS, JavaScript and font files so hardware tests open reliably offline. Neither localStorage nor the offline cache is synced to any remote database, and you can erase your saved results at any time using the Clear local data button on this page or on the home page."
        ]
      },
      {
        "id": "speed-test",
        "h2": "Internet speed test and third-party traffic",
        "paragraphs": [
          "The Internet Speed Test is the only diagnostic that makes outbound network requests to a third party. Only after you press Start speed test does your browser download and upload random measurement payloads with Cloudflare at speed.cloudflare.com.",
          "During that test, Cloudflare receives your IP address and standard network headers to measure latency and throughput. Review Cloudflare’s privacy policy for details on how Cloudflare handles network measurement traffic."
        ],
        "link": ["Read Cloudflare’s privacy policy", "https://www.cloudflare.com/privacypolicy/"]
      },
      {
        "id": "permissions",
        "h2": "Camera and microphone permissions",
        "bullets": [
          "Testbayz never requests camera or microphone access on page load — permission prompts appear only when you explicitly click Start camera or Start microphone.",
          "Hardware streams shut down automatically as soon as you press Stop, switch pages or close the browser tab.",
          "You can revoke site permissions anytime via the lock or tune icon next to the browser address bar in Chrome, Edge, Safari or Firefox."
        ]
      },
      {
        "id": "shared-reports",
        "h2": "Reports you choose to share",
        "paragraphs": [
          "A diagnostic report leaves your device only if you copy the link, print it or send it yourself. Report links pack your pass/fail results and optional notes after the # sign (for example, /report/#r=...), which browsers keep client-side and do not send in HTTP requests to the host server.",
          "Anyone holding that link can decode and read everything inside it, and messaging apps or email clients where you paste the link may preview or store the URL. Review your notes and uncheck device details if you prefer not to include browser or screen specifications."
        ]
      }
    ],
    "faq": [
      [
        "Does Testbayz record or upload my webcam video or microphone audio?",
        "No. Both the webcam preview and microphone tester run strictly inside your browser’s local memory using standard WebRTC MediaDevices APIs. Audio and video streams are never sent to Testbayz or any third party."
      ],
      [
        "Are my keyboard keystrokes logged or sent anywhere?",
        "No. The keyboard test listens to keydown and keyup events locally in your active tab solely to highlight keys on screen and detect stuck switches. Keystrokes are never stored or transmitted."
      ],
      [
        "How do I delete my saved results on a seller’s or shared computer?",
        "Click Clear my local data on this Privacy page, on the home page, or at the bottom of your Report page. That immediately wipes saved verdicts, notes, history and layout preferences from localStorage."
      ],
      [
        "Why does the Internet Speed Test connect to Cloudflare?",
        "Measuring real download, upload, ping and jitter requires exchanging test packets with a fast remote server. Testbayz connects to speed.cloudflare.com only when you explicitly start the speed test."
      ]
    ]
  },
  "support": {
    "h1": "Support, share & donate",
    "intro": "Testbayz is free, open source and runs with zero ads or tracking. Share it with someone before their next call, report a hardware bug, or sponsor ongoing development.",
    "links": {
      "sponsor": "https://github.com/sponsors/ericsn-ui",
      "repo": "https://github.com/ericsn-ui/testbayz",
      "issues": "https://github.com/ericsn-ui/testbayz/issues",
      "site": "https://testbayz.app"
    },
    "funds": [
      "Zero-ad, zero-tracker hosting and fast static delivery",
      "New hardware tests, keyboard layouts and controller SVG maps",
      "Cross-browser compatibility fixes across Chrome, Edge, Safari and Firefox",
      "Open-source maintenance and troubleshooting guides"
    ],
    "faq": [
      [
        "How can I support Testbayz without donating?",
        "Share Testbayz with teammates, IT helpdesks or friends buying a second-hand laptop or phone, or star the repository on GitHub."
      ],
      [
        "Where do GitHub Sponsors donations go?",
        "Sponsorships directly support domain and hosting costs, hardware test maintenance, and building new browser diagnostics while keeping Testbayz 100% free with no ads or paywalls."
      ],
      [
        "How do I report a bug or request a new device test?",
        "Open an issue on the Testbayz GitHub repository with your browser, operating system and which test or hardware layout needs attention."
      ]
    ]
  },
  "guides": {
    "g-mic": {
      "slug": "guides/mic-not-working-on-calls",
      "label": "Mic not working",
      "title": "Why Is My Mic Not Working on Calls? 6 Checks | Testbayz",
      "description": "Fix a silent mic on Zoom, Meet or Teams: mute switches, browser permission, Windows and Mac settings, and the selected input.",
      "h1": "Why is my mic not working on calls?",
      "intro": "Usually the mic is muted, blocked by a permission, or the call app is listening to a different input. Test it outside the call first, so you know whether to fix the device or the app.",
      "tool": "mic",
      "sections": [
        [
          "Check every mute button",
          [
            "Look at the mute switch on your headset or cable, and the mute key on your keyboard.",
            "Unmute inside the call app as well.",
            "On Google Meet, make sure you have not joined in Companion mode, which has no mic or speaker."
          ]
        ],
        [
          "Test the mic outside the call",
          [
            "Open the microphone test, press start and speak.",
            "If the level moves, the mic works. Look at the call app’s settings next.",
            "If it stays flat, keep going down this list."
          ]
        ],
        [
          "Allow the mic in your browser",
          [
            "In Chrome, open Settings, then Privacy and security, then Site settings, then Microphone.",
            "Check that the call site is not in the blocked list.",
            "You can choose the default microphone on the same screen."
          ]
        ],
        [
          "Allow the mic on Windows 11",
          [
            "Open Start, Settings, Privacy & security, Microphone.",
            "Turn on Microphone access and Let apps access your microphone.",
            "For programs you installed yourself, also turn on Let desktop apps access your microphone."
          ]
        ],
        [
          "Allow the mic on a Mac",
          [
            "Open the Apple menu, System Settings, Privacy & Security, Microphone.",
            "Turn on your browser or call app. Restart the app if it asks."
          ]
        ],
        [
          "Pick the right input in the call app",
          [
            "Open the audio settings inside the call and choose the mic you just tested.",
            "A wireless headset that is selected but not in use can look like a broken mic."
          ]
        ]
      ],
      "sources": [
        [
          "Microsoft: turn on app permissions for your microphone",
          "https://support.microsoft.com/en-US/Windows/privacy/turn-on-app-permissions-for-your-microphone-in-windows"
        ],
        [
          "Apple: change Privacy & Security settings on Mac",
          "https://support.apple.com/guide/mac-help/mchl211c911f"
        ],
        [
          "Google: use your camera and microphone in Chrome",
          "https://support.google.com/chrome/answer/2693767"
        ],
        [
          "Google: fix audio issues in Google Meet",
          "https://support.google.com/meet/answer/10620276"
        ]
      ],
      "updated": "2026-12-29"
    },
    "g-camera": {
      "slug": "guides/camera-not-working-on-calls",
      "label": "Camera not working",
      "title": "Camera Not Working on Video Calls? What to Check | Testbayz",
      "description": "Black or missing webcam on a call? Check the lens cover, other apps, browser permission and Windows or Mac camera settings.",
      "h1": "Why is my camera not working on calls?",
      "intro": "A black or missing picture is most often a closed cover, a blocked permission, another app holding the camera, or the wrong camera selected.",
      "tool": "webcam",
      "sections": [
        [
          "Check the camera itself",
          [
            "Open the lens cover or privacy shutter.",
            "For a USB camera, unplug it and try another port."
          ]
        ],
        [
          "Close other apps that use it",
          [
            "Quit other call, recording and camera apps, then reload your call."
          ]
        ],
        [
          "Test it outside the call",
          [
            "Open the webcam test and start the preview.",
            "If you can see yourself, the camera works and the problem is in the call app."
          ]
        ],
        [
          "Allow the camera in your browser",
          [
            "In Chrome, open Settings, then Privacy and security, then Site settings, then Camera.",
            "Remove the block for your call site, and choose the camera you want as default."
          ]
        ],
        [
          "Allow the camera on Windows 11",
          [
            "Open Start, Settings, Privacy & security, Camera.",
            "Turn on Camera access and access for apps, including desktop apps."
          ]
        ],
        [
          "Allow the camera on a Mac",
          [
            "Open the Apple menu, System Settings, Privacy & Security, Camera.",
            "Turn on your browser or call app."
          ]
        ]
      ],
      "sources": [
        [
          "Microsoft: Windows camera, microphone and privacy",
          "https://support.microsoft.com/windows/privacy/windows-camera-microphone-and-privacy"
        ],
        [
          "Apple: change Privacy & Security settings on Mac",
          "https://support.apple.com/guide/mac-help/mchl211c911f"
        ],
        [
          "Google: use your camera and microphone in Chrome",
          "https://support.google.com/chrome/answer/2693767"
        ]
      ],
      "updated": "2026-12-29"
    },
    "g-sound": {
      "slug": "guides/no-sound-from-speakers-or-headphones",
      "label": "No sound",
      "title": "No Sound From Speakers or Headphones? Try This | Testbayz",
      "description": "Get sound back: check the output device, volume and mute, left and right channels, and audio enhancements.",
      "h1": "Why is there no sound from my speakers or headphones?",
      "intro": "Start with the output device. Computers often send sound to a monitor, a dock or a Bluetooth device you are not listening to.",
      "tool": "speaker",
      "sections": [
        [
          "Check volume and mute",
          [
            "Turn up the system volume and the volume on the speaker or headset.",
            "Make sure neither one is muted."
          ]
        ],
        [
          "Choose the right output",
          [
            "On Windows 11, open Start, Settings, System, Sound, and pick your device under Output.",
            "On a Mac, open System Settings, Sound, Output."
          ]
        ],
        [
          "Test both sides",
          [
            "Open the speaker test and play left, then right.",
            "If only one side plays, try another pair of headphones to see which part is faulty."
          ]
        ],
        [
          "Check the connection",
          [
            "Reseat the plug, or reconnect Bluetooth.",
            "Unplug headphones if your speakers stay silent while they are connected."
          ]
        ],
        [
          "Turn off audio enhancements on Windows",
          [
            "In Sound settings, open your output device and set Audio enhancements to Off.",
            "If there is still no sound, update the audio driver."
          ]
        ]
      ],
      "sources": [
        [
          "Microsoft: fix sound or audio problems in Windows",
          "https://support.microsoft.com/help/4026994"
        ]
      ],
      "updated": "2026-12-29"
    },
    "g-keys": {
      "slug": "guides/keyboard-keys-not-working",
      "label": "Keys not working",
      "title": "Keyboard Keys Not Working or Stuck? How to Check | Testbayz",
      "description": "Find out whether a dead or stuck key is the keyboard, a setting or the connection, then fix what you can.",
      "h1": "Why are some of my keyboard keys not working?",
      "intro": "First find out which keys fail. Then rule out settings and the connection before blaming the keyboard.",
      "tool": "keyboard",
      "sections": [
        [
          "Find the failing keys",
          [
            "Open the keyboard test and press each key.",
            "A working key lights up while held and turns white when released. A key that stays lit is stuck."
          ]
        ],
        [
          "Turn off Filter Keys and Sticky Keys on Windows",
          [
            "Open Start, Settings, Accessibility, Keyboard.",
            "Turn off Filter Keys, which can ignore short or repeated presses, and Sticky Keys."
          ]
        ],
        [
          "Check the connection",
          [
            "Try another USB port or cable.",
            "For wireless keyboards, charge or replace the battery and pair again."
          ]
        ],
        [
          "Check the language and layout",
          [
            "If keys type the wrong symbols, the keyboard layout in your system settings may not match your keyboard."
          ]
        ],
        [
          "Clean, then try another computer",
          [
            "Unplug the keyboard and blow dust from around the key.",
            "If the same key fails on a second computer, the fault is in the keyboard."
          ]
        ]
      ],
      "sources": [
        [
          "Microsoft: keyboard accessibility settings",
          "https://support.microsoft.com/en-us/article/1aa6baa5-9790-45db-8913-b49c3819181f"
        ]
      ],
      "updated": "2026-12-29"
    },
    "g-mouse": {
      "slug": "guides/mouse-double-clicking",
      "label": "Mouse double-clicks",
      "title": "Mouse Double-Clicking on Its Own? How to Test It | Testbayz",
      "description": "Test whether your mouse sends two clicks for one press, check Windows settings, and tell when the switch is worn.",
      "h1": "Why is my mouse double-clicking?",
      "intro": "If one press sometimes counts twice, the switch under the button may be worn. Test it before you replace anything.",
      "tool": "mouse",
      "sections": [
        [
          "Test single clicks",
          [
            "Open the mouse test and click once, slowly, many times.",
            "A warning about a repeat within 50 ms means one press was reported twice."
          ]
        ],
        [
          "Check the double-click setting on Windows",
          [
            "Open Start, Settings, Bluetooth & devices, Mouse, Additional mouse settings.",
            "On the Buttons tab, look at Double-click speed. This changes how Windows reads two clicks. It does not repair a worn switch."
          ]
        ],
        [
          "Rule out the connection",
          [
            "Try another port, or a fresh battery for a wireless mouse.",
            "Try a second mouse. If it behaves, the first mouse is the problem."
          ]
        ],
        [
          "Decide what to do",
          [
            "Check the warranty. Replacing the mouse is often simpler than replacing the switch."
          ]
        ]
      ],
      "sources": [
        [
          "Microsoft: change mouse settings",
          "https://support.microsoft.com/en-US/Windows/Hardware/input-devices/change-mouse-settings"
        ]
      ],
      "updated": "2026-12-29"
    },
    "g-choppy": {
      "slug": "guides/choppy-video-calls",
      "label": "Choppy calls",
      "title": "Why Are My Video Calls Choppy? Check Your Speed | Testbayz",
      "description": "Test download, upload, ping and jitter, compare with Zoom’s estimates, and reduce freezing on video calls.",
      "h1": "Why are my video calls choppy or freezing?",
      "intro": "Calls need upload speed as well as download, and a steady connection. A fast plan can still freeze if Wi-Fi is weak or something else is using the line.",
      "tool": "speed",
      "sections": [
        [
          "Measure your connection",
          [
            "Run the internet speed test where you normally take calls.",
            "Note upload, download, ping and jitter. Lower ping and jitter are better."
          ]
        ],
        [
          "Compare with Zoom’s figures",
          [
            "For group meetings, Zoom estimates peak use of about 2.6 Mbps up and 1.8 Mbps down for 720p.",
            "At 1080p it estimates about 3.8 Mbps up and 3.0 Mbps down."
          ]
        ],
        [
          "Steady the connection",
          [
            "Use a network cable, or move closer to the router.",
            "Pause large uploads, cloud backups and streaming on the same network."
          ]
        ],
        [
          "Ask less of it",
          [
            "Lower the video quality or turn your camera off for a while.",
            "Close apps you are not using."
          ]
        ]
      ],
      "sources": [
        [
          "Zoom: bandwidth use for meetings and phone",
          "https://library.zoom.com/admin-corner/network-management/quality-of-service-and-network-best-practices-explainer/calculating-bandwidth-usage-for-zoom-meetings-and-phone"
        ]
      ],
      "updated": "2026-12-29"
    }
  },
  "slugs": {
    "keyboard": "keyboard-test",
    "mouse": "mouse-test",
    "mic": "mic-test",
    "speaker": "speaker-test",
    "webcam": "webcam-test",
    "pixel": "dead-pixel-test",
    "touch": "touchscreen-test",
    "gamepad": "gamepad-test",
    "tone": "tone-generator",
    "screen": "screen-info",
    "speed": "internet-speed-test",
    "used": "used-device-check",
    "faq": "faq",
    "about": "about",
    "privacy": "privacy",
    "support": "support",
    "run": "guided-check",
    "report": "report",
    "guides": "guides",
    "call": "call-check",
    "g-mic": "guides/mic-not-working-on-calls",
    "g-camera": "guides/camera-not-working-on-calls",
    "g-sound": "guides/no-sound-from-speakers-or-headphones",
    "g-keys": "guides/keyboard-keys-not-working",
    "g-mouse": "guides/mouse-double-clicking",
    "g-choppy": "guides/choppy-video-calls"
  }
};
