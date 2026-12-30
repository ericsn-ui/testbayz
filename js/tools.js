/* Tool registry, guided presets and buying-used physical checks */
import { meta, results, save, saveMeta, store } from './state.js';

export const TOOLS = [
  {
    id: 'keyboard',
    name: 'Keyboard',
    short: 'Keys',
    card: 'Pick your layout and find dead or stuck keys.',
    icon: '<rect x="3" y="8" width="26" height="16" rx="2"/><path d="M8 13h2M13 13h2M18 13h2M23 13h1M10 19h12"/>',
    how: 'Pick your keyboard, then press every key once. Tested keys turn white. A key that stays cyan after you let go and move the mouse may be stuck. Press Esc twice to free the Tab key.',
    tips: [
      'Unplug the keyboard and plug it back in, or re-pair Bluetooth.',
      'Try it in another USB port or on another computer.',
      'Fn and some media keys never reach the browser, so they won’t light up.'
    ]
  },
  {
    id: 'mouse',
    name: 'Mouse',
    short: 'Mouse',
    card: 'Check buttons, scroll wheel and double-clicks.',
    icon: '<rect x="9" y="3" width="14" height="26" rx="7"/><path d="M16 3v9M9 13h14"/>',
    how: 'Click with each button and scroll inside the box. We warn you if one press counts twice.',
    tips: [
      'Try another USB port or change the batteries.',
      'Clean around the scroll wheel.',
      'Check the double-click speed in your system settings.'
    ]
  },
  {
    id: 'mic',
    name: 'Microphone',
    short: 'Mic',
    card: 'Watch your input level and hear a recording.',
    icon: '<rect x="12" y="3" width="8" height="17" rx="4"/><path d="M7 15a9 9 0 0 0 18 0M16 24v5M11 29h10"/>',
    how: 'Start the mic, speak normally, then record five seconds and play it back. Nothing is uploaded.',
    tips: [
      'Allow microphone access in your browser’s site settings.',
      'Pick the right input in the list and in your system settings.',
      'Check for a mute switch on the headset or cable.'
    ]
  },
  {
    id: 'speaker',
    name: 'Speakers',
    short: 'Sound',
    card: 'Find a silent side, swapped sides or mono sound.',
    icon: '<path d="M4 12h6l8-7v22l-8-7H4zM23 11c3 3 3 7 0 10M26 7c6 5 6 13 0 18"/>',
    how: 'Turn your volume down first. Then run the left and right check and say where you heard each tone.',
    tips: [
      'Check that the right output device is selected in your system settings.',
      'If both sides play together, turn off mono audio.',
      'Push the headphone plug all the way in.'
    ]
  },
  {
    id: 'webcam',
    name: 'Webcam',
    short: 'Camera',
    card: 'Preview your picture, size and frame rate.',
    icon: '<rect x="3" y="7" width="26" height="18" rx="3"/><circle cx="16" cy="16" r="5"/><path d="M24 11h1"/>',
    how: 'Start the camera and check framing, focus and light. The video stays on your device.',
    tips: [
      'Close other apps that may be using the camera.',
      'Allow camera access in your browser and system privacy settings.',
      'Open any lens cover and wipe the lens.'
    ]
  },
  {
    id: 'pixel',
    name: 'Dead pixel',
    short: 'Pixels',
    card: 'Find bad pixels, light leaks and uneven patches.',
    icon: '<rect x="3" y="5" width="26" height="18" rx="2"/><path d="M11 28h10M16 23v5"/><rect x="18" y="10" width="3" height="3"/>',
    how: 'Go through each full screen. Tap or use the arrow keys to move on, mark any fault you see, and press Done or Esc to leave.',
    tips: [
      'Wipe the screen and check again, since dust can look like a dead pixel.',
      'Note where the dot is and check your warranty terms.'
    ]
  },
  {
    id: 'touch',
    name: 'Touchscreen',
    short: 'Touch',
    card: 'Test the whole screen, edge to edge, for dead spots.',
    icon: '<path d="M12 17V7a2.5 2.5 0 0 1 5 0v8l7 2c2 1 2 3 1.500 5l-2 7h-9l-7-9c-1-2 1-4 3-2z"/>',
    how: 'Start the full-screen test and drag a finger over every square. Use two or more fingers to check multi-touch.',
    tips: [
      'Wipe the screen and dry your hands.',
      'Remove a thick or lifted screen protector.',
      'Restart the device and try again.'
    ]
  },
  {
    id: 'gamepad',
    name: 'Gamepad',
    short: 'Pad',
    card: 'Check for stick drift, buttons and rumble.',
    icon: '<path d="M9 9h14c4 0 7 8 6 13-1 4-4 3-8-2H11c-4 5-7 6-8 2-1-5 2-13 6-13zM9 13v5M6.500 15.500h5M21 14h1M24 17h1"/>',
    how: 'Connect a controller, then press any button to wake it. Run the drift check, then press each button and circle both sticks.',
    tips: [
      'Charge the controller or try a cable.',
      'Re-pair it over Bluetooth.',
      'Clean around the base of a stick that drifts.'
    ]
  },
  {
    id: 'tone',
    name: 'Tone generator',
    short: 'Tone',
    card: 'Play any pitch from 20 Hz to 20 kHz.',
    icon: '<path d="M3 16c3-12 7-12 10 0s7 12 10 0c1.500-6 3-8 6-8"/>',
    how: 'Start quietly. Slide the pitch to find rattles or gaps. Very high and very low tones may be silent on small speakers or to your ears.',
    tips: [
      'Lower the volume if you hear buzzing.',
      'Try headphones to separate speaker faults from file or app faults.'
    ]
  },
  {
    id: 'screen',
    name: 'Screen info',
    short: 'Info',
    card: 'Read your resolution, scaling and refresh rate.',
    icon: '<rect x="3" y="5" width="26" height="18" rx="2"/><path d="M11 28h10M16 23v5M16 11v7M16 9v.500"/>',
    how: 'These values come from your browser. Move the window to another display and refresh to check that one.',
    tips: [
      'Zoom changes the pixel ratio and window size, so set zoom to 100% first.',
      'Set resolution and refresh rate in your system display settings.'
    ]
  },
  {
    id: 'speed',
    name: 'Internet speed',
    short: 'Speed',
    card: 'See if your connection can handle video calls.',
    icon: '<path d="M4 22a12 12 0 1 1 24 0M16 22l7-8M4 27h24"/>',
    how: 'Close downloads and video calls, then start the test. It uses up to about 55 MB and sends test data to Cloudflare, which receives your IP address.',
    tips: [
      'Move closer to your router or try a cable.',
      'Pause other downloads, streams and backups.',
      'Restart your router, then test again before calling your provider.'
    ]
  }
];

