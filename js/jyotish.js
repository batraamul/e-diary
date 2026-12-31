/* E-Diary — Notes & Life → Jyotish & Vastu (1.26.17.40), next to Pooja & Vrat: guidance for the week, the month and the year for you or
   anyone whose details you enter — astrology, numbers, Vastu, season and weather — with stress on career and recruitment, and the
   poojas that go with it. This small file only shows the page; the calculations (js/jyotishcalc.js), the words (js/jyotishtext.js)
   and the page itself (js/jyotishpage.js) are fetched when it is first opened, so that the diary starts as fast as before.
   Data: ED.store.data.jyotish = { people: [ { id, rel, name, nm (full name for the name number), z (birth date, time and place, coded so that
     it cannot be read at a glance; never shown again; not encryption), noTime, stage, field, goal, by, city {name, lat, lon, tz}, plan {goal, ids}, v (Vastu), updatedAt } ] } */
(function () {
  'use strict';
  const ED = window.ED; let job = null, failed = false;
  const one = n => new Promise((ok, no) => { const x = document.createElement('script'); x.src = 'js/' + n + '.js'; x.onload = () => { x.remove(); ok(); }; x.onerror = () => { x.remove(); no(new Error(n)); }; document.head.appendChild(x); });
  const load = () => job || (job = (async () => { try { if (!ED.jcalc) await one('jyotishcalc'); if (!ED.jtext) await one('jyotishtext'); if (!ED.jypage) await one('jyotishpage'); failed = false; } catch (err) { failed = true; job = null; } if (ED.state.tab === 'jyotish') ED.app.render(); })());
  const wait = t => '<div class="xp"><div class="pg-head st-head"><h2 class="pg-title">' + t + '</h2></div><p class="hint">' + (failed ? 'This page could not be fetched. Connect to the internet once and <button type="button" class="link-btn" data-act="jy-load">try again</button>; after that it works offline.' : 'Opening…') + '</p></div>';
  (ED.actions = ED.actions || {})['jy-load'] = () => { failed = false; ED.app.render(); };
  ED.actions['jy-go0'] = () => ED.go.tab('jyotish');
  ED.jyotish = { load };
  ED.views = ED.views || {};
  ED.views.jyotish = { id: 'jyotish', label: 'Jyotish & Vastu', left: () => ED.jypage ? ED.jypage.left() : wait('Jyotish &amp; Vastu'), right: () => ED.jypage ? ED.jypage.right() : wait('Career and recruitment'), mount(L, R) { if (!ED.jypage) { if (!failed) load(); } else ED.jypage.mount(L, R); } };
})();
