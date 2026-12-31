/* E-Diary — 1.22: Settings → Pages & parts: hide a page, or a part of a page, for the time being.
   Nothing is deleted: hidden pages leave the tabs and the top bar, hidden parts leave their page; switch them on again
   and everything is there as before. Reminders and Daily tasks that come from a hidden page keep working.
   Data: settings.hidden = { <viewId>: 1, 'part:<page>.<part>': 1 }   (the Daily page cannot be hidden)
   ED.part('life.watch') → false when that part is hidden. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const VS = (ED.visibility = {});
  const S = () => ED.store.data.settings;
  ED.part = k => !((S() && S().hidden) || {})['part:' + k];
  /* the parts that can be hidden, by page */
  const PARTS = {
    daily: [['daily.load', 'Does the day fit: free time, Plan my day, start and close'], ['daily.question', 'Question of the day and “On this day”'], ['daily.study', 'Study sessions of the day'], ['daily.habits', 'Habits (and the mood card)'], ['mood', 'Mood card — “How is your day?”'], ['daily.quote', 'Quote of the day']],
    career: [['life.graph', 'Progress'], ['life.travel', 'Travel & Tour'], ['life.grocery', 'Grocery & home stock'], ['life.meals', 'Weekly meals'], ['life.wardrobe', 'Wardrobe'], ['life.watch', 'Watch list']],
    studyYear: [['study.insights', 'Insights tab'], ['study.matrix', 'Track matrix tab'], ['study.sources', 'Books & lectures tab'], ['study.topics', 'Topics tab'], ['study.research', 'Research papers tab'], ['study.bits', 'Science bits tab'], ['study.compass', 'Today’s study card at the top of each Study page']],
    health: [['health.vitals', 'Readings tab'], ['health.reports', 'Reports tab'], ['health.card', 'Medical cards tab']],
    pooja: [['pooja.aarti', 'Aartis & Mantras tab']],
    exercise: [['exercise.insights', 'Activity insights (day / week / month / year)']],
  };
  VS.PARTS = PARTS;
  const names = () => { const m = {}; (ED.SECTIONS || []).forEach(s => { m[s.id] = s.label.replace(/­/g, ''); }); (ED.ALLGROUPS || []).forEach(g => (g.views || []).forEach((v, i) => { if (g.names && g.names[i]) m[v] = g.names[i]; })); return m; };

  /* ---------------- 1.26.17.50: Simple mode — only the pages you use; the others are one click away and lose nothing ----------------
     settings.simple = { on, keep: { <viewId>: 1 } }. The first choice is made from what the diary holds and from the pages opened on this device. */
  const VK = 'e-diary-visits', views = () => (ED.ALLGROUPS || []).reduce((l, g) => l.concat(g.views), []);
  VS.visit = id => { if (id === VS._last) return; VS._last = id; const v = U.lsGet(VK, {}) || {}; v[id] = (v[id] || 0) + 1; U.lsSet(VK, v); };
  VS.used = () => {
    const d = ED.store.data, n = x => Array.isArray(x) ? x.filter(y => y && !y.sample).length : x && typeof x === 'object' ? Object.keys(x).length : 0, g = (k, f) => n((d[k] || {})[f]), v = U.lsGet(VK, {}) || {}, lvl = l => d.tasks.some(t => t.lvl === l && !t.sample), o = { daily: 1, monthly: 1 };
    const has = { weekly: lvl('week'), yearly: lvl('year'), events: n(d.events) > 3 || g('meetings', 'cals'), review: g('review', 'weeks'), bucket: g('bucket', 'list'), goals: n(d.goals) > 1, dreams: g('dreams', 'list'), manifest: g('manifest', 'days'), idealday: g('ideal', 'blocks'), career: n(d.notes) || g('lists', 'groc') || g('lists', 'trips'), board: g('board', 'list'), welfare: g('welfare', 'list'), pooja: g('pooja', 'daily') || g('pooja', 'texts'), jyotish: g('jyotish', 'people'),
      studyYear: g('study', 'sessions'), studyWeek: g('study', 'sessions'), studyMonth: g('study', 'sessions'), studyRoad: g('roadmap', 'subjects'), papers: g('papers', 'list'), finance: g('finance', 'records'), renewals: g('renewals', 'list'), meters: g('meters', 'list'), finplan: g('finance', 'goals'), interview: g('interview', 'list'), exam: g('exam', 'list'), projects: g('projects', 'list'), mindmap: g('maps', 'list'), jobs: g('jobs', 'items'), apps: g('apps', 'list'), health: g('health', 'meds') || g('health', 'visits'), exercise: g('exercise', 'log') || g('exercise', 'steps'), vault: g('vault', 'items') };
    views().forEach(id => { if (has[id] || (v[id] || 0) >= 5) o[id] = 1; }); return o;
  };
  VS.simple = on => { const s = S(); ED.store.checkpoint('Simple mode'); s.simple = Object.assign({}, s.simple, { on, keep: (s.simple && s.simple.keep) || VS.used() }); ED.store.commit(); if (!ED.shown(ED.state.tab)) ED.go.tab('daily'); ED.ui.undoToast(on ? 'Simple mode: ' + U.plural(views().filter(ED.shown).length, 'page') + ' shown' : 'All pages are shown'); };
  (ED.actions = ED.actions || {})['vs-simple'] = () => VS.simple(!ED.simple());
  const simpleHtml = () => { const s = S().simple || {}, k = s.keep || VS.used(), nm = names(), all = views().filter(v => !(S().hidden || {})[v]), n = all.filter(v => k[v] || v === 'daily').length; return '<h3 class="set-h">Simple mode</h3><label class="switch"><input type="checkbox" data-sm="on"' + (s.on ? ' checked' : '') + '><span class="track"></span><span>Show only the pages I use</span></label><p class="hint">' + (s.on ? n + ' of ' + all.length + ' pages are shown.' : 'Would show ' + n + ' of ' + all.length + ' pages.') + ' The others keep their data and reminders. The “All pages” button at the top brings them back at once.</p><details class="vs-dt"' + (s.on ? '' : '') + '><summary>Choose the pages</summary><div class="vs-gr">' + (ED.ALLGROUPS || []).map(g => '<fieldset><legend>' + e(g.label.replace(/\u00ad/g, '')) + '</legend>' + g.views.filter(v => all.indexOf(v) >= 0).map(v => '<label><input type="checkbox" data-sm-p="' + v + '"' + (k[v] || v === 'daily' ? ' checked' : '') + (v === 'daily' ? ' disabled' : '') + '> ' + e(nm[v] || v) + '</label>').join('') + '</fieldset>').join('') + '</div><button type="button" class="btn small" data-sm="auto">Choose again from what I use</button></details>'; };
  VS.settingsHtml = () => {
    const h = S().hidden || {}, nm = names();
    const nHid = Object.keys(h).filter(k => h[k]).length + (S().moodStrip === false ? 1 : 0);
    const sw = (key, on, label, locked, part) => '<label class="switch vs-sw' + (part ? ' part' : '') + '"><input type="checkbox" data-vs="' + e(key) + '"' + (on ? ' checked' : '') + (locked ? ' disabled' : '') + '><span class="track"></span><span>' + e(label) + (locked ? ' <span class="hint">(always shown)</span>' : '') + '</span></label>';
    const groups = (ED.ALLGROUPS || []).map(g => '<fieldset class="vs-g"><legend>' + e(g.label.replace(/­/g, '')) + '</legend>' + g.views.map(v => {
      const parts = PARTS[v] || [];
      return '<div class="vs-page">' + sw(v, v === 'daily' || !h[v], nm[v] || v, v === 'daily') +
        (parts.length ? '<div class="vs-parts">' + parts.map(p => sw(p[0] === 'mood' ? 'mood' : 'part:' + p[0], p[0] === 'mood' ? S().moodStrip !== false : !h['part:' + p[0]], p[1], false, true)).join('') + '</div>' : '') + '</div>';
    }).join('') + '</fieldset>').join('');
    return '<div id="vs-box">' + simpleHtml() + '</div><h3 class="set-h">Pages &amp; parts to show</h3>' +
      '<p class="hint">Switch off a page or a part you do not use for now. <b>Nothing is deleted</b> — switch it on again and it is all there. Tasks, reminders and calendar entries that come from a hidden page carry on.</p>' +
      '<div class="row-btns"><button type="button" class="btn small" data-vs-all="1"' + (nHid ? '' : ' disabled') + '>' + ED.icon('eye') + 'Show everything' + (nHid ? ' (' + nHid + ' hidden)' : '') + '</button></div>' +
      '<div class="vs-wrap">' + groups + '</div>';
  };
  const count = b => { const h = S().hidden || {}, n = Object.keys(h).filter(k => h[k]).length + (S().moodStrip === false ? 1 : 0), x = b.querySelector('[data-vs-all]'); if (x) { x.disabled = !n; x.innerHTML = ED.icon('eye') + 'Show everything' + (n ? ' (' + n + ' hidden)' : ''); } };
  VS.bindSettings = b => {
    const again = () => { const x = b.querySelector('#vs-box'), o = !!x.querySelector('details[open]'); x.innerHTML = simpleHtml(); if (o) x.querySelector('details').open = true; };
    b.addEventListener('change', ev => { const t = ev.target; if (t.dataset.sm === 'on') { VS.simple(t.checked); again(); } else if (t.dataset.smP) { const s = S(), k = Object.assign({}, (s.simple && s.simple.keep) || VS.used()); if (t.checked) k[t.dataset.smP] = 1; else delete k[t.dataset.smP]; s.simple = Object.assign({ on: false }, s.simple, { keep: k }); ED.store.commit(); again(); } });
    b.addEventListener('click', ev => { if (!ev.target.closest('[data-sm="auto"]')) return; const s = S(); s.simple = Object.assign({ on: false }, s.simple, { keep: VS.used() }); ED.store.commit(); again(); });
    b.addEventListener('change', ev => {
      const x = ev.target.closest('[data-vs]'); if (!x) return;
      const k = x.dataset.vs, s = S();
      ED.store.checkpoint('Pages shown');
      if (k === 'mood') s.moodStrip = x.checked;
      else { const h = Object.assign({}, s.hidden || {}); if (x.checked) delete h[k]; else h[k] = 1; s.hidden = h; }
      ED.store.commit(); ED.ui.toast(x.checked ? 'Shown again' : 'Hidden — nothing deleted; switch it on any time', { icon: x.checked ? 'eye' : 'eyeOff' });
      count(b);
    });
    b.addEventListener('click', ev => {
      if (!ev.target.closest('[data-vs-all]')) return;
      ED.store.checkpoint('Pages shown'); S().hidden = {}; S().moodStrip = true; ED.store.commit(); ED.ui.toast('Every page and part is shown', { icon: 'eye' });
      U.$$('[data-vs]', b).forEach(i => { i.checked = true; }); count(b);
    });
  };
})();