export const PRESETS = [
  ['call', 'Video call', ['mic', 'speaker', 'webcam', 'speed']],
  ['desk', 'Work desk', ['keyboard', 'mouse', 'mic', 'speaker', 'webcam', 'pixel']],
  ['all', 'Everything on my home page', null]
];

/* Buying used: checks no browser can do, then the tests, then one report */
export const HANDS = [
  {
    id: 'u-lock',
    name: 'Account lock',
    stop: true,
    how: {
      phone: 'Ask the seller to sign out of their Apple or Google account and erase it in Settings. It should then start at the welcome screen without asking for their password.',
      laptop: 'Ask the seller to sign out and erase it. It should start at first-time setup, with no company name, old account or startup password.'
    }
  },
  {
    id: 'u-imei',
    name: 'IMEI number',
    how: {
      phone: 'Dial *#06# and compare the number with the box, receipt or listing. You can also ask your network or local regulator whether it is blocked.'
    }
  },
  {
    id: 'u-power',
    name: 'Charging',
    how: {
      phone: 'Turn it off and on, then plug it in. It should start charging and the cable should fit firmly.',
      laptop: 'Start it on battery, then plug in the charger. It should show that it is charging.',
      monitor: 'Turn it on and leave it running for a few minutes. Watch for flicker.',
      pad: 'Plug it in and check that it charges, then unplug it and see that it stays on.'
    }
  },
  {
    id: 'u-battery',
    name: 'Battery health',
    how: {
      phone: 'Look in the battery section of Settings for health or capacity. Not every phone shows it.',
      laptop: 'Look at battery health in the system settings, and note how fast the level drops while you test.'
    }
  },
  {
    id: 'u-body',
    name: 'Body',
    how: {
      phone: 'Look for a bent frame, a lifting screen, cracks and gaps. A swollen battery can push the screen up.',
      laptop: 'Open and close the hinge slowly. Look for cracks, missing screws, a bulging base and liquid marks.',
      monitor: 'Check the stand, the panel edges and any pressure marks.',
      pad: 'Look for worn grips, loose sticks, cracks and signs it was opened.'
    }
  },
  {
    id: 'u-buttons',
    name: 'Buttons',
    how: {
      phone: 'Press the volume, power and mute buttons, then try fingerprint or face unlock.',
      monitor: 'Go through the menu buttons on the monitor.'
    }
  },
  {
    id: 'u-sim',
    name: 'SIM',
    how: {
      phone: 'Put in your own SIM and make a short call. This also shows whether the phone is locked to another network.'
    }
  },
  {
    id: 'u-ports',
    name: 'Ports',
    how: {
      laptop: 'Try every USB, video and headphone port with something you brought.',
      monitor: 'Try each video input with your own cable.'
    }
  },
  {
    id: 'u-pair',
    name: 'Pairing',
    how: {
      pad: 'Pair it with your own phone, computer or console and use it from across the room.'
    }
  }
];

