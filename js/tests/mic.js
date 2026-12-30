/* Microphone test module: live wave, quality check, read-aloud paragraphs & custom recording duration */
import { $, esc, getVerdict, getVisit, onLeave, say } from '../state.js';
import { MIC_NOTE, answer, fillDevices, flagList, listing, mediaError, micQuality, panel } from '../ui.js';

const SCRIPTS = [
  {
    id: 'call',
    label: 'Everyday call',
    hint: 'Natural speaking pace, soft consonants and counting.',
    text: 'Good morning everyone, thanks for joining on time. Before we jump into today’s slides, let me quickly confirm you can hear me clearly at a normal speaking volume. One, two, three, four, five — if anything sounds distant, muffled, or echoed on your side, just let me know.'
  },
  {
    id: 'plosives',
    label: 'P / B pops',
    hint: 'Checks pop-filter control and harsh breath bursts on P, B and T.',
    text: 'Peter packed a pair of bright blue paper boxes beside the portable speaker. Please pay particular attention to sharp P and B sounds — if they thump or crackle when you play this back, step a few inches back from the microphone or angle it slightly off-center.'
  },
  {
    id: 'sibilance',
    label: 'S / SH clarity',
    hint: 'Checks harsh high-frequency hiss and room echo on S and SH.',
    text: 'Six crisp silver shells sat beside the silent shore as soft ocean spray washed steadily across smooth stones. Listen closely to the S and SH sounds during playback to check whether your microphone sounds natural, balanced, or overly sharp in this room.'
  },
  {
    id: 'broadcast',
    label: 'Full range',
    hint: 'Phonetic rainbow-style passage covering low vowels to crisp consonants.',
    text: 'When sunlight strikes raindrops in the air, they act like a prism and form a vivid rainbow across the horizon. Clear audio captures both the deep warmth of low vowels and the crisp edge of every consonant, even when you shift from a quiet whisper to a steady broadcast voice.'
  }
];

const DUR_PRESETS = [
  { label: '5s', val: 5, unit: 'sec' },
  { label: '15s', val: 15, unit: 'sec' },
  { label: '30s', val: 30, unit: 'sec' },
  { label: '1m', val: 1, unit: 'min' },
  { label: '2m', val: 2, unit: 'min' }
];

