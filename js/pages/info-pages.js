/* FAQ, guides, supporting pages and the content section rendered below each view */
import { CONTENT } from '../content.js';
import { $, SITE, meta, past, results, url, wipe } from '../state.js';
import { TOOLS } from '../tools.js';

export const CF_TOKEN = SITE && window.TESTBAY_CF_TOKEN;
if (CF_TOKEN && !location.hash.startsWith('#r=')) {
  /* never measure a shared report's address */
  const s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.dataset.cfBeacon = JSON.stringify({ token: CF_TOKEN });
  document.head.append(s);
}

/* Custom architectural line-art SVG icons (32x32 grid, uniform 1.6 stroke) */
export const GUIDE_ICONS = {
  'g-mic':
    '<rect x="11" y="4" width="8" height="14" rx="4"/><path d="M7.5 14.5a7.5 7.5 0 0 0 15 0M15 22v5M10.5 27h9"/><path class="ic-wave" d="M24.5 9.5a5 5 0 0 1 0 7M27.2 7a8.5 8.5 0 0 1 0 12"/>',
  'g-camera':
    '<rect x="3" y="8" width="26" height="17" rx="2.5"/><path d="M10 8l2-3h8l2 3"/><g class="ic-lens"><circle cx="16" cy="16.5" r="5.2"/><circle cx="16" cy="16.5" r="1.8"/></g><circle class="ic-dot" cx="24.5" cy="12" r="1.2"/>',
  'g-sound':
    '<path d="M4 12h5.5L16.5 6v20l-7-6H4z"/><path class="ic-wave" d="M21 11.5a6.2 6.2 0 0 1 0 9"/><path class="ic-wave ic-wave-2" d="M24.5 8a11 11 0 0 1 0 16"/>',
  'g-keys':
    '<rect x="4" y="18" width="24" height="9" rx="2"/><path d="M16 14v4"/><g class="ic-cap"><rect x="7" y="5" width="18" height="10" rx="2"/><path d="M12 10h8"/></g><circle class="ic-dot" cx="23.5" cy="22.5" r="1.2"/>',
  'g-mouse':
    '<rect x="9" y="6" width="14" height="22" rx="7"/><path d="M16 6v8M9 14h14"/><path class="ic-pulse" d="M7 9.5C5.2 7.8 5.2 5 7 3.3M25 9.5c1.8-1.7 1.8-4.5 0-6.2"/>',
  'g-choppy':
    '<path d="M4 25h24"/><path d="M7 25v-5M12 25v-9M17 25v-13M22 25v-7M27 25v-17"/><path class="ic-wave" d="M4 13l5-3 4 4 6-8 5 4 4-4"/>'
};

export const INFO_ICONS = {
  browser:
    '<rect x="3" y="5" width="26" height="22" rx="2.5"/><path d="M3 11h26"/><circle cx="7" cy="8" r="1"/><circle cx="11" cy="8" r="1"/><path class="ic-wave" d="M10 18l4-3.5L10 11"/><path class="ic-wave" d="M16 20h6"/>',
  suite:
    '<rect x="4" y="4" width="10" height="10" rx="1.5"/><rect x="18" y="4" width="10" height="10" rx="1.5"/><rect x="4" y="18" width="10" height="10" rx="1.5"/><rect class="ic-cap" x="18" y="18" width="10" height="10" rx="1.5"/>',
  report:
    '<path d="M7 4h13l5 5v19H7z"/><path d="M20 4v5h5"/><path class="ic-wave" d="M11 15l3 3 6-6"/><path d="M11 23h10"/>',
  offline:
    '<path d="M6 15a11 11 0 0 1 20 0"/><path d="M10 19a6.5 6.5 0 0 1 12 0"/><circle class="ic-dot" cx="16" cy="24" r="1.8"/><path class="ic-wave" d="M5 27L27 5"/>',
  lock:
    '<rect x="6" y="14" width="20" height="14" rx="2.5"/><path class="ic-cap" d="M10.5 14V10a5.5 5.5 0 0 1 11 0v4"/><circle class="ic-dot" cx="16" cy="21" r="2"/>',
  shield:
    '<path d="M16 3l11 4.5v8.2c0 6.8-4.7 11.4-11 13.3-6.3-1.9-11-6.5-11-13.3V7.5z"/><path class="ic-wave" d="M11.5 16.5l3 3 6.5-6.5"/>',
  hash:
    '<path d="M12 5L9 27M23 5l-3 22M5 12h22M4 20h22"/><circle class="ic-dot" cx="16" cy="16" r="2"/>',
  wipe:
    '<path d="M5 9h22M12 9V6h8v3"/><path d="M8 9l1.5 18h13L24 9"/><path class="ic-wave" d="M13 14v8M19 14v8"/>'
};

