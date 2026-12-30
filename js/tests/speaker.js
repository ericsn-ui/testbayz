/* Speaker test module: interactive line-art stereo speaker layout, blind L/R check & tone tuning */
import { $, listen, onLeave, say } from '../state.js';
import { answer, fill, panel } from '../ui.js';

/* Bespoke architectural line-art studio monitor SVG (mirrored cleanly for left & right) */
function speakerSvg(side) {
  const isLeft = side === 'left';
  /* Waves radiate inward toward the center listener */
  const wx = isLeft ? 132 : 44;
  const dir = isLeft ? 1 : -1;
  const arc = (r, cls) =>
    `<path class="wave ${cls}" d="M${wx + dir * (r * 0.35)} ${88 - r} A${r} ${r} 0 0 ${isLeft ? 1 : 0} ${wx + dir * (r * 0.35)} ${88 + r}"/>`;
  const boxX = isLeft ? 16 : 64;

  return `<svg class="spk-art" viewBox="0 0 176 176" aria-hidden="true">
    <!-- Cabinet & base feet -->
    <rect class="cab" x="${boxX}" y="16" width="96" height="140" rx="6"/>
    <rect class="detail" x="${boxX + 8}" y="24" width="80" height="124" rx="3"/>
    <line class="cab" x1="${boxX + 14}" y1="156" x2="${boxX + 14}" y2="164"/>
    <line class="cab" x1="${boxX + 82}" y1="156" x2="${boxX + 82}" y2="164"/>
    <!-- Tweeter dome -->
    <circle class="driver" cx="${boxX + 48}" cy="50" r="14"/>
    <circle class="detail cone" cx="${boxX + 48}" cy="50" r="5"/>
    <!-- Woofer surround & cone -->
    <circle class="driver" cx="${boxX + 48}" cy="102" r="29"/>
    <circle class="driver cone" cx="${boxX + 48}" cy="102" r="21"/>
    <circle class="detail cone" cx="${boxX + 48}" cy="102" r="8"/>
    <!-- Bass reflex port -->
    <line class="detail" x1="${boxX + 34}" y1="140" x2="${boxX + 62}" y2="140"/>
    <!-- Acoustic wave arcs -->
    ${arc(16, 'w1')}
    ${arc(28, 'w2')}
    ${arc(40, 'w3')}
  </svg>`;
}

const BRIDGE_SVG = `<svg class="spk-bridge" viewBox="0 0 150 64" aria-hidden="true">
  <line x1="8" y1="32" x2="46" y2="32" stroke-dasharray="3 4"/>
  <line x1="104" y1="32" x2="142" y2="32" stroke-dasharray="3 4"/>
  <path d="M55 36v-6a20 20 0 0 1 40 0v6"/>
  <rect x="50" y="33" width="8" height="16" rx="3"/>
  <rect x="92" y="33" width="8" height="16" rx="3"/>
  <circle cx="75" cy="34" r="6"/>
</svg>`;

const PITCH_PRESETS = [
  { hz: 80, label: 'Bass 80 Hz' },
  { hz: 440, label: 'Mid 440 Hz' },
  { hz: 1000, label: '1 kHz' },
  { hz: 4000, label: 'High 4 kHz' }
];

