/* Buying a used device: hands-on checklist + browser hardware tests */
import { head } from './info-pages.js';
import { $, esc, getRun, go, load, meta, results, save, saveMeta, say, setRun, store, url } from '../state.js';
import { HANDS, KINDS, TOOLS, handButtons, handsFor, wireHands } from '../tools.js';

export function usedPage(app) {
  const run = getRun();
  let kind = run?.kind || (/Android|iPhone|iPad/.test(navigator.userAgent) ? 'phone' : 'laptop');
  /* Marks wait in a draft, so a new check never changes the last report */
  let draft = load('testbay-draft', {});
  if (!draft.marks || Date.now() - draft.at > 108e5) draft = { marks: {}, at: 0 };
  const going = run?.kind && run.ids.some(id => !results[id]);

  app.innerHTML =
    head(
      'Buying a used device',
      'Check it before you pay. Go through the by-hand list, run the tests, and leave with a report you can send to yourself or the seller.'
    ) +
    `
  ${going ? `<div class="strip"><p><strong>${esc(run.item || KINDS[run.kind].name)}</strong> is not finished yet.</p><a class="btn dot" href="${url(run.ids.find(id => !results[id]))}">Continue this check</a></div>` : ''}
  <div class="sheet">
   <fieldset><legend>What are you buying?</legend><div class="row">${Object.entries(KINDS)
     .map(([id, k]) => `<label class="choice"><input type="radio" name="kind" value="${id}" ${id === kind ? 'checked' : ''}>${k.name}</label>`)
     .join('')}</div></fieldset>
   <p id="where"></p>
   <label class="note" style="margin:0">Name it for the report (optional)<input type="text" id="item" maxlength="60" placeholder="Model or listing name" value="${esc(run?.kind ? run.item : '')}"></label>
   <section aria-labelledby="h-hand"><h2 id="h-hand">First, by hand</h2><p>A browser can’t see these. You can also fill them in on the report later.</p><ul class="hands" id="hands"></ul></section>
   <fieldset><legend>Then, run the tests</legend><div class="checks" id="picks"></div></fieldset>
   <p class="msg" id="stopmsg" role="status"></p>
   <div class="row"><button class="btn dot" id="begin">Start the tests</button><span id="howmany" aria-live="polite"></span></div>
  </div>`;

  const picks = () => [...app.querySelectorAll('#picks input:checked')].map(b => b.value);
  const count = () => {
    const n = picks().length;
    $('#howmany').textContent = n === 1 ? '1 test' : `${n} tests`;
    $('#begin').disabled = !n;
  };
  const warn = () =>
    say(
      $('#stopmsg'),
      draft.marks['u-lock'] === 'fail' && handsFor(kind).some(h => h.stop)
        ? 'Don’t pay while it is locked to someone else’s account.'
        : '',
      true
    );

  function draw() {
    $('#where').textContent = KINDS[kind].where;
    $('#hands').innerHTML = handsFor(kind)
      .map(h => `<li><div><strong>${h.name}</strong><p>${h.how[kind]}</p></div>${handButtons(h, draft.marks)}</li>`)
      .join('');
    $('#picks').innerHTML = KINDS[kind].tests
      .map(id => `<label class="choice"><input type="checkbox" value="${id}" checked>${TOOLS.find(t => t.id === id).name}</label>`)
      .join('');
    wireHands($('#hands'), warn, draft);
    app.querySelectorAll('#picks input').forEach(b => (b.onchange = count));
    count();
    warn();
  }

  app.querySelectorAll('[name=kind]').forEach(
    r =>
      (r.onchange = () => {
        kind = r.value;
        draw();
      })
  );
  $('#begin').onclick = () => {
    const ids = picks();
    const nextRun = { ids, active: true, kind, item: $('#item').value.trim(), at: Date.now() };
    ids.forEach(id => {
      delete results[id];
      delete meta[id];
    });
    HANDS.forEach(h => {
      delete results[h.id];
      delete meta[h.id];
      if (h.how[kind] && draft.marks[h.id]) {
        results[h.id] = draft.marks[h.id];
        meta[h.id] = { at: draft.at };
      }
    });
    store('testbay-draft', {});
    save();
    saveMeta();
    setRun(nextRun);
    go(ids[0]);
  };

  draw();
}
