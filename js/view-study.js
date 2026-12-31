/* E-Diary — Study planner pages: Yearly, Monthly, Weekly & Daily (modelled on the "Scientist-F Study Plan" workbook:
   Read Me → Yearly, Daily Plan → Weekly & Daily, Weekly Overview / Track Matrix → Monthly and Yearly).
   Every graph counts what you actually studied — the day you studied it (not only the day it was planned for) and the
   time you really spent — against what the plan asks, so ticking a session moves the lines at once. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const ST = ED.study, CH = ED.charts;
  const S = () => ED.store.data.settings;
  const A = (ED.actions = ED.actions || {});
  const st = () => ED.state.study || (ED.state.study = {});
  const h1 = m => Math.round(m / 6) / 10; // minutes → hours, one decimal
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

  /* ---------- shared bits ---------- */
  const compass = which => (ST.planBar ? ST.planBar() : '') + (ED.studyPlus && (!ED.part || ED.part('study.compass')) ? ED.studyPlus.compass(which) : '');   // 1.26.17.4: the plans, one click to switch   // 1.22: today's card (js/studyplus.js)
  const menuBtn = '<button type="button" class="btn small" data-act="study-menu" aria-haspopup="menu">' + ED.icon('book') + 'Plan ' + ED.icon('chevD') + '</button>';
  const FOLD = 'ediary-study-fold';   // { s: { subject id: open? }, t: { topic id: 1 = folded } }
  let foldMem = null;
  const folds = () => { const f = foldMem || (foldMem = U.lsGet(FOLD, null) || {}); f.s = f.s || {}; f.t = f.t || {}; return f; };
  const trackChip = (tr, extra) => '<span class="trk" style="--c:' + ST.color(tr) + '"><i class="sw"></i>' + e(ST.short(tr)) + (extra ? '<span class="hint"> · ' + e(extra) + '</span>' : '') + '</span>';
  const tick = s => '<button type="button" class="stick' + (s.done ? ' on' : '') + '" data-act="study-toggle" data-sid="' + e(s.id) + '" aria-pressed="' + !!s.done + '" aria-label="' + (s.done ? 'Done — click to undo' : 'Mark done') + '" title="' + (s.done ? 'Done' : 'Mark done') + '">' + ED.tasksUI.statusIcon(s.done ? 'done' : 'open') + '</button>';
  const bar = (done, total) => '<span class="st-bar' + (total && done >= total ? ' full' : '') + '"><i style="width:' + (total ? Math.min(100, Math.round(done / total * 100)) : 0) + '%"></i></span>';
  const tile = (label, value, sub, icon, cls) => '<div class="tile' + (cls ? ' ' + cls : '') + '">' + '<span class="tile-l">' + (icon ? ED.icon(icon) : '') + e(label) + '</span><span class="tile-v' + (typeof value === 'string' && /[a-z]/i.test(value) ? ' txt' : '') + '">' + e(String(value)) + '</span><span class="tile-s hint">' + sub + '</span></div>';
  const legendSP = () => CH.legend([{ kind: 'done', color: 'var(--accent)', label: 'Studied' }, { kind: 'total', color: 'var(--chart-track)', label: 'Planned' }]);
  const dayLabel = k => +k.slice(8) + ' ' + U.MON[+k.slice(5, 7) - 1];

  /* hours studied (by the day you studied) and planned (by the day in the plan), day by day */
  function dayColumns(o) {
    const today = U.today();
    const days = U.range(o.from, U.diffDays(o.from, o.to) + 1);
    const data = days.map(k => {
      const sm = ST.studied(k), pm = ST.planned(k);
      const n = ST.on(k).length, dn = ST.studiedList(k).length;
      return { label: o.short ? String(+k.slice(8)) : dayLabel(k), long: U.fmtLong(k), value: h1(sm), total: h1(pm), future: k > today && !sm,
        tip: (k > today && !sm ? h1(pm) + ' h planned' : h1(sm) + ' h studied of ' + h1(pm) + ' h planned') + (n || dn ? ' · ' + dn + ' session' + (dn === 1 ? '' : 's') + ' done' : '') };
    });
    const cur = days.indexOf(today);
    return CH.columns({
      title: o.title, data, cur: cur >= 0 ? cur : null, capCur: d => d.value + ' h', fmt: v => (Math.round(v * 10) / 10) + ' h', maxLabels: o.maxLabels || 10, h: o.h || 200, fine: true, left: 46,
      legend: legendSP(), sub: o.sub || '',
      table: CH.table(['Day', 'Studied (h)', 'Planned (h)'], days.map((k, i) => [U.fmtShort(k), k > today && !data[i].value ? '—' : data[i].value, data[i].total])),
    });
  }

  function empty(which) {
    const left = '<div class="study st-empty">' +
      '<div class="pg-head"><h2 class="pg-title">Study planner · ' + e(which) + '</h2></div>' +
      '<div class="st-empty-body">' + ED.icon('book', 'st-big') +
      '<h3>Plan your studies week by week</h3>' +
      '<p>Import your plan from Excel and tick each session as you finish it. The yearly, monthly and weekly pages, the progress graphs and your daily page all update from the same plan.</p>' +
      '<div class="row-btns"><button type="button" class="btn primary" data-act="study-import">' + ED.icon('upload') + 'Import from Excel or CSV</button>' +
      '<button type="button" class="btn" data-act="study-new">' + ED.icon('plus') + 'Make a plan here</button></div></div></div>';
    const right = '<div class="study st-help scroll">' +
      '<h3 class="gh">What the Excel file needs</h3>' +
      '<p>One sheet with a row per study session and these columns in the first row (any order):</p>' +
      '<table class="st-table"><thead><tr><th>Column</th><th>Example</th></tr></thead><tbody>' +
      [['Date', '05-10-2026'], ['Track (or Subject)', 'AI & Machine Learning'], ['Min (or Hours)', '60'], ['Slot', '1 - AI (Reading)'], ['Topic', 'Loss landscapes'], ['Source / task', 'UDL ch. 2–5'], ['Done', 'Y'], ['Week', '1']].map(r => '<tr><td>' + e(r[0]) + '</td><td>' + e(r[1]) + '</td></tr>').join('') +
      '</tbody></table>' +
      '<p class="hint">Only Date and Track are required. A workbook laid out like the <b>Scientist-F Study Plan</b> (Read Me, Daily Plan, Weekly Overview, Track Matrix, Books, Lectures) is read completely: phases, week notes, topics per week, subject days, books and lectures. Any number of slots a day works (1, 2, 3…).</p>' +
      '<p class="hint">Old <b>.xls</b> files: open them in Excel and save as <b>.xlsx</b> first. Google Sheets: File → Download → Microsoft Excel.</p></div>';
    return { left, right };
  }

  /* ======================= YEARLY ======================= */
  const yearly = {
    left() {
      const p = ST.plan();
      const all = ST.stats();
      const today = U.today();
      const sp = ST.span() || { a: p.start, b: p.end };
      // this week: the same seven days the Week & Day page shows for today (its plan week, else Monday to Sunday)
      const tw = ST.weekAt(today), wk0 = tw.a, wk1 = tw.b;
      const wStudied = ST.studiedBetween(wk0, wk1), wPlanned = ST.plannedBetween(wk0, wk1);
      const pc = ST.pace();
      const notStarted = today < sp.a;
      const pace = notStarted && !pc.cov ? 'Starts in ' + U.plural(U.diffDays(today, sp.a), 'day') : Math.abs(pc.diff) < 30 ? 'On track' : pc.diff < 0 ? h1(-pc.diff) + ' h behind' : h1(pc.diff) + ' h ahead';
      const paceIcon = notStarted ? 'clock' : Math.abs(pc.diff) < 30 ? 'check' : pc.diff < 0 ? 'clock' : 'trendUp';
      const streak = ST.streak();
      const tiles = '<div class="tiles st-tiles five">' +
        tile('Plan covered', pct(all.covMin, all.min) + '%', all.done + ' of ' + all.n + ' sessions') +
        tile('Hours studied', h1(all.doneMin), 'of ' + h1(all.min) + ' h planned') +
        tile('This week', h1(wStudied) + ' h', wPlanned ? 'of ' + h1(wPlanned) + ' h planned' : 'nothing planned') +
        tile('Pace', pace, notStarted ? 'plan starts ' + e(U.fmtShort(sp.a)) : 'due so far: ' + h1(pc.due) + ' h', paceIcon, pc.diff < -30 && !notStarted ? 'warn' : '') +
        tile('Study streak', streak, streak === 1 ? 'day' : 'days') + '</div>';

      // 1) progress through the plan: cumulative share of planned hours, planned vs covered, day by day
      const range = st().yrange || 'sofar';
      const first = ST.firstStudy();
      // a session ticked ahead of its day counts on that day, so the covered line can run past today
      const lastCov = ST.lastStudy(), until = lastCov && lastCov > today ? lastCov : today;
      let a = sp.a, b = sp.b;
      if (first && first < a) a = first;
      if (range === 'sofar') {
        b = today > a ? today : U.addDays(a, 20);
        if (today < sp.a) { a = first && first < today ? first : U.addDays(today, -6); b = U.addDays(sp.a, 20); }
        if (until > b) b = until;
        if (U.diffDays(a, b) < 20) a = U.addDays(b, -20);
      } else if (today > b) b = today;
      const total = all.min || 1;
      const plannedBy = new Map(), coveredBy = new Map();
      ST.sessions().forEach(s => { plannedBy.set(s.date, (plannedBy.get(s.date) || 0) + s.min); if (s.done) { const k = ST.doneOn(s); coveredBy.set(k, (coveredBy.get(k) || 0) + s.min); } });
      let cp = 0, cd = 0;
      plannedBy.forEach((m, k) => { if (k < a) cp += m; });
      coveredBy.forEach((m, k) => { if (k < a) cd += m; });
      const days = U.range(a, U.diffDays(a, b) + 1);
      const planned = [], done = [];
      days.forEach(k => { cp += plannedBy.get(k) || 0; cd += coveredBy.get(k) || 0; planned.push(Math.round(cp / total * 1000) / 10); done.push(k <= until ? Math.round(cd / total * 1000) / 10 : null); });
      const ti = days.indexOf(today);
      const seg = '<div class="seg st-mini-seg" role="group" aria-label="Range">' + [['sofar', 'So far'], ['all', 'Whole plan']].map(x => '<button type="button" data-act="study-yrange" data-r="' + x[0] + '" aria-pressed="' + (range === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
      const lastDone = done.filter(v => v != null).slice(-1)[0] || 0, lastPlan = ti >= 0 ? planned[ti] : planned[planned.length - 1];
      const burn = CH.lines({
        title: 'Progress through the plan', labels: days.map(dayLabel), long: days.map(k => U.fmtLong(k)),
        series: [{ name: 'Plan says', color: 'var(--ink-3)', points: planned, muted: true }, { name: 'Covered', color: 'var(--s1)', points: done, area: true }],
        marker: ti, markerLabel: 'Today', tipFmt: v => v + '%', fmt: v => Math.round(v) + '%', maxLabels: 8,
        legend: CH.legend([{ kind: 'line', color: 'var(--s1)', label: 'Covered' }, { kind: 'line', color: 'var(--ink-3)', label: 'Plan says' }]),
        tools: seg,
        sub: (notStarted && !lastDone ? 'Your plan starts on ' + e(U.fmtLong(sp.a)) + '. The blue line rises as you tick sessions; a session ticked ahead counts on its own day.' : 'Share of the plan’s hours you have covered: <b>' + lastDone + '%</b>' + (ti >= 0 ? ' — the plan says <b>' + lastPlan + '%</b> by today.' : '.')),
        table: CH.table(['Day', 'Plan says (%)', 'Covered (%)'], days.map((k, i) => [U.fmtShort(k), planned[i], done[i] == null ? '—' : done[i]]).filter((r, i) => i % 7 === 0 || i === days.length - 1 || i === ti)),
      });

      // 2) hours studied each day: the last four weeks and the week ahead
      const from = U.addDays(today, -27), to = U.addDays(today, 7);
      const last7 = ST.studiedBetween(U.addDays(today, -6), today);
      const daily = dayColumns({ title: 'Hours studied each day', from, to, maxLabels: 9,
        sub: 'Last 7 days: <b>' + h1(last7) + ' h</b> (' + h1(last7 / 7) + ' h a day) of ' + h1(ST.plannedBetween(U.addDays(today, -6), today)) + ' h planned. Pale bars ahead are what the plan asks next.' });

      // 3) hours per plan week — studied during those seven days vs planned for them
      const ws = ST.weekStats();
      const curW = ST.weekOf(today);
      const curI = curW ? ws.findIndex(x => x.w.n === curW.n) : -1;
      const weekly = CH.columns({
        title: 'Hours per plan week', data: ws.map((x, i) => ({ label: 'W' + x.w.n, long: 'Week ' + x.w.n + ' · ' + x.w.label + (x.w.note ? ' · ' + x.w.note : ''), value: h1(x.studied), total: h1(x.min), future: x.w.start > today, tip: h1(x.studied) + ' h studied of ' + h1(x.min) + ' h planned · ' + x.done + '/' + x.n + ' sessions ticked' })),
        cur: curI >= 0 ? curI : null, capCur: d => d.value + '/' + d.total + ' h', fmt: v => Math.round(v) + ' h', maxLabels: 13, fine: true, left: 46,
        legend: legendSP(),
        table: CH.table(['Week', 'Planned (h)', 'Studied (h)', 'Sessions ticked'], ws.map(x => ['W' + x.w.n + ' · ' + x.w.label, h1(x.min), h1(x.studied), x.done + '/' + x.n])),
      });
      // 4) every day of the plan (and any day you studied outside it)
      const hd = [];
      let ha = sp.a, hb = sp.b;
      if (first && first < ha) ha = first;
      if (lastCov && lastCov > hb) hb = lastCov;     // study after the plan ended (catching up) shows too
      for (let k = ha; k <= hb; k = U.addDays(k, 1)) {
        const sm = ST.studied(k), pm = ST.planned(k);
        hd.push({ k, v: pm ? sm / pm : sm ? 1 : null, future: k > today && !sm, tip: pm ? h1(sm) + ' h studied of ' + h1(pm) + ' h planned' : sm ? h1(sm) + ' h studied (nothing planned)' : 'No study planned' });
      }
      const heat = CH.heat({ title: 'Every day of the plan', days: hd, weekStart: 1, act: 'study-day', go: 'studyWeek', sub: 'Stronger colour = more of that day’s planned hours studied. Click a day to open it.' });
      return '<div class="study st-year">' +
        '<div class="pg-head st-head"><div class="st-titles"><h2 class="pg-title">' + e(p.title).replace(/_/g, '_<wbr>') + '</h2><p class="hint st-sub">' + e(p.subtitle || '') + '</p></div>' + menuBtn + '</div>' +
        '<div class="st-scroll scroll" data-keep-scroll="st-year">' + compass('year') + tiles + burn + daily + weekly + heat + '</div></div>';
    },
    right() {
      const p = ST.plan();
      let tab = st().ytab || 'insights';
      if (tab === 'notes') tab = st().ytab = 'research';      // 1.17: Notes became Research papers (the plan's notes are under Subjects)
      // 1.22: Insights first (js/studyplus.js); tabs hidden in Settings → Pages & parts leave the bar
      const tabs = [['insights', 'Insights'], ['subjects', 'Subjects'], ['matrix', 'Subjects by week'], ['sources', 'Books & lectures'], ['topics', 'Topics'], ['research', 'Research papers'], ['bits', 'Science bits']].filter(x => x[0] === 'subjects' || ((!ED.part || ED.part('study.' + x[0])) && (x[0] !== 'insights' || ED.studyPlus)));
      if (!tabs.some(x => x[0] === tab)) tab = 'subjects';
      const seg = '<div class="seg st-seg" role="group" aria-label="Show">' + tabs.map(x =>
        '<button type="button" data-act="study-ytab" data-tab="' + x[0] + '" aria-pressed="' + (tab === x[0]) + '">' + e(x[1]) + '</button>').join('') + '</div>';
      const body = tab === 'insights' ? ED.studyPlus.insights() : tab === 'research' ? (ED.research ? ED.research.html() : '') : tab === 'bits' ? (ED.scibits ? ED.scibits.html() : '') : (yearly[tab] || yearly.subjects)(p);
      return '<div class="study st-year-r' + (tab === 'research' || tab === 'bits' ? ' st-rs' : '') + '"><div class="pg-head"><h2 class="pg-title">' + (tab === 'research' ? 'Research papers' : tab === 'bits' ? 'Science bits' : tab === 'insights' ? 'Study insights' : 'Year at a glance') + '</h2>' + seg + '</div><div class="st-scroll scroll" data-keep-scroll="st-yr-' + tab + '">' + body + '</div></div>';
    },
    subjects(p) {
      const ts = ST.trackStats();
      const meters = CH.meters({
        title: 'Progress by subject', legend: legendSP(),
        rows: ts.map(x => ({ label: x.tr.name, swatch: ST.color(x.tr), value: x.doneMin, total: x.min, valueLabel: h1(x.doneMin) + ' / ' + h1(x.min) + ' h · ' + pct(x.covMin, x.min) + '%', tip: x.done + ' of ' + x.n + ' sessions ticked · ' + pct(x.covMin, x.min) + '% of the plan covered' })),
        table: CH.table(['Subject', 'Planned (h)', 'Studied (h)', 'Sessions', 'Covered'], ts.map(x => [x.tr.name, h1(x.min), h1(x.doneMin), x.done + '/' + x.n, pct(x.covMin, x.min) + '%'])),
      });
      // where the time went in the last 30 days
      const today = U.today(), a30 = U.addDays(today, -29);
      const recent = new Map();
      ST.sessions().forEach(s => { if (!s.done) return; const k = ST.doneOn(s); if (k >= a30 && k <= today) recent.set(s.trackId, (recent.get(s.trackId) || 0) + ST.spent(s)); });
      const rrows = p.tracks.map(tr => ({ tr, m: recent.get(tr.id) || 0 })).filter(x => x.m).sort((a, b) => b.m - a.m);
      const rsum = rrows.reduce((a, x) => a + x.m, 0);
      const last30 = rrows.length ? CH.meters({
        title: 'Where your study time went · last 30 days', sub: h1(rsum) + ' h in all.',
        rows: rrows.map(x => ({ label: x.tr.name, swatch: ST.color(x.tr), value: x.m, color: ST.color(x.tr), valueLabel: h1(x.m) + ' h · ' + pct(x.m, rsum) + '%', tip: ST.fmtMin(x.m) })),
        table: CH.table(['Subject', 'Hours', 'Share'], rrows.map(x => [x.tr.name, h1(x.m), pct(x.m, rsum) + '%'])),
      }) : '';
      const dayName = d => d === -1 ? 'Every day' : d == null ? '—' : U.DAYS[d];
      const order = t => t.day === -1 ? 8 : t.day == null ? 9 : (t.day + 6) % 7;
      const pattern = '<h3 class="gh">Weekly pattern</h3><table class="st-table"><thead><tr><th>Day</th><th>Subject</th><th>Slot length</th><th class="num">Hours in plan</th><th class="num">Studied (h)</th></tr></thead><tbody>' +
        p.tracks.slice().sort((a, b) => order(a) - order(b)).map(t => { const x = ts.find(y => y.tr.id === t.id) || { min: 0, doneMin: 0 }; return '<tr><td>' + e(dayName(t.day)) + '</td><td>' + trackChip(t) + '<span class="st-full">' + e(t.name) + '</span></td><td>' + e(t.slot || '') + '</td><td class="num">' + h1(x.min) + '</td><td class="num">' + h1(x.doneMin) + '</td></tr>'; }).join('') + '</tbody></table>';
      const h12 = S().h12;
      const slots = '<h3 class="gh">Study slots</h3><table class="st-table"><thead><tr><th>Slot</th><th>Start</th><th class="num">Sessions</th><th class="num">Planned (h)</th><th class="num">Studied (h)</th></tr></thead><tbody>' +
        ST.slots().map(sl => { const l = ST.sessions().filter(s => (s.slotNo || 1) === sl.no); const x = ST.stats(l); return '<tr><td><b>' + sl.no + '</b> · ' + e(sl.name) + '</td><td>' + (sl.time ? e(U.fmtTime(sl.time, h12)) : '<span class="hint">no time</span>') + '</td><td class="num">' + x.done + '/' + x.n + '</td><td class="num">' + h1(x.min) + '</td><td class="num">' + h1(x.doneMin) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<div class="row-btns"><button type="button" class="btn small" data-act="study-plan">' + ED.icon('gear') + 'Slots and times</button><button type="button" class="btn small" data-act="study-bulk">' + ED.icon('plus') + 'Add to the schedule</button></div>';
      // phases: hours studied during their weeks against hours planned for them (as in "Hours per plan week")
      const ph = new Map();
      ST.weekStats().forEach(x => { const k = x.w.phase || 'Plan'; if (!ph.has(k)) ph.set(k, { a: x.w.n, b: x.w.n, min: 0, doneMin: 0 }); const o = ph.get(k); o.b = x.w.n; o.min += x.min; o.doneMin += x.studied; });
      const phases = ph.size > 1 ? '<h3 class="gh">Phases</h3><table class="st-table"><thead><tr><th>Phase</th><th>Weeks</th><th class="num">Planned (h)</th><th class="num">Studied (h)</th><th>Progress</th></tr></thead><tbody>' +
        Array.from(ph.entries()).map(([k, o]) => '<tr><td>' + e(k) + '</td><td class="num">' + o.a + '–' + o.b + '</td><td class="num">' + h1(o.min) + '</td><td class="num">' + h1(o.doneMin) + '</td><td>' + bar(o.doneMin, o.min) + '</td></tr>').join('') + '</tbody></table>' : '';
      const about = yearly.notes(p);
      return meters + last30 + pattern + slots + phases + '<details class="st-about"><summary>About this plan</summary>' + about + '</details>';
    },
    matrix(p) {
      const today = U.today();
      const cur = ST.weekOf(today);
      const head = '<tr><th class="st-wk">Week</th>' + p.tracks.map(t => '<th style="--c:' + ST.color(t) + '"><span class="trk"><i class="sw"></i>' + e(ST.short(t)) + '</span><span class="st-dayl">' + (t.day === -1 ? 'every day' : t.day == null ? '' : U.DAY3[t.day]) + '</span></th>').join('') + '</tr>';
      const rows = ST.weeks().map(w => {
        const list = ST.inWeek(w.n);
        return '<tr class="' + (cur && cur.n === w.n ? 'cur' : '') + '"><th class="st-wk"><button type="button" class="plain-btn" data-act="study-day" data-date="' + (cur && cur.n === w.n ? today : w.start) + '" data-go="studyWeek" title="Open week ' + w.n + '"><b>W' + w.n + '</b><span class="hint">' + e(w.label) + '</span>' + (w.phase ? '<span class="hint">' + e(w.phase) + '</span>' : '') + (w.note ? '<span class="st-note">' + e(w.note) + '</span>' : '') + '</button></th>' +
          p.tracks.map(t => {
            const l = list.filter(s => s.trackId === t.id);
            const d = l.filter(s => s.done).length;
            const lvl = !l.length ? 'na' : d === 0 ? (w.start > today ? 'f' : 0) : d < l.length ? (d / l.length < 0.5 ? 1 : 2) : 3;
            // 1.25: a week without a theme shows the topics of its sessions (weeks added for moved / extra sessions too)
            const th = (w.themes && w.themes[t.id]) || Array.from(new Set([].concat(...l.map(ST.topicsOf)))).join(', ');
            return '<td class="mx mx-' + lvl + '" title="' + e((th || '') + ' — ' + d + ' of ' + l.length + ' done') + '"><button type="button" class="plain-btn" data-act="study-theme" data-week="' + w.n + '" data-track="' + e(t.id) + '">' + e(th || (l.length ? '—' : '')) + '</button>' + (l.length ? '<span class="mx-n num">' + d + '/' + l.length + '</span>' : '') + '</td>';
          }).join('') + '</tr>';
      }).join('');
      return '<p class="hint">All subjects as columns, weeks down the rows. A cell darkens as that week’s sessions are done; click a topic to change it.</p>' +
        '<div class="mx-key hint"><span><i class="mx-sw mx-0"></i>not started</span><span><i class="mx-sw mx-1"></i>started</span><span><i class="mx-sw mx-2"></i>mostly done</span><span><i class="mx-sw mx-3"></i>done</span></div>' +
        '<div class="mx-wrap"><table class="st-matrix"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
    },
    sources(p) {
      const link = w => { if (!w) return ''; const url = /^https?:\/\//i.test(w) ? w : /^[\w-]+(\.[\w-]+)+/.test(w) ? 'https://' + w : null; return url ? '<a href="' + e(url) + '" target="_blank" rel="noopener noreferrer">' + e(w.replace(/^https?:\/\//, '').replace(/\/$/, '')) + ED.icon('external') + '</a>' : e(w); };
      const used = id => ST.sessions().filter(s => ST.usesSrc(s, id)).length;
      const list = (items, head) => items.length ? '<table class="st-table st-src"><thead><tr>' + head.map(h => '<th>' + e(h) + '</th>').join('') + '<th></th></tr></thead><tbody>' +
        items.map(x => { const tr = x.trackId ? ST.track(x.trackId) : null; const n = used(x.id); return '<tr><td>' + (tr ? trackChip(tr) : e(x.track || 'All')) + '</td><td><b>' + e(x.title) + '</b>' + (x.use ? '<div class="hint">' + e(x.use) + '</div>' : '') + (n ? '<div class="hint">' + U.plural(n, 'session') + '</div>' : '') + '</td><td>' + e(x.access || '') + '</td><td>' + link(x.where) + '</td>' +
          '<td><button type="button" class="icon-btn sm" data-act="study-src" data-id="' + e(x.id) + '" aria-label="Edit ' + e(x.title) + '" title="Edit">' + ED.icon('pencil') + '</button></td></tr>'; }).join('') + '</tbody></table>' : '';
      const b = list(p.books || [], ['Subject', 'Book', 'Access', 'Where']), l = list(p.lectures || [], ['Subject', 'Course', 'Access', 'Link']);
      // papers, patents, news, Employment News and your own categories
      const today = U.today();
      const cats = ST.srcCats().map(c => {
        const items = (p.items || []).filter(x => x.kind === c.id).sort((a, z) => (ST.srcFinished(a) ? 1 : 0) - (ST.srcFinished(z) ? 1 : 0) || String(a.due || '9999').localeCompare(String(z.due || '9999')));
        const open = items.filter(x => !ST.srcFinished(x)).length;
        const rows = items.map(x => {
          const tr = x.trackId ? ST.track(x.trackId) : null, n = used(x.id), fin = ST.srcFinished(x);
          const late = x.due && !fin && x.due < today && c.id !== 'news';
          return '<tr class="' + (fin ? 'ri-fin' : '') + '"><td>' + (tr ? trackChip(tr) : '<span class="hint">All</span>') + '</td>' +
            '<td><b>' + e(x.title) + '</b>' + (x.by || x.venue ? '<div class="hint">' + e([x.by, x.venue].filter(Boolean).join(' · ')) + '</div>' : '') + (x.use ? '<div class="hint ri-note">' + e(x.use) + '</div>' : '') + (n ? '<div class="hint">' + U.plural(n, 'session') + '</div>' : '') + '</td>' +
            '<td><span class="ri-st' + (fin ? ' fin' : '') + '">' + e(x.status || c.status[0]) + '</span></td>' +
            '<td class="num' + (late ? ' ri-late' : '') + '" title="' + e(c.f.due) + '">' + (x.due ? e(U.fmtDM(x.due)) + (late ? '<div class="hint">overdue</div>' : '') : '') + '</td><td>' + link(x.where) + '</td>' +
            '<td><button type="button" class="icon-btn sm" data-act="study-item" data-id="' + e(x.id) + '" aria-label="Edit ' + e(x.title) + '" title="Edit">' + ED.icon('pencil') + '</button></td></tr>';
        }).join('');
        return '<section class="ri-cat"><h3 class="gh ri-h"><span aria-hidden="true">' + e(c.icon) + '</span> ' + e(c.name) + ' <span class="hint num">· ' + items.length + (items.length && open !== items.length ? ' (' + open + ' open)' : '') + '</span>' +
          '<span class="grow"></span><button type="button" class="btn small ghost" data-act="study-item" data-kind="' + e(c.id) + '">' + ED.icon('plus') + 'Add</button>' +
          (c.own ? '<button type="button" class="icon-btn sm" data-act="study-cat" data-id="' + e(c.id) + '" aria-label="Change the category ' + e(c.name) + '" title="Change or delete this category">' + ED.icon('gear') + '</button>' : '') + '</h3>' +
          (rows ? '<table class="st-table st-src ri-table"><thead><tr><th>Subject</th><th>' + e(c.f.title) + '</th><th>Status</th><th class="num">' + e(c.f.due) + '</th><th>Link</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' : '<p class="hint">Nothing here yet.</p>') + '</section>';
      }).join('');
      const view = st().srcView || 'tree';
      const top = '<p class="hint">Your reading list and courses. They appear in a list when you add or edit a session, so you can pick them and write the chapter.</p>' +
        '<div class="row-btns st-src-top"><button type="button" class="btn small primary" data-act="study-src" data-kind="book">' + ED.icon('plus') + 'Add a book</button><button type="button" class="btn small" data-act="study-src" data-kind="lecture">' + ED.icon('plus') + 'Add a lecture or course</button><button type="button" class="btn small" data-act="study-cat">' + ED.icon('plus') + 'Add a category</button>' +
        '<span class="grow"></span><div class="seg st-mini-seg" role="group" aria-label="Show">' + [['tree', 'By topic'], ['list', 'List']].map(x => '<button type="button" data-act="study-srcview" data-v="' + x[0] + '" aria-pressed="' + (view === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div>';
      if (view === 'tree') return top + yearly.srcTree(p, link, used);
      return top +
        '<h3 class="gh">Books <span class="hint num">· ' + (p.books || []).length + '</span></h3>' + (b || '<p class="hint">No books yet.</p>') +
        '<h3 class="gh">Lectures and courses <span class="hint num">· ' + (p.lectures || []).length + '</span></h3>' + (l || '<p class="hint">No lectures yet.</p>') +
        '<p class="hint ri-intro">Papers and patents you are writing or reading, news, Employment News and any category you add. They are offered in the session editor too.</p>' + cats;
    },
    /* 1.25: Subject → Topic → Subtopic → books, lectures, papers…, folded, with a search box */
    srcTree(p, link, used) {
      const low = x => String(x || '').toLowerCase(), today = U.today();
      const all = ST.sources();
      if (!all.length) return '<p class="hint">Nothing yet. Add a book, a lecture or a paper — give each a topic (and a subtopic) and it is filed here.</p>';
      const row = x => {
        const n = used(x.id), fin = ST.srcFinished(x), tr = x.trackId ? ST.track(x.trackId) : null, c = ST.srcCat(x.kind);
        const late = x.due && !fin && x.due < today && x.kind !== 'news';
        const act = x.kind === 'book' || x.kind === 'lecture' ? 'study-src' : 'study-item';
        const q = [x.title, x.by, x.venue, x.use, x.access, x.topic, x.sub, tr && tr.name, ST.srcKindName(x), x.status, x.where].filter(Boolean).join(' ');
        return '<li class="sx-i' + (fin ? ' ri-fin' : '') + '" data-q="' + e(low(q)) + '"><span class="sx-k" title="' + e(ST.srcKindName(x)) + '" aria-hidden="true">' + ST.srcIcon(x) + '</span><span class="grow"><b>' + e(x.title) + '</b>' +
          ([x.by, x.venue].filter(Boolean).length ? '<span class="hint"> · ' + e([x.by, x.venue].filter(Boolean).join(' · ')) + '</span>' : '') + (x.use ? '<div class="hint">' + e(x.use) + '</div>' : '') + '</span>' +
          (x.status || (c && c.status) ? '<span class="ri-st' + (fin ? ' fin' : '') + '">' + e(x.status || (c && c.status ? c.status[0] : '')) + '</span>' : '') +
          (x.due ? '<span class="hint num' + (late ? ' ri-late' : '') + '">' + e(U.fmtDM(x.due)) + '</span>' : '') + (n ? '<span class="hint num" title="sessions">' + n + '×</span>' : '') + (x.where ? link(x.where) : '') +
          '<button type="button" class="icon-btn sm" data-act="' + act + '" data-id="' + e(x.id) + '" aria-label="Edit ' + e(x.title) + '" title="Edit">' + ED.icon('pencil') + '</button></li>';
      };
      const add = (trId, tp, sb) => '<button type="button" class="icon-btn sm sx-add" data-act="study-src-here" data-track="' + e(trId || '') + '" data-topic="' + e(tp || '') + '" data-sub="' + e(sb || '') + '" aria-label="Add here" title="Add a book, lecture or paper here">' + ED.icon('plus') + '</button>';
      const few = all.length <= 12;
      const subjects = p.tracks.map(tr => ({ id: tr.id, name: tr.name, chip: '<i class="sx-sw" style="--c:' + e(ST.color(tr)) + '"></i>' })).concat([{ id: '', name: 'All subjects', chip: '<i class="sx-sw"></i>' }]);
      const body = subjects.map(sj => {
        const items = all.filter(x => (x.trackId || '') === sj.id && (sj.id || !ST.track(x.trackId)));
        if (!items.length) return '';
        const topics = []; items.forEach(x => { const t = (x.topic || '').trim(); if (!topics.some(y => low(y) === low(t))) topics.push(t); });
        const order = sj.id ? ST.mainTopics(sj.id).map(low) : [];
        topics.sort((a, b) => (a ? 0 : 1) - (b ? 0 : 1) || ((order.indexOf(low(a)) + 1 || 999) - (order.indexOf(low(b)) + 1 || 999)) || a.localeCompare(b));
        const tps = topics.map(t => {
          const inT = items.filter(x => low((x.topic || '').trim()) === low(t));
          const subs = []; inT.forEach(x => { const u = (x.sub || '').trim(); if (!subs.some(y => low(y) === low(u))) subs.push(u); });
          subs.sort((a, b) => (a ? 1 : 0) - (b ? 1 : 0) || a.localeCompare(b));
          const inner = subs.map(u => {
            const l = inT.filter(x => low((x.sub || '').trim()) === low(u)).sort((a, b) => (ST.srcFinished(a) ? 1 : 0) - (ST.srcFinished(b) ? 1 : 0) || a.title.localeCompare(b.title)).map(row).join('');
            return u ? '<details class="sx-u"' + (few ? ' open' : '') + '><summary><span class="st-sub-i" aria-hidden="true">↳</span> ' + e(u) + ' <span class="hint num">· ' + inT.filter(x => low((x.sub || '').trim()) === low(u)).length + '</span>' + add(sj.id, t, u) + '</summary><ul class="sx-l">' + l + '</ul></details>' : '<ul class="sx-l">' + l + '</ul>';
          }).join('');
          if (!t && topics.length === 1) return '<div class="sx-t sx-flat">' + inner + '</div>';
          return '<details class="sx-t"' + (few || topics.length === 1 ? ' open' : '') + '><summary>' + (t ? e(t) : '<i>Not filed under a topic</i>') + ' <span class="hint num">· ' + inT.length + '</span>' + add(sj.id, t, '') + '</summary>' + inner + '</details>';
        }).join('');
        return '<details class="sx-s" open><summary>' + sj.chip + '<b>' + e(sj.name) + '</b> <span class="hint num">· ' + items.length + '</span>' + add(sj.id, '', '') + '</summary>' + tps + '</details>';
      }).join('');
      return '<div class="sx-search"><input type="search" class="field" id="st-src-q" placeholder="Search books, lectures, papers, topics, authors…" aria-label="Search the reading list" autocomplete="off"><span class="hint" id="st-src-n" aria-live="polite"></span></div>' +
        '<div class="sx-tree" id="st-src-tree">' + body + '</div>';
    },
    topics(p) {
      /* 1.25: your exams and interviews first (always, with every topic), then each subject's topics with their subtopics */
      const D0 = ED.store.data, low = x => String(x || '').toLowerCase();
      const ST_N = ['not started', 'learning', 'done', 'revised'];
      const exams = ((D0.exam && D0.exam.list) || []).map(x => ({ x, tops: ((D0.exam && D0.exam.topics) || []).filter(t => t.examId === x.id && t.name) })).filter(o => o.tops.length || o.x.date >= U.today());
      const qs = (D0.interview && D0.interview.qs) || [], ivs = ((D0.interview && D0.interview.list) || []).filter(x => !x.date || x.date >= U.addDays(U.today(), -1));
      const cats = Array.from(new Set(qs.map(q => q.cat).filter(Boolean)));
      const sl = (D0.settings && D0.settings.studyLink) || { exam: true, iv: true };
      let link = '';
      if (exams.length || cats.length || ivs.length) {
        const ex = exams.map(o => {
          const subs = []; o.tops.forEach(t => { const n = (t.subj || '').trim() || o.x.name || 'Exam'; if (subs.indexOf(n) < 0) subs.push(n); });
          const dn = o.tops.filter(t => (t.st || 0) >= 2).length;
          return '<details class="st-lk"' + (exams.length + (cats.length ? 1 : 0) <= 2 ? ' open' : '') + '><summary><span aria-hidden="true">📝</span> <b>' + e(o.x.name || 'Exam') + '</b>' + (o.x.date ? ' <span class="hint">· ' + e(U.fmtShort(o.x.date)) + (o.x.date >= U.today() ? ' (in ' + U.plural(U.diffDays(U.today(), o.x.date), 'day') + ')' : '') + '</span>' : '') +
            ' <span class="hint num">· ' + U.plural(o.tops.length, 'topic') + (o.tops.length ? ', ' + dn + ' done' : '') + '</span></summary>' +
            (o.tops.length ? subs.map(sb => '<div class="st-lk-s"><h4>' + e(sb) + '</h4><div class="st-lk-chips">' + o.tops.filter(t => ((t.subj || '').trim() || o.x.name || 'Exam') === sb).map(t => '<span class="st-lk-c s' + (t.st || 0) + (t.weak ? ' weak' : '') + '" title="' + e(ST_N[t.st || 0] + (t.weak ? ' · weak' : '')) + '">' + e(t.name) + '</span>').join('') + '</div></div>').join('') : '<p class="hint">No syllabus topics yet — add them in Exam preparation.</p>') +
            '<div class="row-btns"><button type="button" class="btn small ghost" data-act="sl-go" data-k="exam" data-id="' + e(o.x.id) + '">' + ED.icon('external') + 'Open in Exam preparation</button>' +
            (ED.studyLink && ED.studyLink.skipped(o.x.id) ? '<button type="button" class="btn small" data-act="sl-skip" data-id="' + e(o.x.id) + '" data-on="0">' + ED.icon('plus') + 'Put its topics back in Study</button>' :
              '<button type="button" class="btn small ghost" data-act="sl-skip" data-id="' + e(o.x.id) + '" data-on="1" title="Takes all of this exam’s topics out of the Study subjects and lists; the exam and its syllabus stay in Exam preparation">' + ED.icon('trash') + 'Take its topics out of Study</button>') + '</div></details>';
        }).join('');
        const iv = cats.length || ivs.length ? '<details class="st-lk"' + (exams.length <= 1 ? ' open' : '') + '><summary><span aria-hidden="true">🎤</span> <b>Interview preparation</b>' + (ivs.length ? ' <span class="hint">· ' + ivs.map(x => e([x.role, x.org].filter(Boolean).join(', ') || 'Interview') + (x.date ? ' ' + e(U.fmtShort(x.date)) : '')).join(' · ') + '</span>' : '') + ' <span class="hint num">· ' + U.plural(cats.length, 'topic') + '</span></summary>' +
          (cats.length ? '<div class="st-lk-chips">' + cats.map(c => { const l = qs.filter(q => q.cat === c), r = l.filter(q => +q.level === 2).length; return '<span class="st-lk-c s' + (r === l.length ? 3 : r ? 1 : 0) + '" title="' + r + ' of ' + l.length + ' questions ready">' + e(c) + ' <span class="num">' + r + '/' + l.length + '</span></span>'; }).join('') + '</div>' : '<p class="hint">No questions yet — add them in Interview Prep.</p>') +
          '<div class="row-btns"><button type="button" class="btn small ghost" data-act="sl-go" data-k="iv">' + ED.icon('external') + 'Open Interview Prep</button></div></details>' : '';
        link = '<section class="st-lk-box"><h3 class="gh">From your exams and interviews</h3><p class="hint">Every topic of your exams and every interview topic, kept up to date by itself. They are also in the subjects below (added for you), so you can plan sessions on them.' +
          (!sl.exam || !sl.iv ? ' <b>Copying into the subjects is off for ' + (!sl.exam && !sl.iv ? 'both' : !sl.exam ? 'exams' : 'interviews') + '</b> — switch it on in ' + (!sl.exam ? 'Exam preparation' : 'Interview Prep') + '.' : '') + '</p>' +
          (ED.studyLink && ED.studyLink.hiddenCount() ? '<p class="hint">' + U.plural(ED.studyLink.hiddenCount(), 'exam / interview topic') + ' deleted from Study. <button type="button" class="link-btn" data-act="sl-unhide">Bring them back</button></p>' : '') +
          '<div class="mx-key hint st-lk-key"><span><i class="st-lk-c s0"></i>not started</span><span><i class="st-lk-c s1"></i>learning</span><span><i class="st-lk-c s2"></i>done</span><span><i class="st-lk-c s3"></i>revised / ready</span></div>' + ex + iv + '</section>';
      }
      const srcs = ST.sources(), fold = folds();
      const filed = (tr, name) => srcs.filter(x => (x.trackId === tr.id || !x.trackId) && (low(x.topic) === low(name) || low(x.sub) === low(name))).length;
      const subjects = p.tracks.map(tr => {
        const own = (p.topics || []).filter(t => t.trackId === tr.id);
        const list = ST.topicsFor(tr.id), ids = new Set(own.map(o => o.id)), kidNames = new Set(own.filter(o => o.parent && ids.has(o.parent)).map(o => low(o.name)));
        const kidsOf = id => ST.byOrd(kidMap.get(id) || []), isChild = t => kidNames.has(low(t)), trS = ST.sessions().filter(s => s.trackId === tr.id);
        // 1.25.2: a tree of any depth — ＋ adds one level below, ✎ renames, ✕ deletes (with everything under it)
        // 1.26.17.30: status of a line — its own when nothing is under it, else worked out from the lines under it
        const byName = new Map(own.slice().reverse().map(o => [low(o.name), o])), kidMap = new Map(); own.forEach(o => { if (o.parent) (kidMap.get(o.parent) || kidMap.set(o.parent, []).get(o.parent)).push(o); });
        const isAuto = o => /^tp-(ex|exs|iv)-/.test(o.id || ''), tally = o => { const c = { n: 0, '': 0 }; const go = (x, d) => { const k = kidMap.get(x.id) || []; if (k.length && d < 30) k.forEach(y => go(y, d + 1)); else if (!isAuto(x)) { const s = ST.topicStat(x); c[s] = (c[s] || 0) + 1; c.n++; } }; go(o, 0); return c; };
        const want = (st().tstat || {})[tr.id], only = want != null, sum = { n: 0, '': 0 };
        // 1.26.17.27: a line with others under it folds; every line can hold a link
        const row = (t, lvl, anc) => {
          const l = trS.filter(s => ST.hasTopic(s, t));
          const x = ST.stats(l), mine = byName.get(low(t)), nf = filed(tr, t), auto = mine && /^tp-(ex|iv)-/.test(mine.id || '');
          const kids = mine ? kidsOf(mine.id) : [];
          const tag = mine && /^tp-ex-/.test(mine.id || '') ? ' <span class="chip st-chip-ex">exam</span>' : mine && /^tp-iv-/.test(mine.id || '') ? ' <span class="chip st-chip-iv">interview</span>' : mine && !mine.auto && !mine.wk && !lvl ? ' <span class="chip">added</span>' : '';
          const disp = e(ST.topicLabel(mine || t));
          const d = ' data-track="' + e(tr.id) + '" data-name="' + e(t) + '"';
          const cnt = auto ? { n: 0 } : mine ? tally(mine) : { n: 1, '': 1 }, one = ['', 'd', 's', 'r', 'c'].find(k => cnt.n && cnt[k] === cnt.n), sk = !cnt.n ? null : one != null ? one : 'd';
          if (!kids.length && cnt.n) { sum.n++; sum[sk] = (sum[sk] || 0) + 1; }
          if (only && !cnt[want]) return '';
          const S1 = sk == null ? null : ST.STAT.find(z => z[0] === sk);
          const dot = S1 ? '<button type="button" class="st-dot" data-act="study-topic-stat"' + d + ' data-n="' + (kids.length ? cnt.n : 0) + '" aria-haspopup="menu" aria-label="Status of ' + e(t) + ': ' + (kids.length && one == null ? 'in progress' : S1[1].toLowerCase()) + '. Change" title="' + (kids.length ? 'Mark everything under it' : 'Status: ' + S1[1] + ' — press to change') + '"><i></i></button>' : '';
          const word = kids.length ? (cnt.n && cnt[''] !== cnt.n ? '<span class="st-sum"><span class="st-sbar" aria-hidden="true">' + ['c', 'r', 's', 'd'].filter(k => cnt[k]).map(k => '<i class="k-' + k + '" style="width:' + (cnt[k] / cnt.n * 100).toFixed(1) + '%"></i>').join('') + '</span><span class="hint num">' + (cnt.c || 0) + '/' + cnt.n + ' completed</span></span>' : '') : sk ? ' <span class="chip st-sw k-' + sk + '">' + S1[1] + '</span>' : '';
          const under = ' <span class="hint num st-cnt">(' + U.plural(kids.length, 'topic') + ')</span>';
          const shut = !only && kids.length && fold.t[mine.id], url = mine && ED.addLink.norm(mine.url);
          return '<li class="st-tn' + (lvl ? ' st-sub' : '') + (kids.length ? ' st-has' : '') + (sk ? ' k-' + sk : '') + '" style="--lvl:' + lvl + '" data-tn="' + e(t) + '" data-anc="' + e(anc.join(' ')) + '"' + (!only && anc.some(a => fold.t[a]) ? ' hidden' : '') + '>' + (only ? '' : '<button type="button" class="st-grip" data-track="' + e(tr.id) + '" aria-label="Change the place of ' + e(t) + ': drag, or press the up and down arrow keys" title="Drag to change its place">' + ED.icon('drag') + '</button>') + '<span class="grow">' + dot +
            // 1.26.17.35: dot, arrow and name each have their own column, so names of one level line up
            (kids.length && !only ? '<button type="button" class="st-fold" data-act="study-topic-fold" data-id="' + e(mine.id) + '" aria-expanded="' + !shut + '" aria-label="' + disp + ': fold or open what is under it" title="Fold or open what is under it">' + ED.icon('chevD') + '</button>' : '<span class="st-nofold"></span>') +
            '<span class="st-txt">' + (kids.length && !only ? '<span class="st-name" data-act="study-topic-fold" data-id="' + e(mine.id) + '">' + disp + '</span>' + under : '<span class="st-name">' + disp + '</span>' + (kids.length ? under : '')) + tag + (nf ? ' <span class="hint">· 📚 ' + nf + '</span>' : '') +
            (url ? ' <a class="st-tp-link" href="' + e(url) + '" target="_blank" rel="noopener noreferrer" title="' + e(url) + '">' + ED.icon('external') + e(ED.addLink.host(url)) + '</a>' : '') + word + '</span></span><span class="hint num st-ses">' + (x.n ? x.done + '/' + x.n + ' · ' + h1(x.doneMin) + ' h' : '') + '</span>' +
            '<button type="button" class="icon-btn sm" data-act="study-topic-add"' + d + ' data-parent="' + e(t) + '" data-pid="' + e(mine ? mine.id : '') + '" aria-label="Add a subtopic under ' + e(t) + '" title="Add a subtopic under it">' + ED.icon('plus') + '</button>' +
            '<button type="button" class="icon-btn sm' + (url ? ' on' : '') + '" data-act="study-topic-link"' + d + ' aria-label="' + (url ? 'Change the link of ' : 'Add a link to ') + e(t) + '" title="' + (url ? 'Change or remove the link' : 'Add a link (video, notes, web page…)') + '">' + ED.icon('link') + '</button>' +
            (auto ? '<span class="st-tp-sp"></span><span class="st-tp-sp" title="Rename it in Exam preparation / Interview Prep"></span>' +
              '<button type="button" class="icon-btn sm" data-act="study-topic-del"' + d + ' aria-label="Delete ' + e(t) + ' from Study" title="Delete from Study (it stays in Exam preparation / Interview Prep)">' + ED.icon('x') + '</button>' :
              '<button type="button" class="icon-btn sm" data-act="study-topic-move"' + d + ' aria-label="Move ' + e(t) + '" title="Move it, with everything under it, into a group or another topic">' + ED.icon('moveTo') + '</button>' +
              '<button type="button" class="icon-btn sm" data-act="study-topic-ren"' + d + ' aria-label="Rename ' + e(t) + '" title="Rename">' + ED.icon('pencil') + '</button>' +
              '<button type="button" class="icon-btn sm" data-act="study-topic-del"' + d + ' aria-label="Delete ' + e(t) + '" title="Delete">' + ED.icon('x') + '</button>') + '</li>' +
            kids.map(k => row(k.name, lvl + 1, anc.concat(mine.id))).join('');
        };
        const rows = list.filter(t => !isChild(t)).map(t => row(t, 0, [])).join('');
        if (only) { sum.n = 0; sum[''] = 0; ['d', 's', 'r', 'c'].forEach(k => { sum[k] = 0; }); list.forEach(t => { const m = byName.get(low(t)); if (m && ((kidMap.get(m.id) || []).length || isAuto(m))) return; const s = m ? ST.topicStat(m) : ''; sum[s]++; sum.n++; }); }
        const legend = '<div class="st-stats" role="group" aria-label="Show lines with this status"><button type="button" data-act="study-stat-filter" data-track="' + e(tr.id) + '" aria-pressed="' + !only + '">All <span class="num">' + sum.n + '</span></button>' +
          ST.STAT.map(z => '<button type="button" class="k-' + (z[0] || '0') + '" data-act="study-stat-filter" data-track="' + e(tr.id) + '" data-k="' + z[0] + '" data-on="1" aria-pressed="' + (only && want === z[0]) + '"><i></i>' + z[1] + ' <span class="num">' + (sum[z[0]] || 0) + '</span></button>').join('') + '</div>';
        return '<details class="st-tp" data-id="' + e(tr.id) + '"' + ((tr.id in fold.s ? fold.s[tr.id] : list.length <= 14) ? ' open' : '') + '><summary><i class="sx-sw" style="--c:' + e(ST.color(tr)) + '"></i><b>' + e(tr.name) + '</b> <span class="hint num">· ' + U.plural(list.length, 'topic') + '</span>' + (tr.auto === 'link' ? ' <span class="chip">added for your exams / interviews</span>' : '') + '</summary>' + (sum.n && (list.length > 0) ? legend : '') + (rows ? '<ul class="st-tplist">' + rows + '</ul>' : '<p class="hint">' + (only ? 'No line has this status.' : 'No topics yet.') + '</p>') +
          '<div class="row-btns st-tp-acts"><button type="button" class="btn small" data-act="study-topic-add" data-track="' + e(tr.id) + '">' + ED.icon('plus') + 'Add a topic</button>' +
          (list.length > 1 ? '<button type="button" class="btn small" data-act="study-topic-move" data-track="' + e(tr.id) + '" title="Put several topics or courses under one heading">' + ED.icon('moveTo') + 'Group topics…</button>' : '') +
          (list.length ? '<button type="button" class="btn small ghost" data-act="study-topic-clear" data-track="' + e(tr.id) + '" title="Delete every topic and subtopic of this subject at once">' + ED.icon('trash') + 'Delete all topics</button>' : '') +
          '<button type="button" class="btn small ghost danger" data-act="study-subj-del" data-track="' + e(tr.id) + '" title="Delete this subject with its topics and its sessions not yet ticked">' + ED.icon('trash') + 'Delete subject…</button></div></details>';
      }).join('');
      return link + '<div class="st-tph"><h3 class="gh">Topics of each subject</h3><button type="button" class="btn small" data-act="study-subj-add">' + ED.icon('plus') + 'Add a subject</button></div><p class="hint">Press the dot before a line to set its status. Drag the six dots to move it.</p><details class="st-how"><summary>All the things you can do here</summary><ul><li>＋ adds a subtopic under any line, as deep as you like.</li><li>🔗 adds a link to a line.</li><li>The folder moves a line with everything under it, into a group or another topic.</li><li>✎ renames and ✕ deletes at every level.</li><li>Status: Studying, Studied, Under review or Completed. The coloured buttons above a list show only the lines with that status.</li><li>The arrow beside a topic folds or opens what is under it.</li><li>Topics are offered when you add or edit a session. Books, lectures and papers can be filed under them (📚 shows how many).</li></ul></details>' + subjects;
    },
    notes(p) {
      return (p.intro ? '<p class="st-intro">' + e(p.intro) + '</p>' : '') +
        ((p.notes || []).length ? '<h3 class="gh">Before you start</h3><ol class="st-notes">' + p.notes.map(n => '<li><b>' + e(n.h) + '</b><p>' + e(n.text) + '</p></li>').join('') + '</ol>' : '') +
        ((p.howto || []).length ? '<h3 class="gh">How to use this plan</h3><ul class="st-howto">' + p.howto.map(x => '<li>' + e(x) + '</li>').join('') + '</ul>' : '') +
        '<p class="hint">Imported from ' + e(p.source || 'this diary') + (p.importedAt ? ' on ' + e(U.fmtStamp(p.importedAt)) : '') + '. Tick sessions on the Weekly & Daily page and log the time you really spent; <b>Plan → Export progress</b> gives the Daily Plan sheet back with Done, Studied on and Time spent filled in.</p>';
    },
  };

  /* ======================= MONTHLY ======================= */
  const monthKey = () => { const s = st(); if (!s.month) s.month = U.firstOfMonth(ST.focusDay()); return s.month; };
  /* the day the Week & Day page opens on for month m: today in it, else the plan's first day in it, else the 1st */
  const dayInMonth = m => {
    const end = U.addDays(U.addMonths(m, 1), -1), t = U.today(), sp = ST.span();
    return t >= m && t <= end ? t : sp && sp.a > m && sp.a <= end ? sp.a : m;
  };
  const monthly = {
    left() {
      const p = ST.plan();
      const m = monthKey();
      const [y, mo] = U.ymd(m);
      const end = U.addDays(U.addMonths(m, 1), -1);
      const list = ST.sessions().filter(s => s.date >= m && s.date <= end);
      const x = ST.stats(list);
      const studied = ST.studiedBetween(m, end);
      const studyDays = new Set(list.map(s => s.date));
      let full = 0; studyDays.forEach(k => { const d = ST.dayStats(k); if (d.n && d.done === d.n) full++; });
      let active = 0; for (let k = m; k <= end; k = U.addDays(k, 1)) if (ST.studied(k)) active++;
      const tiles = '<div class="tiles">' + tile('Hours studied', h1(studied), 'of ' + h1(x.min) + ' h planned this month') + tile('Sessions ticked', x.done, 'of ' + x.n + ' planned') + tile('Days you studied', active, full + ' of ' + studyDays.size + ' planned days fully done') + '</div>';
      const chart = dayColumns({ title: 'Hours studied each day', from: m, to: end, short: true, maxLabels: 16, h: 190, sub: 'Blue = studied that day (including catching up); pale = planned.' });
      const ts = ST.trackStats(list, ST.studiedIn(m, end));   // studied this month by subject: adds up to "Hours studied"
      const meters = ts.length ? CH.meters({
        title: 'This month by subject', legend: legendSP(),
        rows: ts.map(t => ({ label: t.tr.name, swatch: ST.color(t.tr), value: t.doneMin, total: t.min, valueLabel: h1(t.doneMin) + ' / ' + h1(t.min) + ' h', tip: t.done + ' of ' + t.n + ' sessions' })),
        table: CH.table(['Subject', 'Planned (h)', 'Studied (h)'], ts.map(t => [t.tr.name, h1(t.min), h1(t.doneMin)])),
      }) : '';
      const weeks = ST.weeks().filter(w => w.start <= end && U.addDays(w.start, 6) >= m);
      const wl = weeks.length ? '<h3 class="gh">Weeks this month</h3><ul class="st-weeks">' + weeks.map(w => {
        const ws = ST.stats(ST.inWeek(w.n));
        const wst = ST.studiedBetween(w.start, U.addDays(w.start, 6));
        return '<li><button type="button" class="plain-btn" data-act="study-day" data-date="' + (U.today() >= w.start && U.today() <= U.addDays(w.start, 6) ? U.today() : w.start) + '" data-go="studyWeek"><b>Week ' + w.n + '</b><span class="hint">' + e(w.label) + (w.phase ? ' · ' + e(w.phase) : '') + '</span>' +
          (w.note ? '<span class="st-note">' + e(w.note) + '</span>' : '') + '</button><span class="st-wkp">' + bar(wst, ws.min) + '<span class="hint num">' + h1(wst) + '/' + h1(ws.min) + ' h</span></span></li>';
      }).join('') + '</ul>' : '<p class="hint">No plan weeks fall in this month.</p>';
      return '<div class="study st-month">' +
        '<div class="pg-head st-head"><div class="st-nav"><button type="button" class="cp-arrow" data-act="study-month" data-dir="-1" aria-label="Previous month">' + ED.icon('chevL') + '</button>' +
        '<h2 class="pg-title">' + e(U.MONTHS[mo - 1] + ' ' + y) + '</h2>' +
        '<button type="button" class="cp-arrow" data-act="study-month" data-dir="1" aria-label="Next month">' + ED.icon('chevR') + '</button></div>' + menuBtn + '</div>' +
        '<p class="hint st-sub">' + e(p.title) + '</p>' +
        '<div class="st-scroll scroll" data-keep-scroll="st-month">' + compass('month') + tiles + chart + meters + wl + '</div></div>';
    },
    right() {
      const m = monthKey();
      const [y, mo] = U.ymd(m);
      const ws = 1;
      const days = U.monthGrid(y, mo - 1, ws);
      const today = U.today();
      const sel = ST.focusDay();
      const wd = '<span></span>' + U.range(U.startOfWeek(today, ws), 7).map(k => '<span>' + U.DAY3[U.dow(k)] + '</span>').join('');
      const cells = days.map(k => {
        const other = +k.slice(5, 7) !== mo;
        const list = ST.on(k);
        const d = ST.stats(list);
        const sm = ST.studied(k);
        const w = ST.weekOf(k);
        const chips = list.map(s => {
          const tr = ST.track(s.trackId);
          return '<span class="sc' + (s.done ? ' on' : '') + '" style="--c:' + ST.color(tr) + '" data-sid="' + e(s.id) + '">' +
            '<button type="button" class="sc-tick" data-act="study-toggle" aria-label="' + e((s.done ? 'Done: ' : 'Mark done: ') + ST.short(tr)) + '">' + (s.done ? '✓' : '') + '</button>' +
            '<button type="button" class="sc-t" data-act="study-open" title="' + e(ST.short(tr) + (s.kind ? ' (' + s.kind + ')' : '') + ' — ' + ST.topicText(s) + ' · ' + s.min + ' min') + '">' + e(ST.short(tr)) + (s.kind ? '<span class="hint"> ' + e(s.kind) + '</span>' : '') + '</button></span>';
        }).join('');
        return (U.dow(k) === 1 ? '<span class="sm-wk"' + (w ? ' title="Week ' + w.n + ' of the plan">W' + w.n : '>') + '</span>' : '') + '<div class="sm-cell' + (other ? ' other' : '') + (k === today ? ' today' : '') + (k === sel ? ' sel' : '') + (d.n && d.done === d.n ? ' full' : '') + '">' +
          (lvA => '<button type="button" class="sm-num num' + lvA.cls + '"' + lvA.style + (lvA.title ? ' title="' + e(lvA.title) + '"' : '') + ' data-act="study-day" data-date="' + k + '" data-go="studyWeek" aria-label="Open ' + e(U.fmtLong(k)) + '"><span class="sm-d">' + (+k.slice(8)) + '</span>')(ED.leaves ? ED.leaves.attrs(k, 'study') : { cls: '', style: '', title: '' }) + '</button>' +
          (d.n || sm ? '<span class="sm-h hint num" title="' + e(h1(sm) + ' h studied that day · ' + d.done + ' of ' + d.n + ' planned sessions ticked') + '">' + (d.n ? d.done + '/' + d.n : h1(sm) + ' h') + '</span>' : '') +
          '<div class="sm-items">' + chips + '</div></div>';
      }).join('');
      return '<div class="study st-month-r"><div class="pg-head"><h2 class="pg-title">Month calendar</h2><span class="hint">Tick a session when it is done · click a day to open it</span></div>' +
        '<div class="smc"><div class="sm-wd">' + wd + '</div><div class="sm-grid">' + cells + '</div></div></div>';
    },
    key(ev) {
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { A['study-month']({ dataset: { dir: ev.key === 'ArrowLeft' ? -1 : 1 } }); return true; }
      return false;
    },
  };

  /* ======================= WEEKLY & DAILY ======================= */
  const weekly = {
    left() {
      const p = ST.plan();
      const day = ST.focusDay();
      const wa = ST.weekAt(day), w = wa.w;
      const n = ST.weeks().length;
      const start = wa.a;
      const list = ST.inRange(start, wa.b);     // the seven days below, so the totals always add up to them
      const x = ST.stats(list);
      const wst = ST.studiedBetween(start, U.addDays(start, 6));
      const head = '<div class="pg-head st-head"><div class="st-nav"><button type="button" class="cp-arrow" data-act="study-week" data-dir="-1" aria-label="Previous week">' + ED.icon('chevL') + '</button>' +
        '<h2 class="pg-title">' + (w ? 'Week ' + w.n + (n ? ' <span class="st-of">of ' + n + '</span>' : '') : 'Week of ' + e(U.fmtDM(start))) + '</h2>' +
        '<button type="button" class="cp-arrow" data-act="study-week" data-dir="1" aria-label="Next week">' + ED.icon('chevR') + '</button></div>' + menuBtn + '</div>';
      const meta = '<div class="st-wmeta"><span>' + e(w ? w.label : U.fmtRange(start, U.addDays(start, 6))) + '</span>' + (w && w.phase ? '<span class="chip">' + e(w.phase) + '</span>' : '') +
        (w ? '<button type="button" class="link-btn st-wnote" data-act="study-weeknote" data-week="' + w.n + '">' + (w.note ? e(w.note) : 'Add a note for this week') + '</button>' : '') + '</div>' +
        '<div class="st-wprog">' + bar(wst, x.min) + '<span class="num">' + h1(wst) + ' of ' + h1(x.min) + ' h studied · ' + x.done + '/' + x.n + ' sessions ticked</span></div>';
      const chart = dayColumns({ title: 'This week, day by day', from: start, to: U.addDays(start, 6), maxLabels: 7, h: 150 });
      // topics (the Weekly Overview row)
      const topics = w ? '<table class="st-table st-topics"><tbody>' + p.tracks.filter(t => list.some(s => s.trackId === t.id) || w.themes[t.id]).map(t => {
        const l = list.filter(s => s.trackId === t.id); const d = l.filter(s => s.done).length;
        return '<tr><td class="st-td-d">' + (t.day === -1 ? 'Every day' : t.day == null ? '' : U.DAY3[t.day]) + '</td><td>' + trackChip(t) + '</td><td><button type="button" class="plain-btn st-topic" data-act="study-theme" data-week="' + w.n + '" data-track="' + e(t.id) + '" title="Change this week’s topic">' + e(w.themes[t.id] || 'Add a topic') + '</button></td><td class="num hint">' + d + '/' + l.length + '</td></tr>';
      }).join('') + '</tbody></table>' : '';
      // the seven days
      const days = U.range(start, 7).map(k => {
        const l = ST.on(k); const d = ST.stats(l); const sm = ST.studied(k);
        return '<section class="st-day' + (k === day ? ' sel' : '') + (k === U.today() ? ' today' : '') + '">' +
          '<button type="button" class="st-dayh" data-act="study-day" data-date="' + k + '"><b>' + U.DAY3[U.dow(k)] + ' ' + (+k.slice(8)) + ' ' + U.MON[+k.slice(5, 7) - 1] + '</b>' + (k === U.today() ? '<span class="chip chip-today">Today</span>' : '') +
          '<span class="grow"></span>' + (d.n || sm ? '<span class="hint num">' + d.done + '/' + d.n + ' · ' + h1(sm) + ' of ' + h1(d.min) + ' h</span>' : '<span class="hint">Rest</span>') + '</button>' +
          l.map(s => { const tr = ST.track(s.trackId); return '<div class="st-row' + (s.done ? ' done' : '') + '" data-sid="' + e(s.id) + '">' + tick(s) + trackChip(tr, s.kind) + '<button type="button" class="plain-btn st-row-t" data-act="study-open">' + e(ST.topicText(s) || '—') + '</button><span class="hint num">' + (s.done && ST.spent(s) !== s.min ? ST.spent(s) + '/' : '') + s.min + '′</span></div>'; }).join('') +
          '</section>';
      }).join('');
      return '<div class="study st-week">' + head + meta + '<div class="st-scroll scroll" data-keep-scroll="st-week">' + compass('week') + chart + topics + '<div class="st-days">' + days + '</div></div></div>';
    },
    right() {
      const k = ST.focusDay();
      const w = ST.weekOf(k);
      const l = ST.on(k);
      const d = ST.stats(l);
      const sm = ST.studied(k);
      const h12 = S().h12;
      const card = s => {
        const tr = ST.track(s.trackId);
        const t = ST.timeOf(s);
        const src = ST.source(s.sourceId);
        const other = s.date !== k;
        return '<article class="st-card' + (s.done ? ' done' : '') + '" style="--c:' + ST.color(tr) + '" data-sid="' + e(s.id) + '">' +
          '<div class="st-card-h">' + tick(s) + '<div class="st-card-m"><span class="st-slot">' + e(other ? 'Planned for ' + U.fmtDM(s.date) : (s.slot || ST.slotText(s.slotNo, s.kind))) + '</span>' + trackChip(tr) + '</div>' +
          '<span class="st-min num">' + (t && !other ? e(U.fmtTime(t, h12)) + ' · ' : '') + ST.fmtMin(s.min) + '</span>' +
          '<button type="button" class="icon-btn sm" data-act="study-open" aria-label="Edit session" title="Edit session">' + ED.icon('pencil') + '</button></div>' +
          '<h3 class="st-card-t">' + e(ST.topicText(s) || 'No topic') + '</h3>' +
          (src ? '<p class="st-card-s">' + ST.srcIcon(src) + ' <b>' + e(src.title) + '</b>' + (s.source ? ' — ' + e(s.source) : '') + '</p>' : s.source ? '<p class="st-card-s">' + e(s.source) + '</p>' : '') +
          '<div class="st-spent"><label for="sp-' + e(s.id) + '">Time spent</label><input id="sp-' + e(s.id) + '" class="field num st-spent-in" type="number" min="0" max="900" step="5" data-sid="' + e(s.id) + '" value="' + (s.done ? ST.spent(s) : '') + '" placeholder="' + s.min + '"><span class="hint">min' + (s.done ? ' · studied ' + (ST.doneOn(s) === k ? 'this day' : 'on ' + e(U.fmtDM(ST.doneOn(s)))) : ' · typing a time marks it done') + '</span></div>' +
          '<label class="sr-only" for="sn-' + e(s.id) + '">Notes</label><textarea id="sn-' + e(s.id) + '" class="st-note-in" rows="2" data-sid="' + e(s.id) + '" placeholder="Notes — what you covered, page reached, questions…">' + e(s.note || '') + '</textarea>' +
          '</article>';
      };
      const cards = l.map(card).join('');
      const extra = ST.studiedList(k).filter(s => s.date !== k);
      return '<div class="study st-dayp">' +
        '<header class="st-dayp-h"><button type="button" class="dl-num num" data-act="study-daypick" aria-label="Choose a date" title="Choose a date">' + (+k.slice(8)) + '</button>' +
        '<div class="dl-words"><div class="dl-dw">' + U.DAYS[U.dow(k)] + '</div><div class="dl-my">' + U.MONTHS[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4) + '</div></div>' +
        '<div class="st-dayp-nav"><button type="button" class="icon-btn sm" data-act="study-dayshift" data-dir="-1" aria-label="Previous day">' + ED.icon('chevL') + '</button><button type="button" class="icon-btn sm" data-act="study-dayshift" data-dir="1" aria-label="Next day">' + ED.icon('chevR') + '</button>' +
        (k !== U.today() ? '<button type="button" class="btn small" data-act="study-day" data-date="' + U.today() + '">Today</button>' : '') + '</div></header>' +
        '<div class="st-dayp-sum">' + (w ? '<span>Week ' + w.n + (w.phase ? ' · ' + e(w.phase) : '') + '</span>' : '') + (d.n || sm ? bar(sm, d.min) + '<span class="num">Studied ' + ST.fmtMin(sm) + ' of ' + ST.fmtMin(d.min) + ' · ' + d.done + '/' + d.n + ' ticked</span>' : '') + '</div>' +
        '<div class="st-scroll scroll" data-keep-scroll="st-dayp-' + k + '">' + (ED.studyEdit && ED.studyEdit.clashNote ? ED.studyEdit.clashNote(k) : '') +
        (cards || '<div class="empty">' + ED.icon('book') + '<div><b>No study planned for this day.</b><br>Rest, catch up on an earlier session, or log what you studied.</div></div>') +
        (extra.length ? '<h3 class="gh st-extra-h">Also studied this day</h3>' + extra.map(card).join('') : '') +
        '<div class="row-btns"><button type="button" class="btn small" data-act="study-add" data-date="' + k + '">' + ED.icon('plus') + 'Add a session</button>' +
        '<button type="button" class="btn small" data-act="study-log" data-date="' + k + '">' + ED.icon('clock') + 'Log study time</button>' +
        (l.some(s => !s.done) ? '<button type="button" class="btn small" data-act="study-alldone" data-date="' + k + '">' + ED.icon('check') + 'Mark the day done</button>' : '') +
        '<button type="button" class="btn small ghost" data-act="goto-day" data-date="' + k + '">' + ED.icon('today') + 'Open in Daily Tasks</button></div>' +
        '</div></div>';
    },
    mount(left, right) {
      // the note goes into the session at once (a re-render, e.g. from a tick, then shows it); saving waits a little
      const saveNotes = U.debounce(() => ED.store.commit({ silent: true }), 400);
      U.$$('.st-note-in', right).forEach(ta => {
        ta.addEventListener('input', () => {
          const s = ST.session(ta.dataset.sid); if (!s) return;
          s.note = ta.value; s.updatedAt = Date.now();
          saveNotes();
        });
      });
      U.$$('.st-spent-in', right).forEach(inp => {
        inp.addEventListener('change', () => { if (inp.value === '') return; ST.setSpent(inp.dataset.sid, inp.value); });
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); inp.blur(); } });
      });
      const sel = left.querySelector('.st-day.sel');
      const sc = left.querySelector('.st-scroll'), own = sc && sc.scrollHeight > sc.clientHeight + 4;   // on a phone the page itself scrolls: it stays at its top
      if (sel && own && !sc.dataset.scrolled) sel.scrollIntoView({ block: 'nearest' });
    },
    key(ev) {
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') { A['study-dayshift']({ dataset: { dir: ev.key === 'ArrowLeft' ? -1 : 1 } }); return true; }
      return false;
    },
  };

  /* ---------- register the three pages ---------- */
  const reg = (id, label, which, v) => {
    ED.views[id] = {
      id, label,
      left: () => ST.plan() ? v.left() : empty(which).left,
      right: () => ST.plan() ? v.right() : empty(which).right,
      mount(L, R) { CH.bind(L); CH.bind(R); if (ST.plan() && v.mount) v.mount(L, R); },
      key: ev => ST.plan() && v.key ? v.key(ev) : false,
    };
  };
  ED.views = ED.views || {};
  reg('studyYear', 'Study · Yearly', 'Yearly', yearly);
  reg('studyMonth', 'Study · Monthly', 'Monthly', monthly);
  reg('studyWeek', 'Study · Weekly & Daily', 'Weekly & Daily', weekly);

  /* ---------- actions ---------- */
  A['study-srcview'] = el => { st().srcView = el.dataset.v; ED.app.renderPage('right'); CH.bind(document.getElementById('pg-right')); };
  A['study-src-here'] = (el, ev) => {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const o = { trackId: el.dataset.track || '', topic: el.dataset.topic || '', sub: el.dataset.sub || '' };
    ED.ui.menu(el, [{ label: 'Book', icon: 'plus', onClick: () => ST.editSource(null, Object.assign({ kind: 'book' }, o)) }, { label: 'Lecture or course', icon: 'plus', onClick: () => ST.editSource(null, Object.assign({ kind: 'lecture' }, o)) }]
      .concat(ST.srcCats().map(c => ({ label: c.icon + ' ' + c.name, onClick: () => ST.editItem(null, Object.assign({ kind: c.id }, o)) }))));
  };
  /* search in the tree: hide what does not match, open what does */
  document.addEventListener('input', ev => {
    if (!ev.target || ev.target.id !== 'st-src-q') return;
    const tree = document.getElementById('st-src-tree'); if (!tree) return;
    const terms = ev.target.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    U.$$('.sx-i', tree).forEach(li => { const ok = !terms.length || terms.every(t => li.dataset.q.indexOf(t) >= 0); li.hidden = !ok; if (ok) n++; });
    U.$$('details', tree).reverse().forEach(d => {
      if (d.dataset.open == null) d.dataset.open = d.open ? '1' : '';
      const any = U.$$('.sx-i', d).some(li => !li.hidden);
      d.hidden = !!terms.length && !any;
      d.open = terms.length ? any : d.dataset.open === '1';
    });
    const out = document.getElementById('st-src-n'); if (out) out.textContent = terms.length ? U.plural(n, 'match', 'matches') : '';
  });
  A['study-ytab'] = el => { st().ytab = el.dataset.tab; ED.app.renderPage('right'); CH.bind(document.getElementById('pg-right')); };
  A['study-yrange'] = el => { st().yrange = el.dataset.r; ED.app.renderPage('left'); CH.bind(document.getElementById('pg-left')); };
  // the chosen day moves with the month, so Week & Day opens in the month you were looking at
  A['study-month'] = el => { const s = st(); s.month = U.addMonths(monthKey(), +el.dataset.dir); if (U.firstOfMonth(ST.focusDay()) !== s.month) s.day = dayInMonth(s.month); ED.app.render(); };
  A['study-week'] = el => { const s = st(); s.day = U.addDays(ST.focusDay(), 7 * +el.dataset.dir); s.month = U.firstOfMonth(s.day); ED.app.render(); };
  A['study-dayshift'] = el => { const s = st(); s.day = U.addDays(ST.focusDay(), +el.dataset.dir); s.month = U.firstOfMonth(s.day); ED.app.render(); };
  A['study-alldone'] = el => {
    const k = el.dataset.date;
    ED.store.checkpoint('Mark day done');
    ST.on(k).forEach(s => { if (!s.done) ST.markDone(s, true); });
    ED.store.commit(); ED.ui.undoToast('All sessions on ' + U.fmtDM(k) + ' marked done');
  };
  A['study-daypick'] = el => {
    ED.ui.popover(el, '<form class="pick-date"><label class="lbl" for="st-jump">Go to date</label><input id="st-jump" class="field" type="date" value="' + ST.focusDay() + '"><div class="row-end"><button type="submit" class="btn small primary">Go</button></div></form>', {
      onMount(pe, p) {
        const inp = pe.querySelector('input'); inp.focus();
        pe.querySelector('form').addEventListener('submit', ev => { ev.preventDefault(); if (U.isKey(inp.value)) { p.close(); st().day = inp.value; st().month = U.firstOfMonth(inp.value); ED.app.render(); } });
      },
    });
  };
  // keep the month page in step with the chosen day
  const origDay = A['study-day'];
  A['study-day'] = el => {
    st().month = U.firstOfMonth(el.dataset.date); origDay(el);
    // a phone shows the week above the day: a day that was pressed is brought into view (1.26.17.54)
    if (window.innerWidth <= 640 && ED.state.tab === 'studyWeek') { const d = document.querySelector('.st-dayp'); if (d) requestAnimationFrame(() => window.scrollTo(0, Math.max(0, d.getBoundingClientRect().top + window.scrollY - 110))); }
  };

  /* ---------- the day's study on the Daily Tasks page ---------- */
  // 1.26.17.27: Topics page — subjects and topics stay folded or open as you left them (on this device)
  document.addEventListener('toggle', ev => {
    const d = ev.target; if (!d || !d.classList || !d.classList.contains('st-tp') || !d.dataset.id || !d.isConnected) return;
    const f = folds(); if (f.s[d.dataset.id] === d.open) return; f.s[d.dataset.id] = d.open; U.lsSet(FOLD, f);
  }, true);
  A['study-stat-filter'] = el => { const s = st(), f = s.tstat = s.tstat || {}, id = el.dataset.track, k = el.dataset.k || ''; if (!el.dataset.on || f[id] === k) delete f[id]; else f[id] = k; ED.app.renderPage('right'); CH.bind(document.getElementById('pg-right')); };
  /* 1.26.17.33: drag a line by its six dots, among the lines of its own level; what is under it goes along. Mouse, pen or finger;
     with the keyboard: up and down arrows on the dots */
  const lines = li => { const l = [li]; let x = li.nextElementSibling; const lv = +li.style.getPropertyValue('--lvl'); while (x && +x.style.getPropertyValue('--lvl') > lv) { l.push(x); x = x.nextElementSibling; } return l; };
  const mates = li => Array.from(li.parentNode.children).filter(x => x.dataset.anc === li.dataset.anc);
  const place = (track, li, to) => {         // to: its new place among its mates
    const m = mates(li), i = m.indexOf(li); m.splice(i, 1); m.splice(to, 0, li); if (m.indexOf(li) === i) return false;
    ED.store.checkpoint('Topic order'); ST.orderTopics(track, m.map(x => x.dataset.tn)); ED.store.commit(); return true;
  };
  document.addEventListener('pointerdown', ev => {
    const g = ev.target.closest && ev.target.closest('.st-grip'); if (!g || (ev.button && ev.pointerType === 'mouse')) return;
    const li = g.closest('li'), ul = li.parentNode, sib = mates(li); if (sib.length < 2) return; ev.preventDefault();
    let box = ul.parentNode; while (box && box !== document.body && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentNode;
    const own = lines(li), last = lines(sib[sib.length - 1]).filter(x => x.offsetParent).pop(); let y = ev.clientY, y0 = y, on = false, to = -1, mark = null, raf = 0;
    const unmark = () => { if (mark) mark.classList.remove('st-drop', 'st-drop-end'); mark = null; };
    const show = () => {
      const rest = sib.filter(x => x !== li); let k = rest.findIndex(x => { const v = lines(x).filter(q => q.offsetParent), a = v[0].getBoundingClientRect().top, b = v[v.length - 1].getBoundingClientRect().bottom; return y < (a + b) / 2; }); if (k < 0) k = rest.length;
      to = k; unmark(); if (k < rest.length) { mark = rest[k]; mark.classList.add('st-drop'); } else { mark = last; mark.classList.add('st-drop-end'); }
    };
    const tick = () => { if (!on) return; const b = box && box !== document.body ? box.getBoundingClientRect() : { top: 50, bottom: innerHeight - (innerWidth < 900 ? 80 : 0) }, d = y < b.top + 50 ? y - b.top - 50 : y > b.bottom - 50 ? y - b.bottom + 50 : 0; if (d) { (box && box !== document.body ? box : document.scrollingElement).scrollTop += Math.max(-14, Math.min(14, d / 3)); show(); } raf = requestAnimationFrame(tick); };
    const move = e2 => { if (e2.pointerId !== ev.pointerId) return; y = e2.clientY; if (!on) { if (Math.abs(y - y0) < 5) return; on = true; own.forEach(x => x.classList.add('st-dragging')); document.documentElement.classList.add('st-dragon'); tick(); } show(); };
    const end = drop => { on = false; cancelAnimationFrame(raf); unmark(); own.forEach(x => x.classList.remove('st-dragging')); document.documentElement.classList.remove('st-dragon'); document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', no); document.removeEventListener('keydown', esc, true); if (drop && to >= 0 && li.isConnected && place(g.dataset.track, li, to)) ED.ui.undoToast('Order changed'); };
    const up = e2 => { if (e2.pointerId === ev.pointerId) end(true); }, no = e2 => { if (e2.pointerId === ev.pointerId) end(false); }, esc = e2 => { if (e2.key === 'Escape') { e2.preventDefault(); e2.stopPropagation(); end(false); } };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', no); document.addEventListener('keydown', esc, true);
  });
  document.addEventListener('keydown', ev => {
    const g = ev.target.closest && ev.target.closest('.st-grip'); if (!g || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return; ev.preventDefault();
    const li = g.closest('li'), m = mates(li), i = m.indexOf(li) + (ev.key === 'ArrowUp' ? -1 : 1), t = li.dataset.tn, tr = g.dataset.track; if (i < 0 || i >= m.length || !place(tr, li, i)) return;
    const again = () => { const x = Array.from(document.querySelectorAll('.st-grip')).find(q => q.dataset.track === tr && q.closest('li').dataset.tn === t); if (x && document.activeElement !== x) x.focus(); }; again(); setTimeout(again, 60); setTimeout(again, 250);
  });
  ST.unfoldTopic = id => { const f = folds(); if (f.t[id]) { delete f.t[id]; U.lsSet(FOLD, f); } };
  A['study-topic-fold'] = el => {
    const f = folds(), id = el.dataset.id, ul = el.closest('ul'); if (f.t[id]) delete f.t[id]; else f.t[id] = 1; U.lsSet(FOLD, f);
    const fb = el.closest('li').querySelector('.st-fold'); if (fb) fb.setAttribute('aria-expanded', String(!f.t[id]));
    if (ul) ul.querySelectorAll('li[data-anc]').forEach(li => { li.hidden = li.dataset.anc.split(' ').some(a => a && f.t[a]); });
  };
  // the "Due from earlier days" list stays open or closed as you left it, also after ticking one
  document.addEventListener('toggle', ev => { const d = ev.target; if (d && d.classList && d.classList.contains('st-due')) ED.state.studyDueOpen = d.open; }, true);
  /* sessions of the last 30 days that were planned and not ticked (newest first) */
  ST.overdue = k => { const out = []; for (let i = 1; i <= 30; i++) { const d = U.addDays(k, -i); ST.on(d).forEach(s => { if (!s.done) out.push(s); }); } return out; };
  ST.dailyGroup = k => {
    const l = ST.on(k);
    const late = k === U.today() ? ST.overdue(k) : [];
    if (!l.length && !late.length) return '';
    const d = ST.stats(l); const sm = ST.studied(k);
    // 1.22.1: subject and topic on two lines (nothing cut short); no "—" when a session has no topic yet
    const row = (s, old) => { const tr = ST.track(s.trackId); const t = ST.timeOf(s); const what = ST.topicText(s) || ST.sourceText(s);
      return '<li class="st-row st-row2' + (s.done ? ' done' : '') + (old ? ' st-late' : '') + '" data-sid="' + e(s.id) + '">' + tick(s) +
        '<button type="button" class="plain-btn st-row-b" data-act="study-open" title="Open this session">' + trackChip(tr, s.kind) + '<span class="st-row-t' + (what ? '' : ' none') + '">' + (what ? e(what) : 'no topic yet — click to add one') + '</span></button>' +
        '<span class="hint num st-row-m">' + (old ? e(U.fmtDM(s.date)) : t ? e(U.fmtTime(t, S().h12)) : '') + '<b>' + ST.fmtMin(s.min) + '</b></span>' + (ED.dayflow && !s.done ? '<button type="button" class="icon-btn sm fcs-r" data-act="df-focus" data-id="s:' + e(s.id) + '" data-k="' + k + '" aria-label="Focus timer" title="Focus timer">' + ED.icon('watch') + '</button>' : '') + '</li>'; };
    return '<section class="tgroup st-dgroup"><h3 class="tgroup-h st-dg-h"><button type="button" class="plain-btn" data-act="study-day" data-date="' + k + '" data-go="studyWeek">' + ED.icon('book') + 'Study plan</button><span class="hint num">' + (l.length ? d.done + '/' + d.n + ' · ' + h1(sm) + ' of ' + h1(d.min) + ' h' : 'nothing planned today') + '</span></h3>' +
      (l.length ? '<ul class="tlist st-dlist">' + l.map(s => row(s, false)).join('') + '</ul>' : '') +
      (late.length ? '<details class="st-due"' + ((ED.state.studyDueOpen != null ? ED.state.studyDueOpen : late.length <= 5) ? ' open' : '') + '><summary><b>Due from earlier days</b> <span class="hint num">· ' + late.length + ' not ticked</span></summary>' +
        '<ul class="tlist st-dlist">' + late.slice(0, 12).map(s => row(s, true)).join('') + '</ul>' +
        '<p class="hint st-due-h">Tick the ones you have now studied (yesterday’s count for yesterday, older ones for today), or open a session to move it to another day.' + (late.length > 12 ? ' <button type="button" class="link-btn" data-act="study-day" data-date="' + e(late[12].date) + '" data-go="studyWeek">' + U.plural(late.length - 12, 'more') + ' in Study</button>' : '') + '</p></details>' : '') +
      '</section>';
  };
})();
