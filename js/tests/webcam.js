/* Webcam test module: camera switcher, multi-angle rotation, mirror/true side-by-side compare, zoom & snapshots */
import { $, getVisit, onLeave, say } from '../state.js';
import { answer, fillDevices, judgePicture, mediaError, panel } from '../ui.js';

const ANGLES = [0, 90, 180, 270];
const ZOOMS = [1, 1.25, 1.5, 2];

export function mountWebcam(stage) {
  stage.innerHTML =
    panel(
      'camera',
      'Camera',
      `<div class="row">
        <button class="btn dot" type="button" id="start">Start camera</button>
        <select id="dev" aria-label="Camera" hidden></select>
        <button class="btn line" type="button" id="next-cam" hidden>Switch camera</button>
      </div>
      <p class="msg" id="msg" aria-live="polite"></p>`
    ) +
    panel(
      'preview',
      'Preview & angles',
      `<div class="cam-stage" id="cam-stage">
        <div class="cam-viewport">
          <video id="vid-main" autoplay playsinline muted></video>
          <div class="cam-grid" id="grid-main" hidden aria-hidden="true"></div>
          <span class="cam-badge accent" id="badge-main">Mirrored · 0°</span>
        </div>
        <div class="cam-viewport" id="vp-compare" hidden>
          <video id="vid-true" autoplay playsinline muted></video>
          <div class="cam-grid" id="grid-true" hidden aria-hidden="true"></div>
          <span class="cam-badge">True view (what others see)</span>
        </div>
      </div>

      <div class="cam-controls">
        <div class="row">
          <div class="cam-group">
            <span class="cam-label">View</span>
            <div class="seg" role="group" aria-label="Preview mode">
              <button type="button" data-view="single" aria-pressed="true">Single view</button>
              <button type="button" data-view="compare" aria-pressed="false">Compare mirror</button>
            </div>
          </div>

          <div class="cam-group">
            <span class="cam-label">Angle</span>
            <div class="seg" role="group" aria-label="Camera rotation angle">
              ${ANGLES.map(a => `<button type="button" data-angle="${a}" aria-pressed="${a === 0}">${a}°</button>`).join('')}
            </div>
          </div>

          <div class="cam-group">
            <span class="cam-label">Zoom</span>
            <div class="seg" role="group" aria-label="Digital zoom">
              ${ZOOMS.map(z => `<button type="button" data-zoom="${z}" aria-pressed="${z === 1}">${z}×</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="row">
          <label class="switch"><input type="checkbox" role="switch" id="flip" checked>Mirror view</label>
          <label class="switch"><input type="checkbox" role="switch" id="flip-v">Flip vertical</label>
          <label class="switch"><input type="checkbox" role="switch" id="grid-on">Framing grid</label>
          <button class="btn line" type="button" id="reset-view">Reset view</button>
          <button class="btn dot" type="button" id="snap" disabled>Save snapshot</button>
        </div>
      </div>`
    );

  let stream;
  let attempt = 0;
  let look;
  let viewMode = 'single'; /* 'single' | 'compare' */
  let mirrorH = true;
  let flipV = false;
  let angle = 0;
  let zoom = 1;
  let showGrid = false;

  const video = $('#vid-main');
  const videoTrue = $('#vid-true');
  const camStage = $('#cam-stage');
  const vpCompare = $('#vp-compare');
  const msg = $('#msg');
  const mine = getVisit();

  const stop = () => {
    clearInterval(look);
    stream?.getTracks().forEach(t => t.stop());
  };

  answer('wait', 'Start your camera', 'We check the light and picture size, on your device only.');
  onLeave(stop);

  function buildTransform(isMirrored) {
    const rotatedPortrait = angle === 90 || angle === 270;
    const fitScale = rotatedPortrait ? 0.5625 : 1;
    const sx = (isMirrored ? -1 : 1) * zoom * fitScale;
    const sy = (flipV ? -1 : 1) * zoom * fitScale;
    return `rotate(${angle}deg) scale(${sx}, ${sy})`;
  }

  function applyView() {
    const isCompare = viewMode === 'compare';
    camStage.classList.toggle('compare', isCompare);
    vpCompare.hidden = !isCompare;
    $('#flip').disabled = isCompare;
    $('#grid-main').hidden = !showGrid;
    $('#grid-true').hidden = !showGrid;

    if (isCompare) {
      video.style.transform = buildTransform(true);
      videoTrue.style.transform = buildTransform(false);
      $('#badge-main').textContent = `Mirrored (selfie)${angle ? ` · ${angle}°` : ''}${zoom > 1 ? ` · ${zoom}×` : ''}`;
      if (stream && videoTrue.srcObject !== stream) {
        videoTrue.srcObject = stream;
        videoTrue.play().catch(() => {});
      }
    } else {
      video.style.transform = buildTransform(mirrorH);
      const parts = [mirrorH ? 'Mirrored' : 'True view'];
      if (flipV) parts.push('Flipped');
      parts.push(`${angle}°`);
      if (zoom > 1) parts.push(`${zoom}×`);
      $('#badge-main').textContent = parts.join(' · ');
    }

    stage.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === viewMode));
    stage.querySelectorAll('[data-angle]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.angle === angle));
    stage.querySelectorAll('[data-zoom]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.zoom === zoom));
  }

  applyView();

  video.onloadedmetadata = () => {
    const s = stream.getVideoTracks()[0].getSettings();
    say(msg, `${video.videoWidth} × ${video.videoHeight}${s.frameRate ? `, ${Math.round(s.frameRate)} frames per second` : ''}`);
    $('#snap').disabled = false;
    clearInterval(look);
    const check = () => {
      if (!video.videoWidth) return;
      const [state, words, fix] = judgePicture(video);
      const small = Math.min(video.videoWidth, video.videoHeight) < 720;
      if (state === 'ok' && small) {
        answer('warn', 'Picture is clear but small', `${video.videoWidth} × ${video.videoHeight} is below HD. Pick another camera in the list or close other apps using it.`);
      } else {
        answer(state, words, fix);
      }
    };
    look = setInterval(check, 700);
  };

  async function start(id) {
    const n = ++attempt;
    stop();
    $('#snap').disabled = true;
    say(msg, 'Waiting for permission…');
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 }, ...(id && { deviceId: { exact: id } }) }
      });
      if (mine !== getVisit() || n !== attempt) return s.getTracks().forEach(t => t.stop());
      stream = s;
      video.srcObject = s;
      if (viewMode === 'compare') videoTrue.srcObject = s;
      $('#start').textContent = 'Restart camera';
      await fillDevices($('#dev'), 'videoinput', s.getVideoTracks()[0].getSettings().deviceId);
      $('#next-cam').hidden = $('#dev').options.length < 2;
    } catch (e) {
      if (mine === getVisit()) {
        say(msg, mediaError('camera', e), true);
        answer('fail', 'The camera didn’t start', 'The message below says what to do.');
      }
    }
  }

  $('#start').onclick = () => start($('#dev').value);
  $('#dev').onchange = e => start(e.target.value);
  $('#next-cam').onclick = () => {
    const sel = $('#dev');
    if (sel.options.length < 2) return;
    sel.selectedIndex = (sel.selectedIndex + 1) % sel.options.length;
    start(sel.value);
  };

  stage.querySelectorAll('[data-view]').forEach(
    b =>
      (b.onclick = () => {
        viewMode = b.dataset.view;
        applyView();
      })
  );
  stage.querySelectorAll('[data-angle]').forEach(
    b =>
      (b.onclick = () => {
        angle = +b.dataset.angle;
        applyView();
      })
  );
  stage.querySelectorAll('[data-zoom]').forEach(
    b =>
      (b.onclick = () => {
        zoom = +b.dataset.zoom;
        applyView();
      })
  );

  $('#flip').onchange = e => {
    mirrorH = e.target.checked;
    applyView();
  };
  $('#flip-v').onchange = e => {
    flipV = e.target.checked;
    applyView();
  };
  $('#grid-on').onchange = e => {
    showGrid = e.target.checked;
    applyView();
  };
  $('#reset-view').onclick = () => {
    viewMode = 'single';
    mirrorH = true;
    flipV = false;
    angle = 0;
    zoom = 1;
    showGrid = false;
    $('#flip').checked = true;
    $('#flip-v').checked = false;
    $('#grid-on').checked = false;
    applyView();
  };

  function drawFrame(ctx, w, h, ox, isMirrored) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, 0, w, h);
    ctx.clip();
    ctx.translate(ox + w / 2, h / 2);
    ctx.rotate((angle * Math.PI) / 180);
    const sx = (isMirrored ? -1 : 1) * zoom;
    const sy = (flipV ? -1 : 1) * zoom;
    ctx.scale(sx, sy);
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    ctx.drawImage(video, -vw / 2, -vh / 2, vw, vh);
    ctx.restore();
  }

  $('#snap').onclick = () => {
    if (!video.videoWidth) return;
    const rotated = angle === 90 || angle === 270;
    const paneW = rotated ? video.videoHeight : video.videoWidth;
    const paneH = rotated ? video.videoWidth : video.videoHeight;
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    if (viewMode === 'compare') {
      const gap = 16;
      c.width = paneW * 2 + gap;
      c.height = paneH;
      ctx.fillStyle = '#0e0e0e';
      ctx.fillRect(0, 0, c.width, c.height);
      drawFrame(ctx, paneW, paneH, 0, true);
      drawFrame(ctx, paneW, paneH, paneW + gap, false);
    } else {
      c.width = paneW;
      c.height = paneH;
      drawFrame(ctx, paneW, paneH, 0, mirrorH);
    }
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = viewMode === 'compare' ? 'testbayz-webcam-compare.png' : 'testbayz-snapshot.png';
    a.click();
  };
}