export function mountMic(stage) {
  let scriptIdx = 0;
  let durVal = 5;
  let durUnit = 'sec';

  stage.innerHTML =
    panel(
      'input',
      'Input',
      `<div class="row"><button class="btn dot" type="button" id="start">Start microphone</button><select id="dev" aria-label="Microphone" hidden></select></div><p class="msg" id="msg" aria-live="polite"></p>`
    ) +
    panel(
      'level',
      'Sound level',
      `<canvas class="wave" width="900" height="150" role="img" aria-label="Sound wave"></canvas><div class="meter" role="meter" aria-label="Input level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>`
    ) +
    panel(
      'script',
      'Read aloud',
      `<div class="row">
        <div class="seg" role="group" aria-label="Reading paragraph">${SCRIPTS.map(
          (s, i) => `<button type="button" data-script="${i}" aria-pressed="${i === 0}">${esc(s.label)}</button>`
        ).join('')}</div>
        <button class="btn line" type="button" id="next-script">Next paragraph</button>
      </div>
      <div class="script-card" aria-live="polite">
        <span class="script-meta" id="script-hint"></span>
        <p id="script-text"></p>
      </div>`
    ) +
    panel(
      'quality',
      'Quality check',
      `<div class="row"><button class="btn line" type="button" id="quality">Check noise, level and distortion</button></div><p class="msg" id="qmsg" role="status"></p><div id="qres"></div><p class="small">${MIC_NOTE}</p>`
    ) +
    panel(
      'record',
      'Recording',
      `<div class="row">
        <div class="seg" role="group" aria-label="Recording length presets">${DUR_PRESETS.map(
          (p, i) => `<button type="button" data-preset="${i}" aria-pressed="${i === 0}">${p.label}</button>`
        ).join('')}</div>
        <div class="dur-pick">
          <input id="dur-num" type="number" min="1" max="600" step="1" value="5" aria-label="Recording duration amount">
          <select id="dur-unit" aria-label="Recording duration unit">
            <option value="sec" selected>Seconds</option>
            <option value="min">Minutes</option>
          </select>
        </div>
      </div>
      <div class="row">
        <button class="btn line" type="button" id="rec" disabled>Record 5 seconds</button>
        <button class="btn" type="button" id="stop-rec" hidden>Stop now</button>
        <span class="rec-timer" id="rec-timer" role="status" hidden></span>
        <audio id="play" controls hidden></audio>
        <a class="btn line" id="dl-rec" download="testbayz-mic.webm" hidden>Save audio</a>
      </div>`
    );

  let stream, ac, raf, recorder, blobUrl, recTimeout, recTick;
  let attempt = 0;
  const msg = $('#msg');
  const mine = getVisit();
  answer('wait', 'Run the quality check', 'It takes 8 seconds and tells you if noise, level or distortion needs fixing.');

  const paintScript = () => {
    const s = SCRIPTS[scriptIdx];
    $('#script-hint').textContent = `Paragraph ${scriptIdx + 1} of ${SCRIPTS.length} — ${s.hint}`;
    $('#script-text').textContent = `“${s.text}”`;
    stage.querySelectorAll('[data-script]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.script === scriptIdx));
  };
  paintScript();

  stage.querySelectorAll('[data-script]').forEach(
    b =>
      (b.onclick = () => {
        scriptIdx = +b.dataset.script;
        paintScript();
      })
  );
  $('#next-script').onclick = () => {
    scriptIdx = (scriptIdx + 1) % SCRIPTS.length;
    paintScript();
  };

  const totalSeconds = () => {
    const maxVal = durUnit === 'min' ? 10 : 600;
    const clamped = Math.max(1, Math.min(maxVal, Math.round(Number(durVal) || 1)));
    return durUnit === 'min' ? clamped * 60 : clamped;
  };

  const formatLabel = () => {
    const maxVal = durUnit === 'min' ? 10 : 600;
    const v = Math.max(1, Math.min(maxVal, Math.round(Number(durVal) || 1)));
    return durUnit === 'min' ? `${v} ${v === 1 ? 'minute' : 'minutes'}` : `${v} ${v === 1 ? 'second' : 'seconds'}`;
  };

  const fmtClock = secs => {
    const s = Math.max(0, Math.ceil(secs));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  };

  const syncDurationUI = () => {
    const maxVal = durUnit === 'min' ? 10 : 600;
    const numEl = $('#dur-num');
    numEl.max = String(maxVal);
    if (durVal > maxVal) {
      durVal = maxVal;
      numEl.value = String(durVal);
    }
    if (recorder?.state !== 'recording') {
      $('#rec').textContent = `Record ${formatLabel()}`;
    }
    stage.querySelectorAll('[data-preset]').forEach(b => {
      const p = DUR_PRESETS[+b.dataset.preset];
      b.setAttribute('aria-pressed', p.val === Number(durVal) && p.unit === durUnit);
    });
  };

  stage.querySelectorAll('[data-preset]').forEach(
    b =>
      (b.onclick = () => {
        const p = DUR_PRESETS[+b.dataset.preset];
        durVal = p.val;
        durUnit = p.unit;
        $('#dur-num').value = String(durVal);
        $('#dur-unit').value = durUnit;
        syncDurationUI();
      })
  );

  $('#dur-num').oninput = e => {
    durVal = Number(e.target.value) || 1;
    syncDurationUI();
  };

  $('#dur-unit').onchange = e => {
    durUnit = e.target.value;
    if (durUnit === 'min' && durVal > 10) durVal = 1;
    $('#dur-num').value = String(durVal);
    syncDurationUI();
  };

  const clearRecTimers = () => {
    clearTimeout(recTimeout);
    clearInterval(recTick);
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    clearRecTimers();
    if (recorder?.state === 'recording') {
      recorder.onstop = null;
      recorder.stop();
    }
    stream?.getTracks().forEach(t => t.stop());
    ac?.close();
    stream = ac = null;
  };
  onLeave(() => {
    stop();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  });

  async function start(id) {
    const n = ++attempt;
    stop();
    say(msg, 'Waiting for permission…');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: id ? { deviceId: { exact: id } } : true });
      if (mine !== getVisit() || n !== attempt) return s.getTracks().forEach(t => t.stop());
      stream = s;
      ac = new AudioContext();
      await ac.resume();
      const an = ac.createAnalyser();
      an.fftSize = 1024;
      ac.createMediaStreamSource(s).connect(an);
      const data = new Uint8Array(an.fftSize);
      const cv = $('canvas', stage);
      const g = cv.getContext('2d');
      const bar = $('.meter i', stage);
      let heard = false;
      let since = performance.now();

      (function draw() {
        an.getByteTimeDomainData(data);
        g.clearRect(0, 0, cv.width, cv.height);
        g.strokeStyle = '#0fd3c5';
        g.lineWidth = 2;
        g.beginPath();
        let sum = 0;
        data.forEach((v, i) => {
          sum += ((v - 128) / 128) ** 2;
          const x = (i / (data.length - 1)) * cv.width;
          const y = (v / 255) * cv.height;
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        });
        g.stroke();
        const level = Math.min(100, Math.sqrt(sum / data.length) * 320);
        bar.style.width = level + '%';
        bar.parentNode.setAttribute('aria-valuenow', Math.round(level));
        const verdict = getVerdict();
        if (!heard && level > 8) {
          heard = true;
          say(msg, 'We can hear you.');
          if (verdict?.head.startsWith('No sound')) answer('wait', 'Your mic picks up sound', 'Run the quality check for the full answer.');
        }
        if (!heard && since && performance.now() - since > 6000) {
          since = 0;
          if (verdict?.state === 'wait') {
            answer('warn', 'No sound from the mic yet', 'Say something. If the bar stays still, check the mute switch and pick another mic in the list.');
          }
        }
        raf = requestAnimationFrame(draw);
      })();

      say(msg, 'Mic is on. Read a paragraph aloud or record yourself.');
      $('#start').textContent = 'Restart microphone';
      $('#rec').disabled = !window.MediaRecorder;
      $('#stop-rec').hidden = true;
      $('#rec-timer').hidden = true;
      fillDevices($('#dev'), 'audioinput', s.getAudioTracks()[0].getSettings().deviceId);
    } catch (e) {
      if (mine === getVisit()) say(msg, mediaError('microphone', e), true);
    }
  }

  $('#start').onclick = () => start($('#dev').value);
  $('#dev').onchange = e => start(e.target.value);

  $('#quality').onclick = async () => {
    const button = $('#quality');
    const bar = $('.meter i', stage);
    button.disabled = true;
    $('#qres').innerHTML = '';
    try {
      const r = await micQuality($('#dev').hidden ? '' : $('#dev').value, {
        alive: () => mine === getVisit(),
        tell: t => say($('#qmsg'), t),
        level: v => {
          if (!stream) bar.style.width = v + '%';
        }
      });
      if (mine !== getVisit()) return;
      say($('#qmsg'), 'Done.');
      $('#qres').innerHTML = flagList(r);
      if (r.state === 'ok') {
        answer('ok', 'Your mic sounds good', 'Clear voice, low noise, no distortion.');
      } else {
        answer(r.state, r.flags[0].title, listing(r.flags.map(f => f.fix)).replaceAll('.,', '.').replaceAll('. and ', '. '));
      }
    } catch (e) {
      if (mine === getVisit()) say($('#qmsg'), mediaError('microphone', e), true);
    }
    if (mine === getVisit()) button.disabled = false;
  };

  const finishRecording = () => {
    clearRecTimers();
    if (recorder?.state === 'recording') recorder.stop();
  };

  $('#stop-rec').onclick = finishRecording;

  $('#rec').onclick = () => {
    if (!stream) return;
    const secs = totalSeconds();
    const chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = e => chunks.push(e.data);
    recorder.onstop = () => {
      clearRecTimers();
      if (blobUrl) URL.revokeObjectURL(blobUrl);
      const blob = new Blob(chunks, { type: recorder.mimeType });
      blobUrl = URL.createObjectURL(blob);
      const a = $('#play');
      a.src = blobUrl;
      a.hidden = false;
      const dl = $('#dl-rec');
      dl.href = blobUrl;
      dl.download = `testbayz-mic.${recorder.mimeType.includes('mp4') ? 'm4a' : 'webm'}`;
      dl.hidden = false;
      $('#rec').disabled = false;
      $('#stop-rec').hidden = true;
      $('#rec-timer').hidden = true;
      syncDurationUI();
      say(msg, 'Recording ready. Press play.');
    };

    recorder.start();
    $('#rec').disabled = true;
    $('#stop-rec').hidden = false;
    const timerEl = $('#rec-timer');
    timerEl.hidden = false;
    const endsAt = performance.now() + secs * 1000;
    const updateClock = () => {
      const left = (endsAt - performance.now()) / 1000;
      timerEl.textContent = `${fmtClock(left)} left`;
    };
    updateClock();
    recTick = setInterval(updateClock, 250);
    say(msg, `Recording for ${formatLabel()}… read the paragraph aloud.`);
    recTimeout = setTimeout(finishRecording, secs * 1000);
  };
}
