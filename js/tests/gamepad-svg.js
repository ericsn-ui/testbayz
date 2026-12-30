/* Architectural line-art SVG controller layouts (Xbox, PlayStation, Nintendo, Generic) */

export const PAD_META = {
  xbox: {
    label: 'Xbox',
    title: 'Xbox Wireless / XInput',
    os: 'Windows, macOS, iOS, Android, Linux'
  },
  ps: {
    label: 'PlayStation',
    title: 'PlayStation DualSense / DualShock',
    os: 'macOS, Windows, iOS, Android, Linux'
  },
  nintendo: {
    label: 'Nintendo',
    title: 'Nintendo Switch Pro / Joy-Con',
    os: 'macOS, Windows, iOS, Android, Linux'
  },
  generic: {
    label: 'Generic / MFi',
    title: 'Standard USB / Bluetooth / MFi',
    os: 'All browsers with Gamepad API'
  }
};

export function detectOS() {
  const ua = navigator.userAgent;
  const plat = navigator.userAgentData?.platform || navigator.platform || '';
  if (/iPhone|iPad|iPod/i.test(ua)) {
    return { name: 'iOS / iPadOS', note: 'Natively supports Xbox Wireless, PlayStation DualSense / DualShock, Switch Pro & MFi controllers.' };
  }
  if (/Mac/i.test(plat) || /Mac/i.test(ua)) {
    return { name: 'macOS', note: 'Natively supports Xbox Wireless, PlayStation DualSense / DualShock, Nintendo Switch Pro & MFi over Bluetooth or USB.' };
  }
  if (/Win/i.test(plat) || /Windows/i.test(ua)) {
    return { name: 'Windows', note: 'Natively supports Xbox / XInput, PlayStation DualSense / DualShock, Switch Pro & standard USB / Bluetooth pads.' };
  }
  if (/Android/i.test(ua)) {
    return { name: 'Android', note: 'Supports Xbox Wireless, PlayStation DualSense / DualShock & standard Bluetooth / USB-C controllers.' };
  }
  return { name: 'Linux', note: 'Supports Xbox, PlayStation DualSense / DualShock, Nintendo Switch Pro & standard HID controllers.' };
}

export function detectPadKind(id = '') {
  if (/054c|dualsense|dualshock|playstation|ps4|ps5|wireless controller/i.test(id)) return 'ps';
  if (/057e|nintendo|switch|joy-con|pro controller/i.test(id)) return 'nintendo';
  if (/045e|xbox|xinput|microsoft|series [xs]|elite|stadia|luna/i.test(id)) return 'xbox';
  return 'generic';
}

/* Shared SVG building blocks */
const stickGroup = (idx, btnIdx, cx, cy, label) => `
  <g class="gp-stick-wrap" data-btn="${btnIdx}">
    <circle class="gp-socket" cx="${cx}" cy="${cy}" r="36"/>
    <circle class="gp-socket-in" cx="${cx}" cy="${cy}" r="26" stroke-dasharray="3 4"/>
    <g class="gp-stick-cap" data-stick="${idx}" data-cx="${cx}" data-cy="${cy}">
      <circle class="gp-btn gp-cap" cx="${cx}" cy="${cy}" r="21"/>
      <circle class="gp-cap-ring" cx="${cx}" cy="${cy}" r="13"/>
      <text class="gp-txt" x="${cx}" y="${cy + 4}">${label}</text>
    </g>
  </g>`;

const triggerBar = (btnIdx, x, y, w, h, label) => `
  <g class="gp-trig" data-btn="${btnIdx}">
    <rect class="gp-btn" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>
    <clipPath id="clip-t${btnIdx}"><rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="5"/></clipPath>
    <rect class="gp-trig-fill" data-trig="${btnIdx}" x="${x + 2}" y="${y + h - 2}" width="${w - 4}" height="0" data-maxh="${h - 4}" data-basey="${y + h - 2}" clip-path="url(#clip-t${btnIdx})"/>
    <text class="gp-txt" x="${x + w / 2}" y="${y + h / 2 + 4}">${label}</text>
  </g>`;

const bumper = (btnIdx, d, tx, ty, label) => `
  <g class="gp-el" data-btn="${btnIdx}">
    <path class="gp-btn" d="${d}"/>
    <text class="gp-txt" x="${tx}" y="${ty}">${label}</text>
  </g>`;

