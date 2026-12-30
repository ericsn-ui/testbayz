/* Guided check, report summary, PNG report, shareable URL reports and social result cards */
import { myTools, shown } from '../evidence.js';
import { changed } from '../history.js';
import {
  $,
  SITE,
  esc,
  getIncludeDevice,
  getRun,
  go,
  leave,
  mark,
  meta,
  onLeave,
  results,
  rowLabel,
  save,
  saveMeta,
  saveRun,
  say,
  setIncludeDevice,
  setRun,
  settle,
  url,
  wipe
} from '../state.js';
import { HANDS, KINDS, PRESETS, TOOLS, buyVerdict, handButtons, handsFor, wireHands } from '../tools.js';

export function runSetup(app) {
  const tools = myTools();
  const ids = p => p[2] || shown().map(t => t.id);
  app.innerHTML = `
  <div class="testhead"><div><h1>Guided check</h1><p>Choose a set, adjust it if you like, then go through one test at a time. Starting clears earlier results for the tests you pick.</p></div></div>
  <div class="sheet">
   <fieldset><legend>Set</legend><div class="row">${PRESETS.map((p, i) => `<label class="choice"><input type="radio" name="preset" value="${p[0]}" ${i ? '' : 'checked'}>${p[1]}</label>`).join('')}</div></fieldset>
   <fieldset><legend>Tests</legend><div class="checks">${tools.map(t => `<label class="choice"><input type="checkbox" value="${t.id}">${t.name}</label>`).join('')}</div></fieldset>
   <div class="row"><button class="btn dot" id="begin">Start</button><span id="howmany" aria-live="polite"></span></div>
  </div>`;
  const boxes = [...app.querySelectorAll('[type=checkbox]')];
  const chosen = () => boxes.filter(b => b.checked).map(b => b.value);
  const count = () => {
    const n = chosen().length;
    $('#howmany').textContent = n === 1 ? '1 test' : `${n} tests`;
    $('#begin').disabled = !n;
  };
  const use = key => {
    const list = ids(PRESETS.find(p => p[0] === key));
    boxes.forEach(b => (b.checked = list.includes(b.value)));
    count();
  };
  app.querySelectorAll('[name=preset]').forEach(r => (r.onchange = () => use(r.value)));
  boxes.forEach(b => (b.onchange = count));
  $('#begin').onclick = () => {
    const nextRun = { ids: chosen(), active: true };
    nextRun.ids.forEach(id => {
      delete results[id];
      delete meta[id];
    });
    save();
    saveMeta();
    setRun(nextRun);
    go(nextRun.ids[0]);
  };
  use('call');
}

export function reportTools() {
  const run = getRun();
  return run?.kind
    ? [...myTools().filter(t => run.ids.includes(t.id) || (results[t.id] && meta[t.id]?.at > run.at)), ...handsFor(run.kind)]
    : myTools().filter(t => run?.ids?.includes(t.id) || results[t.id]);
}

export function summary() {
  const run = getRun();
  const includeDevice = getIncludeDevice();
  const list = reportTools();
  const checked = list.filter(t => results[t.id]).length;
  const bad = list.filter(t => results[t.id] === 'fail').length;
  const title = bad
    ? `${bad} ${bad > 1 ? 'items need' : 'item needs'} attention`
    : checked === list.length
      ? 'All clear'
      : 'Check not finished';
  const stamp = new Date(Math.max(0, ...list.map(t => meta[t.id]?.at || 0)) || Date.now()).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
  const ua = navigator.userAgent;
  const browser =
    [
      ['Edg/', 'Edge'],
      ['OPR/', 'Opera'],
      ['Chrome/', 'Chrome'],
      ['Firefox/', 'Firefox'],
      ['Safari/', 'Safari']
    ].find(x => ua.includes(x[0]))?.[1] || 'Browser';
  const os =
    [
      [/Windows/, 'Windows'],
      [/iPhone|iPad/, 'iOS'],
      [/Android/, 'Android'],
      [/Mac/, 'macOS'],
      [/Linux/, 'Linux']
    ].find(x => x[0].test(ua))?.[1] || '';
  const rows = list.map(t => {
    const m = meta[t.id] || {};
    return {
      id: t.id,
      name: t.name,
      status: results[t.id] || '',
      label: rowLabel(t.id, results[t.id]),
      detail: [results[t.id] && m.fact, includeDevice && results[t.id] && m.device].filter(Boolean).join(' · '),
      note: (m.note || '').trim()
    };
  });
  return {
    title: run?.kind ? buyVerdict(rows)[1] : title,
    kind: run?.kind || '',
    item: run?.kind ? run.item || KINDS[run.kind].name : '',
    stamp,
    checked,
    total: list.length,
    rows,
    device: includeDevice ? `${browser} on ${os}, screen ${screen.width} × ${screen.height}` : ''
  };
}