const ARROW_SVG =
  '<svg class="ic-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

const iconSvg = (pathData, cls = '') =>
  `<svg class="custom-ic${cls ? ' ' + cls : ''}" viewBox="0 0 32 32" aria-hidden="true">${pathData}</svg>`;

export const guideCards = ids =>
  `<ul class="cards">${ids
    .map(id => {
      const g = CONTENT.guides[id];
      const tool = CONTENT.tools[g.tool];
      const stepsCount = g.sections.length;
      const icon = GUIDE_ICONS[id] || TOOLS.find(t => t.id === g.tool)?.icon || '';
      return `<li>
        <article class="guide-card">
          <div class="guide-card-top">
            <span class="guide-icon-box" aria-hidden="true">${iconSvg(icon)}</span>
            <span class="guide-count">${stepsCount} checks</span>
          </div>
          <h3><a class="card-link" href="${url(id)}">${g.h1}</a></h3>
          <p class="guide-desc">${g.description}</p>
          <footer class="guide-card-foot">
            <a class="guide-tool-link" href="${url(g.tool)}">Try ${tool.h1.toLowerCase()}</a>
            <span class="guide-go" aria-hidden="true">${ARROW_SVG}</span>
          </footer>
        </article>
      </li>`;
    })
    .join('')}</ul>`;

export const niceDate = d =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export const faqList = items =>
  `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;

export const toolLinks = skip =>
  `<ul class="links">${TOOLS.filter(t => t.id !== skip)
    .map(t => `<li><a href="${url(t.id)}">${CONTENT.tools[t.id].h1}</a></li>`)
    .join('')}</ul>`;

export const head = (title, intro) => `<div class="testhead"><div><h1>${title}</h1><p>${intro}</p></div></div>`;

function renderPillars(pillars) {
  return `<section class="pillar-grid" aria-label="Key highlights">${pillars
    .map(
      p => `<article class="pillar-card">
      <span class="pillar-icon-box" aria-hidden="true">${iconSvg(INFO_ICONS[p.icon] || '')}</span>
      <div>
        <h2>${p.title}</h2>
        <p>${p.text}</p>
      </div>
    </article>`
    )
    .join('')}</section>`;
}

function renderSections(sections) {
  return sections
    .map(
      s => `<section class="info-block" id="${s.id}">
      <h2>${s.h2}</h2>
      ${(s.paragraphs || []).map(p => `<p>${p}</p>`).join('')}
      ${s.bullets ? `<ul class="info-list">${s.bullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      ${s.link ? `<p class="info-ext"><a class="btn line" href="${s.link[1]}" rel="noopener">${s.link[0]}</a></p>` : ''}
    </section>`
    )
    .join('');
}

export function guidesPage(app) {
  app.innerHTML =
    head(
      'Troubleshooting guides',
      'Practical fixes for silent microphones, black webcams, missing audio, stuck keys, mouse double-clicks and choppy video calls.'
    ) +
    guideCards(Object.keys(CONTENT.guides)) +
    `<section class="guide-band dark">
      <div>
        <h2>Not sure which device is failing?</h2>
        <p>Run the one-screen video call check or step through a full guided check to isolate the fault in under two minutes.</p>
      </div>
      <div class="row">
        <a class="btn dot" href="${url('call')}">Open call check</a>
        <a class="btn line" href="${url('run')}">Start guided check</a>
        <a class="btn line" href="${url('used')}">Buying used checklist</a>
      </div>
    </section>`;
}

