/* E-Diary — the day's mood, and cancelling with a reason (added in 1.20).
   • Mood: a row of moods on the Daily page (😊 Happy, 🤩 Happiest day, 🤔 Thinking, 🤒 Sick, 😑 Dull, 🥳 Excited, 🏃 Busy day
     — your own list in Settings → General). One click sets the day's mood (click again to clear); the month's moods show
     beside it. Data: ED.store.data.moods = { 'YYYY-MM-DD': { m: label, e: emoji, at } }.
   • Cancel with a reason: choosing "Cancelled" for a task (⋯ menu) asks why — Off day, Sick, Travelling… (your own list in
     Settings → General) or your own words. For a repeating task only that day is cancelled. The reason shows on the task.
     "Day off…" on the Daily page cancels all of the day's open tasks with one reason.
     Data: a task's cancelReason, or occ[date].reason for a repeating task. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, M = ED.model, e = U.esc;
  const A = (ED.actions = ED.actions || {});
  const D = () => ED.store.data;
  const S = () => D().settings;
  const DX = (ED.dayExt = {});
  const DEF_MOODS = [['😊', 'Happy'], ['🤩', 'Happiest day'], ['🤔', 'Thinking'], ['🤒', 'Sick'], ['😑', 'Dull'], ['🥳', 'Excited'], ['🏃', 'Busy day']];
  const DEF_REASONS = ['Off day', 'Sick', 'Travelling', 'Holiday', 'Family function', 'Office work', 'Bad weather', 'Not needed any more'];

  DX.moods = () => { const l = S().moods; return Array.isArray(l) && l.length ? l.map(x => Array.isArray(x) ? x : [x.e, x.l]) : DEF_MOODS; };
  DX.reasons = () => { const l = S().cancelReasons; return Array.isArray(l) && l.length ? l : DEF_REASONS; };
  const MD = () => { const d = D(); if (!d.moods || typeof d.moods !== 'object' || Array.isArray(d.moods)) d.moods = {}; return d.moods; };
  DX.moodOn = k => MD()[k] || null;

  /* ---------------- the Daily page strip ---------------- */
  DX.strip = k => {
    const cur = DX.moodOn(k);
    const [y, mo] = U.ymd(k), days = U.daysInMonth(y, mo - 1), month = [];
    for (let i = 1; i <= days; i++) { const dk = y + '-' + U.pad(mo) + '-' + U.pad(i); const m = MD()[dk]; if (m) month.push(m); }
    const count = {}; month.forEach(m => { count[m.e + ' ' + m.m] = (count[m.e + ' ' + m.m] || 0) + 1; });
    const summary = Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 4).map(x => x.split(' ')[0] + '×' + count[x]).join(' ');
    return '<div class="dx-strip"><span class="dx-l">Mood</span><span class="dx-moods" role="group" aria-label="Mood of the day">' +
      DX.moods().map(([em, lb]) => '<button type="button" class="dx-mood' + (cur && cur.m === lb ? ' on' : '') + '" data-act="dx-mood" data-k="' + k + '" data-e="' + e(em) + '" data-l="' + e(lb) + '" title="' + e(lb) + '" aria-pressed="' + !!(cur && cur.m === lb) + '"><span aria-hidden="true">' + e(em) + '</span><span class="dx-ml">' + e(lb) + '</span></button>').join('') + '</span>' +
      (summary ? '<span class="hint dx-sum" title="Moods this month">' + e(U.MON[mo - 1]) + ': ' + e(summary) + '</span>' : '') +
      '<button type="button" class="btn small ghost dx-off" data-act="dx-dayoff" data-k="' + k + '" title="Cancel all of this day’s open tasks, with a reason">' + ED.icon('xCircle') + 'Day off…</button></div>';
  };

  /* 1.20.1: the mood card at the top of Habits; 1.21: each mood has its colour, a line about the day, and the month as a ribbon */
  const HUES = [[/happiest|best|great|amazing|joy/i, '#f43f5e'], [/happy|good|calm|peace|content/i, '#f59e0b'], [/excit|energ|celebr/i, '#d946ef'], [/think|thought|curious|focus/i, '#6366f1'],
    [/sick|ill|unwell|tired/i, '#10b981'], [/dull|bored|low|sad|down/i, '#64748b'], [/busy|rush|hectic|stress/i, '#0ea5e9'], [/angry|upset|irritat/i, '#ef4444'], [/grate|thank|bless/i, '#84cc16']];
  const PAL = ['#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#3b82f6', '#84cc16', '#f97316', '#06b6d4'];
  DX.hue = (lb, i) => { const h = HUES.find(x => x[0].test(lb || '')); return h ? h[1] : PAL[(i || 0) % PAL.length]; };
  const hueOf = m => { const l = DX.moods(), i = l.findIndex(x => x[1] === m.m); return DX.hue(m.m, i < 0 ? 0 : i); };
  DX.card = k => {
    const cur = DX.moodOn(k), today = U.today(), list = DX.moods();
    const [y, mo] = U.ymd(k), days = U.daysInMonth(y, mo - 1), count = {};
    let logged = 0, streak = 0;
    const dots = [];
    for (let i = 1; i <= days; i++) {
      const dk = y + '-' + U.pad(mo) + '-' + U.pad(i), m = MD()[dk];
      if (m) { logged++; const key = m.e + ' ' + m.m; count[key] = (count[key] || 0) + 1; }
      dots.push('<button type="button" class="mood-dot' + (m ? ' on' : '') + (dk === k ? ' sel' : '') + (dk === today ? ' today' : '') + (dk > today ? ' future' : '') + '"' + (m ? ' style="--h:' + hueOf(m) + '"' : '') +
        ' data-act="dx-go" data-k="' + dk + '" title="' + e(U.fmtShort(dk) + (m ? ' — ' + m.m + (m.note ? ': ' + m.note : '') : '')) + '"' + (dk > today ? ' disabled' : '') + '>' + (m ? '<span aria-hidden="true">' + e(m.e) + '</span>' : '<span class="num">' + i + '</span>') + '</button>');
    }
    for (let d = today; MD()[d]; d = U.addDays(d, -1)) streak++;
    const top = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
    const hue = cur ? hueOf(cur) : '#8b5cf6';
    const head = cur
      ? '<span class="mood-big" aria-hidden="true">' + e(cur.e) + '</span><span class="mood-ht"><span class="mood-k">' + (k === today ? 'Today I feel' : 'That day: ') + '</span><b>' + e(cur.m) + '</b></span>'
      : '<span class="mood-big empty" aria-hidden="true">✨</span><span class="mood-ht"><b>' + (k === today ? 'How is your day?' : 'How was the day?') + '</b><span class="mood-k">Pick a mood — it colours the month below</span></span>';
    return '<div class="mood-card' + (cur ? ' set' : '') + '" style="--mh:' + hue + '"><div class="mood-h">' + head +
      '<button type="button" class="mood-off" data-act="dx-dayoff" data-k="' + k + '" title="Cancel all of this day’s open tasks, with a reason">' + ED.icon('xCircle') + 'Day off</button></div>' +
      '<div class="mood-row" role="group" aria-label="Mood of the day">' + list.map(([em, lb], i) => { const on = cur && cur.m === lb; return '<button type="button" class="mood-b' + (on ? ' on' : '') + '" style="--h:' + DX.hue(lb, i) + '" data-act="dx-mood" data-k="' + k + '" data-e="' + e(em) + '" data-l="' + e(lb) + '" aria-pressed="' + !!on + '" title="' + e(lb) + '"><span class="mood-e" aria-hidden="true">' + e(em) + '</span><span class="mood-l">' + e(lb) + '</span></button>'; }).join('') + '</div>' +
      (cur ? '<input class="mood-note" data-change="dx-note" data-k="' + k + '" value="' + e(cur.note || '') + '" placeholder="A line about the day (optional) — what made it so?" aria-label="A line about the day" maxlength="140">' : '') +
      '<div class="mood-month"><div class="mood-mh"><b>' + e(U.MONTHS[mo - 1]) + '</b>' + (logged ? '<span class="hint">' + U.plural(logged, 'day') + ' noted' + (top && count[top] > 1 ? ' · mostly ' + e(top) + ' ×' + count[top] : '') + (streak > 1 ? ' · ' + streak + '-day streak 🔥' : '') + '</span>' : '<span class="hint">no moods yet this month</span>') + '</div>' +
      '<div class="mood-dots">' + dots.join('') + '</div></div></div>';
  };
  ED.changes = ED.changes || {};
  ED.changes['dx-note'] = el => { const m = MD()[el.dataset.k]; if (!m) return; const v = el.value.trim(); if (v) m.note = v; else delete m.note; m.at = Date.now(); ED.store.commit({ silent: true }); };
  A['dx-go'] = el => { if (U.isKey(el.dataset.k)) ED.go.day(el.dataset.k); };

  /* ---------------- cancelling with a reason ---------------- */
  DX.askReason = (title, cur, ok) => new Promise(resolve => {
    let out = null;
    ED.ui.modal({
      title, cls: 'small',
      body: '<div class="dx-rs">' + DX.reasons().map(r => '<button type="button" class="rs-chip' + (cur === r ? ' on' : '') + '" data-r="' + e(r) + '">' + e(r) + '</button>').join('') + '</div>' +
        '<label class="lbl" for="dx-other">Or in your own words</label><input id="dx-other" class="field" placeholder="Reason (optional)" value="' + e(cur && DX.reasons().indexOf(cur) < 0 ? cur : '') + '">' +
        '<p class="hint">Change the list in Settings → General.</p>',
      footer: '<span class="grow"></span><button type="button" class="btn" data-mclose>Keep it</button><button type="button" class="btn danger solid" data-x="ok">' + (ok || 'Cancel the task') + '</button>',
      onMount(el, api) {
        el.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => { out = b.dataset.r; api.close(); }));
        el.querySelector('[data-x="ok"]').addEventListener('click', () => { out = el.querySelector('#dx-other').value.trim() || ''; api.close(); });
        el.querySelector('#dx-other').addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); out = ev.target.value.trim(); api.close(); } });
      },
      onClose() { resolve(out); },
    });
  });
  DX.setReason = (o, reason) => {
    const t = o.t;
    if (t.repeat) { t.occ = t.occ || {}; if (t.occ[o.k]) { if (reason) t.occ[o.k].reason = reason; else delete t.occ[o.k].reason; } }
    else if (reason) t.cancelReason = reason; else delete t.cancelReason;
  };
  DX.reasonOf = o => o.t.repeat ? ((o.t.occ || {})[o.k] || {}).reason || '' : o.t.cancelReason || '';
  DX.cancel = async o => {
    const r = await DX.askReason('Cancel “' + (o.t.title || 'task') + '”' + (o.t.repeat ? ' for ' + U.fmtShort(o.k) : ''), DX.reasonOf(o));
    if (r == null) return;
    ED.store.checkpoint('Cancel');
    M.setOccStatus(o, 'cancelled'); DX.setReason(o, r);
    ED.store.commit(); ED.ui.undoToast('Cancelled' + (r ? ' — ' + r : ''));
  };
  /* reopened or done again: the reason goes */
  const set0 = M.setStatus;
  M.setStatus = (t, k, st) => { set0(t, k, st); if (st !== 'cancelled' && !t.repeat && t.cancelReason) delete t.cancelReason; };

  /* ---------------- settings (General) ---------------- */
  DX.settingsHtml = () => '<h3 class="set-h">Daily page: mood and cancel reasons</h3>' +
    '<div class="set-grid"><div class="set-row"><label class="lbl" for="sg-moods">Moods <span class="hint">one per line: emoji and name</span></label><textarea id="sg-moods" class="field" rows="7">' + e(DX.moods().map(x => x[0] + ' ' + x[1]).join('\n')) + '</textarea></div>' +
    '<div class="set-row"><label class="lbl" for="sg-reasons">Reasons for cancelling <span class="hint">one per line</span></label><textarea id="sg-reasons" class="field" rows="7">' + e(DX.reasons().join('\n')) + '</textarea></div></div>' +
    '<div class="set-row"><label class="switch"><input id="sg-moodon" type="checkbox"' + (S().moodStrip !== false ? ' checked' : '') + '><span class="track"></span><span>Show “How is your day?” (mood) under Habits on the Daily page</span></label></div>';
  DX.bindSettings = b => {
    const m = b.querySelector('#sg-moods'), r = b.querySelector('#sg-reasons'), on = b.querySelector('#sg-moodon');
    if (m) m.addEventListener('change', () => {
      const l = m.value.split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => { const mm = x.match(/^(\S+)\s+(.+)$/); return mm && !/^[A-Za-z0-9]/.test(mm[1]) ? [mm[1], mm[2].trim()] : ['•', x]; });
      S().moods = l.length ? l : null; ED.store.commit(); ED.ui.toast('Moods saved');
    });
    if (r) r.addEventListener('change', () => { const l = r.value.split(/\n+/).map(x => x.trim()).filter(Boolean); S().cancelReasons = l.length ? l : null; ED.store.commit(); ED.ui.toast('Reasons saved'); });
    if (on) on.addEventListener('change', () => { S().moodStrip = on.checked; ED.store.commit(); });
  };

  /* ---------------- actions ---------------- */
  A['dx-mood'] = el => {
    const k = el.dataset.k, md = MD(), cur = md[k];
    ED.store.checkpoint('Mood');
    if (cur && cur.m === el.dataset.l) delete md[k]; else md[k] = { m: el.dataset.l, e: el.dataset.e, at: Date.now() };
    ED.store.commit();
  };
  A['dx-dayoff'] = async el => {
    const k = el.dataset.k, open = M.tasksOn(k).filter(o => M.isPending(o.st) && !o.carried);
    if (!open.length) { ED.ui.toast('No open tasks on this day'); return; }
    const r = await DX.askReason('Day off — cancel ' + U.plural(open.length, 'open task') + ' on ' + U.fmtShort(k), '', open.length > 1 ? 'Cancel these tasks' : '');
    if (r == null) return;
    ED.store.checkpoint('Day off');
    open.forEach(o => { M.setOccStatus(o, 'cancelled'); DX.setReason(o, r); });
    if (!MD()[k] && /sick|ill/i.test(r)) { const s = DX.moods().find(x => /sick/i.test(x[1])); if (s) MD()[k] = { m: s[1], e: s[0], at: Date.now() }; }
    ED.store.commit(); ED.ui.undoToast(U.plural(open.length, 'task') + ' cancelled' + (r ? ' — ' + r : ''));
  };
})();