export const asText = s =>
  [
    `Testbayz report: ${s.title}`,
    `${s.item ? s.item + ', ' : ''}${s.stamp} (${s.checked} of ${s.total} checked)`,
    s.device,
    '',
    ...s.rows.map(r => `${r.name}: ${r.label}${r.detail ? ` (${r.detail})` : ''}${r.note ? `\n  Note: ${r.note}` : ''}`)
  ]
    .filter((l, i) => l || i === 3)
    .join('\n');

/* Draw the report as a picture in the same locked style */
export async function asImage(s) {
  await Promise.all(['400 20px Michroma', '400 20px Outfit', '500 20px Outfit'].map(f => document.fonts.load(f)));
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  const W = 1080;
  const M = 72;
  const inner = W - M * 2 - 56;
  const wrap = (str, font, max) => {
    g.font = font;
    const out = [];
    let line = '';
    for (let word of str.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (g.measureText(next).width <= max) {
        line = next;
        continue;
      }
      if (line) out.push(line);
      while (g.measureText(word).width > max) {
        let n = word.length - 1;
        while (n > 1 && g.measureText(word.slice(0, n)).width > max) n--;
        out.push(word.slice(0, n));
        word = word.slice(n);
      }
      line = word;
    }
    if (line) out.push(line);
    return out;
  };
  const rows = s.rows.map(r => ({
    ...r,
    d: r.detail ? wrap(r.detail, '400 22px Outfit', inner) : [],
    n: r.note ? wrap('Note: ' + r.note, '500 22px Outfit', inner) : []
  }));
  const rowH = r => 84 + (r.d.length + r.n.length) * 30;
  const titles = wrap(s.title, '400 52px Michroma', W - M * 2);
  const top = 220 + titles.length * 66 + 60;
  c.width = W;
  c.height = top + rows.reduce((h, r) => h + rowH(r) + 16, 0) + 90;
  g.fillStyle = '#d6dede';
  g.fillRect(0, 0, W, c.height);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, 1000);
  glow.addColorStop(0, '#0fd3c5');
  glow.addColorStop(0.34, '#0fd3c599');
  glow.addColorStop(1, '#0fd3c500');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, c.height);
  g.fillStyle = '#0e0e0e';
  g.font = '400 28px Michroma';
  g.fillText('Testbayz', M, 92);
  g.fillRect(M, 124, W - M * 2, 1);
  g.font = '400 52px Michroma';
  titles.forEach((l, i) => g.fillText(l, M, 220 + i * 66));
  g.font = '400 24px Outfit';
  g.fillText(`${s.item ? s.item + ', ' : ''}${s.stamp}, ${s.checked} of ${s.total} checked`, M, top - 82, W - M * 2);
  g.fillText(s.device, M, top - 48);
  let y = top;
  for (const r of rows) {
    g.fillStyle = '#f7f6f4';
    g.fillRect(M, y, W - M * 2, rowH(r));
    g.fillStyle = r.status === 'pass' ? '#1f7a4d' : r.status === 'fail' ? '#c62828' : '#777';
    g.fillRect(M, y, 8, rowH(r));
    g.textAlign = 'right';
    g.font = '500 22px Outfit';
    g.fillText(`${r.status === 'pass' ? '✓ ' : r.status === 'fail' ? '! ' : ''}${r.label}`, W - M - 28, y + 50);
    g.textAlign = 'left';
    g.fillStyle = '#0e0e0e';
    g.font = '400 24px Michroma';
    g.fillText(r.name, M + 32, y + 51);
    let ly = y + 90;
    g.font = '400 22px Outfit';
    g.fillStyle = '#444';
    r.d.forEach(l => {
      g.fillText(l, M + 32, ly);
      ly += 30;
    });
    g.font = '500 22px Outfit';
    g.fillStyle = '#0e0e0e';
    r.n.forEach(l => {
      g.fillText(l, M + 32, ly);
      ly += 30;
    });
    y += rowH(r) + 16;
  }
  return new Promise(done => c.toBlob(done, 'image/png'));
}

