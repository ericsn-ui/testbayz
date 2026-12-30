/* Application entry point, client-side router and offline Service Worker registration */
import { CONTENT } from './content.js';
import { initFooter } from './footer.js';
import { callPage } from './pages/call-check.js';
import { report, runSetup, sharedPage } from './pages/guided-report.js';
import { home } from './pages/home.js';
import { aboutPage, faqPage, guidePage, guidesPage, privacyPage, renderContent, supportPage } from './pages/info-pages.js';
import { testPage } from './pages/tool-page.js';
import { usedPage } from './pages/used-check.js';
import { $, SITE, leave, setEditingHome } from './state.js';
import { TOOLS } from './tools.js';
import { fill } from './ui.js';

const app = $('#app');

/* Global range slider fill */
document.addEventListener('input', e => e.target.type === 'range' && fill(e.target));

/* Service Worker for offline use */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register((SITE ? SITE.root : './') + 'sw.js').catch(() => {});
}

let firstLoad = true;

function route() {
  /* Redirect legacy #/<id> bookmarks to real static SEO pages */
  if (SITE && SITE.page === '' && location.hash.startsWith('#/')) {
    const legacy = location.hash.slice(2);
    if (legacy.startsWith('r=')) {
      location.replace(SITE.root + CONTENT.slugs.report + '/#r=' + legacy.slice(2));
      return;
    }
    if (CONTENT.slugs[legacy]) {
      location.replace(SITE.root + CONTENT.slugs[legacy] + '/');
      return;
    }
  }
  let id = SITE?.page;
  if (!SITE) {
    const hash = location.hash;
    if (hash && !hash.startsWith('#/')) {
      if (!firstLoad) return;
      id = '';
    } else {
      id = hash.slice(2);
    }
  }
  /* a shared report arrives in the address */
  let shared = null;
  if (!SITE && id.startsWith('r=')) {
    shared = id.slice(2);
    id = 'report';
  }
  if (SITE && id === 'report' && location.hash.startsWith('#r=')) {
    shared = location.hash.slice(3);
  }
  leave();
  const t = TOOLS.find(x => x.id === id);
  if (t) setEditingHome(false);
  const views = {
    '': () => home(app),
    run: () => runSetup(app),
    report: () => (shared === null ? report(app) : sharedPage(app, shared)),
    call: () => callPage(app),
    used: () => usedPage(app),
    faq: () => faqPage(app),
    about: () => aboutPage(app),
    privacy: () => privacyPage(app),
    support: () => supportPage(app),
    guides: () => guidesPage(app)
  };
  Object.keys(CONTENT.guides).forEach(k => (views[k] = () => guidePage(app, k)));
  if (t) testPage(app, t, route);
  else if (views[id]) views[id]();
  else if (!SITE) home(app);
  if (id !== '404') renderContent(t || views[id] ? id : '');
  if (!SITE) {
    document.title = (t ? CONTENT.tools[t.id].title : (CONTENT.pages[id] || CONTENT.guides[id])?.title) || CONTENT.home.title;
  }
  if (!firstLoad) window.scrollTo(0, 0);
  /* tell keyboard and screen reader users the page changed */
  const h = $('h1', app);
  if (h && !firstLoad) {
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }
  firstLoad = false;
}

addEventListener('hashchange', route);

$('#jump').onclick = e => {
  if (SITE && SITE.page !== '') return;
  e.preventDefault();
  if (!SITE && location.hash.length > 2) {
    history.pushState(null, '', '#/');
    route();
  }
  $('#tools').scrollIntoView();
};

$('#skiplink').onclick = e => {
  e.preventDefault();
  app.focus();
  app.scrollIntoView();
};

route();
if (location.hash === '#tools') $('#tools')?.scrollIntoView();
initFooter();