export function mountSpeaker(stage) {
  let mode = 'quick'; /* 'quick' | 'blind' */

  stage.innerHTML =
    panel(
      'stage',
      'Speaker layout',
      `<div class="spk-topbar">
        <div class="seg" role="group" aria-label="Speaker test mode">
          <button type="button" data-mode="quick" aria-pressed="true">Direct test</button>
          <button type="button" data-mode="blind" aria-pressed="false">Blind L / R check</button>
        </div>
        <span class="spk-status" id="spk-status" role="status">Click a speaker to test it · <strong>440 Hz</strong> at <strong>20%</strong></span>
      </div>

      <div class="spk-stage" id="spk-stage">
        <button class="spk-unit" type="button" id="spk-left" data-pan="-1" aria-label="Play left speaker">
          ${speakerSvg('left')}
          <span class="spk-name">Left</span>
          <span class="spk-hint" id="hint-left">Click to play</span>
        </button>

        <div class="spk-center">
          ${BRIDGE_SVG}
          <div class="spk-actions">
            <button class="btn dot" type="button" id="spk-both" data-pan="0">Play both</button>
            <button class="btn line" type="button" id="stop" disabled>Stop</button>
          </div>
          <p class="spk-keys">Keys: <kbd>L</kbd> <kbd>B</kbd> <kbd>R</kbd> · <kbd>Esc</kbd> stop</p>
        </div>

        <button class="spk-unit" type="button" id="spk-right" data-pan="1" aria-label="Play right speaker">
          ${speakerSvg('right')}
          <span class="spk-name">Right</span>
          <span class="spk-hint" id="hint-right">Click to play</span>
        </button>
      </div>

      <div class="spk-quiz" id="quiz-box" hidden>
        <div class="spk-quiz-head">
          <strong id="which" role="status">Two short tones play in random order.</strong>
          <div class="row">
            <button class="btn dot" type="button" id="quiz">Start blind check</button>
            <button class="btn line" type="button" id="again" hidden>Replay tone</button>
          </div>
        </div>
        <div class="row" id="ask" hidden>
          ${[
            ['left', 'Heard on Left'],
            ['right', 'Heard on Right'],
            ['both', 'Both sides'],
            ['none', 'Nothing']
          ]
            .map(([v, l]) => `<button class="btn line" type="button" data-heard="${v}">${l}</button>`)
            .join('')}
        </div>
      </div>
      <p class="msg" id="msg" aria-live="polite"></p>`
    ) +
    panel(
      'sound',
      'Tone & volume',
      `<div class="spk-tuning">
        <div class="row">
          <div class="seg" role="group" aria-label="Quick pitch presets">
            ${PITCH_PRESETS.map(p => `<button type="button" data-hz="${p.hz}" aria-pressed="${p.hz === 440}">${p.label}</button>`).join('')}
          </div>
        </div>
        <div class="field"><label for="freq">Pitch</label><input id="freq" type="range" min="80" max="8000" step="10" value="440"><output id="fout">440 Hz</output></div>
        <div class="field"><label for="vol">Volume</label><input id="vol" type="range" min="0" max="100" value="20"><output id="vout">20%</output></div>
      </div>`
    );

  let ac, osc, gain;
  let activeChannel = null; /* 'left' | 'right' | 'both' | 'blind' | null */
  let order, heard, turn;

  const vol = () => ($('#vol').value / 100) * 0.5;
  const spkStage = $('#spk-stage');
  const leftBtn = $('#spk-left');
  const rightBtn = $('#spk-right');

  const updateVisual = ch => {
    activeChannel = ch;
    const isPlaying = Boolean(ch);
    $('#stop').disabled = !isPlaying;
    leftBtn.classList.toggle('active', ch === 'left' || ch === 'both');
    rightBtn.classList.toggle('active', ch === 'right' || ch === 'both');
    spkStage.classList.toggle('playing-both', ch === 'both');
    spkStage.classList.toggle('blind-live', ch === 'blind');

    $('#hint-left').textContent = ch === 'left' || ch === 'both' ? 'Playing…' : 'Click to play';
    $('#hint-right').textContent = ch === 'right' || ch === 'both' ? 'Playing…' : 'Click to play';

    const hz = $('#freq').value;
    const v = $('#vol').value;
    const labelMap = {
      left: 'Playing Left channel',
      right: 'Playing Right channel',
      both: 'Playing Left + Right stereo',
      blind: `Blind check tone ${(turn || 0) + 1} of 2`
    };
    $('#spk-status').innerHTML = ch
      ? `<strong>${labelMap[ch]}</strong> · ${hz} Hz at ${v}%`
      : `Click a speaker to test it · <strong>${hz} Hz</strong> at <strong>${v}%</strong>`;
  };

  const stop = () => {
    try {
      osc?.stop();
    } catch {}
    osc = null;
    updateVisual(null);
  };

  onLeave(() => {
    stop();
    ac?.close();
  });

  answer('wait', 'Click a speaker or run the blind L / R check', 'Start with your volume low. Each tone stops automatically.');
  fill($('#freq'));
  fill($('#vol'));

  const setMode = next => {
    mode = next;
    stop();
    stage.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    $('#quiz-box').hidden = mode !== 'blind';
    leftBtn.disabled = mode === 'blind';
    rightBtn.disabled = mode === 'blind';
    $('#spk-both').disabled = mode === 'blind';
    if (mode === 'blind') {
      $('#hint-left').textContent = 'Hidden during check';
      $('#hint-right').textContent = 'Hidden during check';
      say($('#msg'), 'Press Start blind check and say where you heard each tone.');
    } else {
      leftBtn.classList.remove('ok', 'fail');
      rightBtn.classList.remove('ok', 'fail');
      updateVisual(null);
      say($('#msg'), '');
    }
  };

  stage.querySelectorAll('[data-mode]').forEach(b => (b.onclick = () => setMode(b.dataset.mode)));

  async function playChannel(panVal) {
    stop();
    ac ??= new AudioContext();
    await ac.resume();
    if (!$('#spk-stage')) return;
    const o = (osc = ac.createOscillator());
    gain = ac.createGain();
    const pan = ac.createStereoPanner();
    o.frequency.value = +$('#freq').value;
    gain.gain.setValueAtTime(0, ac.currentTime);
    gain.gain.linearRampToValueAtTime(vol(), ac.currentTime + 0.05);
    gain.gain.setValueAtTime(vol(), ac.currentTime + 3.85);
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 4);
    pan.pan.value = panVal;
    o.connect(gain).connect(pan).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 4.02);

    const ch = panVal < 0 ? 'left' : panVal > 0 ? 'right' : 'both';
    updateVisual(ch);
    say($('#msg'), `Playing ${ch === 'both' ? 'both channels' : `${ch} channel`} for 4 seconds.`);
    o.onended = () => {
      if (o === osc && $('#msg')) {
        osc = null;
        updateVisual(null);
        say($('#msg'), 'Stopped.');
      }
    };
  }

  stage.querySelectorAll('[data-pan]').forEach(b => (b.onclick = () => playChannel(+b.dataset.pan)));

  async function sample() {
    stop();
    ac ??= new AudioContext();
    await ac.resume();
    if (!$('#which')) return;
    const o = (osc = ac.createOscillator());
    const t = ac.currentTime;
    gain = ac.createGain();
    const pan = ac.createStereoPanner();
    o.frequency.value = +$('#freq').value || 440;
    pan.pan.value = order[turn] === 'left' ? -1 : 1;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol(), t + 0.05);
    gain.gain.setValueAtTime(vol(), t + 1.2);
    gain.gain.linearRampToValueAtTime(0, t + 1.3);
    o.connect(gain).connect(pan).connect(ac.destination);
    o.start();
    o.stop(t + 1.35);
    updateVisual('blind');
    o.onended = () => {
      if (o === osc) {
        osc = null;
        updateVisual(null);
      }
    };
    say($('#which'), `Tone ${turn + 1} of 2: where did you hear it?`);
  }

  $('#quiz').onclick = () => {
    leftBtn.classList.remove('ok', 'fail');
    rightBtn.classList.remove('ok', 'fail');
    order = Math.random() < 0.5 ? ['left', 'right'] : ['right', 'left'];
    heard = {};
    turn = 0;
    $('#ask').hidden = false;
    $('#again').hidden = false;
    sample();
  };
  $('#again').onclick = sample;

  stage.querySelectorAll('[data-heard]').forEach(
    b =>
      (b.onclick = () => {
        heard[order[turn]] = b.dataset.heard;
        if (turn++ === 0) return sample();
        stop();
        $('#ask').hidden = true;
        $('#again').hidden = true;
        $('#quiz').textContent = 'Check again';
        $('#quiz').focus();
        const { left, right } = heard;
        const quiet = ['left', 'right'].filter(x => heard[x] === 'none');
        if (quiet.length === 2) {
          leftBtn.classList.add('fail');
          rightBtn.classList.add('fail');
          say($('#which'), 'No sound heard on either side.');
          answer('fail', 'No sound at all', 'Check the volume, the mute key and the output device in your system settings.');
        } else if (quiet.length) {
          (quiet[0] === 'left' ? leftBtn : rightBtn).classList.add('fail');
          (quiet[0] === 'left' ? rightBtn : leftBtn).classList.add('ok');
          say($('#which'), `No sound from the ${quiet[0]} side.`);
          answer('fail', `No sound from the ${quiet[0]} side`, 'Push the plug all the way in, check the balance setting, then try another pair to see which part is at fault.');
        } else if (left === 'left' && right === 'right') {
          leftBtn.classList.add('ok');
          rightBtn.classList.add('ok');
          say($('#which'), 'Both channels verified.');
          answer('ok', 'Left and right are correct', 'Each side plays its own sound.');
        } else if (left === 'right' && right === 'left') {
          leftBtn.classList.add('fail');
          rightBtn.classList.add('fail');
          say($('#which'), 'Channels are reversed.');
          answer('fail', 'Left and right are swapped', 'Swap your earbuds or the speaker cables, then check again.');
        } else if (left === 'both' && right === 'both') {
          say($('#which'), 'Both tones played on both sides.');
          answer('warn', 'Both sides play the same sound', 'Turn off mono audio in your system settings. This is normal on a device with one speaker.');
        } else {
          say($('#which'), 'Channels partially bled together.');
          answer('warn', 'The sides are not fully separate', 'Try headphones and play it again to be sure.');
        }
      })
  );

  $('#stop').onclick = () => {
    stop();
    say($('#msg'), 'Stopped.');
  };

  const syncPitchPresets = hz => {
    stage.querySelectorAll('[data-hz]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.hz === +hz));
  };

  stage.querySelectorAll('[data-hz]').forEach(
    b =>
      (b.onclick = () => {
        const hz = +b.dataset.hz;
        $('#freq').value = hz;
        fill($('#freq'));
        $('#fout').textContent = hz + ' Hz';
        if (osc) osc.frequency.value = hz;
        syncPitchPresets(hz);
        updateVisual(activeChannel);
      })
  );

  $('#freq').oninput = e => {
    $('#fout').textContent = e.target.value + ' Hz';
    if (osc) osc.frequency.value = e.target.value;
    syncPitchPresets(e.target.value);
    updateVisual(activeChannel);
  };

  $('#vol').oninput = e => {
    $('#vout').textContent = e.target.value + '%';
    if (osc) gain.gain.setTargetAtTime(vol(), ac.currentTime, 0.02);
    updateVisual(activeChannel);
  };

  /* Convenient keyboard shortcuts in Direct test mode */
  listen(window, 'keydown', e => {
    if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      stop();
      return;
    }
    if (mode !== 'quick') return;
    if (k === 'l') playChannel(-1);
    else if (k === 'r') playChannel(1);
    else if (k === 'b') playChannel(0);
  });
}
