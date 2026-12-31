/* E-Diary — search everything */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, M = ED.model, e = U.esc;

  const TYPE = {
    task: ['checkSq', 'Task'], event: ['calendar', 'Event'], goal: ['target', 'Goal'], role: ['compass', 'Role'],
    value: ['starO', 'Value'], note: ['doc', 'Note'], day: ['book', 'Diary'], mission: ['flag', 'Mission'],
    study: ['book', 'Study'], money: ['wallet', 'Finance'], site: ['globe', 'Website'], plangoal: ['target', 'Money goal'], habit: ['repeat', 'Habit'], interview: ['user', 'Interview'], ivq: ['help', 'Interview question'], med: ['clock', 'Medicine'], treat: ['shield', 'Treatment'], visit: ['calendar', 'Appointment'], mnote: ['users', 'Meeting'], book: ['book', 'Book / lecture'],
  };

  /* ---------------- 1.26.17.42: every other page. One line for each kind:
     [icon, what it is, the list, title, fields that are searched, the line under the title, how to open it] ---------------- */
  const D = () => ED.store.data, L = (o, k) => (o && Array.isArray(o[k]) ? o[k] : []), A = n => (el => { const f = ED.actions[n]; if (f) f(el); });
  const tab = (t, f) => { ED.go.tab(t); if (f) setTimeout(f, 30); }, life = (mode, f) => { ED.state.career.mode = mode; tab('career', f); }, dt = k => U.isKey(k) ? U.fmtShort(k) : '';
  const lazy = (id, sel) => { ED.go.tab(id); if (sel && ED.lazyOpen) ED.lazyOpen(id, sel); };
  const KINDS = () => {
    const d = D(), li = d.lists || {}, re = d.research || {}, fi = d.finance || {}, po = d.pooja || {}, me = d.meters || {}, ho = ED.finance ? ED.finance.HTYPES || {} : {};
    return [
      ['heart', 'Birthday or special day', L(d.birthdays, 'list'), x => x.title || x.name, ['title', 'name', 'rel', 'msg', 'fest'], x => [x.title && x.name, x.rel, dt(x.date)], () => ED.settings.open('birthdays')],
      ['flag', 'Govt job', L(d.jobs, 'items'), x => x.post, ['post', 'org', 'location', 'eligibility', 'notes', 'mine', 'area'], x => [x.org, x.lastDate && 'last date ' + dt(x.lastDate)], x => tab('jobs', () => ED.jobs.edit(x.id))],
      ['user', 'Wardrobe', L(d.wardrobe, 'items').concat(L(d.wardrobe, 'wish')), x => x.name, ['name', 'type', 'color', 'brand', 'occasion', 'notes'], x => [x.type, x.color, x.occasion], x => life('wardrobe', () => ED.wardrobe.edit(x.id))],
      ['target', 'Bucket list', L(d.bucket, 'list'), x => x.title, ['title', 'why', 'cat', 'notes', 'steps'], x => [x.cat, x.target], x => tab('bucket', () => ED.bucket.edit(x.id))],
      ['star', 'Dream', L(d.dreams, 'list'), x => x.title, ['title', 'why', 'notes', 'steps'], x => [x.age && 'by the age of ' + x.age], x => { tab('dreams'); A('dr-sel')({ dataset: { id: x.id } }); }],
      ['sparkle', 'Manifest', L(d.manifest, 'desires'), x => x.title, ['title', 'outcome', 'statement', 'sankalpa', 'hi', 'why'], x => [dt(x.target)], () => tab('manifest')],
      ['om', 'Aarti or mantra', L(po, 'texts'), x => x.title, ['title', 'titleHi', 'deity', 'hi', 'en', 'meaning'], x => [x.titleHi, x.when], x => tab('pooja', () => ED.aarti.read(x.id))],
      ['om', 'Pooja', L(po, 'daily').concat(L(po, 'custom')), x => x.name, ['name', 'notes', 'deity'], x => [x.time], () => tab('pooja')],
      ['heart', 'Welfare & Help', L(d.welfare, 'list'), x => x.person || x.how, ['person', 'how', 'kind', 'notes', 'rel'], x => [x.how, dt(x.date)], x => tab('welfare', () => ED.welfare.edit(x.id))],
      ['compass', 'Travel', L(li, 'trips'), x => x.name, ['name', 'dest', 'purpose', 'tickets', 'stay', 'contacts', 'itinerary', 'notes', 'items'], x => [x.dest, dt(x.from)], x => life('travel', () => A('ls-trip')({ dataset: { id: x.id } }))],
      ['cart', 'Grocery list', L(li, 'groc'), x => x.name, ['name', 'notes', 'items'], x => [dt(x.date)], x => life('grocery', () => ED.lists.editGroc(x.id))],
      ['cart', 'Home stock', L(li, 'stock'), x => x.name || x.text, ['name', 'text', 'cat', 'notes'], x => [x.cat], () => life('grocery')],
      ['heart', 'Food', L(li, 'foods'), x => x.name, ['name'], x => [x.kcal && x.kcal + ' kcal'], () => life('meals')],
      ['eye', 'Watch list', L(li, 'watch'), x => x.title, ['title', 'platform', 'genre', 'lang', 'notes', 'kind'], x => [x.kind, x.platform], x => life('watch', () => ED.watch.edit(x.id))],
      ['share', 'Mind map', L(d.maps, 'list'), x => x.title, ['title', 'nodes'], x => [U.plural((x.nodes || []).length, 'point')], x => { tab('mindmap'); A('mm-open')({ dataset: { id: x.id } }); }],
      ['flag', 'Project', L(d.projects, 'list'), x => x.name, ['name', 'code', 'desc', 'objectives', 'keywords', 'agency', 'lead', 'team', 'steps', 'milestones', 'buys', 'tools', 'links', 'log'], x => [x.code, x.agency], x => ED.projects.open(x.id)],
      ['cap', 'Research topic', L(re, 'topics'), x => x.name, ['name', 'q', 'notes'], () => [], x => { ED.state.study = Object.assign(ED.state.study || {}, { ytab: 'research' }); ED.state.rs = Object.assign(ED.state.rs || { tab: 'latest', q: '', res: {}, filter: 'all' }, x.parentId ? { topic: x.parentId, sub: x.id } : { topic: x.id, sub: null }); tab('studyYear'); }],
      ['cap', 'Research paper', L(re, 'papers'), x => x.title, ['title', 'authors', 'venue', 'abstract', 'summary', 'doi'], x => [x.authors, x.year], x => { ED.state.study = Object.assign(ED.state.study || {}, { ytab: 'research' }); tab('studyYear', () => ED.research.editPaper(x.id)); }],
      ['sparkle', 'Science bit', L(re, 'bits'), x => x.title || x.text, ['title', 'text', 'notes', 'tags', 'summary'], x => [dt(x.date)], x => { ED.state.study = Object.assign(ED.state.study || {}, { ytab: 'bits' }); tab('studyYear', () => ED.scibits.editBit(x.id)); }],
      ['cap', 'Study topic', L((d.study || {}).plan, 'topics'), x => ED.study.topicLabel ? ED.study.topicLabel(x) : x.name, ['name', 'label', 'note'], x => [(ED.study.track(x.trackId) || {}).name], () => { ED.state.study = Object.assign(ED.state.study || {}, { ytab: 'topics' }); tab('studyYear'); }],
      ['cap', 'Study subject', L((d.study || {}).plan, 'tracks'), x => x.name, ['name'], () => [], () => { ED.state.study = Object.assign(ED.state.study || {}, { ytab: 'topics' }); tab('studyYear'); }],
      ['compass', 'Roadmap', L(d.roadmap, 'subjects'), x => x.name, ['name', 'why', 'topics'], x => [U.plural((x.topics || []).length, 'topic')], x => { tab('studyRoad'); A('rm-sel')({ dataset: { id: x.id } }); }],
      ['repeat', 'Insurance or subscription', L(d.renewals, 'list'), x => x.name, ['name', 'provider', 'ref', 'notes'], x => [x.provider, x.due && 'due ' + dt(x.due)], x => tab('renewals', () => ED.renewals.edit(x.id))],
      ['wallet', 'Investment or policy', L(fi, 'holdings'), x => x.name, ['name', 'institution', 'ref', 'notes'], x => [ho[x.type], x.institution], x => tab('finance', () => ED.finance.editHolding(x.id))],
      ['wallet', 'Account', L(fi, 'accounts'), x => x.name, ['name', 'institution', 'notes', 'last4'], x => [x.institution], x => tab('finance', () => ED.finance.editAccount(x.id))],
      ['receipt', 'Monthly bill', L(fi, 'bills'), x => x.name, ['name', 'notes'], x => [x.dueDay && 'day ' + x.dueDay + ' of the month'], x => tab('finance', () => ED.finance.editBill(x.id))],
      ['piggy', 'Savings goal', L(fi, 'goals'), x => x.name, ['name', 'notes'], () => [], x => tab('finance', () => ED.finance.editGoal(x.id))],
      ['thermo', 'Meter or vehicle', L(me, 'list'), x => x.name, ['name', 'no', 'notes', 'place'], () => [], x => { tab('meters'); A('mt-sel')({ dataset: { id: x.id } }); }],
      ['cap', 'Exam', L(d.exam, 'list'), x => x.name, ['name', 'notes', 'venue', 'body'], x => [dt(x.date)], x => tab('exam', () => ED.exam.edit(x.id))],
      ['cap', 'Exam topic', L(d.exam, 'topics'), x => x.name, ['name', 'subj', 'notes'], x => [x.subj], x => tab('exam', () => ED.exam.editTopic(x.id))],
      ['doc', 'Health report', L(d.health, 'reports'), x => x.test, ['test', 'result', 'lab', 'notes'], x => [dt(x.date), x.lab], x => { ED.state.hl = Object.assign(ED.state.hl || {}, { tab: 'reports' }); tab('health', () => ED.health.editReport(x.id)); }],
      ['dumbbell', 'Exercise', L(d.exercise, 'log'), x => x.title, ['title', 'notes', 'kind'], x => [dt(x.date)], x => tab('exercise', () => ED.exercise.editLog(x.id))],
      ['calendar', 'Leave', L(d.leaves, 'list'), x => x.title || x.type, ['title', 'note', 'type'], x => [dt(x.from), x.to !== x.from && dt(x.to)], () => ED.settings.open('leaves')],
      ['quote', 'Quote', d.quotes || [], x => x.text, ['text', 'by', 'author'], x => [x.by || x.author], () => ED.settings.open('weather')],
      ['user', 'Jyotish & Vastu', L(d.jyotish, 'people'), x => x.name, ['name'], x => [x.rel], x => { ED.state.jy = Object.assign(ED.state.jy || { per: 'week', at: '', tab: 'career', pur: '', day: '', vp: 'home' }, { sel: x.id }); tab('jyotish'); }],
      ['flag', 'Application', L(d.apps, 'list'), x => x.post, ['post', 'org', 'adv', 'holder', 'notes', 'log'], x => [x.org, x.stage], x => lazy('apps', x.id)],
      ['doc', 'My paper', L(d.papers, 'list'), x => x.title, ['title', 'authors', 'journal', 'msNo', 'notes', 'points', 'doi'], x => [x.journal, x.stage], x => lazy('papers', x.id)],
      ['key', 'Password', ED.vault && ED.vault.unlocked() ? ED.vault.logins() : [], x => x.name || x.title, ['name', 'title', 'url', 'user'], () => [], () => tab('vault')],
      ['users', 'Family sheet', ED.vault && ED.vault.unlocked() ? Array.from(ED.vault.items.values()).filter(x => x.kind === 'fam' && x.name) : [], x => x.name, ['name', 'who', 'phone', 'ref', 'place', 'note'], x => [x.who, x.place], () => tab('family')],
      ['shield', 'Card or certificate', ED.vault && ED.vault.unlocked() ? Array.from(ED.vault.items.values()).filter(x => x.kind === 'card' || x.kind === 'cert') : [], x => x.name || x.title, ['name', 'title', 'person', 'issuer'], x => [x.person], () => tab('cards')],
    ];
  };
  /* pages by their name: "vastu", "meters" … */
  const pages = has => (ED.GROUPS || []).reduce((o, g) => o.concat(g.views.map((v, i) => ({ v, n: (g.names && g.names[i]) || String(g.label).replace(/\u00ad/g, ''), g: String(g.label).replace(/\u00ad/g, '') }))), []).filter(x => has(x.n)).map(x => ({ type: 'x', item: { ic: 'arrowR', kind: 'Page', title: x.n, sub: x.g === x.n ? '' : x.g, go: () => ED.go.tab(x.v) } }));
  const flat = v => { if (v == null) return ''; if (typeof v === 'string') return v.length > 20000 ? '' : v; if (Array.isArray(v)) return v.map(flat).join(' '); if (typeof v === 'object') return Object.keys(v).filter(k => k !== 'id').map(k => flat(v[k])).join(' '); return typeof v === 'number' ? String(v) : ''; };
  const others = q => {
    const ws = q.toLowerCase().split(/\s+/).filter(Boolean), has = s => { s = String(s || '').toLowerCase(); return ws.every(w => s.indexOf(w) >= 0); }, out = pages(has);
    KINDS().forEach(k => { let n = 0; k[2].forEach(x => { if (!x || n >= 40) return; const text = k[4].map(f => flat(x[f])).join(' \n '); if (!has(text)) return; n++; const title = String(k[3](x) || k[1]); out.push({ type: 'x', item: { ic: k[0], kind: k[1], title, sub: (k[5](x) || []).filter(Boolean).join(' · '), more: has(title) ? '' : text, go: () => k[6](x) } }); }); });
    return out;
  };
  /* everything, the names that begin with the words first */
  const name = r => { const t = r.item; return String(t.title || t.name || t.topic || t.desc || t.q || t.role || t.doctor || '').toLowerCase(); };
  const find = q => {
    q = String(q || '').trim(); if (q.length < 2) return []; const l = q.toLowerCase(), rank = r => { const n = name(r), i = n.indexOf(l); return i === 0 ? 0 : i > 0 ? 1 : 2; };
    let ot = []; try { ot = others(q); } catch (err) { console.warn('[e-diary] search', err); }
    return M.search(q).concat(ot).map((r, i) => [rank(r), i, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).slice(0, 200);
  };

  ED.search = {
    find,
    open() {
      let results = [], active = 0, q = '';
      const api = ED.ui.modal({
        cls: 'search-modal', plain: true, label: 'Search',
        body: '<div class="search"><div class="search-bar">' + ED.icon('search') +
          '<input id="search-in" class="search-in" type="search" placeholder="Search the whole diary…" autocomplete="off" aria-label="Search" aria-controls="search-res">' +
          '<kbd>Esc</kbd></div><ul class="search-res" id="search-res" role="listbox"></ul></div>',
        onMount(el) {
          const inp = el.querySelector('#search-in');
          const list = el.querySelector('#search-res');
          const paint = () => {
            if (!q || q.length < 2) { list.innerHTML = '<li class="search-hint hint">Type at least two letters. Tip: press <kbd>/</kbd> anywhere to search.' + (ED.trash && ED.trash.list().length ? ' <button type="button" class="link-btn" data-act="trash-open">Recently deleted (' + ED.trash.list().length + ')</button>' : '') + '</li>'; return; }
            if (!results.length) { list.innerHTML = '<li class="search-hint hint">Nothing found for “' + e(q) + '”.' + (ED.trash && ED.trash.list().length ? ' <button type="button" class="link-btn" data-act="trash-open">Look in Recently deleted</button>' : '') + '</li>'; return; }
            list.innerHTML = results.map((r, i) => {
              const t = r.type === 'x' ? [r.item.ic, r.item.kind] : TYPE[r.type];
              const { title, sub } = describe(r, q);
              return '<li role="option" class="sr' + (i === active ? ' on' : '') + '" data-i="' + i + '" aria-selected="' + (i === active) + '">' +
                '<span class="sr-ic">' + ED.icon(t[0]) + '</span><span class="sr-main"><span class="sr-title">' + title + '</span><span class="sr-sub hint">' + t[1] + (sub ? ' · ' + sub : '') + '</span></span></li>';
            }).join('');
            const on = list.querySelector('.sr.on'); if (on) on.scrollIntoView({ block: 'nearest' });
          };
          const run = U.debounce(() => { q = inp.value.trim(); results = find(q); active = 0; paint(); }, 120);
          inp.addEventListener('input', run);
          inp.addEventListener('keydown', ev => {
            if (ev.key === 'ArrowDown') { ev.preventDefault(); active = Math.min(results.length - 1, active + 1); paint(); }
            else if (ev.key === 'ArrowUp') { ev.preventDefault(); active = Math.max(0, active - 1); paint(); }
            else if (ev.key === 'Enter') { ev.preventDefault(); run.flush(); if (results[active]) go(results[active]); }
          });
          list.addEventListener('click', ev => { if (ev.target.closest('[data-act]')) { api.close(); return; } const li = ev.target.closest('[data-i]'); if (li) go(results[+li.dataset.i]); });
          paint();
          setTimeout(() => inp.focus(), 20);
        },
      });
      const go = r => {
        api.close();
        const it = r.item;
        switch (r.type) {
          case 'x': it.go(); break;
          case 'task':
            if (it.date && !it.repeat) { ED.state.tab = 'daily'; ED.go.date(it.date); }
            else if (!it.date) ED.go.tab('monthly');
            ED.editors.task({ id: it.id, k: it.repeat ? U.today() : it.date });
            break;
          case 'event': ED.state.tab = 'daily'; ED.go.date(it.date > U.today() || !it.repeat ? it.date : U.today()); ED.editors.event({ id: it.id }); break;
          case 'goal': ED.go.tab('goals'); ED.editors.goal(it.id); break;
          case 'role': ED.go.tab('roles'); ED.editors.role(it.id); break;
          case 'value': ED.go.tab('mission'); ED.editors.value(it.id); break;
          case 'note': ED.state.career.noteId = it.id; ED.state.career.mode = 'notes'; ED.state.career.nb = 'all'; ED.go.tab('career'); break;
          case 'day': ED.state.tab = 'daily'; ED.go.date(it.k); break;
          case 'mission': ED.go.tab('mission'); break;
          case 'study': ED.state.study = Object.assign(ED.state.study || {}, { day: it.date, month: U.firstOfMonth(it.date) }); ED.go.tab('studyWeek'); break;
          case 'money': ED.state.fin = Object.assign(ED.state.fin || {}, { month: U.firstOfMonth(it.date) }); ED.go.tab('finance'); ED.finance.editRecord(it.id); break;
          case 'site': ED.go.tab('vault'); break;
          case 'plangoal': ED.go.tab('finplan'); ED.finplan.editGoal(it.id); break;
          case 'habit': ED.actions['hb-tracker'](); ED.habits.edit(it.id); break;
          case 'interview': ED.go.tab('interview'); ED.interview.edit(it.id); break;
          case 'ivq': ED.go.tab('interview'); ED.interview.editQ(it.id); break;
          case 'med': ED.go.tab('health'); ED.health.editMed(it.id); break;
          case 'treat': ED.go.tab('health'); ED.health.editTreat(it.id); break;
          case 'visit': ED.state.hl = Object.assign(ED.state.hl || {}, { tab: 'visits' }); ED.go.tab('health'); ED.health.editVisit(it.id); break;
          case 'mnote': { const s = ED.meetings.st(); s.sel = it.date || null; s.m = U.firstOfMonth(it.date || U.today()); ED.go.tab('events'); break; }
          case 'book': ED.state.study = Object.assign(ED.state.study || {}, { ytab: 'sources' }); ED.go.tab('studyYear'); if (it.kind === 'book' || it.kind === 'lecture') ED.study.editSource(it.id); else ED.study.editItem(it.id); break;
        }
      };
    },
  };

  function snippet(text, q) {
    let i = text.toLowerCase().indexOf(q.toLowerCase()); if (i < 0) i = text.toLowerCase().indexOf(q.toLowerCase().split(/\s+/)[0]);
    if (i < 0) return e(text.slice(0, 90));
    const a = Math.max(0, i - 40), b = Math.min(text.length, i + q.length + 60);
    return (a > 0 ? '…' : '') + U.mark(text.slice(a, b), q) + (b < text.length ? '…' : '');
  }

  function describe(r, q) {
    const it = r.item;
    switch (r.type) {
      case 'x': return { title: U.mark(it.title, q), sub: e(it.sub) + (it.more ? (it.sub ? ' · ' : '') + snippet(it.more.replace(/\s+/g, ' '), q) : '') };
      case 'task': return { title: U.mark(M.code(it) + ' ' + it.title, q), sub: it.repeat ? M.repeatText(it.repeat) : it.date ? U.fmtShort(it.date) : 'Master Tasks' };
      case 'event': return { title: U.mark(it.title, q), sub: U.fmtShort(it.date) + (it.allDay ? '' : ' · ' + U.fmtTime(it.start, ED.store.data.settings.h12)) };
      case 'goal': return { title: U.mark(it.title, q), sub: it.done ? 'Achieved ' + U.fmtShort(it.doneAt) : it.due ? 'Due ' + U.fmtShort(it.due) : '' };
      case 'role': return { title: U.mark(it.name, q), sub: '' };
      case 'value': return { title: U.mark(it.title, q), sub: '' };
      case 'note': return { title: U.mark(it.title || 'Untitled note', q), sub: snippet(U.stripHtml(it.html), q) };
      case 'day': return { title: e(U.fmtLong(it.k)), sub: snippet(it.text, q) };
      case 'mission': return { title: 'Mission statement', sub: snippet(U.stripHtml(ED.store.data.mission.html), q) };
      case 'study': { const tr = ED.study.track(it.trackId); return { title: U.mark(it.topic || 'Session', q), sub: U.fmtShort(it.date) + ' · ' + (tr ? tr.name : '') + (it.done ? ' · done' : '') }; }
      case 'money': return { title: U.mark(it.desc || 'Record', q), sub: U.fmtShort(it.date) + ' · ' + ED.finance.money(it.amount) };
      case 'site': return { title: U.mark(it.name, q), sub: e(it.url) };
      case 'habit': { const x = ED.habits.month(U.today()).habits.find(r => r.h.id === it.id); return { title: U.mark((it.icon ? it.icon + ' ' : '') + it.name, q), sub: 'Habit · ' + (it.days && it.days.length ? it.days.map(d => U.DAY3[d]).join(', ') : 'every day') + (x && x.due ? ' · ' + Math.round(x.score * 100) + '% this month' : '') }; }
      case 'interview': return { title: U.mark(it.role || 'Interview', q), sub: [it.org, it.date ? U.fmtShort(it.date) : '', it.stage].filter(Boolean).map(e).join(' · ') };
      case 'ivq': return { title: U.mark(it.q, q), sub: e(it.cat) + (it.a ? ' · ' + snippet(it.a, q) : '') };
      case 'med': return { title: U.mark(it.name, q), sub: e([it.dose, (it.times || []).join(', '), it.purpose].filter(Boolean).join(' · ')) };
      case 'treat': return { title: U.mark(it.name, q), sub: e([it.doctor, it.status].filter(Boolean).join(' · ')) };
      case 'visit': return { title: U.mark(it.doctor || 'Appointment', q), sub: e([it.date ? U.fmtShort(it.date) : '', it.purpose].filter(Boolean).join(' · ')) };
      case 'mnote': return { title: U.mark(it.title || 'Meeting', q), sub: (it.date ? U.fmtShort(it.date) + ' · ' : '') + snippet([it.agenda, it.notes, it.decisions].filter(Boolean).join(' '), q) };
      case 'plangoal': return { title: U.mark(it.name, q), sub: 'Financial plan · ' + (it.year || '') + ' · ' + ED.finance.money(it.cost) + ' today' };
      case 'book': return { title: U.mark(it.title, q), sub: ED.study.srcKindName(it) + (it.status ? ' · ' + e(it.status) : '') + (it.use ? ' · ' + e(it.use) : '') };
    }
    return { title: '', sub: '' };
  }
})();