const crossDpad = (cx, cy) => `
  <g class="gp-dpad">
    <path class="gp-detail" d="M${cx - 11} ${cy - 33}h22v22h22v22h-22v22h-22v-22h-22v-22h22z"/>
    <g class="gp-el" data-btn="12"><rect class="gp-btn" x="${cx - 10}" y="${cy - 32}" width="20" height="22" rx="2"/><path class="gp-sym" d="M${cx - 4} ${cy - 18}l4-5 4 5"/></g>
    <g class="gp-el" data-btn="13"><rect class="gp-btn" x="${cx - 10}" y="${cy + 10}" width="20" height="22" rx="2"/><path class="gp-sym" d="M${cx - 4} ${cy + 18}l4 5 4-5"/></g>
    <g class="gp-el" data-btn="14"><rect class="gp-btn" x="${cx - 32}" y="${cy - 10}" width="22" height="20" rx="2"/><path class="gp-sym" d="M${cx - 18} ${cy - 4}l-5 4 5 4"/></g>
    <g class="gp-el" data-btn="15"><rect class="gp-btn" x="${cx + 10}" y="${cy - 10}" width="22" height="20" rx="2"/><path class="gp-sym" d="M${cx + 18} ${cy - 4}l5 4-5 4"/></g>
  </g>`;

const psDpad = (cx, cy) => `
  <g class="gp-dpad">
    <g class="gp-el" data-btn="12"><path class="gp-btn" d="M${cx - 10} ${cy - 34}h20v18l-10 9-10-9z"/></g>
    <g class="gp-el" data-btn="13"><path class="gp-btn" d="M${cx - 10} ${cy + 34}h20v-18l-10-9-10 9z"/></g>
    <g class="gp-el" data-btn="14"><path class="gp-btn" d="M${cx - 34} ${cy - 10}v20h18l9-10-9-10z"/></g>
    <g class="gp-el" data-btn="15"><path class="gp-btn" d="M${cx + 34} ${cy - 10}v20h-18l-9-10 9-10z"/></g>
  </g>`;

const faceBtn = (btnIdx, cx, cy, content, isSvg = false) => `
  <g class="gp-el" data-btn="${btnIdx}">
    <circle class="gp-btn" cx="${cx}" cy="${cy}" r="15"/>
    ${isSvg ? content : `<text class="gp-txt gp-face" x="${cx}" y="${cy + 5}">${content}</text>`}
  </g>`;