/* Report link: the results travel inside the address itself, after the #, so no server holds them */
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

export function packReport(s, notes) {
  const code = { pass: 1, fail: 2 };
  return b64(
    JSON.stringify({
      v: 1,
      t: Date.now(),
      d: s.device,
      ...(s.item && { i: s.item }),
      r: s.rows.map(r => [r.id, code[r.status] || 0, r.detail.slice(0, 200), notes ? r.note.slice(0, 200) : ''])
    })
  );
}

/* Anyone can write a link, so trust nothing in it */
export function unpackReport(data) {
  try {
    if (data.length > 40000) return null;
    const j = JSON.parse(unb64(data));
    const str = x => (typeof x === 'string' ? x.slice(0, 200) : '');
    const seen = new Set();
    if (j.v !== 1 || !Array.isArray(j.r)) return null;
    const rows = j.r.slice(0, TOOLS.length + HANDS.length).flatMap(x => {
      const t = Array.isArray(x) && [...TOOLS, ...HANDS].find(item => item.id === x[0]);
      if (!t || seen.has(t.id)) return [];
      seen.add(t.id);
      const status = x[1] === 1 ? 'pass' : x[1] === 2 ? 'fail' : '';
      return [{ id: t.id, name: t.name, status, label: rowLabel(t.id, status), detail: str(x[2]), note: str(x[3]) }];
    });
    const when = new Date(Number(j.t));
    return rows.length
      ? {
          rows,
          item: str(j.i).slice(0, 60),
          device: str(j.d),
          stamp: isNaN(when) ? '' : when.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
        }
      : null;
  } catch {
    return null;
  }
}

const reportLink = data =>
  SITE ? new URL(url('report'), location.href).href.split('#')[0] + '#r=' + data : location.href.split('#')[0] + '#/r=' + data;

export function sharedPage(app, data) {
  const s = unpackReport(data);
  if (!s) {
    app.innerHTML = `<div class="testhead"><div><h1>This report link doesn’t work</h1><p>It may have been cut off when it was copied. Ask the sender for the link again.</p></div></div><div class="row" style="padding-bottom:var(--s6)"><a class="btn dot" href="${url('')}">Test my own device</a></div>`;
    return;
  }
  const bad = s.rows.filter(r => r.status === 'fail').length;
  const open = s.rows.filter(r => !r.status).length;
  app.innerHTML = `<div class="testhead"><div><h1>${s.item ? buyVerdict(s.rows)[1] : bad ? `${bad} ${bad > 1 ? 'items need' : 'item needs'} attention` : open ? 'Check not finished' : 'All clear'}</h1>
   ${s.item ? `<p><strong>${esc(s.item)}</strong></p>` : ''}<p>A report someone shared with you${s.stamp ? `, dated ${esc(s.stamp)}` : ''}. Testbayz can’t verify it.</p><p>${esc(s.device)}</p></div></div>
   <ul class="results">${s.rows
     .map(
       r =>
         `<li class="${r.status}"><div class="rhead"><h2>${r.id.startsWith('u-') ? r.name : `<a href="${url(r.id)}">${r.name}</a>`}</h2><span class="status ${r.status}">${mark(r.status)}${r.label}</span></div>
    <p class="detail">${esc(r.detail)}</p>${r.note ? `<p class="detail">Note: ${esc(r.note)}</p>` : ''}</li>`
     )
     .join('')}</ul>
   <div class="row" style="padding-bottom:var(--s6)"><a class="btn dot" href="${url('')}">Test my own device</a></div>`;
}

