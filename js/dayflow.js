/* E-Diary — the day itself (1.26.17.48): does the day fit, start it, work through it, close it.
   Here: how full a day is, the strip on the Daily page, and the focus timer (it must run on every page). The windows — Plan my day, Start the day,
   Close the day, the focus window, diary questions, On this day, Year book — are in js/dayplan.js, fetched when first used.
   Data: ED.store.data.dayflow = { days: { 'YYYY-MM-DD': { top: [occurrence ids], startAt, closeAt, win, updatedAt } },
                                   focus: [{ id, k, at, min, kind: 't'|'s'|'x', ref, title, updatedAt }] }
   Settings: settings.day = { from, to, close, busy: [{ n, a, b, d: [weekdays], k: 'office' (tasks may go here, study not) | 'busy' }] }.
   A running timer lives in localStorage "e-diary-focus" of this device, so it survives a reload. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, M = ED.model, e = U.esc, A = (ED.actions = ED.actions || {}), DF = (ED.dayflow = {}), KEY = 'e-diary-focus';
  const D = () => ED.store.data, S = () => D().settings, h12 = () => S().h12;
  DF.data = () => { const d = D(); if (!d.dayflow || typeof d.dayflow !== 'object') d.dayflow = {}; if (!d.dayflow.days) d.dayflow.days = {}; if (!Array.isArray(d.dayflow.focus)) d.dayflow.focus = []; return d.dayflow; };
  DF.day = k => ((D().dayflow || {}).days || {})[k] || {}; DF.set = (k, o) => { const x = DF.data().days; x[k] = Object.assign({}, x[k], o, { updatedAt: Date.now() }); };
  const WD = [1, 2, 3, 4, 5], ALL = [0, 1, 2, 3, 4, 5, 6];
  DF.DEF = { from: '06:00', to: '22:30', close: '20:30', busy: [{ n: 'Getting ready and travel', a: '08:30', b: '09:30', d: WD, k: 'busy' }, { n: 'Office hours', a: '09:30', b: '18:00', d: WD, k: 'office' }, { n: 'Lunch', a: '13:00', b: '13:45', d: ALL, k: 'busy' }, { n: 'Dinner and family', a: '19:30', b: '21:00', d: ALL, k: 'busy' }] };
  DF.opt = () => Object.assign({}, DF.DEF, S().day || {});
  DF.hm = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60), r = m % 60; return h ? h + ' h' + (r ? ' ' + r + ' min' : '') : r + ' min'; };
  const mins = t => U.toMin(t), off = k => { const l = ED.leaves && ED.leaves.on ? ED.leaves.on(k) : []; return M.eventsOn(k).some(ev => ev.holiday) || l.some(x => !x.half && /^(GH|RH|OH|CL|SCL|EL|HPL|COM|CO|CCL|PL|EOL)$/.test(x.type)); };

  /* ---------------- how full a day is ---------------- */
  /* what takes time that day: { id, kind, title, min, at (minutes or null), rep, prio, cnt, guess, o | s } — open things only.
     1.26.17.55: a task without a time has no length either (t.dur is only the usual 30), so it does not count (cnt) towards the day until it is
     given a time or a length (t.durSet), or is one of the three; the same for a task left from an earlier day. Reminders the diary makes itself take 5 minutes. */
  const QUICK = /^tk-(md|rn|gc|mt|med|wf|fs|pjm)-/;
  DF.items = k => {
    const out = [], evT = new Set(), top = DF.day(k).top || []; M.eventsOn(k).forEach(ev => evT.add(ev.id));
    M.tasksOn(k).forEach(o => { const t = o.t; if (!M.isPending(o.st) || t.eventId && evT.has(t.eventId)) return; const std = !t.durSet && (+t.dur || 30) === 30, quick = std && QUICK.test(t.id); out.push({ id: o.oid, kind: 't', o, cnt: top.indexOf(o.oid) >= 0 || !!t.durSet || !o.carried && (!!t.time || !!t.allDay || !std), guess: std && !quick, title: M.ttl(t, 'Task'), code: M.code(t), prio: t.prio || 'C', num: t.num || 0, min: t.allDay ? 0 : quick ? 5 : Math.max(5, +t.dur || 30), at: t.time && !t.allDay && !o.carried ? mins(t.time) : null, rep: !!t.repeat, auto: !!t.repeat || /^tk-(md|pj|vr|vc|fs|exd)/.test(t.id), allDay: !!t.allDay }); });
    const two = new Set();   // the same lecture entered twice at the same time takes its time once
    if (ED.study && ED.study.plan()) ED.study.on(k).forEach(s => { if (s.done) return; const t = ED.study.timeOf(s), same = s.trackId + '|' + s.topic + '|' + t; if (s.topic && t && two.has(same)) return; two.add(same); out.push({ id: 's:' + s.id, kind: 's', s, cnt: true, title: sTitle(s), code: '', prio: 'A', num: 50, min: Math.max(5, +s.min || 30), at: t ? mins(t) : null }); });
    return out;
  };
  const cut = (segs, a, b) => { const out = []; segs.forEach(s => { if (b <= s.a || a >= s.b) { out.push(s); return; } if (a > s.a) out.push({ a: s.a, b: a, office: s.office }); if (b < s.b) out.push({ a: b, b: s.b, office: s.office }); }); return out; };
  DF.cut = cut;
  /* the free stretches of a day, in minutes: events, meals, travel… taken out; for today from now on */
  DF.free = (k, from) => {
    const o = DF.opt(), t = U.today(), wd = U.dow(k), hol = off(k); let a = mins(o.from), b = mins(o.to); if (k < t) return []; if (k === t) a = Math.max(a, Math.ceil(U.nowMin() / 5) * 5); if (from != null) a = Math.max(a, from); if (b <= a) return [];
    let segs = [{ a, b, office: false }]; const bz = (o.busy || []).filter(x => x.a && x.b && (x.d || ALL).indexOf(wd) >= 0);
    if (!hol) bz.filter(x => x.k === 'office').forEach(x => { const p = mins(x.a), q = mins(x.b), n = []; segs.forEach(s => { const m1 = Math.max(s.a, p), m2 = Math.min(s.b, q); if (m2 <= m1) { n.push(s); return; } if (s.a < m1) n.push({ a: s.a, b: m1, office: s.office }); n.push({ a: m1, b: m2, office: true }); if (m2 < s.b) n.push({ a: m2, b: s.b, office: s.office }); }); segs = n; });
    bz.filter(x => x.k !== 'office' && !(hol && /travel|office|commute/i.test(x.n || ''))).forEach(x => { segs = cut(segs, mins(x.a), mins(x.b)); });
    M.eventsOn(k).forEach(ev => { if (!ev.allDay && ev.start) { const p = mins(ev.start); segs = cut(segs, p, ev.end ? Math.max(p + 5, mins(ev.end)) : p + 60); } });
    return segs.filter(s => s.b - s.a >= 5).sort((x, y) => x.a - y.a);
  };
  const cache = new Map();
  DF.load = k => {
    const key = k + '|' + ED.store.version + '|' + (k === U.today() ? Math.floor(U.nowMin() / 5) : ''), c = cache.get(key); if (c) return c; if (cache.size > 60) cache.clear();
    const all = DF.items(k), it = all.filter(x => x.cnt), rest = all.filter(x => !x.cnt), fr = DF.free(k), sum = (l, f) => l.reduce((n, x) => n + f(x), 0), need = sum(it, x => x.min), study = sum(it.filter(x => x.kind === 's'), x => x.min), free = sum(fr, s => s.b - s.a), own = sum(fr.filter(s => !s.office), s => s.b - s.a);
    const over = Math.max(0, need - free, study - own), r = { k, need, study, free, own, over, n: all.length, cn: it.length, rest: rest.length, restMin: sum(rest, x => x.min), evening: study - own > Math.max(0, need - free), left: Math.max(0, free - need) }; cache.set(key, r); return r;
  };

  /* ---------------- the strip on the Daily page ---------------- */
  /* the three of a day: { id, o (task) | s (study session), done, title, code, min, note }; an id whose task is gone is left out */
  const sTitle = s => ED.study.short(ED.study.track(s.trackId)) + (ED.study.topicText(s) ? ': ' + ED.study.topicText(s) : '');
  DF.top = k => {
    const ids = DF.day(k).top || []; if (!ids.length) return []; const all = new Map(M.tasksOn(k).map(o => [o.oid, o])), ss = ED.study && ED.study.plan() ? new Map(ED.study.on(k).map(s => ['s:' + s.id, s])) : new Map();
    return ids.map(id => { const o = all.get(id), s = o ? null : ss.get(id); return o ? { id, o, done: !M.isPending(o.st), title: M.ttl(o.t, 'Task'), code: M.code(o.t), min: o.t.allDay ? 0 : Math.max(5, +o.t.dur || 30), note: M.isPending(o.st) || o.st === 'done' ? '' : M.statusLabel(o.st) } : s ? { id, s, done: !!s.done, title: sTitle(s), code: '', min: Math.max(5, +s.min || 30), note: '' } : null; }).filter(Boolean);
  };
  DF.setTop = (k, ids, name) => { ED.store.checkpoint(name || 'My three'); DF.set(k, { top: ids }); ED.store.commit(); };
  const three = (k, l) => {
    const dn = l.filter(x => x.done).length;
    return '<section class="d3" aria-label="My three"><div class="d3-h">' + ED.icon('star') + '<b>My three</b><span class="hint num">' + dn + ' of ' + l.length + ' done</span><button type="button" class="btn small" data-act="d3-open" data-k="' + k + '" title="Change, order or take out">Change</button></div><ol>' + l.map(x => { const at = ' data-id="' + e(x.id) + '" data-k="' + k + '"'; return '<li class="' + (x.done ? 'done' : '') + '"><button type="button" class="df-tk" data-act="df-tick"' + at + ' aria-pressed="' + x.done + '" aria-label="' + (x.done ? 'Done: ' : 'Mark done: ') + e(x.title) + '">' + (x.done ? ED.icon(x.note ? 'forward' : 'check') : '') + '</button><button type="button" class="d3-t" data-act="d3-edit"' + at + ' title="Open: ' + e(x.title) + '">' + e(x.title) + (x.note ? ' <span class="hint">' + e(x.note) + '</span>' : '') + '</button>' + (x.done ? '' : '<button type="button" class="icon-btn sm" data-act="df-focus"' + at + ' aria-label="Focus on ' + e(x.title) + '" title="Start a focus timer">' + ED.icon('watch') + '</button>') + '<button type="button" class="icon-btn sm" data-act="d3-menu"' + at + ' aria-label="Change or delete ' + e(x.title) + '" title="Change, take out or delete">' + ED.icon('more') + '</button></li>'; }).join('') + '</ol></section>';
  };
  DF.strip = k => {
    const t = U.today(); if (k < t) { const w = DF.day(k).win; return w ? '<p class="df-win">' + ED.icon('star') + '<span>' + e(w) + '</span></p>' : ''; }
    const L = DF.load(k), d = DF.day(k), mx = Math.max(L.need, L.free, 1), late = U.nowMin() >= mins(DF.opt().close), o = DF.opt();
    const say = !L.cn ? (L.free ? DF.hm(L.free) + ' free' : '') : L.over ? '<b class="df-over">' + DF.hm(L.over) + ' too much</b>' : '<b class="df-ok">It fits</b>, ' + DF.hm(L.left) + ' to spare';
    const dayDone = k === t && !L.n && L.free < 30, l3 = DF.top(k);
    return '<div class="df-strip' + (L.over ? ' over' : '') + '"><button type="button" class="df-load" data-act="df-load" data-k="' + k + '" title="See how the day is counted"><span class="df-t"><span>' + (L.cn ? DF.hm(L.need) + ' planned, ' + DF.hm(L.free) + (k === t && U.nowMin() > mins(o.from) + 60 ? ' left' : ' free') : dayDone ? 'The day is done' : L.n ? 'No times set yet' : 'Nothing open') + '</span><span>' + (dayDone ? '' : say) + '</span></span><span class="df-bar"><i style="width:' + Math.round(Math.min(L.need, L.free) / mx * 100) + '%"></i>' + (L.need > L.free ? '<i class="x" style="width:' + Math.round((L.need - L.free) / mx * 100) + '%"></i>' : '') + '</span>' + (L.rest ? '<span class="df-rest">' + U.plural(L.rest, 'more open task') + ' without a time, not counted</span>' : '') + '</button>' +
      '<div class="df-btns">' + (k === t && late ? '<button type="button" class="btn small' + (d.closeAt ? '' : ' primary') + '" data-act="df-close" data-k="' + k + '">' + ED.icon('moon') + (d.closeAt ? 'Day closed' : 'Close the day') + '</button>' : k === t ? '<button type="button" class="btn small' + (d.startAt ? '' : ' primary') + '" data-act="df-start" data-k="' + k + '">' + ED.icon('sun') + (d.startAt ? 'Today’s start' : 'Start the day') + '</button>' : '') + (L.n ? '<button type="button" class="btn small" data-act="df-plan" data-k="' + k + '">' + ED.icon('clock') + 'Plan my day</button>' : '') + (!l3.length && L.n && (k !== t || d.startAt || late) ? '<button type="button" class="btn small" data-act="d3-open" data-k="' + k + '">' + ED.icon('starO') + 'Choose three</button>' : '') + '<button type="button" class="btn small df-dp" data-act="dq-go">' + ED.icon('book') + 'Diary page</button></div>' + (l3.length ? three(k, l3) : '') + '</div>';
  };
  A['df-tick'] = el => { const id = el.dataset.id, k = el.dataset.k; if (id.slice(0, 2) === 's:') { ED.study.toggle(id.slice(2)); return; } const o = M.tasksOn(k).find(x => x.oid === id); if (o) { M.setOccStatus(o, M.isClosed(o.st) ? 'open' : 'done'); ED.store.commit(); } };

  /* ---------------- the windows: js/dayplan.js ---------------- */
  let job = null;
  DF.more = () => DF.win ? Promise.resolve(true) : job || (job = new Promise(done => { const x = document.createElement('script'); x.src = 'js/dayplan.js'; x.onload = () => { x.remove(); done(true); }; x.onerror = () => { x.remove(); job = null; ED.ui.toast('Connect to the internet once and try again', { kind: 'err' }); done(false); }; document.head.appendChild(x); }));
  [['df-load', 'load'], ['df-plan', 'plan'], ['d3-open', 'three'], ['df-start', 'start'], ['df-close', 'close'], ['df-hours', 'hours'], ['dq-past', 'past'], ['yb-open', 'book']].forEach(x => { A[x[0]] = async el => { if (await DF.more()) DF.win[x[1]]((el && el.dataset && el.dataset.k) || ED.state.date || U.today()); }; });
  const item3 = el => DF.top(el.dataset.k).find(x => x.id === el.dataset.id);
  DF.openItem = (x, k) => x.s ? ED.study.editSession(x.s.id) : ED.editors.task({ id: x.o.t.id, k });
  A['d3-edit'] = el => { const x = item3(el); if (x) DF.openItem(x, el.dataset.k); };
  A['d3-menu'] = async el => { const id = el.dataset.id, k = el.dataset.k; if (await DF.more()) DF.win.menu3(document.contains(el) ? el : null, k, id); };
  A['df-focus'] = el => { const id = el.dataset.id, k = el.dataset.k || U.today(); if (id && id.slice(0, 2) === 's:') { DF.focusOn('s', id.slice(2)); return; } const o = id && M.tasksOn(k).find(x => x.oid === id); if (o) DF.focusOn('t', o.t.id, k); else DF.focusOn('x', ''); };

  /* ---------------- the focus timer ---------------- */
  /* { kind, ref, k, title, phase: 'work'|'break', len (minutes; 0 = count up), brk, at (started, ms), acc (ms before the last pause), run, total (ms worked in earlier rounds), rounds } */
  let F = U.lsGet(KEY, null), tick = null, bell = null;
  const save = () => U.lsSet(KEY, F), spent = () => F ? F.acc + (F.run ? Date.now() - F.at : 0) : 0;
  DF.focus = () => F; DF.focusMs = () => F ? (F.phase === 'work' ? spent() : 0) + F.total : 0;
  DF.clock = () => { if (!F) return ''; const s = spent(), lim = (F.phase === 'break' ? F.brk : F.len) * 60000, v = lim ? Math.max(0, lim - s) : s, sec = lim ? Math.ceil(v / 1000) : Math.floor(v / 1000); return Math.floor(sec / 60) + ':' + U.pad(sec % 60); };
  DF.frac = () => { if (!F) return 0; const lim = (F.phase === 'break' ? F.brk : F.len) * 60000; return lim ? Math.min(1, spent() / lim) : 0; };
  DF.focusOn = async (kind, ref, k) => {
    if (!await DF.more()) return; if (F && F.ref === ref && F.kind === kind) { DF.win.focus(); return; }
    if (F && !await ED.ui.confirm({ title: 'A timer is running', message: 'Finish “' + F.title + '” (' + DF.hm(DF.focusMs() / 60000) + ') and start the new one?', ok: 'Finish and start' })) return; if (F) DF.finish({ quiet: true });
    let title = 'Focus', len = 25; if (kind === 't') { const t = M.task(ref); if (!t) return; title = M.ttl(t, 'Task'); } else if (kind === 's') { const s = ED.study.session(ref); if (!s) return; title = ED.study.short(ED.study.track(s.trackId)) + (ED.study.topicText(s) ? ': ' + ED.study.topicText(s) : ''); }
    len = (U.lsGet(KEY + '-len', null) || { len: 25 }).len; DF.win.focus({ kind, ref, k: k || U.today(), title, len });
  };
  DF.begin = o => { F = Object.assign({ phase: 'work', brk: o.len >= 45 ? 10 : 5, acc: 0, total: 0, rounds: 0 }, o, { at: Date.now(), run: true }); U.lsSet(KEY + '-len', { len: o.len }); save(); go(); };
  DF.pause = () => { if (!F) return; if (F.run) { F.acc = spent(); F.run = false; } else { F.at = Date.now(); F.run = true; } save(); go(); };
  DF.addMin = n => { if (F && F.len) { if (F.phase === 'break') F.brk += n; else F.len += n; save(); paint(); } };
  DF.next = () => { if (!F) return; if (F.phase === 'work') { F.total += F.len ? Math.min(spent(), F.len * 60000) : spent(); F.rounds++; F.phase = 'break'; } else F.phase = 'work'; F.acc = 0; F.at = Date.now(); F.run = true; save(); go(); };
  DF.drop = () => { F = null; U.lsSet(KEY, null); go(); };
  /* stop: the minutes are kept with the task or the study session */
  DF.finish = o => {
    if (!F) return null; const f = F, min = Math.round(DF.focusMs() / 60000); DF.drop(); if (min < 1) { if (!(o && o.quiet)) ED.ui.toast('Less than a minute, so nothing was recorded'); return null; }
    ED.store.checkpoint('Focus time'); const r = { id: U.uid('fo'), k: U.today(), at: Date.now(), min, kind: f.kind, ref: f.ref || '', title: f.title, updatedAt: Date.now() }; DF.data().focus.push(r);
    if (f.kind === 't') { const t = M.task(f.ref); if (t) { t.spent = (+t.spent || 0) + min; t.updatedAt = Date.now(); } } else if (f.kind === 's') { const s = ED.study.session(f.ref); if (s && !s.done) { s.foc = (+s.foc || 0) + min; s.updatedAt = Date.now(); } }
    ED.store.commit(); return Object.assign({ f }, r);
  };
  DF.focusMin = (a, b) => ((D().dayflow || {}).focus || []).reduce((n, x) => n + (x.k >= a && x.k <= b ? +x.min || 0 : 0), 0);
  const paint = () => {
    let el = document.getElementById('fcs-pill'); if (!F) { if (el) el.remove(); document.title = document.title.replace(/^\d+:\d\d · /, ''); return; }
    if (!el) { el = document.createElement('div'); el.id = 'fcs-pill'; el.innerHTML = '<button type="button" class="fcs-o" aria-label="Open the focus timer"><i></i><b class="num"></b><span></span></button><button type="button" class="fcs-p"></button><button type="button" class="fcs-x">Finish</button>'; document.body.appendChild(el); el.querySelector('.fcs-o').addEventListener('click', async () => { if (await DF.more()) DF.win.focus(); }); el.querySelector('.fcs-p').addEventListener('click', () => DF.pause()); el.querySelector('.fcs-x').addEventListener('click', async () => { if (await DF.more()) DF.win.done(); }); }
    const c = DF.clock(); el.className = F.phase + (F.run ? '' : ' paused'); el.querySelector('b').textContent = c; el.querySelector('span').textContent = F.phase === 'break' ? 'Break' : F.title; el.querySelector('i').style.setProperty('--f', DF.frac()); const p = el.querySelector('.fcs-p'), l = F.run ? 'Pause' : 'Go on'; if (p.textContent !== l) p.textContent = l;
    document.title = c + ' · ' + document.title.replace(/^\d+:\d\d · /, ''); if (DF.onTick) DF.onTick();
  };
  const step = () => { if (!F) return; const lim = (F.phase === 'break' ? F.brk : F.len) * 60000; if (F.run && lim && spent() >= lim) { const w = F.phase === 'work', ti = F.title; if (spent() - lim > 3 * 3600000) { F.acc = lim; F.run = false; save(); } else { DF.next(); if (!w) { F.run = false; F.at = Date.now(); save(); } } if (bell) bell.close(); if (ED.reminders) bell = ED.reminders.fire(w ? 'Time for a break' : 'Break is over', w ? ti : 'Press Go on for the next round', 'focus', async () => { if (await DF.more()) DF.win.focus(); }); } paint(); };
  const go = () => { if (bell && !(F && F.phase === 'break')) { bell.close(); bell = null; } clearInterval(tick); tick = null; if (F && F.run) tick = setInterval(step, 1000); paint(); if (DF.onTick) DF.onTick(); };
  window.addEventListener('storage', ev => { if (ev.key === KEY) { F = U.lsGet(KEY, null); go(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') step(); });
  DF.init = () => { if (F) go(); if (D().board && D().board.on && !ED.env.file) setTimeout(() => ED.lazyLoad('board').then(ok => { if (ok) ED.pages.board.sync(); }), 6000); };   // the shared Family Board, a little after the start

  /* ---------------- a question for the diary page, and the same day in the past ---------------- */
  const EN = ['What made today useful?', 'Who helped me today, and how?', 'What did I learn today?', 'What am I grateful for?', 'What was the best hour of the day?', 'What tired me, and what gave me energy?', 'What would I do differently?', 'Which small thing made me smile?', 'What did I do for my family today?', 'What moved my main goal forward?', 'What am I putting off, and why?', 'Which conversation will I remember?', 'What did I do well at work?', 'What is on my mind tonight?', 'What do I want to remember from today?', 'Where was I patient? Where was I not?', 'What did I finish that was open for long?', 'What can I let go of?', 'What new idea came to me?', 'How did I look after my health?', 'What did I read, hear or watch that was good?', 'What problem did I solve?', 'Whom should I thank or call?', 'What did I notice around me today?', 'What would make tomorrow a good day?', 'What was hard, and how did I handle it?', 'When did I feel calm today?', 'What am I proud of this week?', 'What do I pray for tonight?', 'Which habit helped me today?', 'What did I spend on, and was it worth it?'];
  const HI = ['आज के दिन को किस बात ने सार्थक बनाया?', 'आज किसने मेरी मदद की और कैसे?', 'आज मैंने क्या सीखा?', 'मैं किस बात के लिए आभारी हूँ?', 'आज का सबसे अच्छा समय कौन सा था?', 'किस बात ने थकाया और किसने ऊर्जा दी?', 'मैं क्या अलग करता?', 'किस छोटी बात पर मुस्कान आई?', 'आज परिवार के लिए मैंने क्या किया?', 'मुख्य लक्ष्य की ओर आज कौन सा कदम उठा?', 'मैं क्या टाल रहा हूँ और क्यों?', 'कौन सी बातचीत याद रहेगी?', 'आज काम में क्या अच्छा किया?', 'इस समय मन में क्या चल रहा है?', 'आज की कौन सी बात याद रखनी है?', 'कहाँ धैर्य रखा और कहाँ नहीं?', 'कौन सा पुराना काम आज पूरा हुआ?', 'किस बात को अब छोड़ सकता हूँ?', 'आज कौन सा नया विचार आया?', 'आज सेहत के लिए क्या किया?', 'आज क्या अच्छा पढ़ा, सुना या देखा?', 'आज कौन सी समस्या सुलझी?', 'किसे धन्यवाद कहना है या फ़ोन करना है?', 'आज आस-पास क्या नया देखा?', 'कल का दिन अच्छा कैसे बनेगा?', 'क्या कठिन था और उसे कैसे सँभाला?', 'आज मन कब शांत था?', 'इस सप्ताह किस बात पर गर्व है?', 'आज रात मेरी प्रार्थना क्या है?', 'आज कौन सी आदत काम आई?', 'आज किस पर खर्च किया और क्या वह ठीक था?'];
  const num = k => U.diffDays('2026-01-01', k); let shift = 0;
  DF.question = k => { const l = S().dqHindi ? HI : EN, n = l.length; return l[(((num(k) * 7 + shift) % n) + n) % n]; };
  const text = k => U.stripHtml((D().dayNotes || {})[k] || '').trim();
  /* pages of the same day: a week, one, three and six months ago, and every earlier year */
  DF.pastDays = k => { const o = [], has = d => text(d) || /<img/i.test((D().dayNotes || {})[d] || '') || DF.day(d).win, put = (d0, l) => { for (const i of [0, -1, 1, -2, 2, -3, 3]) { const d = U.addDays(d0, i); if (d < k && !o.some(x => x.k === d) && has(d)) { o.push({ k: d, l: i ? 'about ' + l : l }); return; } } }, ys = Object.keys(D().dayNotes || {}).map(x => +x.slice(0, 4)).filter(Boolean), y0 = ys.length ? Math.min(...ys) : +k.slice(0, 4); for (let y = +k.slice(0, 4) - 1; y >= y0; y--) put(y + (k.slice(5) === '02-29' ? '-02-28' : k.slice(4)), U.plural(+k.slice(0, 4) - y, 'year') + ' ago'); put(U.addMonths(k, -6), '6 months ago'); put(U.addMonths(k, -3), '3 months ago'); put(U.addMonths(k, -1), 'a month ago'); put(U.addDays(k, -7), 'a week ago'); if (!o.length) Object.keys(D().dayNotes || {}).filter(d => d < k && has(d)).sort().reverse().slice(0, 3).forEach(d => o.push({ k: d, l: U.plural(U.diffDays(d, k), 'day') + ' ago' })); return o; };
  DF.asked = k => { const x = (D().dayNotes || {})[k] || ''; return /<b[^>]*class="dq"|data-dq/.test(x) || EN.concat(HI).some(q => x.indexOf(q) >= 0); };
  DF.noteLine = k => { const p = DF.pastDays(k), ask = k <= U.today() && !DF.asked(k); if (!p.length && !ask) return ''; return '<div class="dq-line">' + (ask ? '<span class="dq-q"><b class="dq-h">Question of the day</b><button type="button" class="link-btn" data-act="dq-answer" data-k="' + k + '" title="Write the answer on this page">' + e(DF.question(k)) + '</button><button type="button" class="icon-btn sm" data-act="dq-next" aria-label="Another question" title="Another question">' + ED.icon('sync') + '</button><button type="button" class="dq-l" data-act="dq-lang" title="Questions in ' + (S().dqHindi ? 'English' : 'Hindi') + '">' + (S().dqHindi ? 'En' : 'अ') + '</button></span>' : '') + (p.length ? '<button type="button" class="dq-p" data-act="dq-past" data-k="' + k + '">' + ED.icon('history') + 'On this day' + ' <span class="hint">' + e(p[0].l) + '</span></button>' : '') + '</div>'; };
  A['dq-go'] = () => { const n = document.querySelector('.dnotes'); if (n) n.scrollIntoView({ block: 'start' }); };   // on a phone the diary page lies below the tasks
  A['dq-next'] = () => { shift++; ED.app.render(); }; A['dq-lang'] = () => { S().dqHindi = !S().dqHindi; ED.store.commit(); };
  A['dq-answer'] = el => { const k = el.dataset.k, q = DF.question(k), V = ED.views.daily; if (V.flushNotes) V.flushNotes(); ED.store.checkpoint('Question'); D().dayNotes[k] = ((D().dayNotes || {})[k] || '').replace(/(<p>(<br>|\s)*<\/p>)+$/i, '') + '<p><b>' + e(q) + '</b></p><p><br></p>'; ED.store.commit(); setTimeout(() => { const x = document.querySelector('#daily-notes [contenteditable]'); if (!x) return; x.focus(); const r = document.createRange(); r.selectNodeContents(x.lastElementChild || x); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); x.scrollTop = x.scrollHeight; }, 60); };
})();