export function renderControllerSvg(kind) {
  if (kind === 'ps') {
    /* PlayStation DualSense / DualShock line art */
    const fx = 462;
    const fy = 166;
    return `<svg class="gp-svg" viewBox="0 0 640 380" role="img" aria-label="PlayStation DualSense controller layout">
      <!-- Triggers L2 / R2 -->
      ${triggerBar(6, 134, 18, 72, 26, 'L2')}
      ${triggerBar(7, 434, 18, 72, 26, 'R2')}
      <!-- Bumpers L1 / R1 -->
      ${bumper(4, 'M126 76 C138 56 196 54 214 66 L210 82 C190 74 146 76 132 88 Z', 170, 74, 'L1')}
      ${bumper(5, 'M514 76 C502 56 444 54 426 66 L430 82 C450 74 494 76 508 88 Z', 470, 74, 'R1')}
      <!-- DualSense shell outline -->
      <path class="gp-shell" d="M168 88 C210 82 238 92 252 92 H388 C402 92 430 82 472 88 C516 94 544 134 558 206 C568 258 562 320 536 344 C516 362 490 348 470 314 L444 268 C432 250 418 244 396 244 H244 C222 244 208 250 196 268 L170 314 C150 348 124 362 104 344 C78 320 72 258 82 206 C96 134 124 94 168 88 Z"/>
      <!-- DualSense accent seam lines -->
      <path class="gp-detail" d="M214 244 C228 214 246 198 264 196 H376 C394 198 412 214 426 244"/>
      <!-- Touchpad (btn 17) -->
      <g class="gp-el" data-btn="17">
        <path class="gp-btn" d="M242 94 H398 L390 172 C389 178 384 182 378 182 H262 C256 182 251 178 250 172 Z"/>
        <text class="gp-txt" x="320" y="143">TOUCHPAD</text>
      </g>
      <!-- Create (8) & Options (9) -->
      <g class="gp-el" data-btn="8"><rect class="gp-btn" x="218" y="106" width="12" height="24" rx="6" transform="rotate(-12 224 118)"/></g>
      <g class="gp-el" data-btn="9"><rect class="gp-btn" x="410" y="106" width="12" height="24" rx="6" transform="rotate(12 416 118)"/></g>
      <!-- PS Home (16) -->
      <g class="gp-el" data-btn="16"><circle class="gp-btn" cx="320" cy="226" r="14"/><text class="gp-txt" x="320" y="230">PS</text></g>
      <!-- Split D-pad -->
      ${psDpad(178, 166)}
      <!-- Face symbols: Triangle (3), Circle (1), Cross (0), Square (2) -->
      ${faceBtn(3, fx, fy - 34, `<path class="gp-sym" d="M${fx} ${fy - 42}l8 14h-16z"/>`, true)}
      ${faceBtn(1, fx + 34, fy, `<circle class="gp-sym" cx="${fx + 34}" cy="${fy}" r="7"/>`, true)}
      ${faceBtn(0, fx, fy + 34, `<path class="gp-sym" d="M${fx - 6} ${fy + 28}l12 12M${fx + 6} ${fy + 28}l-12 12"/>`, true)}
      ${faceBtn(2, fx - 34, fy, `<rect class="gp-sym" x="${fx - 40}" y="${fy - 6}" width="12" height="12"/>`, true)}
      <!-- Symmetric sticks -->
      ${stickGroup(0, 10, 248, 232, 'L3')}
      ${stickGroup(1, 11, 392, 232, 'R3')}
    </svg>`;
  }

  if (kind === 'nintendo') {
    /* Nintendo Switch Pro Controller line art */
    const fx = 446;
    const fy = 162;
    return `<svg class="gp-svg" viewBox="0 0 640 380" role="img" aria-label="Nintendo Switch Pro controller layout">
      <!-- Triggers ZL / ZR -->
      ${triggerBar(6, 140, 18, 70, 26, 'ZL')}
      ${triggerBar(7, 430, 18, 70, 26, 'ZR')}
      <!-- Bumpers L / R -->
      ${bumper(4, 'M130 78 C144 56 204 54 222 66 L218 82 C198 76 150 78 136 90 Z', 176, 74, 'L')}
      ${bumper(5, 'M510 78 C496 56 436 54 418 66 L422 82 C442 76 490 78 504 90 Z', 464, 74, 'R')}
      <!-- Switch Pro body -->
      <path class="gp-shell" d="M174 88 H466 C512 88 544 134 556 208 C566 266 552 332 520 344 C492 354 468 328 446 286 C434 264 416 256 392 256 H248 C224 256 206 264 194 286 C172 328 148 354 120 344 C88 332 74 266 84 208 C96 134 128 88 174 88 Z"/>
      <!-- Center buttons: Minus (8), Plus (9), Capture (17), Home (16) -->
      <g class="gp-el" data-btn="8"><circle class="gp-btn" cx="272" cy="130" r="11"/><path class="gp-sym" d="M267 130h10"/></g>
      <g class="gp-el" data-btn="9"><circle class="gp-btn" cx="368" cy="130" r="11"/><path class="gp-sym" d="M363 130h10M368 125v10"/></g>
      <g class="gp-el" data-btn="17"><rect class="gp-btn" x="278" y="160" width="20" height="20" rx="3"/><circle class="gp-sym" cx="288" cy="170" r="4"/></g>
      <g class="gp-el" data-btn="16"><circle class="gp-btn" cx="352" cy="170" r="12"/><path class="gp-sym" d="M346 171l6-5 6 5v5h-12z"/></g>
      <!-- Asymmetric Left Stick (upper) & Cross D-pad (lower) -->
      ${stickGroup(0, 10, 194, 162, 'L3')}
      ${crossDpad(244, 232)}
      <!-- Nintendo order face buttons: X (3), A (1), B (0), Y (2) -->
      ${faceBtn(3, fx, fy - 34, 'X')}
      ${faceBtn(1, fx + 34, fy, 'A')}
      ${faceBtn(0, fx, fy + 34, 'B')}
      ${faceBtn(2, fx - 34, fy, 'Y')}
      <!-- Right Stick (lower) -->
      ${stickGroup(1, 11, 396, 232, 'R3')}
    </svg>`;
  }

  if (kind === 'generic') {
    /* Universal symmetric MFi / USB / HID controller line art */
    const fx = 456;
    const fy = 166;
    return `<svg class="gp-svg" viewBox="0 0 640 380" role="img" aria-label="Generic standard gamepad layout">
      ${triggerBar(6, 138, 18, 72, 26, 'L2')}
      ${triggerBar(7, 430, 18, 72, 26, 'R2')}
      ${bumper(4, 'M130 78 C146 58 202 56 220 68 L216 84 C196 76 150 78 136 90 Z', 175, 75, 'L1')}
      ${bumper(5, 'M510 78 C494 58 438 56 420 68 L424 84 C444 76 490 78 504 90 Z', 465, 75, 'R1')}
      <path class="gp-shell" d="M178 90 H462 C516 90 554 140 556 208 C558 268 536 334 504 342 C474 350 452 316 432 276 C422 256 406 248 386 248 H254 C234 248 218 256 208 276 C188 316 166 350 136 342 C104 334 82 268 84 208 C86 140 124 90 178 90 Z"/>
      <g class="gp-el" data-btn="8"><rect class="gp-btn" x="262" y="156" width="32" height="14" rx="7"/><text class="gp-txt" x="278" y="148">SEL</text></g>
      <g class="gp-el" data-btn="9"><rect class="gp-btn" x="346" y="156" width="32" height="14" rx="7"/><text class="gp-txt" x="362" y="148">STR</text></g>
      <g class="gp-el" data-btn="16"><circle class="gp-btn" cx="320" cy="126" r="14"/><circle class="gp-sym" cx="320" cy="126" r="5"/></g>
      ${crossDpad(184, 166)}
      ${faceBtn(3, fx, fy - 34, 'Y')}
      ${faceBtn(1, fx + 34, fy, 'B')}
      ${faceBtn(0, fx, fy + 34, 'A')}
      ${faceBtn(2, fx - 34, fy, 'X')}
      ${stickGroup(0, 10, 250, 232, 'L3')}
      ${stickGroup(1, 11, 390, 232, 'R3')}
    </svg>`;
  }

  /* Default: Xbox Wireless / XInput architectural line art */
  const fx = 446;
  const fy = 162;
  return `<svg class="gp-svg" viewBox="0 0 640 380" role="img" aria-label="Xbox wireless controller layout">
    <!-- Triggers LT / RT -->
    ${triggerBar(6, 138, 18, 72, 26, 'LT')}
    ${triggerBar(7, 430, 18, 72, 26, 'RT')}
    <!-- Bumpers LB / RB -->
    ${bumper(4, 'M126 78 C142 54 202 52 224 64 L220 82 C198 74 148 76 134 90 Z', 176, 73, 'LB')}
    ${bumper(5, 'M514 78 C498 54 438 52 416 64 L420 82 C442 74 492 76 506 90 Z', 464, 73, 'RB')}
    <!-- Xbox Wireless Controller silhouette -->
    <path class="gp-shell" d="M174 88 C220 82 252 88 320 88 C388 88 420 82 466 88 C516 94 548 140 558 214 C566 272 550 338 518 346 C490 352 468 322 444 278 C432 258 414 252 390 252 H250 C226 252 208 258 196 278 C172 322 150 352 122 346 C90 338 74 272 82 214 C92 140 124 94 174 88 Z"/>
    <!-- Guide button (16) -->
    <g class="gp-el" data-btn="16">
      <circle class="gp-btn" cx="320" cy="126" r="18"/>
      <path class="gp-sym" d="M312 118l16 16M328 118l-16 16"/>
    </g>
    <!-- View (8) & Menu (9) -->
    <g class="gp-el" data-btn="8">
      <circle class="gp-btn" cx="276" cy="166" r="12"/>
      <rect class="gp-sym" x="271" y="162" width="7" height="6"/>
      <path class="gp-sym" d="M275 170h6v-6"/>
    </g>
    <g class="gp-el" data-btn="9">
      <circle class="gp-btn" cx="364" cy="166" r="12"/>
      <path class="gp-sym" d="M358 162h12M358 166h12M358 170h12"/>
    </g>
    <!-- Asymmetric Left Stick (upper) & Cross D-pad (lower) -->
    ${stickGroup(0, 10, 194, 162, 'L3')}
    ${crossDpad(244, 232)}
    <!-- Xbox ABXY: Y (3), B (1), A (0), X (2) -->
    ${faceBtn(3, fx, fy - 34, 'Y')}
    ${faceBtn(1, fx + 34, fy, 'B')}
    ${faceBtn(0, fx, fy + 34, 'A')}
    ${faceBtn(2, fx - 34, fy, 'X')}
    <!-- Right Stick (lower) -->
    ${stickGroup(1, 11, 396, 232, 'R3')}
  </svg>`;
}