export const KINDS = {
  phone: {
    name: 'Phone or tablet',
    tests: ['touch', 'pixel', 'speaker', 'mic', 'webcam', 'speed'],
    where: 'Open this page on the phone or tablet you are buying.'
  },
  laptop: {
    name: 'Laptop',
    tests: ['keyboard', 'mouse', 'pixel', 'speaker', 'mic', 'webcam', 'screen', 'speed'],
    where: 'Open this page on the laptop you are buying.'
  },
  monitor: {
    name: 'Monitor',
    tests: ['pixel', 'screen'],
    where: 'Plug the monitor into your own computer and move this window onto it.'
  },
  pad: {
    name: 'Controller',
    tests: ['gamepad'],
    where: 'Connect the controller to your own device and open this page there.'
  }
};

export const handsFor = kind => HANDS.filter(h => h.how[kind]);

export const handButtons = (h, marks = results) =>
  `<div class="seg light noprint" role="group" aria-label="${h.name}">${[
    ['pass', 'OK'],
    ['fail', 'Problem']
  ]
    .map(([v, l]) => `<button data-hand="${h.id}" data-set="${v}" aria-pressed="${marks[h.id] === v}">${l}</button>`)
    .join('')}</div>`;

export function wireHands(box, after, draft) {
  box.querySelectorAll('[data-hand]').forEach(
    b =>
      (b.onclick = () => {
        const id = b.dataset.hand;
        const marks = draft?.marks || results;
        const v = marks[id] === b.dataset.set ? '' : b.dataset.set;
        if (v) marks[id] = v;
        else delete marks[id];
        if (draft) {
          draft.at = Date.now();
          store('testbay-draft', draft);
        } else {
          meta[id] = { ...meta[id], at: Date.now() };
          save();
          saveMeta();
        }
        box.querySelectorAll(`[data-hand="${id}"]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.set === v));
        after(id);
      })
  );
}

const listWords = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1));

/* The same judgement for your report and for a shared one */
export function buyVerdict(rows) {
  const bad = rows.filter(r => r.status === 'fail');
  const open = rows.filter(r => !r.status);
  const stop = bad.some(r => HANDS.find(h => h.id === r.id)?.stop);
  const names = l => listWords(l.map(r => (/^[A-Z]{2}/.test(r.name) ? r.name : r.name.toLowerCase())));
  if (stop) {
    return [
      'fail',
      'Don’t pay yet',
      'It is still tied to someone else’s account, so you may not be able to use it. Ask the seller to remove the account in front of you.' +
        (bad.length > 1 ? ` Also a problem: ${names(bad.filter(r => !HANDS.find(h => h.id === r.id)?.stop))}.` : '')
    ];
  }
  if (bad.length) {
    return [
      'fail',
      `${bad.length} ${bad.length > 1 ? 'problems' : 'problem'} found`,
      `Raise this with the seller before you agree on a price: ${names(bad)}.${open.length ? ` Not checked yet: ${names(open)}.` : ''}`
    ];
  }
  if (open.length) {
    return ['wait', 'Check not finished', `Still to check: ${names(open)}.`];
  }
  return [
    'ok',
    'No problems found',
    'Everything on the list passed. Hidden faults such as water damage or past repairs can still be there, so ask about returns.'
  ];
}
