/* One screen before a call: camera, mic and speakers together */
import { setResult } from '../evidence.js';
import { $, getVisit, onLeave, say, url } from '../state.js';
import { MIC_NOTE, fillDevices, flagList, judgePicture, mediaError, micQuality, micVerdict } from '../ui.js';

export function callPage(app) {
  const PARTS = [
    ['webcam', 'Camera'],
    ['mic', 'Microphone'],
    ['speaker', 'Speakers']
  ];
  const state = {
    webcam: ['wait', 'Not started'],
    mic: ['wait', 'Not tested'],
    speaker: ['wait', 'Not tested']
  };

  app.innerHTML = `
  <div class="testhead"><div><h1>One-screen call check</h1><p>See yourself, hear your speakers and test your mic before you join. Nothing is uploaded.</p></div></div>
  <div class="ready-bar" id="banner"><div class="lead"><h2 id="headline" aria-live="polite">Three quick checks</h2><p id="sub">Press start and allow your camera and mic.</p><button class="btn dot" id="go">Start call check</button></div>
   <ul>${PARTS.map(([id, name]) => `<li id="s-${id}" class="wait"><strong>${name}</strong><span></span></li>`).join('')}</ul></div>
  <div class="call dark">
   <section class="panel cam" aria-labelledby="h-cam"><h2 id="h-cam">Camera</h2><video autoplay playsinline muted class="mirror" aria-label="Your camera preview"></video>
    <select id="cam" aria-label="Camera" hidden></select><p class="msg" id="cmsg" role="status"></p></section>
   <section class="panel" aria-labelledby="h-mic"><h2 id="h-mic">Microphone</h2><select id="mic" aria-label="Microphone" hidden></select>
    <div class="meter" role="meter" aria-label="Mic level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
    <button class="btn line" id="quality" disabled>Test mic quality (8 seconds)</button><p class="msg" id="mmsg" role="status"></p><div id="mres"></div><p class="small">${MIC_NOTE}</p></section>
   <section class="panel" aria-labelledby="h-spk"><h2 id="h-spk">Speakers</h2><p class="small">You should hear a beep on the left, then the right, then both. Start with your volume low.</p>
    <button class="btn line" id="chime">Play test sound</button><p class="msg" id="smsg" role="status"></p>
    <div class="row"><button class="btn" id="heard" disabled>I heard all three</button><button class="btn line" id="nothing" disabled>Something was off</button></div></section>
  </div>
  <div class="pager"><a class="btn line" href="${url('')}">All tests</a><a class="btn dot" href="${url('report')}">See and share my result</a></div>`;

  const video = $('video');
  const mine = getVisit();
  const alive = () => mine === getVisit();
  let stream, raf, levels, ac, dark;
  let attempt = 0;
  let busy = false;
  const meter = v => {
    const m = $('.call .meter');
    if (!m) return;
    $('i', m).style.width = v + '%';
    m.setAttribute('aria-valuenow', Math.round(v));
  };

  function paint() {
    PARTS.forEach(([id]) => {
      const li = $('#s-' + id);
      li.className = state[id][0];
      $('span', li).textContent = state[id][1];
    });
    const all = PARTS.map(p => state[p[0]][0]);
    const left = PARTS.filter(p => state[p[0]][0] === 'wait').map(p => p[1].toLowerCase());
    const fails = all.filter(s => s === 'fail').length;
    const warns = all.filter(s => s === 'warn').length;
    const [head, sub] = fails
      ? ['Not ready yet', 'Fix what is marked below, then test it again.']
      : left.length
        ? [
            left.length === 3 ? 'Three quick checks' : 'Almost there',
            left.length === 3 ? 'Press start and allow your camera and mic.' : `Still to check: ${left.join(' and ')}.`
          ]
        : warns
          ? ['Ready, with a tip', 'You can join. The notes below would make it better.']
          : ['Ready for your call', 'Camera, mic and speakers all passed.'];
    if ($('#headline').textContent !== head) $('#headline').textContent = head;
    $('#sub').textContent = sub;
    $('#banner').classList.toggle('go', !fails && !left.length);
    $('#banner').classList.toggle('stop', !!fails);
  }

  const set = (id, s, words) => {
    state[id] = [s, words];
    paint();
  };

  const stopMeter = () => {
    cancelAnimationFrame(raf);
    if (levels && levels.state !== 'closed') levels.close();
    levels = null;
  };
  const stop = () => {
    stopMeter();
    clearInterval(dark);
    stream?.getTracks().forEach(t => t.stop());
    stream = null;
  };
  onLeave(() => {
    stop();
    ac?.close();
  });

  function watchPicture(device) {
    clearInterval(dark);
    let last = '';
    dark = setInterval(() => {
      if (!video.videoWidth) return;
      const size = `${video.videoWidth} × ${video.videoHeight}`;
      const [s, words, fix] = judgePicture(video);
      if (words === last) return;
      last = words;
      set('webcam', s, words);
      say($('#cmsg'), s === 'fail' ? fix : `${size}. ${fix}`, s === 'fail');
      setResult('webcam', s === 'fail' ? 'fail' : 'pass', `${words}, ${size}`, device);
    }, 700);
  }

  function follow() {
    stopMeter();
    levels = new AudioContext();
    levels.resume();
    const an = levels.createAnalyser();
    an.fftSize = 1024;
    levels.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(an);
    const data = new Float32Array(an.fftSize);
    (function draw() {
      an.getFloatTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += v * v;
      if (!busy) meter(Math.max(0, Math.min(100, ((10 * Math.log10(sum / data.length + 1e-9) + 60) / 60) * 100)));
      raf = requestAnimationFrame(draw);
    })();
  }

  async function start(camId, micId) {
    const n = ++attempt;
    stop();
    $('#go').disabled = true;
    $('#quality').disabled = true;
    say($('#cmsg'), 'Waiting for permission…');
    say($('#mmsg'), '');
    const want = {
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, ...(camId && { deviceId: { exact: camId } }) },
      audio: micId ? { deviceId: { exact: micId } } : true
    };
    const open = c => navigator.mediaDevices.getUserMedia(c);
    let got;
    try {
      got = await open(want);
    } catch {
      /* one missing device should not hide the other */
      const parts = await Promise.all(
        ['video', 'audio'].map(async k => {
          try {
            return await open({ [k]: want[k] });
          } catch (e) {
            return e;
          }
        })
      );
      const tracks = parts.flatMap(p => (p instanceof MediaStream ? p.getTracks() : []));
      got = tracks.length ? new MediaStream(tracks) : null;
      if (alive() && n === attempt) {
        if (!(parts[0] instanceof MediaStream)) {
          say($('#cmsg'), mediaError('camera', parts[0]), true);
          set('webcam', 'fail', 'Not available');
          setResult('webcam', 'fail', 'Camera not available');
        }
        if (!(parts[1] instanceof MediaStream)) {
          say($('#mmsg'), mediaError('microphone', parts[1]), true);
          set('mic', 'fail', 'Not available');
          setResult('mic', 'fail', 'Microphone not available');
        }
      }
    }
    if (!alive() || n !== attempt) return got?.getTracks().forEach(t => t.stop());
    $('#go').disabled = false;
    $('#go').textContent = 'Restart camera and mic';
    if (!got) return;
    stream = got;
    const v = got.getVideoTracks()[0];
    const a = got.getAudioTracks()[0];
    if (v) {
      video.srcObject = got;
      watchPicture(v.label);
      fillDevices($('#cam'), 'videoinput', v.getSettings().deviceId);
    }
    if (a) {
      follow();
      $('#quality').disabled = false;
      fillDevices($('#mic'), 'audioinput', a.getSettings().deviceId);
      if (state.mic[0] === 'fail' && state.mic[1] === 'Not available') set('mic', 'wait', 'Not tested');
      say($('#mmsg'), 'Mic is on. Now test its quality.');
    }
  }

  const chosen = s => ($(s).hidden ? '' : $(s).value);
  $('#go').onclick = () => start(chosen('#cam'), chosen('#mic'));
  $('#cam').onchange = $('#mic').onchange = () => {
    set('mic', 'wait', 'Not tested');
    $('#mres').innerHTML = '';
    start(chosen('#cam'), chosen('#mic'));
  };

  const lock = on => {
    busy = on;
    ['#quality', '#chime', '#go', '#cam', '#mic'].forEach(s => ($(s).disabled = on));
  };

  $('#quality').onclick = async () => {
    lock(true);
    $('#mres').innerHTML = '';
    set('mic', 'wait', 'Listening…');
    const device = stream?.getAudioTracks()[0]?.label;
    try {
      const r = await micQuality(chosen('#mic'), { alive, level: meter, tell: t => say($('#mmsg'), t) });
      if (!alive()) return;
      say($('#mmsg'), 'Done. Test again after any change.');
      $('#mres').innerHTML = flagList(r);
      set('mic', r.state, r.state === 'ok' ? 'Sounds good' : r.flags[0].title);
      setResult('mic', r.state === 'fail' ? 'fail' : 'pass', micVerdict(r), device);
    } catch (e) {
      if (alive()) {
        say($('#mmsg'), mediaError('microphone', e), true);
        set('mic', 'wait', 'Not tested');
      }
    }
    if (alive()) lock(false);
  };

  $('#chime').onclick = async () => {
    ac ??= new AudioContext();
    await ac.resume();
    if (!alive()) return;
    [
      [-1, 520, 0],
      [1, 660, 0.7],
      [0, 784, 1.4]
    ].forEach(([pan, hz, when]) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      const p = ac.createStereoPanner();
      const t = ac.currentTime + when + 0.05;
      o.frequency.value = hz;
      p.pan.value = pan;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.03);
      g.gain.setValueAtTime(0.18, t + 0.4);
      g.gain.linearRampToValueAtTime(0, t + 0.5);
      o.connect(g).connect(p).connect(ac.destination);
      o.start(t);
      o.stop(t + 0.55);
    });
    say($('#smsg'), 'Playing left, right, then both.');
    $('#heard').disabled = $('#nothing').disabled = false;
  };

  $('#heard').onclick = () => {
    set('speaker', 'ok', 'Heard clearly');
    setResult('speaker', 'pass', 'Left, right and both heard');
    say($('#smsg'), 'Marked as working.');
  };
  $('#nothing').onclick = () => {
    set('speaker', 'fail', 'Sound was off');
    setResult('speaker', 'fail', 'Test sound was missing or wrong');
    say($('#smsg'), 'Check the output device and volume in your system settings, then play it again.', true);
  };

  paint();
}
