/* E-Diary — 1.26.17.6: Leaves & holidays.
   Settings → Leaves & holidays: the DoPT holiday lists (gazetted and restricted holidays for central government offices
   in Delhi/New Delhi) loaded with one click, leaves added in a few taps (CL, EL, HPL, Commuted, Comp off, Study Leave,
   Special CL, Child Care, Paternity/Maternity, EOL, on duty, other; 1.26.17.7: official tours, training, personal travel
   and LTC journeys, with their place — not counted as leave), and a record for the year that counts
   itself from the days you have marked: taken as on today, planned ahead, quota and balance.
   On the calendars (if chosen): a coloured circle round the date — one colour per kind of leave or holiday — on the
   mini calendars (daily page, planner), the Month grid, the Week & Day column heads and the study Month calendar; the
   daily page shows the day's leave or holiday under its date (no circle round its big date, 1.26.17.7).
   Counting (CCS (Leave) Rules, simply): CL, Special CL, RH and Comp off count working days only — Saturdays, Sundays and
   gazetted holidays in the middle are not counted; CL may be a half day. EL, HPL, Commuted, Study, Child Care,
   Paternity/Maternity and EOL count every calendar day from the first to the last. EL is credited 15 days on 1 January
   and 15 on 1 July; HPL 10 and 10; CL 8 and RH 2 a year (all can be changed).
   Sources: DoPT O.M. F.No.12/2/2023-JCA dated 03.07.2025 (holidays 2026) and dated 16.07.2026 (holidays 2027),
   Annexure-I (gazetted) and Annexure-II (restricted), Delhi/New Delhi.
   Data: D().leaves = { list: [{ id, type, from, to, half, title, note, src, updatedAt }], opt: { show, rhAll, quota, open } } */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const D = () => ED.store.data;

  const TYPES = [
    // id, short, name, colour, group, counts working days only
    ['GH', 'GH', 'Gazetted holiday', '#dc2626', 'hol', false],
    ['RH', 'RH', 'Restricted holiday (availed)', '#f59e0b', 'hol', true],
    ['OH', 'Hol', 'Other holiday / office closed', '#be185d', 'hol', false],
    ['CL', 'CL', 'Casual Leave', '#2563eb', 'leave', true],
    ['SCL', 'SCL', 'Special Casual Leave', '#4f46e5', 'leave', true],
    ['EL', 'EL', 'Earned Leave', '#16a34a', 'leave', false],
    ['HPL', 'HPL', 'Half Pay Leave', '#0d9488', 'leave', false],
    ['COM', 'Comm.', 'Commuted Leave', '#0891b2', 'leave', false],
    ['CO', 'C-off', 'Compensatory off (taken)', '#7c3aed', 'leave', true],
    ['COE', 'C-off+', 'Compensatory off earned (worked on a holiday)', '#a78bfa', 'earn', false],
    ['SL', 'Study', 'Study Leave', '#db2777', 'leave', false],
    ['CCL', 'CCL', 'Child Care Leave', '#ea580c', 'leave', false],
    ['PL', 'Pat./Mat.', 'Paternity / Maternity Leave', '#c026d3', 'leave', false],
    ['EOL', 'EOL', 'Extraordinary Leave', '#64748b', 'leave', false],
    ['TOUR', 'Tour', 'Official tour', '#0369a1', 'travel', false],
    ['TRG', 'Training', 'Training / workshop / conference', '#b45309', 'travel', false],
    ['TRAV', 'Travel', 'Personal travel / trip', '#0f766e', 'travel', false],
    ['LTC', 'LTC', 'Leave Travel Concession (LTC) journey', '#9d174d', 'travel', false],
    ['DUTY', 'Duty', 'On duty outside office', '#a16207', 'duty', false],
    ['OTH', 'Leave', 'Other leave', '#78716c', 'leave', false],
  ];
  const T = {}; TYPES.forEach(t => { T[t[0]] = { id: t[0], short: t[1], name: t[2], color: t[3], group: t[4], work: t[5] }; });
  const PRIO = ['CL', 'SCL', 'EL', 'HPL', 'COM', 'CO', 'SL', 'CCL', 'PL', 'EOL', 'OTH', 'TOUR', 'TRG', 'LTC', 'TRAV', 'DUTY', 'COE', 'GH', 'RH', 'OH'];
  const isPlace = id => T[id] && T[id].group === 'travel';             // tours and travel: the field is the place

  const DOPT = {
    2026: {
      om: 'O.M. F.No.12/2/2023-JCA dated 03.07.2025',
      gh: [['2026-01-26', 'Republic Day'], ['2026-03-04', 'Holi'], ['2026-03-21', 'Id-ul-Fitr'], ['2026-03-26', 'Ram Navami'], ['2026-03-31', 'Mahavir Jayanti'], ['2026-04-03', 'Good Friday'], ['2026-05-01', 'Buddha Purnima'], ['2026-05-27', 'Id-ul-Zuha (Bakrid)'], ['2026-06-26', 'Muharram'], ['2026-08-15', 'Independence Day'], ['2026-08-26', 'Milad-un-Nabi (Id-e-Milad)'], ['2026-09-04', 'Janmashtami (Vaishnava)'], ['2026-10-02', 'Mahatma Gandhi’s Birthday'], ['2026-10-20', 'Dussehra'], ['2026-11-08', 'Diwali (Deepavali)'], ['2026-11-24', 'Guru Nanak’s Birthday'], ['2026-12-25', 'Christmas Day']],
      rh: [['2026-01-01', 'New Year’s Day'], ['2026-01-03', 'Hazarat Ali’s Birthday'], ['2026-01-14', 'Makar Sankranti'], ['2026-01-14', 'Magha Bihu / Pongal'], ['2026-01-23', 'Sri Panchami / Basant Panchami'], ['2026-02-01', 'Guru Ravi Das’s Birthday'], ['2026-02-12', 'Swami Dayananda Saraswati’s Birthday'], ['2026-02-15', 'Maha Shivratri'], ['2026-02-19', 'Shivaji Jayanti'], ['2026-03-03', 'Holika Dahan'], ['2026-03-03', 'Dolyatra'], ['2026-03-19', 'Chaitra Sukladi / Gudi Padava / Ugadi / Cheti Chand'], ['2026-03-20', 'Jamat-ul-Vida'], ['2026-04-05', 'Easter Sunday'], ['2026-04-14', 'Vaisakhi / Vishu / Meshadi (Tamil New Year’s Day)'], ['2026-04-15', 'Vaisakhadi (Bengal) / Bahag Bihu (Assam)'], ['2026-05-09', 'Guru Rabindranath Tagore’s Birthday'], ['2026-07-16', 'Rath Yatra'], ['2026-08-15', 'Parsi New Year’s Day / Nauraj'], ['2026-08-26', 'Onam / Thiru Onam Day'], ['2026-08-28', 'Raksha Bandhan'], ['2026-09-14', 'Ganesh Chaturthi / Vinayaka Chaturthi'], ['2026-10-18', 'Dussehra (Saptami)'], ['2026-10-19', 'Dussehra (Mahashtami)'], ['2026-10-20', 'Dussehra (Mahanavmi)'], ['2026-10-26', 'Maharishi Valmiki’s Birthday'], ['2026-10-29', 'Karaka Chaturthi (Karwa Chauth)'], ['2026-11-08', 'Naraka Chaturdasi'], ['2026-11-09', 'Govardhan Puja'], ['2026-11-11', 'Bhai Duj'], ['2026-11-15', 'Pratihar Shashthi / Surya Shashthi (Chhath Puja)'], ['2026-11-24', 'Guru Teg Bahadur’s Martyrdom Day'], ['2026-12-23', 'Hazarat Ali’s Birthday'], ['2026-12-24', 'Christmas Eve']],
    },
    2027: {
      om: 'O.M. F.No.12/2/2023-JCA dated 16.07.2026',
      gh: [['2027-01-26', 'Republic Day'], ['2027-03-10', 'Id-ul-Fitr'], ['2027-03-23', 'Holi'], ['2027-03-26', 'Good Friday'], ['2027-04-15', 'Ram Navami'], ['2027-04-19', 'Mahavir Jayanti'], ['2027-05-17', 'Id-ul-Zuha (Bakrid)'], ['2027-05-20', 'Buddha Purnima'], ['2027-06-16', 'Muharram'], ['2027-08-15', 'Independence Day'], ['2027-08-15', 'Milad-un-Nabi (Id-e-Milad)'], ['2027-08-25', 'Janmashtami (Vaishnava)'], ['2027-10-02', 'Mahatma Gandhi’s Birthday'], ['2027-10-09', 'Dussehra (Vijaya Dashmi)'], ['2027-10-29', 'Diwali (Deepavali)'], ['2027-11-14', 'Guru Nanak’s Birthday'], ['2027-12-25', 'Christmas Day']],
      rh: [['2027-01-01', 'New Year’s Day'], ['2027-01-14', 'Makar Sankranti / Magha Bihu'], ['2027-01-15', 'Pongal / Guru Gobind Singh’s Birthday'], ['2027-02-11', 'Basant Panchami / Sri Panchami'], ['2027-02-19', 'Shivaji Jayanti'], ['2027-02-20', 'Guru Ravi Das’s Birthday'], ['2027-03-02', 'Swami Dayananda Saraswati’s Birthday'], ['2027-03-05', 'Jamat-ul-Vida'], ['2027-03-06', 'Maha Shivratri'], ['2027-03-22', 'Holika Dahan / Dolyatra'], ['2027-03-28', 'Easter Sunday'], ['2027-04-07', 'Chaitra Sukladi / Gudi Padava / Ugadi / Cheti Chand / 1st Navratra'], ['2027-04-14', 'Vaisakhi / Vishu / Meshadi (Tamil New Year’s Day)'], ['2027-04-15', 'Vaisakhadi (Bengal) / Bahag Bihu (Assam)'], ['2027-05-09', 'Guru Rabindranath Tagore’s Birthday'], ['2027-07-05', 'Rath Yatra'], ['2027-08-15', 'Parsi New Year’s Day / Navroz'], ['2027-08-17', 'Raksha Bandhan'], ['2027-09-04', 'Ganesh Chaturthi / Vinayaka Chaturthi'], ['2027-09-12', 'Onam / Thiru Onam Day'], ['2027-10-06', 'Dussehra (Saptami)'], ['2027-10-07', 'Dussehra (Mahashtami)'], ['2027-10-08', 'Dussehra (Mahanavmi)'], ['2027-10-15', 'Maharishi Valmiki’s Birthday'], ['2027-10-18', 'Karaka Chaturthi (Karwa Chauth)'], ['2027-10-28', 'Naraka Chaturdasi'], ['2027-10-30', 'Govardhan Puja'], ['2027-10-31', 'Bhai Duj'], ['2027-11-04', 'Pratihar Shashthi / Surya Shashthi (Chhath Puja)'], ['2027-11-24', 'Guru Teg Bahadur’s Martyrdom Day'], ['2027-12-12', 'Hazarat Ali’s Birthday'], ['2027-12-24', 'Christmas Eve']],
    },
  };
  const SHOW = [['mini', 'Mini calendars (daily page, planner)'], ['month', 'Month calendar'], ['week', 'Week & Day column heads'], ['study', 'Study Month calendar'], ['daily', 'Daily page — the day’s leave under its date']];
  const QDEF = { CL: 8, RH: 2, EL: 30, HPL: 20 };

  const L = ED.leaves = { TYPES: T, DOPT };
  const data = () => { const d = D(); if (!d.leaves || typeof d.leaves !== 'object') d.leaves = { list: [], opt: {} }; if (!Array.isArray(d.leaves.list)) d.leaves.list = []; if (!d.leaves.opt) d.leaves.opt = {}; return d.leaves; };
  const peek = () => (D() && D().leaves) || { list: [], opt: {} };
  const opt = () => { const o = peek().opt || {}; return { show: Object.assign({ mini: true, month: true, week: true, study: true, daily: true }, o.show || {}), rhAll: !!o.rhAll, quota: Object.assign({}, QDEF, o.quota || {}), open: o.open || {} }; };
  L.opt = opt;
  const isWeekend = k => { const d = U.dow(k); return d === 0 || d === 6; };
  const yearOf = k => +String(k).slice(0, 4);

  /* ---------------- which days carry what ---------------- */
  let cache = { sig: '', map: null, gh: null };
  // rebuilt whenever an entry is added, changed or removed — here, by a sync or by Undo (the dates are part of the key)
  const sigOf = () => { const l = peek().list || []; let h = l.length + ':'; for (const x of l) h += (x && x.id) + x.type + x.from + (x.to || '') + (x.half ? 'h' : '') + '|'; return h; };
  const build = () => {
    const sig = sigOf(); if (cache.sig === sig && cache.map) return cache;
    const map = new Map(), gh = new Set(), list = (peek().list || []).filter(x => x && T[x.type] && U.isKey(x.from));
    list.forEach(x => { if (x.type === 'GH') gh.add(x.from); });
    list.forEach(x => {
      const to = U.isKey(x.to) && x.to >= x.from ? x.to : x.from, w = T[x.type].work && x.from !== to;
      let k = x.from, n = 0;
      // a leave that counts working days only is not marked on the Saturdays, Sundays and holidays inside it
      while (k <= to && n++ < 400) { if (!(w && (isWeekend(k) || (x.type !== 'GH' && gh.has(k))))) (map.get(k) || map.set(k, []).get(k)).push(x); k = U.addDays(k, 1); }
    });
    cache = { sig, map, gh };
    return cache;
  };
  L.on = k => build().map.get(k) || [];
  L.isHoliday = k => build().gh.has(k);
  const rhOn = k => { const y = L.listFor(yearOf(k)); return y ? y.rh.filter(r => r[0] === k) : []; };
  // the one that colours the date: a leave before a holiday
  L.main = k => { const l = L.on(k); if (!l.length) return null; return l.slice().sort((a, b) => PRIO.indexOf(a.type) - PRIO.indexOf(b.type))[0]; };
  const label = x => (T[x.type] ? T[x.type].name : x.type) + (x.title ? ' — ' + x.title : '') + (x.note && isPlace(x.type) ? ' (' + x.note + ')' : '') + (x.half ? ' (half day)' : '');
  // attributes for a date number: class + style + title ('' when nothing to show there)
  L.attrs = (k, where) => {
    const o = opt(); if (!o.show[where]) return { cls: '', style: '', title: '' };
    const m = L.main(k);
    if (m) return { cls: ' lv' + (L.on(k).length > 1 ? ' lv2' : ''), style: ' style="--lv:' + T[m.type].color + '"', title: L.on(k).map(label).join(' · ') };
    if (o.rhAll) { const r = rhOn(k); if (r.length) return { cls: ' lv lv-opt', style: ' style="--lv:' + T.RH.color + '"', title: 'Restricted holiday you could take: ' + r.map(x => x[1]).join(' / ') }; }
    return { cls: '', style: '', title: '' };
  };
  // a short line for the Month grid and Week & Day heads
  L.tag = (k, where) => {
    const o = opt(); if (!o.show[where]) return '';
    const l = L.on(k); if (!l.length) return '';
    return l.slice().sort((a, b) => PRIO.indexOf(a.type) - PRIO.indexOf(b.type)).map(x => '<span class="lv-tag" style="--lv:' + T[x.type].color + '" title="' + e(label(x)) + '">' + e(T[x.type].short + (x.title && (T[x.type].group === 'hol' || isPlace(x.type)) ? ' · ' + x.title : '') + (x.half ? ' ½' : '')) + '</span>').join('');
  };
  // the daily page: the day's leave or holiday under its date
  L.dailyStrip = k => {
    const o = opt(); if (!o.show.daily) return '';
    const l = L.on(k).slice().sort((a, b) => PRIO.indexOf(a.type) - PRIO.indexOf(b.type));
    const r = o.rhAll && !l.some(x => x.type === 'RH') ? rhOn(k) : [];
    if (!l.length && !r.length) return '';
    return '<div class="lv-strip">' + l.map(x => '<span class="lv-pill" style="--lv:' + T[x.type].color + '"><i></i><b>' + e(T[x.type].name) + '</b>' + (x.title ? (isPlace(x.type) ? ' → ' : ' ') + e(x.title) : '') + (x.half ? ' · half day' : '') + (x.note ? ' <em>· ' + e(x.note) + '</em>' : '') +
      (x.from !== (x.to || x.from) ? ' <em>· ' + e(U.fmtShort(x.from)) + ' – ' + e(U.fmtShort(x.to)) + '</em>' : '') + '</span>').join('') +
      r.map(x => '<span class="lv-pill opt" style="--lv:' + T.RH.color + '"><i></i><b>Restricted holiday you could take</b> ' + e(x[1]) + '</span>').join('') +
      '<button type="button" class="link-btn" data-act="leaves-open">Leaves</button></div>';
  };

  /* ---------------- counting ---------------- */
  // the days an entry counts, split as on a date: { taken, planned }
  L.days = (x, asOn, year) => {
    const t = T[x.type]; if (!t) return { taken: 0, planned: 0 };
    const to = U.isKey(x.to) && x.to >= x.from ? x.to : x.from;
    let k = x.from, taken = 0, planned = 0, n = 0;
    while (k <= to && n++ < 400) {
      if (!year || yearOf(k) === year) {
        const counts = t.work ? !isWeekend(k) && !(x.type !== 'GH' && L.isHoliday(k)) : true;
        if (counts) { const v = x.half ? 0.5 : 1; if (k <= asOn) taken += v; else planned += v; }
      }
      k = U.addDays(k, 1);
    }
    return { taken, planned };
  };
  L.record = (year, asOn) => {
    asOn = asOn || U.today();
    const o = opt(), q = o.quota, op = o.open[year] || {};
    const sum = {}; Object.keys(T).forEach(id => { sum[id] = { taken: 0, planned: 0, n: 0 }; });
    (peek().list || []).forEach(x => { if (!T[x.type] || !U.isKey(x.from)) return; const to = x.to || x.from; if (yearOf(x.from) > year || yearOf(to) < year) return; const d = L.days(x, asOn, year); sum[x.type].taken += d.taken; sum[x.type].planned += d.planned; sum[x.type].n++; });
    const ghAll = (peek().list || []).filter(x => x.type === 'GH' && yearOf(x.from) === year);
    const ghDays = new Set(ghAll.map(x => x.from));
    const ghWork = Array.from(ghDays).filter(k => !isWeekend(k)).length;
    const half = k => { const c = String(year) + k; return c <= asOn ? 1 : 0; };
    const credit = (full) => (half('-01-01') ? full / 2 : 0) + (half('-07-01') ? full / 2 : 0);
    return {
      year, asOn, sum,
      gh: { total: ghDays.size, weekdays: ghWork, weekend: ghDays.size - ghWork },
      rh: { taken: sum.RH.taken, planned: sum.RH.planned, quota: q.RH },
      cl: { taken: sum.CL.taken, planned: sum.CL.planned, quota: q.CL },
      el: { open: +op.EL || 0, credit: credit(q.EL), taken: sum.EL.taken, planned: sum.EL.planned },
      hpl: { open: +op.HPL || 0, credit: credit(q.HPL), taken: sum.HPL.taken + sum.COM.taken * 2, planned: sum.HPL.planned + sum.COM.planned * 2 },
      co: { open: +op.CO || 0, earned: sum.COE.taken + sum.COE.planned, taken: sum.CO.taken, planned: sum.CO.planned },
      travel: ['TOUR', 'TRG', 'TRAV', 'LTC', 'DUTY'].reduce((m, id) => { m.taken += sum[id].taken; m.planned += sum[id].planned; m.n += sum[id].n; return m; }, { taken: 0, planned: 0, n: 0 }),
    };
  };

  /* ---------------- changes ---------------- */
  L.add = x => { const l = data(); const it = Object.assign({ id: U.uid('lv'), updatedAt: Date.now() }, x); l.list.push(it); return it; };
  L.remove = id => { const l = data(); const n = l.list.length; l.list = l.list.filter(x => x.id !== id); return n - l.list.length; };
  /* 1.26.17.9 — the holiday list for ANY year: the official DoPT list built in (2026, 2027); a newer official list put on
     the diary's website (data/holidays-<year>.json — { "om": "...", "gh": [["YYYY-MM-DD", "name"]], "rh": [...] }),
     kept on this device once read; else the list computed by the diary (js/holcalc.js), marked provisional. */
  const ONLINE_KEY = 'e-diary-holidays-online';
  const online = () => U.lsGet(ONLINE_KEY, {}) || {};
  L.listFor = y => {
    if (DOPT[y]) return Object.assign({ kind: 'official' }, DOPT[y]);
    const on = online()[y]; if (on && Array.isArray(on.gh)) return { kind: 'online', om: on.om || 'DoPT list from the diary’s website', gh: on.gh, rh: on.rh || [] };
    if (!ED.holcalc) return null;
    const c = ED.holcalc.year(y);
    return { kind: 'prov', om: 'Computed by the diary — provisional until DoPT issues the list for ' + y + ' (usually in July of ' + (y - 1) + ')', gh: c.gh, rh: c.rh };
  };
  const seenOnline = {};
  L.checkOnline = (y, force) => {
    if (DOPT[y] || (seenOnline[y] && !force)) return Promise.resolve(false);
    seenOnline[y] = true;
    const ok = r => Array.isArray(r) && r.every(h => Array.isArray(h) && U.isKey(h[0]) && +h[0].slice(0, 4) === y && typeof h[1] === 'string');
    return fetch('data/holidays-' + y + '.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !ok(j.gh) || (j.rh && !ok(j.rh))) return false;
      const all = online(); all[y] = { om: String(j.om || '').slice(0, 200), gh: j.gh, rh: j.rh || [], at: Date.now() }; U.lsSet(ONLINE_KEY, all);
      return true;
    }).catch(() => false);
  };
  // the dates and names in a list pasted from the DoPT O.M. (or any table of it)
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  const MRX = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  const RX_MD = new RegExp('\\b' + MRX + '\\.?,?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b', 'i');
  const RX_DM = new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+' + MRX + '\\b', 'i');
  L.parseList = (text, year) => {
    const out = []; let carry = '';
    String(text || '').split(/\r?\n/).forEach(raw => {
      const line = raw.replace(/\t/g, ' ').replace(/\s+/g, ' ').trim(); if (!line) return;
      let d = null, m = null, y = year, mt;
      if ((mt = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/.exec(line))) { y = +mt[1]; m = +mt[2]; d = +mt[3]; }
      else if ((mt = /\b(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})\b/.exec(line))) { d = +mt[1]; m = +mt[2]; y = +mt[3] < 100 ? 2000 + +mt[3] : +mt[3]; }
      else if ((mt = RX_MD.exec(line))) { m = MON[mt[1].slice(0, 3).toLowerCase()]; d = +mt[2]; }
      else if ((mt = RX_DM.exec(line))) { d = +mt[1]; m = MON[mt[2].slice(0, 3).toLowerCase()]; }
      if (!d || !m || m > 12 || d > 31) { carry = (carry + ' ' + line).trim().slice(-120); return; }
      const k = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      if (!U.isKey(k) || U.addDays(k, 0) !== k) { carry = ''; return; }
      let name = line.replace(mt[0], ' ')
        .replace(/\b(19|20)\d{2}\b/g, ' ')
        .replace(/\b(monday|tuesday|wednesday|thursday|thrusday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\b\.?/gi, ' ')
        .replace(/\b(chaitra|vaisakha|vaishakha|jyaishtha|jyaistha|jyeshtha|ashadha|asadha|sravana|shravana|bhadra|bhadrapada|asvina|ashvina|ashwin|kartika|agrahayana|pausa|pausha|magha|phalguna)\s*\d{1,2}\b/gi, ' ')
        .replace(/\bsaka\b.*$/i, ' ').replace(/^\s*(s\.?\s*no\.?)?\s*\d{1,2}\s*[.)\]:-]?\s+/i, ' ')
        .replace(/[|]+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,.:;–—-]+|[\s,.:;–—-]+$/g, '').trim();
      if (!/[a-z]/i.test(name)) name = carry.replace(/^\s*\d{1,2}\s*[.)]?\s+/, '').trim();
      carry = '';
      if (name) out.push([k, name.slice(0, 120)]);
    });
    return out;
  };
  // put the list's gazetted (or restricted) holidays in: a provisional one on the same day becomes the official one; when
  // the list is official, the provisional ones you have not changed and that it does not have go
  L.loadDopt = (year, kinds) => {
    const ls = (kinds && kinds.list) || L.listFor(year); if (!ls) return 0;
    const l = data(), prov = ls.kind === 'prov', src = (prov ? 'Provisional (computed by the diary)' : (ls.kind === 'online' ? 'DoPT (diary website) ' : ls.kind === 'pasted' ? 'Pasted from the DoPT O.M. ' : 'DoPT ') + (ls.om || '')).trim();
    let n = 0, up = 0, gone = 0;
    const type = (kinds && kinds.type) || 'GH', items = ls[type === 'RH' ? 'rh' : 'gh'] || [];
    items.forEach((h, i) => {
      const id = (prov ? 'lv-prov-' : 'lv-dopt-') + type.toLowerCase() + '-' + h[0] + '-' + i;
      if (l.list.some(x => x.id === id)) return;
      const same = l.list.find(x => x.type === type && x.from === h[0] && (x.title === h[1] || x.prov));
      // a provisional one on the same day becomes official — keeping the name you gave it if you changed it
      if (same) { if (same.prov && !prov) { if (!same.edited) same.title = h[1]; same.src = src + (same.edited ? ' (changed)' : ''); delete same.prov; same.updatedAt = Date.now(); up++; } return; }
      l.list.push(Object.assign({ id, type, from: h[0], to: h[0], title: h[1], src, updatedAt: Date.now() }, prov ? { prov: true } : {})); n++;
    });
    if (!prov && type === 'GH') {
      const keep = new Set(items.map(h => h[0])), before = l.list.length;
      l.list = l.list.filter(x => !(x.type === type && x.prov && yearOf(x.from) === year && !keep.has(x.from) && !x.edited && !/changed/.test(x.src || '')));
      gone = before - l.list.length;
    }
    L.lastLoad = { added: n, upgraded: up, removed: gone };
    return n + up + gone;
  };
  L.availRh = (date, title, prov) => { const l = data(); if (l.list.some(x => x.type === 'RH' && x.from === date)) return null; return L.add(Object.assign({ type: 'RH', from: date, to: date, title, src: prov ? 'Provisional restricted holiday (computed)' : 'DoPT restricted holiday' }, prov ? { prov: true } : {})); };

  /* ---------------- Settings → Leaves & holidays ---------------- */
  // paste the official list: the diary reads the dates and names, you check them, they go in
  const pasteBox = y => {
    const P = st.paste; if (!P || !P.open) return '';
    return '<div class="lv-paste"><p class="hint">Copy the table of holidays from the DoPT O.M. for ' + y + ' (PDF or web page) and paste it here — one holiday a line, with its date in any usual form (26 January, Jan 26, 26.01.' + y + ', ' + y + '-01-26). Saka dates and weekdays are left out by themselves.</p>' +
      '<div class="lv-types" role="group" aria-label="Which list"><button type="button" class="lv-tb' + (P.type === 'GH' ? ' on' : '') + '" style="--lv:' + T.GH.color + '" data-lv="ptype" data-t="GH"><i></i>Gazetted (Annexure-I)</button><button type="button" class="lv-tb' + (P.type === 'RH' ? ' on' : '') + '" style="--lv:' + T.RH.color + '" data-lv="ptype" data-t="RH"><i></i>Restricted (Annexure-II)</button></div>' +
      '<textarea class="field lv-ptext" rows="7" data-lv="ptext" placeholder="1. Republic Day   January 26   Magha 06   Tuesday">' + e(P.text || '') + '</textarea>' +
      '<div class="row-btns"><button type="button" class="btn" data-lv="pread">Read the list</button><button type="button" class="btn ghost" data-lv="pclose">Close</button></div>' +
      (P.rows ? (P.rows.length ? '<p class="hint">' + U.plural(P.rows.length, 'holiday') + ' found — check the dates and names, untick any you do not want:</p><div class="lv-prows">' + P.rows.map((r, i) => '<label class="lv-prow"><input type="checkbox" data-lv="pon" data-i="' + i + '"' + (r[2] !== false ? ' checked' : '') + '><input type="date" class="field" data-lv="pdate" data-i="' + i + '" value="' + e(r[0]) + '"><input class="field" data-lv="pname" data-i="' + i + '" value="' + e(r[1]) + '"><span class="hint num">' + U.DAY3[U.dow(r[0])] + '</span></label>').join('') + '</div>' +
        '<div class="row-btns"><button type="button" class="btn primary" data-lv="padd">' + ED.icon('plus') + 'Put these ' + (P.type === 'GH' ? 'gazetted' : 'restricted') + ' holidays in' + (P.type === 'GH' ? ' (provisional ones of ' + y + ' are replaced)' : '') + '</button></div>'
        : '<p class="lv-provnote">No dates found in what was pasted.</p>') : '') + '</div>';
  };
  const st = { year: null, form: { type: 'CL', from: '', to: '', half: false, note: '', title: '' } };
  const fmtN = v => (Math.round(v * 10) / 10).toString();
  const card = (c, title, big, sub, extra) => '<div class="lv-card" style="--lv:' + c + '"><div class="lv-card-h">' + title + '</div><div class="lv-card-n">' + big + '</div><div class="lv-card-s">' + sub + '</div>' + (extra || '') + '</div>';
  const bar = (used, total, c) => total > 0 ? '<div class="lv-bar"><i style="width:' + Math.min(100, used / total * 100).toFixed(1) + '%;background:' + c + '"></i></div>' : '';
  L.settingsHtml = () => {
    const today = U.today(), y = st.year || yearOf(today), o = opt(), R = L.record(y, today), f = st.form;
    if (!f.from) f.from = today;
    const years = Array.from(new Set([yearOf(today) - 1, yearOf(today), yearOf(today) + 1, yearOf(today) + 2, y].concat((peek().list || []).map(x => yearOf(x.from))))).filter(v => v > 2000 && v < 2200).sort();
    const dp = L.listFor(y);
    if (dp && dp.kind === 'prov' && L.redraw) L.checkOnline(y).then(found => { if (found && L.redraw) L.redraw(); });
    const ghLoaded = dp ? dp.gh.filter(h => (peek().list || []).some(x => x.type === 'GH' && x.from === h[0] && (dp.kind === 'prov' || !x.prov))).length : 0;
    const provIn = (peek().list || []).filter(x => x.prov && x.type === 'GH' && yearOf(x.from) === y).length;
    const t = T[f.type] || T.CL;
    const prev = L.days({ type: f.type, from: f.from, to: f.to && f.to >= f.from ? f.to : f.from, half: f.half && f.type === 'CL' }, '9999-12-31');
    const list = (peek().list || []).filter(x => yearOf(x.from) === y || yearOf(x.to || x.from) === y).sort((a, b) => a.from.localeCompare(b.from));
    const clLeft = R.cl.quota - R.cl.taken - R.cl.planned, elBal = R.el.open + R.el.credit - R.el.taken, hplBal = R.hpl.open + R.hpl.credit - R.hpl.taken, coBal = R.co.open + R.co.earned - R.co.taken;
    const others = ['SCL', 'SL', 'CCL', 'PL', 'EOL', 'OTH'].filter(id => R.sum[id].n);
    const trav = ['TOUR', 'TRG', 'TRAV', 'LTC', 'DUTY'].filter(id => R.sum[id].n);
    return '<div class="lv-set">' +
      '<div class="lv-yr" role="group" aria-label="Year"><button type="button" class="lv-yb" data-lv="year" data-y="' + (y - 1) + '" aria-label="Earlier year">‹</button>' + years.map(v => '<button type="button" class="lv-yb' + (v === y ? ' on' : '') + '" data-lv="year" data-y="' + v + '">' + v + '</button>').join('') + '<button type="button" class="lv-yb" data-lv="year" data-y="' + (y + 1) + '" aria-label="Later year">›</button><span class="hint">Counted as on ' + e(U.fmtShort(today)) + ' — days before and on today are taken, days after are planned.</span></div>' +
      // the record
      '<h3 class="lv-h">Your record for ' + y + '</h3><div class="lv-cards">' +
      card(T.GH.color, 'Gazetted holidays', R.gh.weekdays + '<small> on working days</small>', R.gh.total + ' days in all' + (R.gh.weekend ? ' · ' + R.gh.weekend + ' fall on Sat/Sun' : '') + (dp ? '' : ' · add your own below')) +
      card(T.RH.color, 'Restricted holidays', fmtN(R.rh.taken) + '<small> of ' + R.rh.quota + '</small>', (R.rh.planned ? fmtN(R.rh.planned) + ' planned · ' : '') + Math.max(0, R.rh.quota - R.rh.taken - R.rh.planned) + ' left to choose', bar(R.rh.taken + R.rh.planned, R.rh.quota, T.RH.color)) +
      card(T.CL.color, 'Casual Leave', fmtN(R.cl.taken) + '<small> of ' + R.cl.quota + '</small>', (R.cl.planned ? fmtN(R.cl.planned) + ' planned · ' : '') + '<b' + (clLeft < 0 ? ' class="lv-neg"' : '') + '>' + fmtN(clLeft) + ' left</b>', bar(R.cl.taken + R.cl.planned, R.cl.quota, T.CL.color)) +
      card(T.EL.color, 'Earned Leave', fmtN(elBal) + '<small> balance</small>', 'opening ' + fmtN(R.el.open) + ' + credited ' + fmtN(R.el.credit) + ' − taken ' + fmtN(R.el.taken) + (R.el.planned ? ' · ' + fmtN(R.el.planned) + ' planned' : '')) +
      card(T.HPL.color, 'Half Pay Leave', fmtN(hplBal) + '<small> balance</small>', 'opening ' + fmtN(R.hpl.open) + ' + credited ' + fmtN(R.hpl.credit) + ' − taken ' + fmtN(R.hpl.taken) + (R.sum.COM.taken ? ' (Commuted counts double)' : '')) +
      card(T.CO.color, 'Compensatory off', fmtN(coBal) + '<small> balance</small>', 'opening ' + fmtN(R.co.open) + ' + earned ' + fmtN(R.co.earned) + ' − taken ' + fmtN(R.co.taken) + (R.co.planned ? ' · ' + fmtN(R.co.planned) + ' planned' : '')) +
      others.map(id => card(T[id].color, e(T[id].name), fmtN(R.sum[id].taken) + '<small> days</small>', (R.sum[id].planned ? fmtN(R.sum[id].planned) + ' planned · ' : '') + U.plural(R.sum[id].n, 'entry', 'entries'))).join('') +
      (trav.length ? card(T.TOUR.color, 'Tours & travel', fmtN(R.travel.taken) + '<small> days away</small>', trav.map(id => e(T[id].short) + ' ' + fmtN(R.sum[id].taken + R.sum[id].planned)).join(' · ') + (R.travel.planned ? ' · ' + fmtN(R.travel.planned) + ' planned' : '') + ' · not counted as leave') : '') +
      '</div>' +
      '<details class="lv-q"><summary>Quotas and opening balances</summary><div class="lv-qg">' +
      [['CL', 'Casual Leave a year'], ['RH', 'Restricted holidays a year'], ['EL', 'Earned Leave a year (half on 1 Jan, half on 1 Jul)'], ['HPL', 'Half Pay Leave a year (half on 1 Jan, half on 1 Jul)']].map(q => '<label class="sa-f"><span>' + q[1] + '</span><input type="number" class="field" min="0" max="365" step="0.5" data-lv="quota" data-k="' + q[0] + '" value="' + o.quota[q[0]] + '"></label>').join('') +
      [['EL', 'EL balance on 1 Jan ' + y], ['HPL', 'HPL balance on 1 Jan ' + y], ['CO', 'Comp off balance on 1 Jan ' + y]].map(q => '<label class="sa-f"><span>' + q[1] + '</span><input type="number" class="field" min="0" max="500" step="0.5" data-lv="open" data-k="' + q[0] + '" value="' + ((o.open[y] || {})[q[0]] || 0) + '"></label>').join('') +
      '</div></details>' +
      // add a leave
      '<h3 class="lv-h" id="lv-formh">' + (st.editId ? '✏️ Change this entry' : 'Add a leave, holiday or tour') + '</h3><div class="lv-add' + (st.editId ? ' editing' : '') + '">' +
      '<div class="lv-types" role="group" aria-label="Type">' + TYPES.map(tt => '<button type="button" class="lv-tb' + (f.type === tt[0] ? ' on' : '') + '" style="--lv:' + tt[3] + '" data-lv="type" data-t="' + tt[0] + '" title="' + e(tt[2]) + '"><i></i>' + e(tt[1]) + '</button>').join('') + '</div>' +
      '<div class="lv-row"><b class="lv-tn" style="--lv:' + t.color + '"><i></i>' + e(t.name) + '</b>' +
      '<label class="sa-f"><span>From</span><input type="date" class="field" data-lv="f" data-k="from" value="' + e(f.from) + '"></label>' +
      '<label class="sa-f"><span>To</span><input type="date" class="field" data-lv="f" data-k="to" value="' + e(f.to && f.to >= f.from ? f.to : f.from) + '"></label>' +
      (f.type === 'CL' ? '<label class="switch"><input type="checkbox" data-lv="f" data-k="half"' + (f.half ? ' checked' : '') + '><span class="track"></span><span>Half day</span></label>' : '') +
      (t.group === 'travel' ? '<label class="sa-f grow"><span>Place</span><input class="field" data-lv="f" data-k="title" value="' + e(f.title) + '" placeholder="e.g. Pune / IITM"></label><label class="sa-f grow"><span>Purpose / note</span><input class="field" data-lv="f" data-k="note" value="' + e(f.note) + '" placeholder="optional"></label>'
        : '<label class="sa-f grow"><span>' + (t.group === 'hol' ? 'Name of the holiday' : 'Reason / note') + '</span><input class="field" data-lv="f" data-k="' + (t.group === 'hol' ? 'title' : 'note') + '" value="' + e(t.group === 'hol' ? f.title : f.note) + '" placeholder="' + (t.group === 'hol' ? 'e.g. Christmas Day' : 'optional') + '"></label>') +
      (st.editId ? '<button type="button" class="btn primary" data-lv="save">' + ED.icon('check') + 'Save changes</button><button type="button" class="btn" data-lv="cancel">Cancel</button>'
        : '<button type="button" class="btn primary" data-lv="add">' + ED.icon('plus') + 'Add</button>') + '</div>' +
      '<p class="hint lv-prev">= <b>' + fmtN(prev.taken + prev.planned) + ' ' + (prev.taken + prev.planned === 1 ? 'day' : 'days') + '</b> of ' + e(t.name) + (t.work ? ' — Saturdays, Sundays and gazetted holidays are not counted' : ' — every calendar day from the first to the last') + (t.group === 'travel' || t.group === 'duty' ? '. Not counted as leave' : '') + '.</p></div>' +
      // DoPT
      '<h3 class="lv-h">Government holidays ' + y + ' (DoPT, Delhi / New Delhi)</h3>' +
      (dp ? '<div class="lv-dopt">' + (dp.kind === 'prov'
          ? '<p class="lv-provnote">⏳ <b>Provisional for ' + y + '.</b> ' + e(dp.om) + '. Fixed dates, the Panchang, Easter and the new moon give the days DoPT chose for 2026 and 2027 (99 of 100 alike). When the O.M. comes out, paste it below — or the diary picks it up from its website — and the provisional ones are replaced.</p>'
          : '<p class="hint">' + e(dp.om) + (dp.kind === 'online' ? ' — read from the diary’s website' : '') + ' — Annexure-I (gazetted) and Annexure-II (restricted). Each employee may avail any two restricted holidays.</p>' +
            (provIn ? '<p class="lv-provnote">' + U.plural(provIn, 'provisional holiday') + ' of ' + y + ' are in your list. <button type="button" class="btn small primary" data-lv="dopt" data-y="' + y + '">Replace them with this official list</button></p>' : '')) +
        '<div class="row-btns"><button type="button" class="btn' + (ghLoaded < dp.gh.length ? ' primary' : '') + '" data-lv="dopt" data-y="' + y + '">' + ED.icon('download') + (ghLoaded ? (ghLoaded < dp.gh.length ? 'Add the ' + (dp.gh.length - ghLoaded) + ' missing gazetted holidays' : 'All ' + dp.gh.length + ' gazetted holidays are in') : 'Load the ' + dp.gh.length + ' gazetted holidays' + (dp.kind === 'prov' ? ' (provisional)' : '')) + '</button>' +
        '<button type="button" class="btn" data-lv="paste">' + ED.icon('upload') + 'Paste the official list…</button>' + (dp.kind === 'prov' ? '<button type="button" class="btn" data-lv="online" data-y="' + y + '">Check the diary’s website</button>' : '') +
        '<button type="button" class="btn" data-lv="newhol" data-t="GH">' + ED.icon('plus') + 'Add a gazetted holiday that is missing</button><button type="button" class="btn" data-lv="newhol" data-t="RH">' + ED.icon('plus') + 'Add a restricted holiday that is missing</button></div>' +
        '<p class="hint">Any holiday can be changed (✏️ in the list below) — e.g. when an Id holiday moves with the moon — or deleted.</p>' + pasteBox(y) +
        '<details class="lv-rhl"' + (st.rhOpen ? ' open' : '') + '><summary>Restricted holidays ' + y + ' — tick to avail (' + dp.rh.length + ' in the list' + (dp.kind === 'prov' ? ', provisional' : '') + ')</summary><div class="lv-rhg">' +
        dp.rh.map(r => { const has = (peek().list || []).find(x => x.type === 'RH' && x.from === r[0]); return '<label class="lv-rh' + (has ? ' on' : '') + (isWeekend(r[0]) ? ' we' : '') + '"><input type="checkbox" data-lv="rh" data-d="' + r[0] + '" data-t="' + e(r[1]) + '"' + (dp.kind === 'prov' ? ' data-prov="1"' : '') + (has ? ' checked' : '') + (has && has.title !== r[1] ? ' disabled' : '') + '><span class="num">' + e(U.fmtShort(r[0])) + ' ' + U.DAY3[U.dow(r[0])] + '</span><b>' + e(r[1]) + '</b>' + (isWeekend(r[0]) ? '<em class="lv-we">weekend — not counted</em>' : '') + '</label>'; }).join('') + '</div></details></div>'
        : '<p class="hint">The DoPT list for ' + y + ' is not in this version — add the holidays yourself:</p><div class="row-btns"><button type="button" class="btn" data-lv="newhol" data-t="GH">' + ED.icon('plus') + 'Add a gazetted holiday</button><button type="button" class="btn" data-lv="newhol" data-t="RH">' + ED.icon('plus') + 'Add a restricted holiday</button></div>') +
      // the list
      '<h3 class="lv-h">All entries for ' + y + ' <span class="hint">(' + list.length + ')</span></h3>' +
      (list.length ? '<div class="lv-list">' + list.map(x => { const d = L.days(x, today, y), tt = T[x.type] || T.OTH; return '<div class="lv-it' + (x.from > today ? ' fut' : '') + (x.id === st.editId ? ' on' : '') + '" style="--lv:' + tt.color + '"><i></i><span class="lv-it-d num">' + e(U.fmtShort(x.from)) + (x.to && x.to !== x.from ? ' – ' + e(U.fmtShort(x.to)) : '') + '</span><b>' + e(tt.short) + '</b><span class="lv-it-t">' + e((x.title || x.note || tt.name) + (x.title && x.note ? ' — ' + x.note : '')) + (x.half ? ' · half day' : '') + (x.prov ? ' <span class="lv-prov" title="Computed by the diary — replaced when the official list is put in">provisional</span>' : '') + '</span><span class="lv-it-n num">' + fmtN(d.taken + d.planned) + (tt.group === 'hol' ? '' : ' d') + (x.from > today ? ' · planned' : '') + '</span><span class="lv-it-b"><button type="button" class="icon-btn sm" data-lv="edit" data-id="' + e(x.id) + '" aria-label="Change" title="Change date, name or type">' + ED.icon('pencil') + '</button><button type="button" class="icon-btn sm" data-lv="del" data-id="' + e(x.id) + '" aria-label="Delete" title="Delete">' + ED.icon('trash') + '</button></span></div>'; }).join('') + '</div>' : '<p class="hint">Nothing yet for ' + y + '.</p>') +
      // where it shows
      '<h3 class="lv-h">Show on</h3><div class="lv-show">' + SHOW.map(s => '<label class="switch"><input type="checkbox" data-lv="show" data-k="' + s[0] + '"' + (o.show[s[0]] ? ' checked' : '') + '><span class="track"></span><span>' + e(s[1]) + '</span></label>').join('') +
      '<label class="switch"><input type="checkbox" data-lv="rhall"' + (o.rhAll ? ' checked' : '') + '><span class="track"></span><span>Also mark the restricted holidays you have not taken (dotted circle)</span></label></div>' +
      '<div class="lv-legend">' + TYPES.map(tt => '<span style="--lv:' + tt[3] + '"><i></i>' + e(tt[1]) + ' = ' + e(tt[2]) + '</span>').join('') + '</div>' +
      '</div>';
  };
  L.bindSettings = (body, redraw) => {
    if (body.dataset.lvBound) return; body.dataset.lvBound = '1';
    const commit = (label, fn) => { ED.store.checkpoint(label); const r = fn(); ED.store.commit(); return r; };
    const again = () => { const b = body.querySelector('.lv-set'); if (!b || !b.isConnected) return; const sc = body.scrollTop; const w = document.createElement('div'); w.innerHTML = L.settingsHtml(); try { b.replaceWith(w.firstElementChild); } catch (x) { return; } body.scrollTop = sc; };
    L.redraw = () => { if (body.isConnected && body.querySelector('.lv-set')) again(); };
    const toForm = k => { const h = body.querySelector('#lv-formh'); if (h && h.scrollIntoView) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); const i = body.querySelector('[data-lv="f"][data-k="' + k + '"]'); if (i) setTimeout(() => { try { i.focus(); } catch (x) {} }, 250); };
    // typing a date or a note changes only the line that counts the days — no redraw, so a click on Add is never lost
    const preview = () => {
      const f = st.form, t = T[f.type] || T.CL, el = body.querySelector('.lv-prev'); if (!el) return;
      const to = f.to && f.to >= f.from ? f.to : f.from;
      const toIn = body.querySelector('[data-lv="f"][data-k="to"]'); if (toIn && toIn.value !== to && U.isKey(to)) toIn.value = to;
      const d = U.isKey(f.from) ? L.days({ type: f.type, from: f.from, to, half: f.half && f.type === 'CL' }, '9999-12-31') : { taken: 0, planned: 0 };
      const n = d.taken + d.planned;
      el.innerHTML = '= <b>' + fmtN(n) + ' ' + (n === 1 ? 'day' : 'days') + '</b> of ' + e(t.name) + (t.work ? ' — Saturdays, Sundays and gazetted holidays are not counted' : ' — every calendar day from the first to the last') + (t.group === 'travel' || t.group === 'duty' ? '. Not counted as leave' : '') + '.';
    };
    body.addEventListener('click', ev => {
      const b = ev.target.closest('[data-lv]'); if (!b || !body.querySelector('.lv-set') || !body.contains(b)) return;
      const a = b.dataset.lv;
      if (a === 'year') { st.year = +b.dataset.y; again(); }
      else if (a === 'type') { st.form.type = b.dataset.t; if (st.form.type !== 'CL') st.form.half = false; again(); }
      else if (a === 'newhol') { st.editId = null; const yy = st.year || yearOf(U.today()); st.form = { type: b.dataset.t, from: String(yy) === U.today().slice(0, 4) ? U.today() : yy + '-01-01', to: '', half: false, note: '', title: '' }; again(); toForm('title'); }
      else if (a === 'edit') {
        const x = (peek().list || []).find(y => y.id === b.dataset.id); if (!x) return;
        st.editId = x.id; st.form = { type: T[x.type] ? x.type : 'OTH', from: x.from, to: x.to || x.from, half: !!x.half, note: x.note || '', title: x.title || '' }; again(); toForm('from');
      }
      else if (a === 'cancel') { st.editId = null; st.form = { type: st.form.type, from: '', to: '', half: false, note: '', title: '' }; again(); }
      else if (a === 'save') {
        const f = st.form, x = (peek().list || []).find(y => y.id === st.editId); if (!x) { st.editId = null; again(); return; }
        if (!U.isKey(f.from)) { ED.ui.toast('Choose the date'); return; }
        const t = T[f.type] || T.OTH, to = U.isKey(f.to) && f.to >= f.from ? f.to : f.from;
        commit('Change ' + t.name, () => { Object.assign(x, { type: f.type, from: f.from, to, half: !!(f.half && f.type === 'CL'), title: t.group === 'hol' || t.group === 'travel' ? (f.title || '').trim() : '', note: t.group === 'hol' ? '' : (f.note || '').trim(), updatedAt: Date.now() }); x.edited = Date.now(); if (x.src && !/changed/.test(x.src)) x.src += ' (changed)'; });
        const d = L.days(x, '9999-12-31'); st.editId = null; st.form = { type: f.type, from: '', to: '', half: false, note: '', title: '' }; st.year = yearOf(x.from); again();
        ED.ui.undoToast('Saved: ' + t.name + (x.title ? ' — ' + x.title : '') + ', ' + U.fmtShort(x.from) + (to !== x.from ? ' – ' + U.fmtShort(to) : '') + ' (' + fmtN(d.taken + d.planned) + ' ' + (d.taken + d.planned === 1 ? 'day' : 'days') + ')');
      }
      else if (a === 'add') {
        const f = st.form; if (!U.isKey(f.from)) { ED.ui.toast('Choose the date'); return; }
        const to = U.isKey(f.to) && f.to >= f.from ? f.to : f.from, t = T[f.type];
        const clash = L.on(f.from).find(x => x.type === f.type);
        const x = commit('Add ' + t.name, () => L.add({ type: f.type, from: f.from, to, half: !!(f.half && f.type === 'CL'), title: t.group === 'hol' || t.group === 'travel' ? (f.title || '').trim() : '', note: t.group === 'hol' ? '' : (f.note || '').trim() }));
        const d = L.days(x, '9999-12-31');
        st.form = { type: f.type, from: '', to: '', half: false, note: '', title: '' }; st.year = yearOf(x.from); again();
        ED.ui.undoToast(t.name + (x.title && t.group === 'travel' ? ' to ' + x.title : '') + ' added — ' + fmtN(d.taken + d.planned) + ' ' + (d.taken + d.planned === 1 ? 'day' : 'days') + (clash ? ' (there was already one that day)' : ''));
      } else if (a === 'del') { const x = (peek().list || []).find(y => y.id === b.dataset.id); if (st.editId === b.dataset.id) { st.editId = null; st.form = { type: st.form.type, from: '', to: '', half: false, note: '', title: '' }; } commit('Delete leave', () => L.remove(b.dataset.id)); again(); ED.ui.undoToast('Deleted ' + (x ? (T[x.type] || T.OTH).name : 'entry')); }
      else if (a === 'dopt') { const n = commit('Load DoPT holidays', () => L.loadDopt(+b.dataset.y, { gh: true })); again(); const r = L.lastLoad || {}; ED.ui.undoToast(n ? [r.added ? U.plural(r.added, 'gazetted holiday') + ' added' : '', r.upgraded ? U.plural(r.upgraded, 'provisional holiday') + ' confirmed' : '', r.removed ? U.plural(r.removed, 'provisional holiday') + ' taken out' : ''].filter(Boolean).join(', ') + ' for ' + b.dataset.y : 'They are all in already'); }
      else if (a === 'online') { b.disabled = true; b.textContent = 'Looking…'; L.checkOnline(+b.dataset.y, true).then(found => { again(); ED.ui.toast(found ? 'The official DoPT list for ' + b.dataset.y + ' was found on the diary’s website' : 'No official list for ' + b.dataset.y + ' on the diary’s website yet — the provisional list stays; you can paste the O.M. when it is out'); }); }
      else if (a === 'paste') { st.paste = st.paste && st.paste.open ? Object.assign(st.paste, { open: false }) : { open: true, type: 'GH', text: '', rows: null }; again(); const t0 = body.querySelector('.lv-ptext'); if (t0) t0.focus(); }
      else if (a === 'pclose') { st.paste = null; again(); }
      else if (a === 'ptype') { st.paste.type = b.dataset.t; again(); }
      else if (a === 'pread') { const t0 = body.querySelector('.lv-ptext'); st.paste.text = t0 ? t0.value : st.paste.text; st.paste.rows = L.parseList(st.paste.text, st.year || yearOf(U.today())); again(); }
      else if (a === 'padd') {
        const P = st.paste, y = st.year || yearOf(U.today()), rows = (P.rows || []).filter(r => r[2] !== false && U.isKey(r[0]) && String(r[1]).trim());
        if (!rows.length) { ED.ui.toast('Nothing ticked'); return; }
        const byYear = {}; rows.forEach(r => { const yy = yearOf(r[0]); (byYear[yy] = byYear[yy] || []).push([r[0], String(r[1]).trim()]); });
        let n = 0; const res = { added: 0, upgraded: 0, removed: 0 };
        commit('Paste holidays', () => Object.keys(byYear).forEach(yy => { const ls = { kind: 'pasted', om: 'for ' + yy, gh: P.type === 'GH' ? byYear[yy] : [], rh: P.type === 'RH' ? byYear[yy] : [] }; n += L.loadDopt(+yy, { list: ls, type: P.type }); const r = L.lastLoad || {}; res.added += r.added || 0; res.upgraded += r.upgraded || 0; res.removed += r.removed || 0; }));
        st.paste = null; st.year = y; again();
        ED.ui.undoToast(n ? [res.added ? U.plural(res.added, P.type === 'GH' ? 'gazetted holiday' : 'restricted holiday') + ' put in' : '', res.upgraded ? U.plural(res.upgraded, 'provisional one') + ' confirmed' : '', res.removed ? U.plural(res.removed, 'provisional one') + ' taken out' : ''].filter(Boolean).join(', ') : 'They were all in already');
      }
    });
    body.addEventListener('input', ev => { const t = ev.target; if (t.dataset && t.dataset.lv === 'f' && t.type !== 'checkbox') { st.form[t.dataset.k] = t.value; if (t.dataset.k === 'from' && (!st.form.to || st.form.to < t.value)) st.form.to = t.value; preview(); } });
    body.addEventListener('change', ev => {
      const t = ev.target; if (!t.dataset || !t.dataset.lv || !body.querySelector('.lv-set')) return;
      const a = t.dataset.lv;
      if (a === 'f') { st.form[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.k === 'from' && (!st.form.to || st.form.to < t.value)) st.form.to = t.value; preview(); return; }
      if (a === 'pon' || a === 'pdate' || a === 'pname') { const r = st.paste && st.paste.rows && st.paste.rows[+t.dataset.i]; if (!r) return; if (a === 'pon') r[2] = t.checked; else if (a === 'pdate') r[0] = t.value; else r[1] = t.value; return; }
      if (a === 'ptext') { if (st.paste) st.paste.text = t.value; return; }
      if (a === 'rh') {
        st.rhOpen = true;
        if (t.checked) { const y = yearOf(t.dataset.d), R = L.record(y); const used = R.rh.taken + R.rh.planned; commit('Avail restricted holiday', () => L.availRh(t.dataset.d, t.dataset.t, t.dataset.prov === '1')); again(); ED.ui.undoToast('Restricted holiday availed: ' + t.dataset.t + (used + 1 > R.rh.quota ? ' — that is more than your ' + R.rh.quota + ' for ' + y : ' — ' + (used + 1) + ' of ' + R.rh.quota)); }
        else { const x = (peek().list || []).find(y => y.type === 'RH' && y.from === t.dataset.d); if (x) commit('Remove restricted holiday', () => L.remove(x.id)); again(); }
        return;
      }
      const l = data();
      if (a === 'show') { commit('Leaves: where shown', () => { l.opt.show = Object.assign({}, opt().show, l.opt.show || {}, { [t.dataset.k]: t.checked }); }); again(); ED.app && ED.app.render && ED.app.render(); }
      else if (a === 'rhall') { commit('Leaves: restricted holidays', () => { l.opt.rhAll = t.checked; }); again(); ED.app && ED.app.render && ED.app.render(); }
      else if (a === 'quota') { commit('Leave quota', () => { l.opt.quota = Object.assign({}, l.opt.quota || {}, { [t.dataset.k]: Math.max(0, +t.value || 0) }); }); again(); }
      else if (a === 'open') { const y = st.year || yearOf(U.today()); commit('Opening balance', () => { l.opt.open = Object.assign({}, l.opt.open || {}); l.opt.open[y] = Object.assign({}, l.opt.open[y] || {}, { [t.dataset.k]: Math.max(0, +t.value || 0) }); }); again(); }
    });
  };
  (ED.actions = ED.actions || {})['leaves-open'] = () => { if (ED.settings && ED.settings.open) ED.settings.open('leaves'); };
})();
