/* Generates all 27 separate SEO-ready HTML pages, sitemap.xml, and robots.txt for Testbayz.
   Usage: SITE_URL=https://testbayz.app node scripts/build-pages.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTENT } from '../js/content.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (process.env.SITE_URL || 'https://testbayz.app').replace(/\/+$/, '');
const TODAY = '2026-12-30';

const esc = s =>
  String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const jsonLd = obj =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const pageUrl = slug => (slug ? `${SITE_URL}/${slug}/` : `${SITE_URL}/`);

const relHref = (root, id) => {
  if (!id) return root === './' ? './' : root;
  const slug = CONTENT.slugs[id];
  return slug ? `${root}${slug}/` : root;
};

function faqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  };
}

function breadcrumbs(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, item], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item
    }))
  };
}

function buildSchemas(id, slug, title, description) {
  const canonical = pageUrl(slug);
  const schemas = [];

  if (!id) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Testbayz',
      url: `${SITE_URL}/`,
      description
    });
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Testbayz',
      url: `${SITE_URL}/`,
      description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    });
    schemas.push(faqSchema(CONTENT.home.faq));
    return schemas;
  }

  if (CONTENT.tools[id]) {
    const t = CONTENT.tools[id];
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `${t.h1} — Testbayz`,
      url: canonical,
      description: t.description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
    });
    schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], [t.h1, canonical]]));
    if (t.faq?.length) schemas.push(faqSchema(t.faq));
    return schemas;
  }

  if (CONTENT.guides[id]) {
    const g = CONTENT.guides[id];
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: g.h1,
      description: g.description,
      url: canonical,
      dateModified: g.updated,
      step: g.sections.map(([name, bullets], i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name,
        text: bullets.join(' ')
      }))
    });
    schemas.push(
      breadcrumbs([
        ['Home', `${SITE_URL}/`],
        ['Guides', pageUrl(CONTENT.slugs.guides)],
        [g.label, canonical]
      ])
    );
    return schemas;
  }

  if (id === 'faq') {
    schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], ['FAQ', canonical]]));
    schemas.push(faqSchema(CONTENT.home.faq));
    return schemas;
  }

  if (id === 'used') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonical
    });
    schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], ['Buying used', canonical]]));
    schemas.push(faqSchema(CONTENT.used.faq));
    return schemas;
  }

  if (id === 'guides') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonical,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: Object.entries(CONTENT.guides).map(([, g], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: g.h1,
          url: pageUrl(g.slug)
        }))
      }
    });
    schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], ['Guides', canonical]]));
    if (CONTENT.guidesFaq?.length) schemas.push(faqSchema(CONTENT.guidesFaq));
    return schemas;
  }

  if (id === 'about') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: title,
      description,
      url: canonical,
      mainEntity: {
        '@type': 'WebApplication',
        name: 'Testbayz',
        url: `${SITE_URL}/`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true
      }
    });
    schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], ['About', canonical]]));
    if (CONTENT.about?.faq?.length) schemas.push(faqSchema(CONTENT.about.faq));
    return schemas;
  }

  if (id === 'privacy') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonical
    });
    schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], ['Privacy', canonical]]));
    if (CONTENT.privacy?.faq?.length) schemas.push(faqSchema(CONTENT.privacy.faq));
    return schemas;
  }

  if (id === 'support') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonical
    });
    schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], ['Support', canonical]]));
    if (CONTENT.support?.faq?.length) schemas.push(faqSchema(CONTENT.support.faq));
    return schemas;
  }

  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: canonical
  });
  const labelMap = {
    call: 'Call check',
    run: 'Guided check',
    report: 'Report'
  };
  schemas.push(breadcrumbs([['Home', `${SITE_URL}/`], [labelMap[id] || title, canonical]]));
  return schemas;
}

/* Pre-rendered semantic HTML for crawlers & no-JS fallback (replaced seamlessly on JS boot) */
function staticFallback(id, title, description, root) {
  if (!id) {
    return `<h1>Check your gear before the call</h1><p>${esc(description)}</p><noscript><p>Turn on JavaScript to run the tests.</p></noscript>`;
  }
  if (CONTENT.tools[id]) {
    const t = CONTENT.tools[id];
    const faq = t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
    return `<h1>${esc(t.h1)}</h1><p>${esc(t.description)}</p><noscript><p>Turn on JavaScript to run this hardware test.</p></noscript><section class="section"><h2>Questions about this test</h2><div class="faq">${faq}</div></section>`;
  }
  if (CONTENT.guides[id]) {
    const g = CONTENT.guides[id];
    const secs = g.sections.map(([h, steps]) => `<h2>${esc(h)}</h2><ul>${steps.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
    return `<h1>${esc(g.h1)}</h1><p>${esc(g.intro)}</p><article class="guide">${secs}</article>`;
  }
  if (id === 'guides') {
    const list = Object.entries(CONTENT.guides)
      .map(([gid, g]) => `<li><a href="${relHref(root, gid)}"><strong>${esc(g.h1)}</strong> — ${esc(g.description)}</a></li>`)
      .join('');
    const faq = CONTENT.guidesFaq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
    return `<h1>Troubleshooting guides</h1><p>${esc(description)}</p><ul>${list}</ul><section class="section"><h2>Troubleshooting FAQ</h2><div class="faq">${faq}</div></section>`;
  }
  if (id === 'about') {
    const a = CONTENT.about;
    const secs = a.sections
      .map(
        s =>
          `<h2>${esc(s.h2)}</h2>${(s.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join('')}${
            s.bullets ? `<ul>${s.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
          }`
      )
      .join('');
    const faq = a.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('');
    return `<h1>${esc(a.h1)}</h1><p>${esc(a.intro)}</p><article>${secs}</article><section class="section"><h2>Questions about Testbayz</h2><div class="faq">${faq}</div></section>`;
  }
  if (id === 'privacy') {
    const p = CONTENT.privacy;
    const rows = p.matrix
      .map(
        ([feat, where, ext, clear]) =>
          `<tr><th>${esc(feat)}</th><td>${esc(where)}</td><td>${esc(ext)}</td><td>${esc(clear)}</td></tr>`
      )
      .join('');
    const secs = p.sections
      .map(
        s =>
          `<h2>${esc(s.h2)}</h2>${(s.paragraphs || []).map(t => `<p>${esc(t)}</p>`).join('')}${
            s.bullets ? `<ul>${s.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''
          }`
      )
      .join('');
    const faq = p.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('');
    return `<h1>${esc(p.h1)}</h1><p>${esc(p.intro)}</p><table><tbody>${rows}</tbody></table><article>${secs}</article><section class="section"><h2>Privacy questions</h2><div class="faq">${faq}</div></section>`;
  }
  if (id === 'support') {
    const s = CONTENT.support;
    const faq = s.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('');
    return `<h1>${esc(s.h1)}</h1><p>${esc(s.intro)}</p><p><a href="${esc(s.links.sponsor)}">Sponsor Testbayz on GitHub</a> · <a href="${esc(s.links.issues)}">Report a bug</a></p><section class="section"><h2>Support &amp; donation FAQ</h2><div class="faq">${faq}</div></section>`;
  }
  return `<h1>${esc(title.replace(/\s*\|\s*Testbayz$/i, ''))}</h1><p>${esc(description)}</p><noscript><p>Turn on JavaScript for interactive checks.</p></noscript>`;
}

function renderHtml({ id, slug, root, title, description, robots = 'index, follow' }) {
  const canonical = pageUrl(slug);
  const ogImage = `${SITE_URL}/og-image.png`;
  const ogType = CONTENT.guides[id] ? 'article' : 'website';
  const schemas = buildSchemas(id, slug, title, description).map(jsonLd).join('\n  ');
  const cssFiles = [
    'fonts.css',
    'base.css',
    'layout.css',
    'home.css',
    'tests.css',
    'keyboard.css',
    'report.css',
    'call-used.css',
    'content-footer.css'
  ];

  const link = target => relHref(root, target);
  const jumpHref = !id ? '#tools' : `${root}#tools`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0fd3c5">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${esc(robots)}">
  <link rel="canonical" href="${esc(canonical)}">
  <link rel="manifest" href="${root}manifest.webmanifest">
  <!-- Open Graph -->
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="Testbayz">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Testbayz — Browser Hardware Diagnostics">
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <!-- Structured Data -->
  ${schemas}
  <!-- Fonts: Michroma and Outfit, SIL Open Font License -->
  ${cssFiles.map(f => `<link rel="stylesheet" href="${root}css/${f}">`).join('\n  ')}
  <script>window.TESTBAY = { root: ${JSON.stringify(root)}, page: ${JSON.stringify(id)} };</script>
</head>
<body>
  <a class="skip" id="skiplink" href="#app">Skip to content</a>

  <header>
    <a class="brand" href="${link('')}">
      <svg viewBox="0 0 30 30" aria-hidden="true">
        <path d="M2 2h26v18l-8 8H2z" fill="#0e0e0e"/>
        <path d="M8 15l5 5 9-10" fill="none" stroke="#0fd3c5" stroke-width="3"/>
      </svg>
      Testbayz
    </a>
    <nav aria-label="Main">
      <a class="navlink wide" href="${link('call')}"${id === 'call' ? ' aria-current="page"' : ''}>Call check</a>
      <a class="navlink" href="${link('report')}"${id === 'report' ? ' aria-current="page"' : ''}>Report</a>
      <a class="navlink wide" href="${link('guides')}"${id === 'guides' || CONTENT.guides[id] ? ' aria-current="page"' : ''}>Guides</a>
      <a class="navlink wide" href="${link('faq')}"${id === 'faq' ? ' aria-current="page"' : ''}>FAQ</a>
      <a class="navlink wide" href="${link('support')}"${id === 'support' ? ' aria-current="page"' : ''}>Support</a>
      <a class="btn dot" id="jump" href="${jumpHref}">All tests</a>
    </nav>
  </header>

  <main class="frame">
    <div id="app" tabindex="-1">${staticFallback(id, title, description, root)}</div>
    <div id="content"></div>
  </main>

  <svg class="notch" viewBox="0 0 1000 48" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 0H110L132 44H600L616 14H836L860 0H962L1000 44V0"/>
  </svg>

  <footer class="dark">
    <div class="outro-top">
      <h2 class="cine">
        <span class="ln"><span>Be seen.</span></span>
        <span class="ln"><span>Be heard.</span></span>
        <span class="ln"><span>Check first.</span></span>
      </h2>
      <div class="outro-side">
        <p>Quick checks for your keyboard, mic, camera, screen and connection, right in your browser.</p>
        <div class="row">
          <a class="btn dot" href="${link('run')}">Start guided check</a>
          <a class="btn line" href="${link('guides')}">Read the guides</a>
        </div>
      </div>
    </div>

    <nav class="cols" aria-label="Footer">
      <div>
        <h3>Tests</h3>
        <ul class="two">
          <li><a href="${link('keyboard')}">Keyboard test</a></li>
          <li><a href="${link('mouse')}">Mouse test</a></li>
          <li><a href="${link('mic')}">Microphone test</a></li>
          <li><a href="${link('speaker')}">Speaker test</a></li>
          <li><a href="${link('webcam')}">Webcam test</a></li>
          <li><a href="${link('pixel')}">Dead pixel test</a></li>
          <li><a href="${link('touch')}">Touchscreen test</a></li>
          <li><a href="${link('gamepad')}">Gamepad test</a></li>
          <li><a href="${link('tone')}">Online tone generator</a></li>
          <li><a href="${link('screen')}">Screen resolution and refresh rate</a></li>
          <li><a href="${link('speed')}">Internet speed test</a></li>
        </ul>
      </div>
      <div>
        <h3>Guides</h3>
        <ul>
          <li><a href="${link('g-mic')}">Mic not working</a></li>
          <li><a href="${link('g-camera')}">Camera not working</a></li>
          <li><a href="${link('g-sound')}">No sound</a></li>
          <li><a href="${link('g-keys')}">Keys not working</a></li>
          <li><a href="${link('g-mouse')}">Mouse double-clicks</a></li>
          <li><a href="${link('g-choppy')}">Choppy calls</a></li>
        </ul>
      </div>
      <div>
        <h3>Help</h3>
        <ul>
          <li><a href="${link('call')}">Call check</a></li>
          <li><a href="${link('used')}">Buying used</a></li>
          <li><a href="${link('guides')}">All guides</a></li>
          <li><a href="${link('faq')}">FAQ</a></li>
          <li><a href="${link('report')}">Your report</a></li>
        </ul>
      </div>
      <div>
        <h3>Site</h3>
        <ul>
          <li><a href="${link('about')}">About</a></li>
          <li><a href="${link('privacy')}">Privacy</a></li>
          <li><a href="${link('support')}">Support &amp; share</a></li>
          <li><a href="${esc(CONTENT.support.links.sponsor)}" rel="noopener" target="_blank">Donate</a></li>
        </ul>
      </div>
    </nav>

    <div class="horizon" aria-hidden="true">
      <div class="bars">
        <i style="--h:18%;--d:0ms"></i><i style="--h:30%;--d:22ms"></i><i style="--h:24%;--d:44ms"></i>
        <i style="--h:46%;--d:66ms"></i><i style="--h:38%;--d:88ms"></i><i style="--h:62%;--d:110ms"></i>
        <i style="--h:50%;--d:132ms"></i><i style="--h:34%;--d:154ms"></i><i style="--h:56%;--d:176ms"></i>
        <i style="--h:78%;--d:198ms"></i><i style="--h:66%;--d:220ms"></i><i style="--h:48%;--d:242ms"></i>
        <i style="--h:84%;--d:264ms"></i><i style="--h:100%;--d:286ms"></i><i style="--h:72%;--d:308ms"></i>
        <i style="--h:58%;--d:330ms"></i><i style="--h:90%;--d:352ms"></i><i style="--h:68%;--d:374ms"></i>
        <i style="--h:44%;--d:396ms"></i><i style="--h:60%;--d:418ms"></i><i style="--h:76%;--d:440ms"></i>
        <i style="--h:52%;--d:462ms"></i><i style="--h:36%;--d:484ms"></i><i style="--h:54%;--d:506ms"></i>
        <i style="--h:42%;--d:528ms"></i><i style="--h:28%;--d:550ms"></i><i style="--h:40%;--d:572ms"></i>
        <i style="--h:22%;--d:594ms"></i><i style="--h:32%;--d:616ms"></i><i style="--h:16%;--d:638ms"></i>
      </div>
      <svg class="word" viewBox="0 0 1000 118">
        <defs>
          <linearGradient id="wg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#0fd3c5"/>
            <stop offset="1" stop-color="#d6dede"/>
          </linearGradient>
        </defs>
        <text x="0" y="114" font-size="150" textLength="1000" lengthAdjust="spacingAndGlyphs" fill="url(#wg)">
          <tspan data-k="t">T</tspan><tspan data-k="e">E</tspan><tspan data-k="s">S</tspan><tspan data-k="t">T</tspan><tspan data-k="b">B</tspan><tspan data-k="a">A</tspan><tspan data-k="y">Y</tspan><tspan data-k="z">Z</tspan>
        </text>
      </svg>
    </div>

    <p class="base">
      <span>© 2026 Testbayz</span>
      <span>Hover the name, or type its letters</span>
    </p>
  </footer>

  <script type="module" src="${root}js/main.js"></script>
</body>
</html>
`;
}

const PAGES = [
  { id: '', slug: '', title: CONTENT.home.title, description: CONTENT.home.description, priority: '1.0', changefreq: 'weekly' },
  ...Object.entries(CONTENT.tools).map(([id, t]) => ({
    id,
    slug: t.slug,
    title: t.title,
    description: t.description,
    priority: '0.9',
    changefreq: 'monthly'
  })),
  ...Object.entries(CONTENT.pages).map(([id, p]) => ({
    id,
    slug: p.slug,
    title: p.title,
    description: p.description,
    priority: id === 'call' || id === 'used' || id === 'guides' ? '0.8' : '0.6',
    changefreq: 'monthly',
    robots: id === 'report' ? 'noindex, follow' : 'index, follow'
  })),
  ...Object.entries(CONTENT.guides).map(([id, g]) => ({
    id,
    slug: g.slug,
    title: g.title,
    description: g.description,
    priority: '0.8',
    changefreq: 'monthly',
    lastmod: g.updated
  }))
];

for (const page of PAGES) {
  const depth = page.slug ? page.slug.split('/').length : 0;
  const root = depth === 0 ? './' : '../'.repeat(depth);
  const outPath = page.slug ? path.join(ROOT, page.slug, 'index.html') : path.join(ROOT, 'index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, renderHtml({ ...page, root }));
}

/* Generate sitemap.xml (excluding noindex report page) */
const sitemapUrls = PAGES.filter(p => p.robots !== 'noindex, follow')
  .map(
    p => `  <url>
    <loc>${esc(pageUrl(p.slug))}</loc>
    <lastmod>${p.lastmod || TODAY}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join('\n');

fs.writeFileSync(
  path.join(ROOT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`
);

/* Generate robots.txt */
fs.writeFileSync(
  path.join(ROOT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
);

console.log(`Generated ${PAGES.length} separate HTML pages, sitemap.xml (${PAGES.length - 1} URLs), and robots.txt for ${SITE_URL}`);