/* Social cards: names and outcomes only, never notes or device names */
export async function asCard(s, story) {
  await Promise.all(['400 60px Michroma', '400 30px Outfit', '500 30px Outfit'].map(f => document.fonts.load(f)));
  const W = 1080;
  const H = story ? 1920 : 1080;
  const M = 72;
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  c.width = W;
  c.height = H;
  g.fillStyle = '#0e0e0e';
  g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, story ? 1150 : 850);
  glow.addColorStop(0, '#0fd3c5');
  glow.addColorStop(0.3, '#0fd3c588');
  glow.addColorStop(1, '#0fd3c500');
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  const top = story ? 310 : 92; /* stories: keep clear of the app's profile header */
  g.fillStyle = '#fff';
  g.font = `400 ${story ? 44 : 34}px Michroma`;
  g.fillText('Testbayz', M, top);
  const passed = id => s.rows.some(r => r.id === id && r.status === 'pass');
  const bad = s.rows.some(r => r.status === 'fail');
  const title = !s.kind && !bad && ['mic', 'speaker', 'webcam'].every(passed) ? 'Ready for my call' : s.title;
  const size = story ? 92 : 62;
  g.font = `400 ${size}px Michroma`;
  const lines = title.split(' ').reduce(
    (out, w) => {
      const next = out.at(-1) ? out.at(-1) + ' ' + w : w;
      g.measureText(next).width <= W - M * 2 ? (out[out.length - 1] = next) : out.push(w);
      return out;
    },
    ['']
  );
  let y = top + (story ? 170 : 118);
  g.fillStyle = '#fff';
  lines.forEach(l => {
    g.fillText(l, M, y);
    y += size * 1.2;
  });
  g.font = `400 ${story ? 34 : 28}px Outfit`;
  g.fillText(`${s.stamp}, ${s.checked} of ${s.total} checked`, M, y - size * 0.45 + 20);
  y += story ? 56 : 24;
  const two = !story && s.rows.length > 5;
  const colW = two ? (W - M * 2 - 20) / 2 : W - M * 2;
  const per = two ? Math.ceil(s.rows.length / 2) : s.rows.length;
  const floor = story ? 1510 : 885;
  const rowH = Math.min(story ? 190 : 128, (floor - y) / per - 12);
  y += Math.max(0, (floor - y - per * (rowH + 12)) / 2); /* few results sit in the middle, not stranded at the top */
  s.rows.forEach((r, i) => {
    const x = M + (two ? Math.floor(i / per) * (colW + 20) : 0);
    const ry = y + (i % per) * (rowH + 12);
    const tone = r.status === 'pass' ? '#1f7a4d' : r.status === 'fail' ? '#c62828' : '#6b6b6b';
    g.fillStyle = '#f7f6f4';
    g.fillRect(x, ry, colW, rowH);
    g.fillStyle = tone;
    g.fillRect(x, ry, 10, rowH);
    const fs = Math.min(story ? 44 : 34, rowH * 0.42);
    g.fillStyle = '#0e0e0e';
    g.font = `500 ${fs}px Outfit`;
    g.textBaseline = 'middle';
    two ? g.fillText(r.name, x + 34, ry + rowH / 2, colW - 215) : g.fillText(r.name, x + 34, ry + rowH / 2);
    g.fillStyle = tone;
    g.textAlign = 'right';
    g.font = `500 ${fs * (two ? 0.82 : 0.9)}px Outfit`;
    g.fillText(
      two ? (r.status === 'pass' ? '✓' : r.status === 'fail' ? '! Problem' : 'Not checked') : mark(r.status) + r.label,
      x + colW - 24,
      ry + rowH / 2
    );
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
  });
  /* The dotted level meter from the footer */
  const LV = [2, 3, 2, 4, 3, 5, 4, 3, 5, 6, 5, 4, 6, 7, 6, 5, 6, 5, 4, 5, 6, 4, 3, 4, 3, 2, 3, 2];
  const step = (W - M * 2) / (LV.length * 4 - 1);
  const base = story ? 1720 : 1022;
  const tall = story ? 1.9 : 0.95;
  LV.forEach((n, i) => {
    for (let cx = 0; cx < 3; cx++) {
      for (let r = 0; r < Math.round(n * tall); r++) {
        const x = M + (i * 4 + cx) * step + step / 2;
        const t = x / W;
        g.fillStyle = `rgb(${Math.round(15 + 199 * t)},${Math.round(211 + 11 * t)},${Math.round(197 + 25 * t)})`;
        g.beginPath();
        g.arc(x, base - r * step, step * 0.38, 0, 6.2832);
        g.fill();
      }
    }
  });
  return new Promise(done => c.toBlob(done, 'image/png'));
}

