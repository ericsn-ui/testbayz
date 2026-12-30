/* Internet speed, ping, jitter and loaded latency test module with smooth cinematic meter & wave */
import { $, getVerdict, onLeave, say } from '../state.js';
import { EVIDENCE } from '../evidence.js';
import { logPast, paintPast } from '../history.js';
import { answer, listing, panel } from '../ui.js';

export function mountSpeed(stage) {
  const SERVER = 'https://speed.cloudflare.com';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vizMode = 'both'; /* 'both' | 'meter' | 'wave' */

  stage.innerHTML =
    panel(
      'run',
      'Live meter & wave',
      `<div class="spd-top">
        <div class="row">
          <button class="btn dot" type="button" id="go">Start speed test</button>
          <ul class="spd-phases" aria-label="Speed test stages">
            <li data-ph="ping">Ping</li>
            <li data-ph="download">Download</li>
            <li data-ph="upload">Upload</li>
          </ul>
        </div>
        <div class="seg" role="group" aria-label="Visualizer layout">
          <button type="button" data-viz="both" aria-pressed="true">Meter + Wave</button>
          <button type="button" data-viz="meter" aria-pressed="false">Meter</button>
          <button type="button" data-viz="wave" aria-pressed="false">Wave</button>
        </div>
      </div>

      <div class="spd-viz mode-both" id="spd-viz">
        <div class="spd-meter-box">
          <canvas id="spd-meter" role="img" aria-label="Live internet speed gauge"></canvas>
        </div>
        <div class="spd-wave-box">
          <div class="spd-wave-head">
            <strong id="wave-phase">Throughput wave</strong>
            <span class="spd-wave-live" id="wave-live">0.0 Mbps</span>
          </div>
          <canvas id="spd-wave" role="img" aria-label="Live download and upload throughput wave"></canvas>
          <div class="spd-wave-foot">
            <span class="spd-legend">
              <span><i style="background:#0fd3c5"></i>Download</span>
              <span><i style="background:#f5c26b"></i>Upload</span>
            </span>
            <span id="wave-peak">Peak: —</span>
          </div>
        </div>
      </div>
      <p class="msg" id="msg" role="status"></p>`
    ) +
    panel(
      'speeds',
      'Results',
      `<dl class="stats"><div><dt>Download</dt><dd id="down">Not run</dd></div><div><dt>Upload</dt><dd id="upl">Not run</dd></div><div><dt>Ping</dt><dd id="ping">Not run</dd></div><div><dt>Jitter</dt><dd id="jit">Not run</dd></div><div><dt>Ping while busy</dt><dd id="busy">Not run</dd></div></dl><p class="small">Call sizes follow Zoom’s published needs for group video: 1.8 Mbps down and 2.6 up for 720p, 3.0 down and 3.8 up for 1080p. The ping and jitter limits are our own guide.</p>`
    );

  let ctl;
  let rafId = 0;
  let phase = 'idle'; /* 'idle' | 'ping' | 'download' | 'upload' | 'done' */
  let targetVal = 0;
  let smoothVal = 0;
  let peakVal = 0;
  let wavePoints = []; /* { v, kind: 'download' | 'upload' } */
  let animTime = 0;

  const meterCv = $('#spd-meter');
  const waveCv = $('#spd-wave');
  const vizEl = $('#spd-viz');

  /* Logarithmic scale mapping 0..1000 Mbps -> 0..1 for dramatic precision across all connections */
  const TICKS = [0, 1, 5, 10, 25, 50, 100, 250, 500, 1000];
  const speedToNorm = v => {
    if (v <= 0) return 0;
    const clamped = Math.min(1000, v);
    for (let i = 1; i < TICKS.length; i++) {
      if (clamped <= TICKS[i]) {
        const seg = (clamped - TICKS[i - 1]) / (TICKS[i] - TICKS[i - 1]);
        return (i - 1 + seg) / (TICKS.length - 1);
      }
    }
    return 1;
  };

  function fitCanvas(cv) {
    const rect = cv.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawMeter(now) {
    if (vizMode === 'wave') return;
    const { ctx, w, h } = fitCanvas(meterCv);
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h * 0.62;
    const R = Math.min(w * 0.42, h * 0.56);
    const startA = Math.PI * 0.78;
    const endA = Math.PI * 2.22;
    const sweep = endA - startA;

    const accent = phase === 'upload' ? '#f5c26b' : phase === 'ping' ? '#d6dede' : '#0fd3c5';
    const norm = speedToNorm(smoothVal);
    const curA = startA + sweep * norm;

    /* Background track */
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.arc(cx, cy, R, startA, endA);
    ctx.stroke();

    /* Active arc with smooth gradient & soft glow */
    if (norm > 0.002) {
      const grad = ctx.createLinearGradient(cx - R, cy, cx + R, cy);
      if (phase === 'upload') {
        grad.addColorStop(0, '#c48a28');
        grad.addColorStop(1, '#f5c26b');
      } else {
        grad.addColorStop(0, '#0fd3c5');
        grad.addColorStop(1, '#8df4ec');
      }
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = reduceMotion ? 0 : 18;
      ctx.lineWidth = 10;
      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, R, startA, curA);
      ctx.stroke();
      ctx.restore();
    }

    /* Subtle ping sonar pulse when checking ping */
    if (phase === 'ping' && !reduceMotion) {
      const pulse = ((now / 900) % 1);
      ctx.save();
      ctx.strokeStyle = `rgba(15, 211, 197, ${(1 - pulse) * 0.6})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 24 + pulse * (R - 28), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    /* Logarithmic tick marks & labels */
    ctx.font = '500 10px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    TICKS.forEach((tk, idx) => {
      const frac = idx / (TICKS.length - 1);
      const a = startA + sweep * frac;
      const isLit = frac <= norm + 0.005 && norm > 0.002;
      const r1 = R - 13;
      const r2 = R - 20;
      const rl = R - 32;
      ctx.strokeStyle = isLit ? accent : '#555';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();

      if (idx % 2 === 0 || idx === TICKS.length - 1) {
        ctx.fillStyle = isLit ? '#fff' : '#8a8a8a';
        ctx.fillText(tk === 1000 ? '1G' : String(tk), cx + Math.cos(a) * rl, cy + Math.sin(a) * rl);
      }
    });

    /* Rim pointer tip (clears center digital readout cleanly) */
    const rx1 = cx + Math.cos(curA) * (R - 22);
    const ry1 = cy + Math.sin(curA) * (R - 22);
    const rx2 = cx + Math.cos(curA) * (R + 4);
    const ry2 = cy + Math.sin(curA) * (R + 4);
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx1, ry1);
    ctx.lineTo(rx2, ry2);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(curA) * R, cy + Math.sin(curA) * R, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* Center digital readout */
    const valStr = smoothVal >= 100 ? String(Math.round(smoothVal)) : smoothVal.toFixed(1);
    ctx.fillStyle = '#fff';
    ctx.font = '400 32px Michroma, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(valStr, cx, cy + 4);

    ctx.fillStyle = '#a8a8a8';
    ctx.font = '500 12px Outfit, sans-serif';
    ctx.fillText('Mbps', cx, cy + 30);

    const phLabel =
      phase === 'ping'
        ? 'CHECKING PING'
        : phase === 'download'
          ? 'DOWNLOAD'
          : phase === 'upload'
            ? 'UPLOAD'
            : phase === 'done'
              ? 'COMPLETE'
              : 'READY';
    ctx.fillStyle = phase === 'idle' ? '#7a7a7a' : accent;
    ctx.font = '500 11px Outfit, sans-serif';
    ctx.fillText(phLabel, cx, cy + 52);
  }

  function drawWave(now) {
    if (vizMode === 'meter') return;
    const { ctx, w, h } = fitCanvas(waveCv);
    ctx.clearRect(0, 0, w, h);

    const padT = 14;
    const padB = 18;
    const usableH = h - padT - padB;
    const maxScale = Math.max(25, peakVal * 1.25);

    /* Subtle horizontal guide lines */
    ctx.strokeStyle = '#ffffff14';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = padT + (usableH * i) / 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    if (!wavePoints.length) {
      /* Calm breathing horizon before test starts */
      ctx.strokeStyle = '#0fd3c555';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const ripple = reduceMotion || phase === 'idle' ? 0 : Math.sin(x * 0.025 + now * 0.005) * 6;
        const y = padT + usableH * 0.85 + ripple;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      return;
    }

    const pts = wavePoints;
    const count = Math.max(2, pts.length);
    const stepX = w / Math.max(24, count - 1);
    const toXY = (p, i) => ({
      x: Math.min(w - 8, i * stepX),
      y: padT + usableH * (1 - Math.min(1, p.v / maxScale)),
      kind: p.kind
    });
    const coords = pts.map(toXY);

    /* Draw separate smooth filled ribbon for download & upload segments */
    const drawRibbon = (segPts, strokeCol, fillTop, fillBot) => {
      if (segPts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(segPts[0].x, segPts[0].y);
      for (let i = 1; i < segPts.length; i++) {
        const prev = segPts[i - 1];
        const curr = segPts[i];
        const mx = (prev.x + curr.x) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, mx, (prev.y + curr.y) / 2);
      }
      const last = segPts[segPts.length - 1];
      ctx.lineTo(last.x, last.y);

      /* Area fill */
      const grad = ctx.createLinearGradient(0, padT, 0, h - padB);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(1, fillBot);
      ctx.save();
      ctx.lineTo(last.x, h - padB);
      ctx.lineTo(segPts[0].x, h - padB);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      /* Glowing top stroke */
      ctx.save();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = strokeCol;
      ctx.shadowBlur = reduceMotion ? 0 : 10;
      ctx.stroke();
      ctx.restore();
    };

    const dlPts = coords.filter(c => c.kind === 'download');
    const ulPts = coords.filter(c => c.kind === 'upload');
    if (dlPts.length === 1) dlPts.push({ ...dlPts[0], x: dlPts[0].x + 12 });
    if (ulPts.length === 1) ulPts.push({ ...ulPts[0], x: ulPts[0].x + 12 });

    drawRibbon(dlPts, '#0fd3c5', 'rgba(15, 211, 197, 0.34)', 'rgba(15, 211, 197, 0.01)');
    drawRibbon(ulPts, '#f5c26b', 'rgba(245, 194, 107, 0.32)', 'rgba(245, 194, 107, 0.01)');

    /* Leading pulsing dot */
    const tip = coords[coords.length - 1];
    const tipColor = tip.kind === 'upload' ? '#f5c26b' : '#0fd3c5';
    if (!reduceMotion && (phase === 'download' || phase === 'upload')) {
      const pulse = (now / 700) % 1;
      ctx.strokeStyle = tipColor;
      ctx.globalAlpha = 1 - pulse;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 5 + pulse * 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function tick(now) {
    rafId = 0;
    animTime = now;
    const ease = reduceMotion ? 1 : 0.14;
    smoothVal += (targetVal - smoothVal) * ease;
    if (Math.abs(targetVal - smoothVal) < 0.04) smoothVal = targetVal;

    drawMeter(now);
    drawWave(now);

    const liveEl = $('#wave-live');
    if (liveEl) {
      liveEl.textContent = `${smoothVal >= 100 ? Math.round(smoothVal) : smoothVal.toFixed(1)} Mbps`;
      liveEl.style.color = phase === 'upload' ? '#f5c26b' : '#0fd3c5';
    }

    const active = phase === 'ping' || phase === 'download' || phase === 'upload';
    const settling = Math.abs(targetVal - smoothVal) > 0.05;
    if (active || settling) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function kick() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  function setPhase(next) {
    phase = next;
    const order = ['ping', 'download', 'upload'];
    const curIdx = order.indexOf(next);
    stage.querySelectorAll('.spd-phases li').forEach(li => {
      const idx = order.indexOf(li.dataset.ph);
      li.classList.toggle('active', li.dataset.ph === next);
      li.classList.toggle('done', next === 'done' || (curIdx >= 0 && idx < curIdx));
    });
    const labelMap = {
      idle: 'Throughput wave',
      ping: 'Checking latency…',
      download: 'Download wave',
      upload: 'Upload wave',
      done: 'Completed wave'
    };
    $('#wave-phase').textContent = labelMap[next] || 'Throughput wave';
    kick();
  }

  function pushSample(val, kind) {
    targetVal = val;
    if (val > peakVal) {
      peakVal = val;
      $('#wave-peak').textContent = `Peak: ${peakVal >= 100 ? Math.round(peakVal) : peakVal.toFixed(1)} Mbps`;
    }
    wavePoints.push({ v: val, kind });
    if (wavePoints.length > 64) wavePoints.shift();
    kick();
  }

  stage.querySelectorAll('[data-viz]').forEach(
    b =>
      (b.onclick = () => {
        vizMode = b.dataset.viz;
        vizEl.className = `spd-viz mode-${vizMode}`;
        stage.querySelectorAll('[data-viz]').forEach(x => x.setAttribute('aria-pressed', x.dataset.viz === vizMode));
        requestAnimationFrame(tick);
      })
  );

  const ro = new ResizeObserver(() => requestAnimationFrame(tick));
  ro.observe(vizEl);

  answer('wait', 'Start the speed test', 'You get a plain answer about video calls, not just numbers.');
  onLeave(() => {
    ctl?.abort();
    cancelAnimationFrame(rafId);
    ro.disconnect();
  });

  requestAnimationFrame(tick);

  const mbps = (bytes, ms) => (bytes * 8) / Math.max(ms, 1) / 1000;
  const show = (id, v, unit) => ($(id).textContent = `${v >= 100 ? Math.round(v) : v.toFixed(1)} ${unit}`);

  async function request(path, options) {
    const r = await fetch(SERVER + path, { cache: 'no-store', signal: ctl.signal, ...options });
    if (!r.ok) throw Object.assign(new Error('server'), { status: r.status });
    return r;
  }

  async function latency() {
    const times = [];
    for (let i = 0; i < 9; i++) {
      const t = performance.now();
      await (await request('/__down?bytes=0')).arrayBuffer();
      times.push(performance.now() - t);
    }
    times.shift();
    const jitter = times.slice(1).reduce((s, v, i) => s + Math.abs(v - times[i]), 0) / (times.length - 1);
    return [[...times].sort((a, b) => a - b)[times.length >> 1], jitter];
  }

  /* Keep asking for tiny replies while the line is full */
  async function loaded(job, times) {
    let working = true;
    const asking = (async () => {
      await new Promise(r => setTimeout(r, 300));
      while (working && !ctl?.signal.aborted) {
        const t = performance.now();
        try {
          await (await request('/__down?bytes=0')).arrayBuffer();
          if (working) times.push(performance.now() - t);
        } catch {
          return;
        }
        await new Promise(r => setTimeout(r, 300));
      }
    })();
    try {
      return await job;
    } finally {
      working = false;
      asking.catch(() => {});
    }
  }

  function judge(down, up, ping, jitter, busy) {
    const calls =
      down >= 3 && up >= 3.8
        ? 'Good for 1080p group video calls'
        : down >= 1.8 && up >= 2.6
          ? 'Good for HD (720p) group video calls'
          : '';
    if (!calls) {
      const slow = [down < 1.8 && 'download', up < 2.6 && 'upload'].filter(Boolean);
      return answer(
        'fail',
        'Too slow for HD group video calls',
        `Your ${listing(slow)} ${slow.length > 1 ? 'are' : 'is'} below what 720p needs. Move closer to the router, use a cable, or turn your camera off on calls.`
      );
    }
    const issue =
      ping > 200
        ? ['people may talk over each other', `Ping is high at ${Math.round(ping)} ms. Turn off any VPN and try a cable.`]
        : jitter > 30
          ? ['sound may break up', `The delay jumps around by ${Math.round(jitter)} ms. Wi-Fi is the usual cause, so try a cable or move closer.`]
          : busy && busy > 150 && busy - ping > 100
            ? ['it slows down when busy', `Ping climbs from ${Math.round(ping)} to ${Math.round(busy)} ms during heavy use. Pause downloads and backups before a call.`]
            : null;
    issue ? answer('warn', `Fast enough, but ${issue[0]}`, issue[1]) : answer('ok', calls, 'Speed, ping and stability all look fine.');
  }

  async function download() {
    let speed = 0;
    for (const size of [1e5, 1e6, 1e7, 2.5e7]) {
      const began = performance.now();
      const reader = (await request('/__down?bytes=' + size)).body.getReader();
      const first = performance.now();
      let got = 0;
      let painted = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        got += value.length;
        const now = performance.now();
        if (now - painted > 110 && now - first > 180) {
          const cur = mbps(got, now - first);
          show('#down', cur, 'Mbps');
          pushSample(cur, 'download');
          painted = now;
        }
        if (now - first > 8000) {
          reader.cancel();
          break;
        }
      }
      const took = performance.now() - first;
      /* tiny files finish too fast to time on their own, so count the whole request */
      speed = mbps(got, took > 200 ? took : performance.now() - began);
      show('#down', speed, 'Mbps');
      pushSample(speed, 'download');
      if (performance.now() - began > 4000) break;
    }
    return speed;
  }

  async function upload(ping) {
    let speed = 0;
    for (const size of [1e5, 1e6, 5e6, 1e7]) {
      const body = new Blob([new Uint8Array(size)]);
      const began = performance.now();
      await (await request('/__up', { method: 'POST', body })).arrayBuffer();
      const took = performance.now() - began;
      speed = mbps(size, took > ping * 2 ? took - ping : took);
      show('#upl', speed, 'Mbps');
      pushSample(speed, 'upload');
      if (took > 4000) break;
    }
    return speed;
  }

  $('#go').onclick = async () => {
    const button = $('#go');
    const msg = $('#msg');
    if (ctl) {
      ctl.abort();
      return;
    }
    const mine = (ctl = new AbortController());
    button.textContent = 'Stop';
    wavePoints = [];
    peakVal = 0;
    targetVal = 0;
    $('#wave-peak').textContent = 'Peak: —';
    ['#down', '#upl', '#ping', '#jit', '#busy'].forEach(id => ($(id).textContent = 'Waiting'));
    answer('wait', 'Testing your connection', 'This takes up to half a minute.');
    try {
      setPhase('ping');
      say(msg, 'Checking ping…');
      const [ping, jitter] = await latency();
      show('#ping', ping, 'ms');
      show('#jit', jitter, 'ms');

      setPhase('download');
      say(msg, 'Testing download…');
      const times = [];
      const down = await loaded(download(), times);

      setPhase('upload');
      say(msg, 'Testing upload…');
      const up = await loaded(upload(ping), times);

      const busy = times.length > 2 ? times.sort((a, b) => a - b)[times.length >> 1] : 0;
      busy ? show('#busy', busy, 'ms') : ($('#busy').textContent = 'Too quick to measure');
      targetVal = down;
      setPhase('done');
      judge(down, up, ping, jitter, busy);
      const verdict = getVerdict();
      logPast('speed', { status: '', fact: [verdict?.head, EVIDENCE.speed()[0]].join('. '), nums: [down, up, ping] }, true);
      paintPast('speed');
      say(msg, 'Speed test finished.');
    } catch (e) {
      if (!button.isConnected) return;
      setPhase('idle');
      targetVal = 0;
      stage.querySelectorAll('.stats dd').forEach(d => d.textContent === 'Waiting' && (d.textContent = 'Not run'));
      answer('wait', mine.signal.aborted ? 'Test stopped' : 'The test didn’t finish', 'Start it again to get your answer.');
      say(
        msg,
        mine.signal.aborted
          ? 'Test stopped.'
          : e.status === 429
            ? 'The speed server is limiting requests. Wait a few minutes, then try again.'
            : 'The speed server couldn’t be reached. Check your connection, VPN or firewall, then try again.',
        !mine.signal.aborted
      );
    }
    if (ctl === mine) {
      ctl = null;
      button.textContent = 'Start speed test';
    }
  };
}