export function guidePage(app, id) {
  const g = CONTENT.guides[id];
  const tool = CONTENT.tools[g.tool];
  app.innerHTML =
    head(g.h1, g.intro) +
    `<article class="guide">
   <div class="try"><a class="btn dot" href="${url(g.tool)}">Open the ${tool.h1.toLowerCase()}</a></div>
   ${g.sections.map(([h, steps]) => `<h2>${h}</h2><ul>${steps.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}
   <div class="meta"><p>Last checked ${niceDate(g.updated)}. Menu names can change after system updates.</p><p>Official help:</p><ul>${g.sources.map(([n, u]) => `<li><a href="${u}" rel="noopener">${n}</a></li>`).join('')}</ul></div></article>`;
}

export function faqPage(app) {
  app.innerHTML =
    head('Frequently asked questions', 'General answers are here. Each test page also has its own questions.') +
    `<section class="section">${faqList(CONTENT.home.faq)}</section>`;
}

export function aboutPage(app) {
  const a = CONTENT.about;
  app.innerHTML =
    head(a.h1, a.intro) +
    renderPillars(a.pillars) +
    `<div class="info-layout">
      <div class="info-main">${renderSections(a.sections)}</div>
      <aside class="info-aside dark">
        <h2>At a glance</h2>
        <dl class="spec-list">${a.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        <div class="aside-actions">
          <a class="btn dot" href="${url('run')}">Start guided check</a>
          <a class="btn line" href="${url('privacy')}">Read privacy policy</a>
        </div>
      </aside>
    </div>`;
}

export function privacyPage(app) {
  const p = CONTENT.privacy;
  const savedCount = Object.keys(results).length;
  const historyCount = Object.values(past).reduce((n, arr) => n + (Array.isArray(arr) ? arr.length : 0), 0);
  const notesCount = Object.values(meta).filter(m => m?.note).length;

  const visitSection = `<section class="info-block" id="visit-statistics">
    <h2>Visit statistics and server logs</h2>
    <p>${
      CF_TOKEN
        ? 'This site counts aggregate visits with Cloudflare Web Analytics. Cloudflare states it uses no cookies or local storage for this and does not fingerprint visitors. It reports page views and page performance, never your hardware test results, camera feed, audio or key presses.'
        : 'No analytics scripts are switched on for this deployment.'
    } There are no user accounts, login forms or advertising trackers. The static hosting provider may keep standard HTTP access logs for security and uptime.</p>
  </section>`;

  const matrixRows = p.matrix
    .map(
      ([feat, where, ext, clear]) => `<tr>
      <th scope="row">${feat}</th>
      <td>${where}</td>
      <td><span class="badge-flow ${ext === 'No' ? 'local' : 'ext'}">${ext}</span></td>
      <td>${clear}</td>
    </tr>`
    )
    .join('');

  app.innerHTML =
    head(p.h1, p.intro) +
    renderPillars(p.pillars) +
    `<section class="info-table-section" aria-labelledby="data-flow-h">
      <h2 id="data-flow-h">Data flow by feature</h2>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Feature / data</th>
              <th scope="col">Where it stays</th>
              <th scope="col">Sent externally?</th>
              <th scope="col">How to clear</th>
            </tr>
          </thead>
          <tbody>${matrixRows}</tbody>
        </table>
      </div>
    </section>
    <div class="info-layout">
      <div class="info-main">${renderSections(p.sections)}${visitSection}</div>
      <aside class="info-aside dark">
        <h2>Your browser storage</h2>
        <dl class="spec-list">
          <div><dt>Saved verdicts</dt><dd id="priv-saved">${savedCount}</dd></div>
          <div><dt>Recorded test runs</dt><dd id="priv-hist">${historyCount}</dd></div>
          <div><dt>Saved notes</dt><dd id="priv-notes">${notesCount}</dd></div>
        </dl>
        <p class="aside-note">All entries live in this browser’s localStorage only.</p>
        <div class="aside-actions">
          <button class="btn dot" id="priv-wipe" type="button">Clear my local data</button>
          <a class="btn line" href="${url('about')}">About testbay</a>
        </div>
        <p class="msg" id="priv-msg" role="status"></p>
      </aside>
    </div>`;

  const wipeBtn = $('#priv-wipe', app);
  const msg = $('#priv-msg', app);
  if (wipeBtn) {
    wipeBtn.onclick = () => {
      wipe();
      try {
        localStorage.removeItem('testbay-layout');
      } catch {}
      $('#priv-saved', app).textContent = '0';
      $('#priv-hist', app).textContent = '0';
      $('#priv-notes', app).textContent = '0';
      msg.textContent = 'Local verdicts, history, notes and layout preferences cleared.';
    };
  }
}

export function renderContent(id) {
  const box = $('#content');
  const c = CONTENT.tools[id];
  if (c) {
    box.innerHTML = `<section class="section"><h2>Questions about this test</h2>${faqList(c.faq)}</section>${
      Object.keys(CONTENT.guides).some(k => CONTENT.guides[k].tool === id)
        ? `<section class="section"><h2>If something is wrong</h2>${guideCards(Object.keys(CONTENT.guides).filter(k => CONTENT.guides[k].tool === id))}</section>`
        : ''
    }<section class="section"><h2>More tests</h2>${toolLinks(id)}</section>`;
  } else if (!id) {
    box.innerHTML = `<section class="section"><h2>How it works</h2><ol class="steps"><li><strong>Pick a test</strong>Choose one device, or start a guided check for several.</li><li><strong>Try it</strong>Press, speak, play or look, and watch what the page picks up.</li><li><strong>Keep the result</strong>Mark it working or not, then share the report if you need help.</li></ol></section>
   <section class="section"><h2>Fix a problem</h2>${guideCards(['g-mic', 'g-camera', 'g-sound'])}<p><a class="btn line" href="${url('guides')}">All guides</a></p></section>
   <section class="section"><h2>Frequently asked questions</h2>${faqList(CONTENT.home.faq.slice(0, 3))}<p style="margin-top:var(--s4)"><a class="btn line" href="${url('faq')}">All questions</a></p></section>`;
  } else if (CONTENT.guides[id]) {
    box.innerHTML = `<section class="section"><h2>More guides</h2>${guideCards(Object.keys(CONTENT.guides).filter(k => k !== id).slice(0, 3))}</section>`;
  } else if (id === 'guides') {
    box.innerHTML = `<section class="section"><h2>Troubleshooting FAQ</h2>${faqList(CONTENT.guidesFaq)}</section><section class="section"><h2>All hardware tests</h2>${toolLinks()}</section>`;
  } else if (id === 'about') {
    box.innerHTML = `<section class="section"><h2>Questions about testbay</h2>${faqList(CONTENT.about.faq)}</section><section class="section"><h2>Explore all 11 hardware tests</h2>${toolLinks()}</section>`;
  } else if (id === 'privacy') {
    box.innerHTML = `<section class="section"><h2>Privacy questions</h2>${faqList(CONTENT.privacy.faq)}</section><section class="section"><h2>Run a local test</h2>${toolLinks()}</section>`;
  } else if (id === 'call') {
    box.innerHTML = `<section class="section"><h2>If something is wrong</h2>${guideCards(['g-mic', 'g-camera', 'g-sound'])}</section>`;
  } else if (id === 'used') {
    box.innerHTML = `<section class="section"><h2>Questions about buying used</h2>${faqList(CONTENT.used.faq)}<div class="prose"><h2>Official help</h2><ul class="links">${CONTENT.used.sources.map(([n, u]) => `<li><a href="${u}" rel="noopener">${n}</a></li>`).join('')}</ul></div></section>`;
  } else if (id === 'faq') {
    box.innerHTML = `<section class="section"><h2>Questions by test</h2>${toolLinks()}</section>`;
  } else {
    box.innerHTML = '';
  }
}
