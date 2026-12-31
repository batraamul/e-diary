/* E-Diary — Recently deleted (1.26.17.42): what you delete can be brought back for 30 days, one item at a time or a group deleted together.
   js/store.js commit() calls TR.note(ids before the change) after every change of your own (not after a sync, an undo or an import). Ids that
   are gone are looked up in the diary as it was just before (the last Undo step, else the last save) and kept as text (`j`), so that neither
   the deletion markers (meta.gone) nor allIds() see the ids inside.
   Data: ED.store.data.trash = { list: [ { id, at, g (deleted together), path: [keys, or {id} of the item that holds the list], i (place in the list), n (name), k (kind), j, updatedAt } ] } */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc, TR = (ED.trash = {});
  const KEEP = 30, MAXN = 400, MAXJ = 3e6, D = () => ED.store.data;
  const own = id => !/^(tk|fr|ev|bill)-/.test(id);                       // tasks and records the diary makes and removes by itself
  const KIND = { tasks: 'Task', events: 'Event', goals: 'Goal', roles: 'Role', values: 'Value', notes: 'Note', notebooks: 'Notebook', sites: 'Website', categories: 'Category', quotes: 'Quote', 'finance.records': 'Money record', 'finance.holdings': 'Investment or policy',
    'finance.accounts': 'Account', 'finance.bills': 'Monthly bill', 'finance.goals': 'Savings goal', 'finance.sips': 'SIP', 'study.sessions': 'Study session', 'study.plan.tracks': 'Study subject', 'study.plan.topics': 'Study topic', 'study.plan.lectures': 'Lecture', 'study.plan.books': 'Book',
    'research.papers': 'Research paper', 'research.topics': 'Research topic', 'research.bits': 'Science bit', 'health.meds': 'Medicine', 'health.visits': 'Appointment', 'health.reports': 'Health report', 'health.vitals': 'Health reading', 'habits.list': 'Habit', 'wardrobe.items': 'Wardrobe',
    'lists.trips': 'Trip', 'lists.groc': 'Grocery list', 'lists.watch': 'Watch list', 'bucket.list': 'Bucket list', 'dreams.list': 'Dream', 'birthdays.list': 'Birthday or special day', 'jobs.items': 'Govt job', 'renewals.list': 'Insurance or subscription', 'projects.list': 'Project',
    'maps.list': 'Mind map', 'meters.list': 'Meter', 'meters.reads': 'Meter reading', 'meters.bills': 'Meter bill', 'vault.items': 'Locked entry (password, card or letter)', 'pooja.texts': 'Aarti or mantra', 'pooja.daily': 'Pooja', 'welfare.list': 'Welfare & Help', 'jyotish.people': 'Jyotish & Vastu person',
    'exam.list': 'Exam', 'exam.topics': 'Exam topic', 'interview.list': 'Interview', 'interview.qs': 'Interview question', 'exercise.log': 'Workout', 'leaves.list': 'Leave', 'roadmap.subjects': 'Roadmap subject', 'manifest.desires': 'Manifest', 'apps.list': 'Application', 'papers.list': 'My paper' };
  const kindOf = p => KIND[p.filter(x => typeof x === 'string').join('.')] || (s => s.charAt(0).toUpperCase() + s.slice(1))(String(p.filter(x => typeof x === 'string').pop() || 'Item'));
  const nameOf = x => { const t = x.title || x.name || x.label || x.post || x.topic || x.desc || x.person || x.text || x.q || x.test || x.doctor || ''; return U.stripHtml(String(t)).slice(0, 90) || (x.date && U.isKey(x.date) ? U.fmtShort(x.date) : ''); };

  /* the deleted items at the top of what was deleted: [{ path, i, x }] */
  const find = (data, ids) => {
    const out = [], walk = (o, p) => {
      if (Array.isArray(o)) o.forEach((x, i) => { if (!x || typeof x !== 'object') return; if (typeof x.id === 'string' && ids.has(x.id)) { out.push({ path: p, i, x }); return; } walk(x, typeof x.id === 'string' ? p.concat({ id: x.id }) : p.concat(i)); });
      else Object.keys(o).forEach(k => { if (k !== 'meta' && k !== 'trash' && k !== 'gcal' && o[k] && typeof o[k] === 'object') walk(o[k], p.concat(k)); });
    }; walk(data, []); return out;
  };
  const inner = (x, s) => ED.allIds([x], s);
  let wait = null, pending = [];
  TR.note = before => {
    const now = ED.store.prevIds, gone = new Set(); before.forEach(id => { if (!now.has(id) && own(id)) gone.add(id); });
    if (now.size > before.size || TR.list0().length) clean(now);
    if (!gone.size || !D()) return;
    const u = ED.store.undoStack, cp = u.length ? u[u.length - 1] : null, src = [cp && cp.json, ED.store.baseJson || null]; if (!cp || Date.now() - (cp.at || 0) > 4000) src.reverse();   // the fresher copy first
    pending.push({ gone, src, at: Date.now() }); clearTimeout(wait); wait = setTimeout(TR.flush, 60);
  };
  TR.list0 = () => (D() && D().trash && Array.isArray(D().trash.list) ? D().trash.list : []);
  /* what came back (Undo, or put back here) and what is older than 30 days leaves the list */
  const clean = now => { const l = TR.list0(); if (!l.length) return; const old = Date.now() - KEEP * 864e5, keep = l.filter(x => x.at >= old && !(x.top && now.has(x.top))); if (keep.length !== l.length) D().trash.list = keep; };
  TR.flush = () => {
    const job = pending; pending = []; if (!job.length || !D()) return; const add = [];
    job.forEach(({ gone, src, at }) => {
      const now = ED.store.prevIds, left = new Set([...gone].filter(id => !now.has(id))), g = U.uid('tg');
      for (const s of src) {
        if (!s || !left.size) continue; let d = null; try { d = JSON.parse(s); } catch (err) { continue; }
        find(d, left).forEach(({ path, i, x }) => {
          inner(x).forEach(id => left.delete(id)); if (x.sample || (path[0] === 'vault' && !D().vault)) return;
          const j = JSON.stringify(x); if (j.length > MAXJ) return;
          add.push({ id: U.uid('tr'), at, g, path, i, top: x.id, k: kindOf(path), n: path[0] === 'vault' ? '' : nameOf(x), j, updatedAt: at });
        });
      }
    });
    if (!add.length) return; const d = D(); if (!d.trash || typeof d.trash !== 'object') d.trash = { list: [] }; if (!Array.isArray(d.trash.list)) d.trash.list = [];
    let l = d.trash.list.concat(add.slice(0, MAXN)).sort((a, b) => b.at - a.at).slice(0, MAXN), size = 0; l = l.filter(x => (size += x.j.length) < MAXJ); d.trash.list = l; ED.store.commit({ silent: true, reason: 'trash' });
  };
  TR.list = () => { const now = ED.store.prevIds || new Set(), old = Date.now() - KEEP * 864e5; return TR.list0().filter(x => x.at >= old && !now.has(x.top)).sort((a, b) => b.at - a.at || a.i - b.i); };

  /* put items back where they were */
  const home = path => { let o = D(); for (let n = 0; n < path.length; n++) { const k = path[n]; if (k && typeof k === 'object') { o = Array.isArray(o) ? o.find(x => x && x.id === k.id) : null; } else { if (o[k] == null && typeof k === 'string' && n < path.length) o[k] = n === path.length - 1 || typeof path[n + 1] === 'object' ? [] : {}; o = o[k]; } if (o == null) return null; } return Array.isArray(o) ? o : null; };
  TR.restore = list => {
    ED.store.checkpoint('Bring back'); let n = 0, no = 0; const t = Date.now(), done = new Set();
    list.slice().sort((a, b) => a.path.length - b.path.length || a.i - b.i).forEach(x => { let v = null; try { v = JSON.parse(x.j); } catch (err) { return; } if (x.path[0] === 'vault' && !D().vault) { no++; return; } const h = home(x.path); if (!h) { no++; return; } if (!h.some(y => y && y.id === v.id)) { v.updatedAt = t; h.splice(Math.min(x.i, h.length), 0, v); } done.add(x.id); n++; });
    D().trash.list = TR.list0().filter(x => !done.has(x.id)); ED.store.commit({ reason: 'trash' });
    if (ED.vault && ED.vault.unlocked() && list.some(x => x.path[0] === 'vault')) ED.vault.decryptAll().then(() => ED.app.render());
    ED.ui.toast((n ? U.plural(n, 'item') + ' brought back' : '') + (no ? (n ? '. ' : '') + U.plural(no, 'item') + ' could not be put back: bring back what held it first' : '')); return n;
  };
  TR.drop = list => { const s = new Set(list.map(x => x.id)); ED.store.checkpoint('Delete for good'); D().trash.list = TR.list0().filter(x => !s.has(x.id)); ED.store.commit({ reason: 'trash' }); };
  TR.open = () => {
    const html = () => {
      const l = TR.list(), G = []; l.forEach(x => { const g = G.find(y => y.g === x.g && y.k === x.k); if (g) g.l.push(x); else G.push({ g: x.g, k: x.k, at: x.at, l: [x] }); });
      return '<p class="hint">What you delete stays here for ' + KEEP + ' days on all your devices. Example entries, and tasks the diary makes by itself, are not kept.</p>' + (G.length ? '<ul class="tr-list">' + G.map((g, i) => '<li><div><b>' + e(g.l.length > 1 ? U.plural(g.l.length, 'item') + ': ' + g.l.slice(0, 3).map(x => x.n || g.k).join(', ') + (g.l.length > 3 ? '…' : '') : g.l[0].n || g.k) + '</b><span class="hint">' + e(g.k + ' · deleted ' + U.fmtStamp(g.at)) + '</span></div><button type="button" class="btn small" data-tr="back" data-i="' + i + '">' + ED.icon('undo') + 'Bring back</button><button type="button" class="icon-btn sm" data-tr="drop" data-i="' + i + '" aria-label="Delete for good: ' + e(g.l[0].n || g.k) + '" title="Delete for good">' + ED.icon('x') + '</button></li>').join('') + '</ul>' : '<div class="empty">' + ED.icon('trash') + '<div><b>Nothing here.</b><br>Deleted items will appear in this list.</div></div>') + (TR.groups = G, '');
    };
    const m = ED.ui.modal({ title: 'Recently deleted', cls: 'tr-modal', body: '<div class="tr-body">' + html() + '</div>', footer: '<button type="button" class="btn danger" data-tr="all">' + ED.icon('trash') + 'Empty the list</button><span class="grow"></span><button type="button" class="btn" data-mclose>Close</button>',
      onMount(el) { const paint = () => { el.querySelector('.tr-body').innerHTML = html(); }; el.addEventListener('click', async ev => { const b = ev.target.closest('[data-tr]'); if (!b) return; const g = TR.groups[+b.dataset.i]; if (b.dataset.tr === 'back') { TR.restore(g.l); paint(); } else if (b.dataset.tr === 'drop') { TR.drop(g.l); paint(); } else if (TR.list().length && await ED.ui.confirm({ title: 'Empty the list', message: 'Delete everything in this list for good?', ok: 'Empty', danger: true })) { TR.drop(TR.list0()); paint(); } }); } });
    return m;
  };
  (ED.actions = ED.actions || {})['trash-open'] = () => TR.open();
})();