/* The link and social card controls on the report page */
function shareTools(msg) {
  const notes = () => $('#incnotes').checked;
  const offline = location.protocol === 'file:';
  $('#link').disabled = offline;
  $('#filehint').hidden = !offline;
  $('#link').onclick = async () => {
    const link = reportLink(packReport(summary(), notes()));
    $('#linkbox').hidden = false;
    $('#linkout').value = link;
    try {
      await navigator.clipboard.writeText(link);
      say(msg, 'Report link copied.');
    } catch {
      $('#linkout').select();
      say(msg, 'Select the link and copy it.');
    }
  };
  const stale = () => ($('#linkbox').hidden = true);
  $('#incnotes').onchange = stale;
  let format = 'square';
  let blob;
  let shownUrl;
  let turn = 0;
  const name = () => `testbayz-${format === 'story' ? 'story-9x16' : 'post-1x1'}.png`;
  async function draw() {
    const n = ++turn;
    const b = await asCard(summary(), format === 'story');
    if (n !== turn || !$('#card')) return;
    blob = b;
    if (shownUrl) URL.revokeObjectURL(shownUrl);
    shownUrl = URL.createObjectURL(b);
    const img = $('#card');
    img.src = shownUrl;
    img.className = format;
    img.alt = `Preview of your ${format === 'story' ? '9:16 story' : '1:1 square'} result card`;
    $('#cardshare').hidden = !navigator.canShare?.({ files: [new File([b], name(), { type: 'image/png' })] });
  }
  onLeave(() => {
    if (shownUrl) URL.revokeObjectURL(shownUrl);
  });
  document.querySelectorAll('[data-format]').forEach(
    b =>
      (b.onclick = () => {
        format = b.dataset.format;
        document.querySelectorAll('[data-format]').forEach(x => x.setAttribute('aria-pressed', x === b));
        draw();
      })
  );
  $('#cardget').onclick = () => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = shownUrl;
    a.download = name();
    a.click();
    say(msg, 'Card downloaded.');
  };
  $('#cardshare').onclick = async () => {
    try {
      await navigator.share({ files: [new File([blob], name(), { type: 'image/png' })], title: 'Testbayz result' });
    } catch (e) {
      if (e.name !== 'AbortError') say(msg, 'Sharing didn’t work here. Download the card instead.', true);
    }
  };
  draw();
  return () => {
    stale();
    draw();
  };
}

export function report(app) {
  settle();
  const run = getRun();
  if (run?.active && run.ids.every(id => results[id])) {
    run.active = false;
    saveRun();
  }
  const s = summary();
  if (!s.rows.length) {
    app.innerHTML = `<div class="testhead"><div><h1>No report yet</h1><p>Run a guided check, or mark any test as working or not. Your results collect here.</p></div></div>
    <div class="row" style="padding-bottom:var(--s6)"><a class="btn dot" href="${url('run')}">Start guided check</a></div>`;
    return;
  }
  app.innerHTML = `
  <div class="testhead"><div><h1>${s.title}</h1>${s.item ? `<p><strong>${esc(s.item)}</strong></p>` : ''}<p>${s.stamp}, ${s.checked} of ${s.total} checked</p><p id="device">${esc(s.device)}</p></div><a class="btn line noprint" href="${url(s.kind ? 'used' : 'run')}">${s.kind ? 'New buying check' : 'New guided check'}</a></div>
  ${s.kind ? (([state, , words]) => `<div class="answer ${state}"><p>${words}</p></div>`)(buyVerdict(s.rows)) : ''}
  <ul class="results">${s.rows
    .map(
      r => `<li class="${r.status}">
    <div class="rhead"><h2>${r.id.startsWith('u-') ? r.name : `<a href="${url(r.id)}">${r.name}</a>`}</h2><span class="status ${r.status}">${r.status === 'pass' ? '✓ ' : r.status === 'fail' ? '! ' : ''}${r.label}</span></div>
    ${r.id.startsWith('u-') ? `<p class="how noprint">${HANDS.find(h => h.id === r.id).how[s.kind]}</p>${handButtons(HANDS.find(h => h.id === r.id))}` : ''}<p class="detail">${esc(r.detail)}</p>${changed(r.id) ? `<p class="changed">${changed(r.id)}</p>` : ''}
    <label class="note">Note<input type="text" data-note="${r.id}" value="${esc(r.note)}" maxlength="200" placeholder="Add what you noticed"></label></li>`
    )
    .join('')}</ul>
  <div class="share noprint">
   <h2>Send a link</h2>
   <p>A friend or IT person can open it with no account. The results${s.item ? ' and the item name' : ''} are stored inside the link, so anyone who has it can read them.</p>
   <label class="switch"><input type="checkbox" role="switch" id="inc" ${getIncludeDevice() ? 'checked' : ''}>Include device details</label>
   <label class="switch"><input type="checkbox" role="switch" id="incnotes">Include my notes in the link</label>
   <button class="btn dot" id="link">Copy report link</button>
   <p id="filehint" hidden>Links work once the site is online. From a file on your computer, send the image or text instead.</p>
   <label class="note" id="linkbox" hidden>Your report link<input type="text" id="linkout" readonly></label>
   <h2>Post a result card</h2>
   <p>Cards show test names and outcomes only, without notes or device details.</p>
   <div class="seg light" role="group" aria-label="Card shape"><button data-format="square" aria-pressed="true">Square 1:1</button><button data-format="story" aria-pressed="false">Story 9:16</button></div>
   <img id="card" alt="" width="1080" height="1080">
   <div class="row"><button class="btn dot" id="cardget">Download card</button><button class="btn line" id="cardshare" hidden>Share card…</button></div>
   <h2>Full report</h2>
   <div class="row"><button class="btn line" id="png">Download image</button><button class="btn line" id="pdf">Print or save as PDF</button><button class="btn line" id="copy">Copy as text</button><button class="btn line" id="send" hidden>Share…</button></div>
   <p class="msg" id="msg" role="status"></p>
   ${s.kind ? '<h2>Before you hand it back</h2><p>If this is the seller’s device, send yourself the link or image first. Then clear the results saved in this browser.</p><button class="btn line" id="wipe">Clear results from this device</button>' : ''}
  </div>`;

  wireHands(app, id => {
    const y = scrollY;
    leave();
    report(app);
    scrollTo(0, y);
    $(`[data-hand="${id}"]`).focus({ preventScroll: true });
  });
  if (s.kind) {
    $('#wipe').onclick = () => {
      wipe();
      go('');
    };
  }
  const msg = $('#msg');
  const refresh = shareTools(msg);
  app.querySelectorAll('[data-note]').forEach(
    i =>
      (i.oninput = () => {
        meta[i.dataset.note] = { ...meta[i.dataset.note], note: i.value };
        saveMeta();
        $('#linkbox').hidden = true;
      })
  );
  $('#inc').onchange = e => {
    setIncludeDevice(e.target.checked);
    const n = summary();
    $('#device').textContent = n.device;
    app.querySelectorAll('.results .detail').forEach((p, i) => (p.textContent = n.rows[i].detail));
    refresh();
  };
  $('#copy').onclick = () =>
    (navigator.clipboard?.writeText(asText(summary())) || Promise.reject()).then(
      () => say(msg, 'Report copied.'),
      () => say(msg, 'Copying is blocked here. Download the image instead.', true)
    );
  $('#pdf').onclick = () => print();
  $('#png').onclick = async () => {
    const blobUrl = URL.createObjectURL(await asImage(summary()));
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = 'testbayz-report.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
    say(msg, 'Image downloaded.');
  };
  const file = blob => new File([blob], 'testbayz-report.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file(new Blob())] })) {
    $('#send').hidden = false;
    $('#send').onclick = async () => {
      try {
        await navigator.share({ files: [file(await asImage(summary()))], title: 'Testbayz report' });
      } catch (e) {
        if (e.name !== 'AbortError') say(msg, 'Sharing didn’t work here. Download the image instead.', true);
      }
    };
  }
}
