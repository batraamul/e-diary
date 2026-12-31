/* E-Diary — Finance → Meters & Usage (1.26.17.39): everything you pay for by how much you use.
   Data: ED.store.data.meters = { list, reads, bills }
     list   { id, name, kind, unit, no (consumer no.), serial, place, provider, load, mf (multiplier), init, initOn, cday (a billing month starts on this day),
              rmode '' | 'flat' | 'slab', rate, slabs, fixed, extra (%), fuel, tank, svcKm, svcOn, remDay, categoryId, accountId, rec, off, notes, order }
     reads  { id, mid, date, v (dial or odometer), reset, vOld, v0, qty, amt, full, missed, place, note, recId, recOwn }
     bills  { id, mid, no, from, to, open, close, units, amt, due, paidOn, note, recId, recOwn }
   Three ways of measuring (KINDS[…][4]):  'dial' the reading keeps climbing · 'veh' an odometer and fuel fills · 'use' the amount bought each time
   How usage is worked out: a reading dated D stands at the START of that day. Between two readings the use is spread evenly over the
   days, so a month's use can be told even when the meter was not read exactly on the first; such figures are marked ≈.
   Cost: the bill's amount for the days a bill covers; for other days the rate set on the meter, else the last bill's ₹ per unit (≈).
   Mileage: from one full tank to the next — km run ÷ all fuel filled after the first of the two. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc, M = ED.model, CH = ED.charts;
  const MT = (ED.meters = {});
  const A = (ED.actions = ED.actions || {}), C = (ED.changes = ED.changes || {});
  const D = () => ED.store.data, FX = () => ED.fx, FN = () => ED.finance;
  const st = () => ED.state.mu || (ED.state.mu = { sel: '', tab: 'over', g: 'month', metric: '', hide: {} });
  const W = () => { const d = D(); if (!d.meters || typeof d.meters !== 'object') d.meters = {}; ['list', 'reads', 'bills'].forEach(k => { if (!Array.isArray(d.meters[k])) d.meters[k] = []; }); return d.meters; };
  const R0 = { list: [], reads: [], bills: [] }, RD = () => { const m = D() && D().meters; return m ? { list: m.list || [], reads: m.reads || [], bills: m.bills || [] } : R0; };   // reading only: nothing is created

  /* id, icon, name, unit, way of measuring, colour */
  const KINDS = [['elec', '⚡', 'Electricity meter', 'units', 'dial'], ['water', '💧', 'Water meter', 'kL', 'dial'], ['gas', '🔥', 'Piped gas meter', 'SCM', 'dial'], ['car', '🚗', 'Car', 'km', 'veh'], ['bike', '🏍️', 'Bike / scooter', 'km', 'veh'],
    ['lpg', '🛢️', 'LPG cylinder', 'cylinder', 'use'], ['gen', '⚙️', 'Generator / inverter (hours)', 'hours', 'dial'], ['dial', '🧭', 'Other meter with a reading', 'units', 'dial'], ['use', '📦', 'Other — amount bought each time (water cans, milk, data packs)', 'units', 'use']];
  const FUEL = { petrol: ['Petrol', 'L'], diesel: ['Diesel', 'L'], cng: ['CNG', 'kg'], ev: ['Electric charging', 'kWh'] };
  const kind = k => KINDS.find(x => x[0] === k) || KINDS[7], mode = m => kind(m.kind)[4], fu = m => (FUEL[m.fuel] || FUEL.petrol), unit = m => mode(m) === 'veh' ? 'km' : m.unit || kind(m.kind)[3];
  MT.KINDS = KINDS;
  const PAL = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)', 'var(--s8)'];
  const has = v => v != null && v !== '' && isFinite(+v), r2 = v => Math.round(v * 100) / 100;
  const nf = [0, 1, 2].map(d => new Intl.NumberFormat('en-IN', { maximumFractionDigits: d }));
  const N = (v, d) => nf[d != null ? d : Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2].format(v), N2 = v => nf[2].format(v);
  const M$ = v => FN().money(Math.abs(v) >= 100 ? Math.round(v) : r2(v));
  const byDate = (a, b) => a.date.localeCompare(b.date) || (+a.v || 0) - (+b.v || 0) || (a.createdAt || 0) - (b.createdAt || 0);

  /* ---------------- the arithmetic (kept for one tick) ---------------- */
  let memo = null; const cache = () => { if (!memo) { memo = new Map(); Promise.resolve().then(() => { memo = null; }); } return memo; };
  const once = (key, f) => { const c = cache(); if (!c.has(key)) c.set(key, f()); return c.get(key); };
  MT.meter = id => RD().list.find(m => m.id === id) || null;
  const readsOf = m => once('r' + m.id, () => RD().reads.filter(r => r.mid === m.id && U.isKey(r.date)).sort(byDate));
  const billsOf = m => once('b' + m.id, () => RD().bills.filter(b => b.mid === m.id && U.isKey(b.from) && U.isKey(b.to)).sort((a, b) => a.from.localeCompare(b.from)));
  /* the points of the dial: the starting value, your readings, and the readings printed on bills when they fit between them; c = use added up so far */
  const points = m => once('p' + m.id, () => {
    const l = readsOf(m).filter(r => has(r.v)).map(r => ({ date: r.date, v: +r.v, r }));
    if (has(m.init) && U.isKey(m.initOn) && !l.some(x => x.date === m.initOn && x.v === +m.init)) l.push({ date: m.initOn, v: +m.init, init: true });
    l.sort((a, b) => a.date.localeCompare(b.date) || (a.init ? -1 : b.init ? 1 : 0) || (a.r && a.r.reset ? 1 : b.r && b.r.reset ? -1 : a.v - b.v));
    billsOf(m).forEach(b => [[b.from, b.open], [b.to, b.close]].forEach(x => {
      if (!has(x[1]) || l.some(p => p.date === x[0])) return; const v = +x[1], i = l.findIndex(p => p.date > x[0]), nx = i < 0 ? null : l[i], pv = i < 0 ? l[l.length - 1] : l[i - 1];
      if ((pv && v < pv.v) || (nx && !(nx.r && nx.r.reset) && v > nx.v)) return; l.splice(i < 0 ? l.length : i, 0, { date: x[0], v, bill: b });
    }));
    const mf = +m.mf > 0 && mode(m) === 'dial' ? +m.mf : 1; let c = 0;
    l.forEach((p, i) => { const q = l[i - 1]; if (q) { const d = p.r && p.r.reset ? Math.max(0, (has(p.r.vOld) ? +p.r.vOld : q.v) - q.v) + Math.max(0, p.v - (has(p.r.v0) ? +p.r.v0 : 0)) : p.v - q.v; p.bad = d < 0; p.use = Math.max(0, d) * mf; p.days = U.diffDays(q.date, p.date); c += p.use; p.prev = q; } p.c = c; });
    return l;
  });
  MT.points = points;
  /* use added up to the start of a day; null outside what is known. [value, exact?] */
  const at = (m, k) => { const l = points(m); if (!l.length || k < l[0].date || k > l[l.length - 1].date) return null; let lo = 0, hi = l.length - 1; while (lo < hi) { const j = (lo + hi + 1) >> 1; if (l[j].date <= k) lo = j; else hi = j - 1; } const p = l[lo], q = l[lo + 1]; if (p.date === k || !q) return [p.c, true]; return [p.c + (q.c - p.c) * U.diffDays(p.date, k) / Math.max(1, U.diffDays(p.date, q.date)), false]; };
  const min = (a, b) => a < b ? a : b, max = (a, b) => a > b ? a : b;
  /* use from the start of day a up to the start of day b: { u, days, exact, full, from, to } or null */
  MT.use = (m, a, b) => {
    if (mode(m) === 'use') { const l = readsOf(m).filter(r => r.date >= a && r.date < b); return l.length ? { u: l.reduce((t, r) => t + (+r.qty || 0), 0), days: Math.max(1, U.diffDays(a, min(b, U.addDays(U.today(), 1)))), exact: true, full: b <= U.today(), from: a, to: b, n: l.length } : null; }
    const l = points(m); if (l.length < 2) return null; const f = max(a, l[0].date), t = min(b, l[l.length - 1].date); if (f >= t) return null; const x = at(m, f), y = at(m, t);
    return { u: y[0] - x[0], days: U.diffDays(f, t), exact: x[1] && y[1], full: f === a && t === b, from: f, to: t };
  };
  /* the slabs: "200:3, 400:4.5, 800:6.5, :8" → [[200, 3], …, [Infinity, 8]] */
  const slabs = s => String(s || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean).map(x => { const y = x.split(':'); return [y[0].trim() === '' ? Infinity : +y[0], +y[1]]; }).filter(x => x[0] > 0 && isFinite(x[1])).sort((a, b) => a[0] - b[0]);
  MT.slabs = slabs;
  const lastRate = m => { const b = billsOf(m).filter(x => +x.amt > 0 && +billUnits(m, x) > 0).pop(); return b ? +b.amt / billUnits(m, b) : null; };
  const billUnits = (m, b) => has(b.units) ? +b.units : has(b.open) && has(b.close) ? Math.max(0, b.close - b.open) * (+m.mf > 0 ? +m.mf : 1) : 0;
  /* the charge for so many units in one billing month (longer periods: the slabs are widened by the number of months) */
  MT.tariff = (m, u, days) => {
    const k = Math.max(1, Math.round((days || 30) / 30.4)); let t = 0;
    if (m.rmode === 'flat' && +m.rate > 0) t = u * m.rate;
    else if (m.rmode === 'slab' && slabs(m.slabs).length) { let lo = 0; const l = slabs(m.slabs); l.forEach((s, i) => { const hi = i === l.length - 1 ? Infinity : s[0] * k; if (u > lo) t += (Math.min(u, hi) - lo) * s[1]; lo = hi; }); }
    else { const r = lastRate(m); return r == null ? null : u * r; }
    return (t + (+m.fixed || 0) * k) * (1 + (+m.extra || 0) / 100);
  };
  const cday = m => mode(m) === 'dial' ? Math.max(1, Math.min(28, +m.cday || 1)) : 1;
  /* the (billing) month a day falls in: its first day */
  const pstart = (m, k) => { const c = U.pad(cday(m)), s = k.slice(0, 8) + c; return s <= k ? s : U.addMonths(s, -1); };
  /* cost from a up to b: { v, est } or null */
  MT.cost = (m, a, b) => {
    if (mode(m) !== 'dial') { const l = readsOf(m).filter(r => r.date >= a && r.date < b && +r.amt > 0); return l.length ? { v: l.reduce((t, r) => t + +r.amt, 0), est: false } : null; }
    let v = 0, est = false, any = false; const free = []; let cur = a;
    billsOf(m).filter(x => +x.amt > 0 && x.to > a && x.from < b && x.to > x.from).forEach(x => { const f = max(max(x.from, a), cur), t = min(x.to, b); if (f >= t) return; if (f > cur) free.push([cur, f]); v += +x.amt * U.diffDays(f, t) / U.diffDays(x.from, x.to); any = true; if (f !== x.from || t !== x.to) est = true; cur = t; });
    if (cur < b) free.push([cur, b]);
    free.forEach(x => { const u = MT.use(m, x[0], x[1]); if (!u) return; let c;
      if (m.rmode && U.diffDays(x[0], x[1]) < 27) { const ps = pstart(m, x[0]), w = MT.use(m, ps, U.addMonths(ps, 1)), t = w && MT.tariff(m, w.u, 30); c = w && w.u > 0 && t != null ? t * u.u / w.u : MT.tariff(m, u.u, 30); }   // a few days of a month: their share of that month's charge
      else c = MT.tariff(m, u.u, U.diffDays(x[0], x[1])); if (c != null) { v += c; any = true; est = true; } });
    return any ? { v, est } : null;
  };
  /* fuel: every fill with its mileage when it closes a stretch between two full tanks */
  MT.fills = m => once('f' + m.id, () => {
    const l = readsOf(m).filter(r => +r.qty > 0).slice().sort((a, b) => a.date.localeCompare(b.date) || (+a.v || 0) - (+b.v || 0)); let base = null, q = 0, amt = 0;
    return l.map(r => { const o = { r, price: +r.amt > 0 ? r.amt / r.qty : null, km: null, mil: null };
      if (r.missed) { base = null; q = 0; amt = 0; }
      if (base != null) { q += +r.qty; amt += +r.amt || 0; }
      if (r.full !== false && has(r.v)) { if (base != null && +r.v > base) { o.km = r.v - base; o.fuel = q; o.mil = o.km / q; o.perKm = amt > 0 ? amt / o.km : null; } base = +r.v; q = 0; amt = 0; }
      return o; });
  });
  MT.mileage = (m, a, b) => { const l = MT.fills(m).filter(x => x.mil && (!a || (x.r.date >= a && x.r.date < b))); if (!l.length) return null; const km = l.reduce((t, x) => t + x.km, 0), f = l.reduce((t, x) => t + x.fuel, 0), c = l.filter(x => x.perKm); return { mil: km / f, km, fuel: f, best: Math.max(...l.map(x => x.mil)), worst: Math.min(...l.map(x => x.mil)), last: l[l.length - 1].mil, n: l.length, perKm: c.length ? c.reduce((t, x) => t + x.perKm * x.km, 0) / c.reduce((t, x) => t + x.km, 0) : null }; };
  const now = m => { const l = points(m); return l.length ? l[l.length - 1] : null; };
  /* the pace of the last weeks (per day), for "about how much by the end of the month" */
  const pace = m => { const l = points(m); if (l.length < 2) return null; const z = l[l.length - 1]; let i = l.length - 2; while (i > 0 && U.diffDays(l[i].date, z.date) < 14) i--; const d = U.diffDays(l[i].date, z.date); return d > 0 ? (z.c - l[i].c) / d : null; };
  MT.forecast = (m, a, b) => { const u = MT.use(m, a, b), p = pace(m); if (!u || p == null || u.from !== a || u.to >= b || a > U.today()) return null; return u.u + p * U.diffDays(u.to, b); };
  const active = () => RD().list.filter(m => !m.off).sort((a, b) => (a.order || 0) - (b.order || 0) || (a.createdAt || 0) - (b.createdAt || 0));
  const col = m => PAL[Math.max(0, RD().list.findIndex(x => x.id === m.id)) % 8];

  /* ---------------- the chart: buckets of a day, week, month or year ---------------- */
  const METRICS = { dial: [['use', 'Use'], ['day', 'Per day'], ['cost', 'Cost']], veh: [['use', 'Km run'], ['fuel', 'Fuel'], ['cost', 'Fuel cost'], ['mil', 'Mileage'], ['price', 'Fuel price']], use: [['use', 'Bought'], ['cost', 'Cost']] };
  const buckets = (m, g, a) => {
    const out = [], c = m ? cday(m) : 1, ps = k => m ? pstart(m, k) : U.firstOfMonth(k);
    if (g === 'day') { const s = ps(a), z = U.addMonths(s, 1); for (let k = s; k < z; k = U.addDays(k, 1)) out.push([k, U.addDays(k, 1), String(+k.slice(8)), U.fmtLong(k)]); }
    else if (g === 'week') { const z = U.startOfWeek(a, D().settings.weekStart || 0); for (let i = 25; i >= 0; i--) { const k = U.addDays(z, -7 * i); out.push([k, U.addDays(k, 7), U.fmtDM(k), 'Week ' + U.fmtDM(k) + ' – ' + U.fmtShort(U.addDays(k, 6))]); } }
    else if (g === 'month') { const z = ps(a); for (let i = 11; i >= 0; i--) { const k = U.addMonths(z, -i); out.push([k, U.addMonths(k, 1), U.MON[+k.slice(5, 7) - 1], U.fmtMonthYear(k) + (c > 1 ? ' (from ' + U.fmtDM(k) + ')' : '')]); } }
    else { const y = +a.slice(0, 4), l = m ? firstDay(m) : null, y0 = Math.max(y - 9, Math.min(l ? +l.slice(0, 4) : y, y - 3)); for (let i = y0; i <= y; i++) out.push([i + '-01-01', (i + 1) + '-01-01', String(i), String(i)]); }
    return out;
  };
  const firstDay = m => { const l = points(m), r = readsOf(m)[0]; return l.length ? l[0].date : r ? r.date : null; };
  const val = (m, met, a, b) => {
    if (met === 'cost') return MT.cost(m, a, b);
    if (met === 'fuel') { const l = readsOf(m).filter(r => r.date >= a && r.date < b && +r.qty > 0); return l.length ? { v: l.reduce((t, r) => t + +r.qty, 0) } : null; }
    const u = MT.use(m, a, b); return u ? { v: met === 'day' ? u.u / Math.max(1, u.days) : u.u, est: !u.exact, part: !u.full, days: u.days } : null;
  };
  const uname = (m, met) => met === 'cost' ? '' : met === 'fuel' ? fu(m)[1] : unit(m) + (met === 'day' ? ' a day' : '');
  const show = (m, met, v) => met === 'cost' ? M$(v) : N(v) + ' ' + uname(m, met);
  const chart = m => {
    const s = st(), md = mode(m), ms = METRICS[md], met = ms.some(x => x[0] === s.metric) ? s.metric : 'use', g = s.g, a = s.a || U.today(), ln = met === 'mil' || met === 'price';
    const tools = '<div class="mu-ct">' + FX().seg('mu-metric', met, ms, 'What to show') + (ln ? '' : FX().seg('mu-g', g, [['day', 'Days'], ['week', 'Weeks'], ['month', 'Months'], ['year', 'Years']], 'Group by')) + '</div>';
    if (ln) {
      const l = MT.fills(m).filter(x => met === 'mil' ? x.mil : x.price).slice(-40), av = l.length ? (met === 'mil' ? MT.mileage(m).mil : l.reduce((t, x) => t + x.price, 0) / l.length) : 0, u = met === 'mil' ? ' km/' + fu(m)[1] : '';
      return '<section class="mu-chart">' + tools + (l.length < 2 ? '<p class="hint">' + (met === 'mil' ? 'Mileage needs at least three fills to the brim (two stretches from full tank to full tank).' : 'Add at least two fills with their amount.') + '</p>' :
        CH.lines({ title: met === 'mil' ? 'Mileage of each full tank' : 'Price of ' + fu(m)[0].toLowerCase() + ' per ' + fu(m)[1], labels: l.map(x => U.fmtDM(x.r.date)), long: l.map(x => U.fmtLong(x.r.date) + (x.km ? ' · ' + N(x.km) + ' km on ' + N2(x.fuel) + ' ' + fu(m)[1] : '')), maxLabels: 7, fmt: v => N(v), tipFmt: v => met === 'mil' ? N(v, 1) + u : FN().money(r2(v)),
          series: [{ name: met === 'mil' ? 'Mileage' : 'Price', color: col(m), points: l.map(x => met === 'mil' ? x.mil : x.price) }, { name: 'Average', color: 'var(--ink-3)', dash: true, endLabel: false, points: l.map(() => av) }], legend: CH.legend([{ kind: 'line', color: col(m), label: met === 'mil' ? 'Mileage' : 'Price' }, { kind: 'line', color: 'var(--ink-3)', label: 'Average ' + (met === 'mil' ? N(av, 1) + u : FN().money(r2(av))) }]) })) + '</section>';
    }
    const bs = buckets(m, g, a), cmp = !!s.cmp && g !== 'year', yb = k => U.addMonths(k, -12), data = bs.map(b => ({ b, x: val(m, met, b[0], b[1]), y: cmp ? val(m, met, g === 'week' ? U.addDays(b[0], -364) : yb(b[0]), g === 'week' ? U.addDays(b[1], -364) : g === 'day' ? U.addDays(yb(b[0]), 1) : yb(b[1])) : null }));
    const vals = data.filter(d => d.x), avg = vals.length ? vals.reduce((t, d) => t + d.x.v, 0) / vals.length : 0, title = ms.find(x => x[0] === met)[1] + (g === 'day' ? ' each day' : g === 'week' ? ' each week' : g === 'month' ? ' each month' : ' each year'), last = bs[bs.length - 1];
    const range = g === 'day' ? (cday(m) > 1 ? U.fmtDM(bs[0][0]) + ' – ' + U.fmtShort(bs[bs.length - 1][0]) : U.fmtMonthYear(bs[0][0])) : g === 'year' ? bs[0][2] + ' – ' + last[2] : U.fmtMonthYear(bs[0][0]) + ' – ' + U.fmtMonthYear(U.addDays(last[1], -1));
    const nav = '<div class="mu-nav">' + (s.back ? '<button type="button" class="btn small" data-act="mu-back">' + ED.icon('arrowL') + 'Back</button>' : '') + '<button type="button" class="icon-btn sm" data-act="mu-shift" data-dir="-1" aria-label="Earlier">' + ED.icon('chevL') + '</button><b>' + e(range) + '</b><button type="button" class="icon-btn sm" data-act="mu-shift" data-dir="1" aria-label="Later"' + (last[1] > U.today() ? ' disabled' : '') + '>' + ED.icon('chevR') + '</button>' +
      (g !== 'year' ? '<label class="mu-cmp"><input type="checkbox" data-change="mu-cmp"' + (cmp ? ' checked' : '') + '> Same time last year</label>' : '') + '</div>';
    const pctOf = d => d.x && d.y && d.y.v > 0 ? Math.round((d.x.v / d.y.v - 1) * 100) : null;
    const tip = d => (d.x ? (d.x.est ? '≈ ' : '') + show(m, met, d.x.v) + (met !== 'cost' && met !== 'fuel' && d.x.part ? ' (part of it known)' : '') : 'nothing noted') + (d.y ? ' · last year ' + show(m, met, d.y.v) + (pctOf(d) != null ? ' (' + (pctOf(d) > 0 ? '+' : '') + pctOf(d) + '%)' : '') : '');
    return '<section class="mu-chart">' + tools + nav + bars({ title, color: col(m), avg: vals.length > 1 ? avg : null, avgL: 'average ' + show(m, met, avg), fmt: v => met === 'cost' ? (FN().symbol() + CH.compact(v)).replace(/\s/g, '') : CH.compact(v), cmp, drill: g === 'month' || g === 'year' || g === 'week',
      data: data.map(d => ({ label: d.b[2], long: d.b[3], k: d.b[0], v: d.x ? d.x.v : null, y: d.y ? d.y.v : null, part: d.x && d.x.part, cur: U.today() >= d.b[0] && U.today() < d.b[1], tip: tip(d) })),
      table: CH.table([g === 'day' ? 'Day' : g === 'week' ? 'Week from' : g === 'month' ? 'Month' : 'Year', title].concat(cmp ? ['Last year'] : []), data.map(d => [d.b[3], d.x ? (d.x.est ? '≈ ' : '') + show(m, met, d.x.v) : '—'].concat(cmp ? [d.y ? show(m, met, d.y.v) : '—'] : []))) }) +
      '<p class="hint">' + (g === 'day' ? 'Between two readings the use is spread evenly over the days, so note readings often for a true day-by-day picture.' : 'Click a bar to open it.') + '</p></section>';
  };
  /* one or two columns a bucket, an average line, bars that open */
  const topOf = v => { if (!(v > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 1.5 ? 1.5 : f <= 2 ? 2 : f <= 3 ? 3 : f <= 4 ? 4 : f <= 6 ? 6 : f <= 8 ? 8 : 10) * p; };
  const bars = o => {
    const d = o.data, Wd = CH.wide({}), H = 240, L = 48, Rr = 10, T = 18, B = 28, top = topOf(Math.max(0, ...d.map(x => Math.max(x.v || 0, x.y || 0)))), band = (Wd - L - Rr) / d.length, bw = Math.max(3, Math.min(26, band * (o.cmp ? 0.36 : 0.62))), y = v => T + (H - T - B) * (1 - v / top);
    const bar = (x, v, cls, w) => { const h = y(0) - y(v); if (h <= 0.4) return ''; const r = Math.min(4, h, w / 2); return '<path class="' + cls + '" d="M' + x + ' ' + y(0) + 'V' + (y(v) + r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'V' + y(0) + 'Z"/>'; };
    let g = ''; [0, top / 2, top].forEach(t => { g += '<line class="grid" x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + y(t) + '" y2="' + y(t) + '"/><text class="tick" x="' + (L - 6) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + e(o.fmt(t)) + '</text>'; });
    const every = Math.max(1, Math.ceil(d.length / CH.labs(12)));
    d.forEach((x, i) => { const cx = L + band * i + band / 2, two = o.cmp;
      g += '<g class="col mu-b' + (x.cur ? ' now' : '') + (x.part ? ' part' : '') + '"' + (o.drill && x.v != null ? ' data-act="mu-drill" data-k="' + x.k + '" role="button"' : ' role="img"') + ' tabindex="0" aria-label="' + e(x.long + ': ' + x.tip) + '" data-tip="' + e(x.tip) + '" data-tipl="' + e(x.long) + '"><rect class="hit" x="' + (L + band * i) + '" y="' + T + '" width="' + band + '" height="' + (H - T - B) + '"/>' +
        (two && x.y ? bar(cx - bw - 1, x.y, 'mu-y', bw) : '') + (x.v ? bar(two ? cx + 1 : cx - bw / 2, x.v, 'mu-v', bw) : '') + (i % every === 0 ? '<text class="xl" x="' + cx + '" y="' + (H - 9) + '" text-anchor="middle">' + e(x.label) + '</text>' : '') + '</g>'; });
    g += '<line class="axis" x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + y(0) + '" y2="' + y(0) + '"/>'; if (o.avg != null) g += '<line class="mu-avg" x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + y(o.avg) + '" y2="' + y(o.avg) + '"/>';
    return CH.figure({ title: o.title, table: o.table, legend: '<span class="legend">' + (o.cmp ? '<i class="lg-g" style="--c:' + o.color + '"></i>This year <i class="lg-g mu-ly"></i>Last year ' : '') + (o.avg != null ? '<i class="lg-line mu-al"></i>' + e(o.avgL) : '') + '</span>' }, '<svg viewBox="0 0 ' + Wd + ' ' + H + '" class="wk-chart mu-svg" style="--mc:' + o.color + '" role="group" aria-label="' + e(o.title) + '">' + g + '</svg>');
  };
  /* all meters: the money of 12 months, stacked; the names switch a meter off and on, a column chooses the month */
  const stack = (list, pick) => {
    const s = st(), a = s.aa || U.firstOfMonth(U.today()), ks = Array.from({ length: 12 }, (_, i) => U.addMonths(a, i - 11)), on = list.filter(m => !s.hide[m.id]);
    const cs = ks.map(k => on.map(m => { const c = MT.cost(m, k, U.addMonths(k, 1)); return c ? c.v : 0; })), sums = cs.map(x => x.reduce((t, v) => t + v, 0)), Wd = CH.wide({}), H = 240, L = 48, Rr = 10, T = 18, B = 28, top = topOf(Math.max(0, ...sums)), band = (Wd - L - Rr) / 12, bw = Math.min(28, band * 0.72), lb = Math.ceil(12 / CH.labs(12)), y = v => T + (H - T - B) * (1 - v / top);
    let g = ''; [0, top / 2, top].forEach(t => { g += '<line class="grid" x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + y(t) + '" y2="' + y(t) + '"/><text class="tick" x="' + (L - 6) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + e((FN().symbol() + CH.compact(t)).replace(/\s/g, '')) + '</text>'; });
    ks.forEach((k, i) => { let b = 0; const x = L + band * i + (band - bw) / 2, tip = M$(sums[i]) + (sums[i] ? ' = ' + on.map((m, j) => cs[i][j] ? m.name + ' ' + M$(cs[i][j]) : '').filter(Boolean).join(' + ') : '');
      g += '<g class="col mu-b' + (k === pick ? ' sel' : '') + '" data-act="mu-month" data-k="' + k + '" role="button" tabindex="0" aria-label="' + e(U.fmtMonthYear(k) + ': ' + tip) + '" data-tip="' + e(tip) + '" data-tipl="' + e(U.fmtMonthYear(k)) + '"><rect class="hit" x="' + (L + band * i) + '" y="' + T + '" width="' + band + '" height="' + (H - T - B) + '"/>' +
        on.map((m, j) => { const v = cs[i][j]; if (!v) return ''; const y1 = y(b), y0 = y(b + v); b += v; return '<rect x="' + x + '" y="' + y0 + '" width="' + bw + '" height="' + Math.max(1, y1 - y0 - 1.5) + '" rx="2" style="fill:' + col(m) + '"/>'; }).join('') + ((11 - i) % lb === 0 ? '<text class="xl" x="' + (x + bw / 2) + '" y="' + (H - 9) + '" text-anchor="middle">' + U.MON[+k.slice(5, 7) - 1] + '</text>' : '') + '</g>'; });
    g += '<line class="axis" x1="' + L + '" x2="' + (Wd - Rr) + '" y1="' + y(0) + '" y2="' + y(0) + '"/>';
    return '<div class="mu-nav"><button type="button" class="icon-btn sm" data-act="mu-ashift" data-dir="-1" aria-label="Earlier">' + ED.icon('chevL') + '</button><b>' + e(U.fmtMonthYear(ks[0]) + ' – ' + U.fmtMonthYear(ks[11])) + '</b><button type="button" class="icon-btn sm" data-act="mu-ashift" data-dir="1" aria-label="Later"' + (a >= U.firstOfMonth(U.today()) ? ' disabled' : '') + '>' + ED.icon('chevR') + '</button></div>' +
      '<div class="mu-keys" role="group" aria-label="Meters shown">' + list.map(m => '<button type="button" data-act="mu-hide" data-id="' + e(m.id) + '" aria-pressed="' + !s.hide[m.id] + '" style="--c:' + col(m) + '"><i></i>' + e(m.name) + '</button>').join('') + '</div>' +
      CH.figure({ title: 'Cost of use, month by month', table: CH.table(['Month'].concat(on.map(m => m.name), ['Total']), ks.map((k, i) => [U.fmtMonthYear(k)].concat(cs[i].map(v => v ? M$(v) : '—'), [M$(sums[i])]))) }, '<svg viewBox="0 0 ' + Wd + ' ' + H + '" class="wk-chart mu-svg" role="group" aria-label="Cost of use, month by month">' + g + '</svg>');
  };

  /* ---------------- left page: the meters ---------------- */
  const daysAgo = k => { const n = U.diffDays(k, U.today()); return n <= 0 ? n === 0 ? 'today' : 'on ' + U.fmtDM(k) : n === 1 ? 'yesterday' : n + ' days ago'; };
  const mini = m => { const z = pstart(m, U.today()), v = Array.from({ length: 6 }, (_, i) => { const k = U.addMonths(z, i - 5), u = MT.use(m, k, U.addMonths(k, 1)); return u ? u.u : 0; }), t = Math.max(...v); return t > 0 ? '<span class="mu-mini" aria-hidden="true">' + v.map((x, i) => '<i class="' + (i === 5 ? 'now' : '') + '" style="height:' + Math.max(x ? 8 : 3, Math.round(x / t * 100)) + '%"></i>').join('') + '</span>' : ''; };
  const chg = (a, b, less) => { if (!(b > 0) || !(a >= 0)) return ''; const p = Math.round((a / b - 1) * 100); return '<span class="mu-chg ' + (Math.abs(p) < 3 ? '' : (p > 0) === (less !== false) ? 'up' : 'down') + '">' + (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + Math.abs(p) + '%</span>'; };
  const addLabel = m => mode(m) === 'veh' ? 'Fuel fill' : mode(m) === 'use' ? 'Add' : 'Reading';
  const card = m => {
    const md = mode(m), z = now(m), ps = pstart(m, U.today()), nx = U.addMonths(ps, 1), u = MT.use(m, ps, nx), c = MT.cost(m, ps, nx), p0 = U.addMonths(ps, -1), lu = MT.use(m, p0, ps), l = readsOf(m), mil = md === 'veh' ? MT.mileage(m) : null, due = billsOf(m).filter(b => b.due && !b.paidOn && +b.amt > 0)[0];
    const fact = (k, v, x) => '<span class="mu-f"><i>' + k + '</i><b class="num">' + v + '</b>' + (x || '') + '</span>', lp = md === 'use' && l.length ? l[l.length - 1] : null;
    return '<article class="mu-card' + (st().sel === m.id ? ' sel' : '') + '" style="--c:' + col(m) + '"><button type="button" class="mu-open" data-act="mu-sel" data-id="' + e(m.id) + '" aria-pressed="' + (st().sel === m.id) + '"><span class="mu-ic" aria-hidden="true">' + kind(m.kind)[1] + '</span><span class="mu-nm"><b>' + e(m.name) + '</b><span class="hint">' + e([m.place, m.no ? 'No. ' + m.no : '', md === 'veh' ? fu(m)[0] : ''].filter(Boolean).join(' · ') || kind(m.kind)[2].split(' — ')[0]) + '</span></span>' + mini(m) + '</button>' +
      '<div class="mu-fs">' + (md === 'use' ? fact('Last bought', lp ? N2(+lp.qty) + ' ' + e(unit(m)) : '—', lp ? '<em>' + e(daysAgo(lp.date)) + '</em>' : '') : fact(md === 'veh' ? 'Odometer' : 'Reading now', z ? N2(z.v) : '—', z ? '<em>' + e(daysAgo(z.date)) + '</em>' : '')) +
      fact(cday(m) > 1 ? 'Since ' + U.fmtDM(ps) : 'This month', u ? (u.exact ? '' : '≈ ') + N(u.u) + ' ' + e(unit(m)) : '—', lu ? '<em>last month ' + N(lu.u) + '</em>' : '') +
      (md === 'veh' ? fact('Mileage', mil ? N(mil.mil, 1) + ' km/' + fu(m)[1] : '—', mil && mil.perKm ? '<em>' + FN().money(r2(mil.perKm)) + ' a km</em>' : '<em>needs 2 full tanks</em>') : fact('Cost', c ? (c.est ? '≈ ' : '') + M$(c.v) : '—', c ? '<em>this month</em>' : md === 'dial' ? '<em>add a bill or rate</em>' : '')) + '</div>' +
      (due ? '<p class="mu-due">Bill ' + M$(+due.amt) + ' due ' + e(U.fmtDM(due.due)) + ' <button type="button" class="link-btn" data-act="mu-pay" data-id="' + e(due.id) + '">Mark as paid</button></p>' : '') + (svc(m) ? '<p class="mu-due">🔧 ' + e(svc(m)) + '</p>' : '') +
      '<div class="mu-bt"><button type="button" class="btn small" data-act="mu-add" data-id="' + e(m.id) + '">' + ED.icon('plus') + addLabel(m) + '</button>' + (md === 'dial' ? '<button type="button" class="btn small ghost" data-act="mu-bill" data-mid="' + e(m.id) + '">' + ED.icon('receipt') + 'Bill</button>' : md === 'veh' ? '<button type="button" class="btn small ghost" data-act="mu-odo" data-id="' + e(m.id) + '">Km reading</button>' : '') +
      '<span class="grow"></span><button type="button" class="icon-btn sm" data-act="mu-edit" data-id="' + e(m.id) + '" aria-label="Details of ' + e(m.name) + '" title="Details">' + ED.icon('pencil') + '</button></div></article>';
  };
  const svc = m => { if (mode(m) !== 'veh') return ''; const z = now(m), p = pace(m), out = []; if (+m.svcKm > 0 && z) { const d = m.svcKm - z.v; if (d <= 1000) out.push(d <= 0 ? 'Service due — ' + N(-d) + ' km over' : 'Service in ' + N(d) + ' km' + (p > 0 ? ', about ' + U.fmtDM(U.addDays(z.date, Math.round(d / p))) : '')); } if (!out.length && U.isKey(m.svcOn) && U.diffDays(U.today(), m.svcOn) <= 15) out.push('Service ' + (m.svcOn < U.today() ? 'was due ' : 'due ') + U.fmtDM(m.svcOn)); return out[0] || ''; };
  const left = () => {
    const l = active(), off = RD().list.filter(m => m.off), a = U.firstOfMonth(U.today()), b = U.addMonths(a, 1), s = st();
    const tools = '<button type="button" class="btn small' + (l.length ? '' : ' primary') + '" data-act="mu-edit">' + ED.icon('plus') + 'Add meter</button>' + (l.some(m => mode(m) !== 'use') ? '<button type="button" class="btn small primary" data-act="mu-all">' + ED.icon('pencil') + 'Note readings</button>' : '') + (RD().list.length ? '<button type="button" class="icon-btn" data-act="mu-more" aria-label="More" title="More">' + ED.icon('more') + '</button>' : '');
    if (!RD().list.length) return FX().page('mt', 'Meters &amp; Usage', '', '<p class="mu-intro">Track everything you pay for by use. Add a meter with today’s reading; after the next reading you will see the units, the cost and the graphs.</p><div class="mu-start">' + KINDS.map(k => '<button type="button" data-act="mu-edit" data-kind="' + k[0] + '"><span aria-hidden="true">' + k[1] + '</span><b>' + e(k[2].split(' — ')[0].replace(' (hours)', '')) + '</b></button>').join('') + '</div>', 'mu-l');
    const cost = (x, y) => l.reduce((t, m) => { const c = MT.cost(m, x, y); if (c) { t.v += c.v; t.est = t.est || c.est; } return t; }, { v: 0, est: false }), c1 = cost(a, b), c0 = cost(U.addMonths(a, -1), a);
    const all = '<button type="button" class="mu-total' + (!s.sel ? ' sel' : '') + '" data-act="mu-sel" data-id="" aria-pressed="' + !s.sel + '"><span><b>All meters</b><span class="hint">' + e(U.fmtMonthYear(a)) + ' so far</span></span><b class="num mu-tv">' + (c1.est ? '≈ ' : '') + M$(c1.v) + '</b><span class="hint">last month ' + M$(c0.v) + '</span></button>';
    return FX().page('mt', 'Meters &amp; Usage', tools, all + '<div class="mu-cards">' + l.map(card).join('') + '</div>' + (off.length ? '<details class="mu-off"><summary>No longer used (' + off.length + ')</summary><div class="mu-cards">' + off.map(card).join('') + '</div></details>' : ''), 'mu-l');
  };

  /* ---------------- right page ---------------- */
  /* a reading at the start of a day, for the month table: the noted value or the one worked out between two readings */
  const dialAt = (m, k) => { const l = points(m), p = l.filter(x => x.date <= k).pop(); if (!p) return null; if (p.date === k) return N2(p.v); const q = l.find(x => x.date > k), x = at(m, k); if (!x || !q) return null; const mf = +m.mf > 0 && mode(m) === 'dial' ? +m.mf : 1; return q.r && q.r.reset ? null : '≈ ' + N(p.v + (x[0] - p.c) / mf, 0); };
  const period = m => {
    const s = st(), ps = s.p && U.isKey(s.p) ? pstart(m, s.p) : pstart(m, U.today()), nx = U.addMonths(ps, 1), md = mode(m), u = MT.use(m, ps, nx), c = MT.cost(m, ps, nx), lu = MT.use(m, U.addMonths(ps, -1), ps), ly = MT.use(m, U.addMonths(ps, -12), U.addMonths(ps, -11)), fc = md !== 'use' ? MT.forecast(m, ps, nx) : null, running = nx > U.today();
    const nav = '<div class="mu-nav mu-pn"><button type="button" class="icon-btn sm" data-act="mu-p" data-k="' + U.addMonths(ps, -1) + '" aria-label="Month before">' + ED.icon('chevL') + '</button><b>' + e(U.fmtMonthYear(ps)) + '</b><button type="button" class="icon-btn sm" data-act="mu-p" data-k="' + nx + '" aria-label="Month after"' + (running ? ' disabled' : '') + '>' + ED.icon('chevR') + '</button><span class="hint">' + e(U.fmtDM(ps) + ' – ' + U.fmtDM(U.addDays(nx, -1))) + '</span></div>';
    if (!u && !c) return '<section class="mu-per">' + nav + '<p class="hint">Nothing noted for this month.' + (md === 'dial' && points(m).length === 1 ? ' The first figure appears after your next reading.' : '') + '</p></section>';
    const z = now(m), from = md === 'use' ? null : dialAt(m, u ? u.from : ps), to = md === 'use' ? null : dialAt(m, u ? u.to : ps), T = FX().tile, t = [];
    const rd = md !== 'use' && u ? '<div class="mu-line"><div><span class="hint">Start · ' + e(U.fmtDM(u.from)) + '</span><b class="num">' + (from || '—') + '</b></div><span class="mu-arr"><b class="num">' + (u.exact ? '+ ' : '≈ + ') + N(u.u) + ' ' + e(unit(m)) + '</b><i></i></span><div><span class="hint">' + (u.to < nx ? 'Now · ' : 'End · ') + e(U.fmtDM(u.to)) + '</span><b class="num">' + (to || '—') + '</b></div></div>' : '';
    if (md === 'use') t.push(T('Bought', N2(u ? u.u : 0) + ' <small>' + e(unit(m)) + '</small>', u ? U.plural(u.n, 'time') : ''));
    else t.push(T('Per day', u ? N(u.u / Math.max(1, u.days)) + ' <small>' + e(unit(m)) + '</small>' : '—', u ? 'over ' + U.plural(u.days, 'day') : ''));
    t.push(T(md === 'veh' ? 'Fuel cost' : 'Cost', c ? (c.est ? '≈ ' : '') + M$(c.v) : '—', c ? (c.est ? 'worked out' : md === 'dial' ? 'from the bill' : 'as noted') : md === 'dial' ? 'add a bill or a rate' : ''));
    if (md === 'veh') { const f = val(m, 'fuel', ps, nx), mi = MT.mileage(m, ps, nx); t.push(T('Fuel', f ? N2(f.v) + ' <small>' + fu(m)[1] + '</small>' : '—', mi ? 'mileage ' + N(mi.mil, 1) + ' km/' + fu(m)[1] : '')); }
    if (lu) t.push(T('Month before', N(lu.u) + ' <small>' + e(unit(m)) + '</small>', u && (u.full || md === 'use') && lu.full ? chg(u.u, lu.u) : ly ? 'last year ' + N(ly.u) : ''));
    if (fc != null && running) { const cc = md === 'dial' ? MT.tariff(m, fc, 30) : null; t.push(T('Likely by ' + U.fmtDM(U.addDays(nx, -1)), '≈ ' + N(fc, 0) + ' <small>' + e(unit(m)) + '</small>', cc != null ? 'about ' + M$(cc) : 'at the present pace')); }
    return '<section class="mu-per">' + nav + rd + '<div class="tiles mu-tiles">' + t.join('') + '</div></section>';
  };
  const insights = m => {
    const md = mode(m), out = [], ps = pstart(m, U.today()), ms = Array.from({ length: 13 }, (_, i) => { const k = U.addMonths(ps, -i); return [k, MT.use(m, k, U.addMonths(k, 1))]; }), full = ms.slice(1).filter(x => x[1] && (x[1].full || md === 'use')), z = now(m), l = points(m);
    if (md !== 'use' && l.length > 1) { const f = l[0]; out.push('<b>' + N(z.c) + ' ' + e(unit(m)) + '</b> in all since ' + e(U.fmtShort(f.date)) + ' (reading ' + N2(f.v) + ' → ' + N2(z.v) + '), about ' + N(z.c / Math.max(1, U.diffDays(f.date, z.date))) + ' a day.'); }
    if (full.length > 1) { const s = full.slice().sort((a, b) => b[1].u - a[1].u), h = s[0], w = s[s.length - 1], av = full.reduce((t, x) => t + x[1].u, 0) / full.length; if (h[1].u > w[1].u) out.push('Highest month: <b>' + e(U.fmtMonthYear(h[0])) + '</b> (' + N(h[1].u) + '); lowest: ' + e(U.fmtMonthYear(w[0])) + ' (' + N(w[1].u) + '); average ' + N(av) + ' ' + e(unit(m)) + '.'); }
    if (md === 'dial') {
      const hot = l.filter(p => p.use > 0 && p.days > 0), av = z && hot.length ? z.c / Math.max(1, U.diffDays(l[0].date, z.date)) : 0, x = hot.length > 2 ? hot.slice(-12).sort((a, b) => b.use / b.days - a.use / a.days)[0] : null;
      if (x && x.use / x.days > av * 1.3) out.push('Use was highest between ' + e(U.fmtDM(x.prev.date)) + ' and ' + e(U.fmtDM(x.date)) + ': ' + N(x.use / x.days) + ' a day against the usual ' + N(av) + '.');
      billsOf(m).slice(-1).forEach(b => { const my = MT.use(m, b.from, b.to), bu = billUnits(m, b); if (my && my.full && bu > 0 && !points(m).some(p => p.bill === b)) { const d = bu - my.u; out.push(Math.abs(d) > Math.max(2, bu * .05) ? '⚠️ The last bill has <b>' + N(bu) + '</b> ' + e(unit(m)) + '; your readings give ≈ ' + N(my.u) + ' — ' + N(Math.abs(d)) + (d > 0 ? ' more' : ' less') + ' on the bill. Check the readings printed on it.' : 'The last bill (' + N(bu) + ' ' + e(unit(m)) + ') agrees with your readings.'); } });
      if (m.rmode === 'slab') { const fc = MT.forecast(m, ps, U.addMonths(ps, 1)), u = ms[0][1]; if (u) { const s = slabs(m.slabs).find(x => u.u < x[0]); if (s && isFinite(s[0])) out.push(N(s[0] - u.u) + ' ' + e(unit(m)) + ' left before the next rate slab (' + N(s[0]) + ')' + (fc > s[0] ? ' — at this pace you will cross it this month.' : '.')); } }
    }
    if (md === 'veh') { const a = MT.mileage(m); if (a) { out.push('Mileage: average <b>' + N(a.mil, 1) + ' km/' + fu(m)[1] + '</b>, last ' + N(a.last, 1) + ', best ' + N(a.best, 1) + (a.perKm ? '; fuel costs ' + FN().money(r2(a.perKm)) + ' a km' : '') + '.'); if (a.n > 3 && a.last < a.mil * .85) out.push('⚠️ The last tank gave ' + Math.round((1 - a.last / a.mil) * 100) + '% less than usual — tyre pressure, traffic or a service may be the reason.'); if (+m.tank > 0) out.push('A full tank (' + N(+m.tank) + ' ' + fu(m)[1] + ') takes you about ' + N(a.mil * m.tank, 0) + ' km.'); } if (svc(m)) out.push('🔧 ' + e(svc(m)) + '.'); }
    if (md === 'use') { const r = readsOf(m); if (r.length > 1) { const q = r.slice(0, -1).reduce((t, x) => t + (+x.qty || 0), 0), d = U.diffDays(r[0].date, r[r.length - 1].date); if (q > 0 && d > 0) { const one = d / q, la = r[r.length - 1]; out.push('One ' + e(unit(m)) + ' lasts about <b>' + N(one, 1) + ' days</b>; the last one should finish around ' + e(U.fmtShort(U.addDays(la.date, Math.round(one * (+la.qty || 1))))) + '.'); } } }
    return out.length ? '<section class="mu-ins"><h3 class="gh">What it shows</h3><ul>' + out.map(x => '<li>' + x + '</li>').join('') + '</ul></section>' : '';
  };
  const months = m => {
    const md = mode(m), z = pstart(m, U.today()), f = firstDay(m); if (!f) return ''; const rows = [], lim = st().allm ? 240 : 12; let k = z, n = 0, more = false;
    while (U.addMonths(k, 1) > f) { if (n++ >= lim) { more = true; break; } const nx = U.addMonths(k, 1), u = MT.use(m, k, nx), c = MT.cost(m, k, nx), mi = md === 'veh' ? MT.mileage(m, k, nx) : null, fl = md === 'veh' ? val(m, 'fuel', k, nx) : null;
      rows.push('<tr><th><button type="button" class="link-btn" data-act="mu-p" data-k="' + k + '">' + e(U.MON[+k.slice(5, 7) - 1] + ' ' + k.slice(0, 4)) + '</button><span class="hint">' + e(U.fmtDM(k) + ' – ' + U.fmtDM(U.addDays(nx, -1))) + '</span></th>' + (md === 'use' ? '' : '<td class="num">' + (u && dialAt(m, u.from) || '—') + (u && u.from !== k ? '<span class="hint">' + e(U.fmtDM(u.from)) + '</span>' : '') + '</td><td class="num">' + (u && dialAt(m, u.to) || '—') + (u && u.to !== nx ? '<span class="hint">' + e(U.fmtDM(u.to)) + '</span>' : '') + '</td>') +
        '<td class="num"><b>' + (u ? (u.exact ? '' : '≈ ') + N(u.u) : '—') + '</b></td>' + (md === 'veh' ? '<td class="num">' + (fl ? N2(fl.v) : '—') + '</td><td class="num">' + (mi ? N(mi.mil, 1) : '—') + '</td>' : md === 'dial' ? '<td class="num">' + (u ? N(u.u / Math.max(1, u.days)) : '—') + '</td>' : '') + '<td class="num">' + (c ? (c.est ? '≈ ' : '') + M$(c.v) : '—') + '</td></tr>'); k = U.addMonths(k, -1); }
    return '<section><h3 class="gh fin-gap">Month by month</h3><div class="mu-tw"><table class="mm-table mu-table"><thead><tr><th>Month</th>' + (md === 'use' ? '' : '<th>Start</th><th>End</th>') + '<th>' + e(unit(m)) + '</th>' + (md === 'veh' ? '<th>' + fu(m)[1] + '</th><th>km/' + fu(m)[1] + '</th>' : md === 'dial' ? '<th>A day</th>' : '') + '<th>Cost</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' + (more ? '<button type="button" class="link-btn" data-act="mu-allm">Show older months</button>' : '') + (md !== 'use' ? '<p class="hint">A reading counts from the start of its day. ≈ is worked out between two readings, or from your rate.</p>' : '') + '</section>';
  };
  const entries = m => {
    const md = mode(m), l = points(m), f = md === 'veh' ? new Map(MT.fills(m).map(x => [x.r.id, x])) : null, rs = readsOf(m).slice().reverse(), rec = r => inMoney(r) ? ' <span class="mu-rec" title="Recorded in Money">₹ in Money</span>' : '';
    const row = r => { const p = l.find(x => x.r === r), x = f && f.get(r.id), main = md === 'use' ? N2(+r.qty) + ' ' + e(unit(m)) : has(r.v) ? N2(+r.v) + (md === 'veh' ? ' km' : '') : N2(+r.qty) + ' ' + fu(m)[1];
      const sub = [p && p.prev ? (p.bad ? '⚠️ lower than the reading before' : '+ ' + N(p.use) + ' ' + e(unit(m)) + ' in ' + U.plural(p.days, 'day') + (p.days > 1 && md === 'dial' ? ' (' + N(p.use / p.days) + ' a day)' : '')) : '', r.reset ? 'meter changed' : '', x ? N2(+r.qty) + ' ' + fu(m)[1] + (x.price ? ' at ' + FN().money(r2(x.price)) : '') + (r.full === false ? ' · not full' : '') : '', r.place ? e(r.place) : '', r.note ? e(r.note) : ''].filter(Boolean).join(' · ');
      return '<li><button type="button" class="plain-btn mu-r" data-act="mu-read" data-id="' + e(r.id) + '"><span class="mu-rd num">' + e(U.fmtDM(r.date)) + '<i>' + r.date.slice(0, 4) + '</i></span><span class="grow"><b class="num">' + main + '</b>' + rec(r) + '<span class="hint">' + sub + '</span></span><span class="mu-rr num">' + (x && x.mil ? '<span><b>' + N(x.mil, 1) + '</b> km/' + fu(m)[1] + '</span>' : '') + (+r.amt > 0 ? '<span>' + M$(+r.amt) + '</span>' : '') + '</span></button></li>'; };
    const n = st().alle ? rs.length : 40;
    return '<div class="mu-bt"><button type="button" class="btn small primary" data-act="mu-add" data-id="' + e(m.id) + '">' + ED.icon('plus') + addLabel(m) + '</button><button type="button" class="btn small" data-act="mu-many" data-id="' + e(m.id) + '">' + ED.icon('list') + 'Add many old ones</button></div>' +
      '<ul class="mu-reads">' + rs.slice(0, n).map(row).join('') + (md !== 'use' && has(m.init) ? '<li class="mu-first"><button type="button" class="plain-btn mu-r" data-act="mu-edit" data-id="' + e(m.id) + '"><span class="mu-rd num">' + e(U.fmtDM(m.initOn)) + '<i>' + m.initOn.slice(0, 4) + '</i></span><span class="grow"><b class="num">' + N2(+m.init) + (md === 'veh' ? ' km' : '') + '</b><span class="hint">starting value</span></span></button></li>' : '') + '</ul>' + (rs.length > n ? '<button type="button" class="link-btn" data-act="mu-alle">Show all ' + rs.length + '</button>' : '') + (!rs.length && md === 'use' ? '<p class="hint">Nothing noted yet.</p>' : '');
  };
  const bills = m => {
    const l = billsOf(m).slice().reverse();
    return '<div class="mu-bt"><button type="button" class="btn small primary" data-act="mu-bill" data-mid="' + e(m.id) + '">' + ED.icon('plus') + 'Add a bill</button></div>' + (l.length ? '<ul class="mu-reads">' + l.map(b => { const u = billUnits(m, b), my = MT.use(m, b.from, b.to);
      return '<li class="mu-bl"><button type="button" class="plain-btn mu-r" data-act="mu-bill" data-id="' + e(b.id) + '"><span class="grow"><b>' + e(U.fmtDM(b.from) + ' – ' + U.fmtShort(b.to)) + '</b><span class="hint">' + [u ? N(u) + ' ' + e(unit(m)) + (+b.amt > 0 ? ' · ' + FN().money(r2(b.amt / u)) + ' a unit' : '') : '', has(b.open) && has(b.close) ? N2(+b.open) + ' → ' + N2(+b.close) : '', my && my.full && u ? 'your readings: ≈ ' + N(my.u) : '', b.no ? 'bill ' + e(b.no) : ''].filter(Boolean).join(' · ') + '</span></span><span class="mu-rr num"><b>' + M$(+b.amt || 0) + '</b><span>' + (b.paidOn ? 'paid ' + e(U.fmtDM(b.paidOn)) : b.due ? 'due ' + e(U.fmtDM(b.due)) : 'not paid') + '</span></span></button>' + (b.paidOn ? '' : '<button type="button" class="btn small" data-act="mu-pay" data-id="' + e(b.id) + '">Paid</button>') + '</li>'; }).join('') + '</ul>' : '<p class="hint">Add a bill with its dates, units and amount. It gives the cost of each month, a check against your own readings, and an estimate for the months still to be billed.</p>');
  };
  const right = () => {
    const s = st(), m = s.sel ? MT.meter(s.sel) : null, frame = (t, tools, body, keep) => '<div class="xp mu mu-right"><div class="pg-head st-head"><h2 class="pg-title">' + t + '</h2>' + (tools ? '<div class="xp-tools">' + tools + '</div>' : '') + '</div><div class="st-scroll scroll" data-keep-scroll="' + keep + '">' + body + '</div></div>';
    if (!m) {
      const l = active(); if (!l.length) return frame('Usage and graphs', '', '<p class="hint">The graphs appear here once a meter has two readings.</p><ul class="mu-how"><li><b>Electricity, water, piped gas:</b> note the number on the meter now and then. Units, cost and the likely bill follow.</li><li><b>Car and bike:</b> at each fuel fill note the km, the litres and the amount. From full tank to full tank you get the mileage and the cost of a km.</li><li><b>LPG cylinder, water cans, milk:</b> note each time you buy; you see how long one lasts.</li></ul>', 'mu-r0');
      const pick = s.mo || U.firstOfMonth(U.today()), nx = U.addMonths(pick, 1), rows = l.map(x => ({ m: x, u: MT.use(x, pick, nx), c: MT.cost(x, pick, nx), p: MT.use(x, U.addMonths(pick, -1), pick), pc: MT.cost(x, U.addMonths(pick, -1), pick) })), tot = rows.reduce((t, r) => t + (r.c ? r.c.v : 0), 0);
      return frame('All meters', '', stack(l, pick) + '<h3 class="gh fin-gap">' + e(U.fmtMonthYear(pick)) + '</h3><div class="mu-tw"><table class="mm-table mu-table"><thead><tr><th>Meter</th><th>Use</th><th>Month before</th><th>Cost</th><th>Share</th></tr></thead><tbody>' + rows.map(r => '<tr><th><button type="button" class="link-btn" data-act="mu-sel" data-id="' + e(r.m.id) + '"><i class="mu-sw" style="--c:' + col(r.m) + '"></i>' + e(r.m.name) + '</button></th><td class="num">' + (r.u ? (r.u.exact ? '' : '≈ ') + N(r.u.u) + ' ' + e(unit(r.m)) : '—') + '</td><td class="num">' + (r.p ? N(r.p.u) : '—') + '</td><td class="num"><b>' + (r.c ? (r.c.est ? '≈ ' : '') + M$(r.c.v) : '—') + '</b></td><td class="num">' + (r.c && tot ? Math.round(r.c.v / tot * 100) + '%' : '—') + '</td></tr>').join('') +
        '<tr class="mu-sum"><th>Total</th><td></td><td></td><td class="num"><b>' + M$(tot) + '</b></td><td></td></tr></tbody></table></div><p class="hint">Click a column for its month, a name above the graph to leave a meter out, and a meter in the table for its own graphs.</p>', 'mu-r0');
    }
    const md = mode(m), tabs = [['over', 'Overview'], ['reads', md === 'veh' ? 'Fills & km' : md === 'use' ? 'Entries' : 'Readings']].concat(md === 'dial' ? [['bills', 'Bills']] : []), tab = tabs.some(x => x[0] === s.tab) ? s.tab : 'over';
    const facts = [m.no ? 'Consumer no. ' + m.no : '', m.serial ? (md === 'veh' ? '' : 'Meter no. ') + m.serial : '', m.provider, m.load ? 'Load ' + m.load : '', m.place].filter(Boolean);
    return frame('<span aria-hidden="true">' + kind(m.kind)[1] + '</span> ' + e(m.name), '', (facts.length || m.notes ? '<p class="hint mu-facts">' + e(facts.concat(m.notes || []).join(' · ')) + '</p>' : '') + FX().seg('mu-tab', tab, tabs) + (tab === 'reads' ? entries(m) : tab === 'bills' ? bills(m) : period(m) + chart(m) + insights(m) + months(m)), 'mu-r-' + tab);
  };
  ED.views = ED.views || {};
  ED.views.meters = { id: 'meters', label: 'Meters & Usage', left, right, mount(L, Rr) { CH.bind(Rr); } };

  /* ---------------- Money: a record for a fill or a paid bill (made only when you tick it) ---------------- */
  const recs = () => (D().finance && D().finance.records) || [];
  const inMoney = x => !!x.recId && recs().some(r => r.id === x.recId);
  const defCat = m => { const c = ((D().finance || {}).cats || []), id = mode(m) === 'veh' ? 'fc-transport' : 'fc-utility'; return c.some(x => x.id === id) ? id : c.some(x => x.id === 'fc-other') ? 'fc-other' : ((c.find(x => x.kind === 'expense') || {}).id || ''); };
  const money = (m, x, want, date, desc) => {
    const own = x.recId && x.recOwn ? recs().find(r => r.id === x.recId) : null;
    if (!want || !(+x.amt > 0)) { if (own) D().finance.records = recs().filter(r => r !== own); delete x.recId; delete x.recOwn; return ''; }
    const f = { date, amount: r2(+x.amt), categoryId: m.categoryId || defCat(m), accountId: m.accountId || null, desc };
    if (own) { Object.assign(own, f, { updatedAt: Date.now() }); return ''; }
    if (inMoney(x)) return '';
    const same = recs().find(r => r.type === 'expense' && Math.abs(r.amount - f.amount) < 0.01 && Math.abs(U.diffDays(r.date, date)) <= 3 && !RD().reads.concat(RD().bills).some(y => y.recId === r.id));
    if (same) { x.recId = same.id; x.recOwn = false; return 'It was already in Money (' + (same.desc || 'a record') + ', ' + U.fmtDM(same.date) + '), so it was not added again'; }
    const r = FN().addRecord(Object.assign({ id: 'fr-mt-' + x.id, notes: 'From Finance → Meters & Usage', src: 'meter:' + m.id }, f)); x.recId = r.id; x.recOwn = true; return '';
  };
  const dropRec = x => { if (x.recId && x.recOwn && D().finance) D().finance.records = recs().filter(r => r.id !== x.recId); };

  /* ---------------- forms ---------------- */
  const accs = () => [['', '— not set —']].concat(((D().finance || {}).accounts || []).map(a => [a.id, a.name])), cats = () => ((D().finance || {}).cats || []).filter(c => c.kind === 'expense').map(c => [c.id, (c.icon ? c.icon + ' ' : '') + c.name]);
  const DELHI = '200:3, 400:4.5, 800:6.5, 1200:7, :8';
  MT.edit = (id, preKind) => {
    const x = id ? MT.meter(id) : null, d = Object.assign({ name: '', kind: preKind || 'elec', unit: '', init: null, initOn: U.today(), cday: 1, rmode: '', fuel: 'petrol', remDay: null, rec: false }, x || {}); if (!d.unit) d.unit = kind(d.kind)[3] === 'km' ? '' : kind(d.kind)[3]; if (!d.categoryId) d.categoryId = defCat(d);
    FX().form({
      title: x ? 'Meter details' : 'Add a meter', wide: true, data: d, delLabel: 'Delete meter',
      fields: [{ k: 'kind', label: 'What is it', type: 'select', options: KINDS.map(k => [k[0], k[1] + ' ' + k[2]]) }, { k: 'name', label: 'Name', req: true, ph: 'Main house, servant quarter, Swift…' },
        { k: 'init', label: 'Starting value', type: 'number', min: 0, step: 'any', hint: 'The number on the meter (or the km) on the day you start.' }, { k: 'initOn', label: 'On date', type: 'date' }, { k: 'unit', label: 'Measured in', ph: 'units, kL, SCM, hours…' }, { k: 'fuel', label: 'Fuel', type: 'select', options: Object.keys(FUEL).map(f => [f, FUEL[f][0]]) },
        { k: 'no', label: 'Consumer / CA number', ph: 'optional' }, { k: 'serial', label: 'Meter number', ph: 'optional' }, { k: 'provider', label: 'Company', ph: 'optional' }, { k: 'place', label: 'Where it is', ph: 'optional' }, { k: 'load', label: 'Sanctioned load', ph: 'optional — e.g. 5 kW' }, { k: 'mf', label: 'Multiplier', type: 'number', min: 0, step: 'any', hint: 'Only if the bill multiplies the reading (MF). Leave empty for 1.' },
        { k: 'tank', label: 'Tank size', type: 'number', min: 0, step: 'any' }, { k: 'svcKm', label: 'Next service at (km)', type: 'number', min: 0 }, { k: 'svcOn', label: 'or on date', type: 'date' },
        { type: 'head', k: 'hrate', label: 'Month and rate' }, { k: 'cday', label: 'A month starts on day', type: 'number', min: 1, max: 28, hint: '1 = calendar month. Use the day your bill’s meter reading is taken, e.g. 12.' },
        { k: 'rmode', label: 'Cost of a unit', type: 'select', options: [['', 'Take it from my last bill'], ['flat', 'One rate for every unit'], ['slab', 'Slab rates']] }, { k: 'rate', label: 'Rate for one unit (₹)', type: 'number', min: 0, step: 'any' }, { k: 'slabs', label: 'Slabs', ph: DELHI, hint: 'Up to units : rate, separated by commas; leave the last limit empty.' },
        { k: 'fixed', label: 'Fixed charge a month (₹)', type: 'number', min: 0, step: 'any' }, { k: 'extra', label: 'Taxes and surcharges (%)', type: 'number', min: 0, step: 'any', hint: 'All added on top, taken together, from your bill.' },
        { type: 'head', k: 'hmon', label: 'Reminder and Money' }, { k: 'remDay', label: 'Remind me to read it on day', type: 'number', min: 1, max: 28, hint: 'A task in the Daily planner each month. Leave empty for none.' }, { k: 'categoryId', label: 'Money category', type: 'select', options: cats() }, { k: 'accountId', label: 'Paid from', type: 'select', options: accs() },
        { k: 'off', label: 'No longer used (keeps its history)', type: 'check' }, { k: 'notes', label: 'Notes', type: 'textarea', rows: 2 }],
      check(v) { const md = mode(v); if (md !== 'use' && !has(v.init)) return 'Enter the starting value'; if (md !== 'use' && !U.isKey(v.initOn)) return 'Enter the date of the starting value'; if (v.rmode === 'slab' && md === 'dial' && !slabs(v.slabs).length) return 'Write the slabs like ' + DELHI; if (md !== 'use') { const o = x ? readsOf(x).find(r => has(r.v) && !r.reset && r.date > v.initOn && +r.v < v.init) : null; if (o) return 'The reading of ' + U.fmtShort(o.date) + ' (' + N2(+o.v) + ') is lower than this starting value'; } return ''; },
      async save(v, api) {
        if (mode(v) === 'use') { v.init = null; v.initOn = ''; } if (x && mode(x) !== mode(v) && readsOf(x).length) { ED.ui.toast('It has entries already, so it cannot become a different sort of meter. Add a new one instead.'); return; }
        ED.store.checkpoint(x ? 'Meter' : 'New meter'); const w = W(); let m = x; if (x) Object.assign(x, v, { updatedAt: Date.now() }); else { m = Object.assign({ id: U.uid('mt'), order: w.list.length, createdAt: Date.now(), updatedAt: Date.now() }, v); w.list.push(m); }
        st().sel = m.id; memo = null; ED.store.commit(); api.close(); if (!x) ED.ui.toast(m.name + ' added');
      },
      del: x ? async () => { const n = RD().reads.filter(r => r.mid === x.id).length + RD().bills.filter(r => r.mid === x.id).length; if (!await ED.ui.confirm({ title: 'Delete meter', message: 'Delete “' + x.name + '”' + (n ? ' with its ' + U.plural(n, 'entry', 'entries') : '') + '? Records already in Money stay. To keep the history, tick “No longer used” instead.', ok: 'Delete', danger: true })) return false;
        ED.store.checkpoint('Delete meter'); const w = W(); w.list = w.list.filter(y => y !== x); w.reads = w.reads.filter(r => r.mid !== x.id); w.bills = w.bills.filter(r => r.mid !== x.id); D().tasks = D().tasks.filter(t => !(t.link && t.link.k === 'meter' && t.link.id === x.id && !M.isClosed(t.status))); st().sel = ''; memo = null; ED.store.commit(); ED.ui.undoToast('Deleted: ' + x.name); } : null,
      mount(el) {
        const g = k => el.querySelector('[id$="-' + k + '"]'), row = (k, on) => { const i = g(k); if (!i) return; const box = i.closest('div'), lab = el.querySelector('label[for="' + i.id + '"]'); box.hidden = !on; if (lab) lab.hidden = !on; };
        const heads = U.$$('.fx-head', el); let k0 = d.kind;
        const upd = () => { const k = g('kind').value, md = kind(k)[4], r = g('rmode').value, dial = md === 'dial', veh = md === 'veh'; if (k !== k0) { if (!g('unit').value || g('unit').value === kind(k0)[3]) g('unit').value = veh ? '' : kind(k)[3]; const dc = defCat({ kind: k }); if (g('categoryId').value === defCat({ kind: k0 })) g('categoryId').value = dc; k0 = k; }
          ['init', 'initOn'].forEach(y => row(y, md !== 'use')); row('unit', !veh); ['fuel', 'tank', 'svcKm', 'svcOn'].forEach(y => row(y, veh)); ['no', 'load', 'mf', 'cday', 'rmode'].forEach(y => row(y, dial)); row('no', dial || md === 'use'); row('serial', md !== 'use'); row('provider', !veh); row('rate', dial && r === 'flat'); row('slabs', dial && r === 'slab'); ['fixed', 'extra'].forEach(y => row(y, dial && r)); row('remDay', md !== 'use'); if (heads[0]) heads[0].hidden = !dial;
          el.querySelector('label[for="' + g('serial').id + '"]').textContent = veh ? 'Registration number' : 'Meter number'; pre.hidden = !(k === 'elec' && r === 'slab'); };
        const pre = document.createElement('button'); pre.type = 'button'; pre.className = 'btn small mu-pre'; pre.textContent = 'Fill in Delhi domestic slabs'; pre.addEventListener('click', () => { g('slabs').value = DELHI; ED.ui.toast('Filled in. Please compare with your own bill: add the fixed charge and surcharges.'); }); g('slabs').parentNode.appendChild(pre);
        g('kind').addEventListener('change', upd); g('rmode').addEventListener('change', upd); upd();
      },
    });
  };
  /* the reading just before and just after a day (not counting one entry) */
  const around = (m, k, not) => { const l = readsOf(m).filter(r => has(r.v) && r.id !== not).map(r => ({ date: r.date, v: +r.v, reset: r.reset })); if (has(m.init)) l.push({ date: m.initOn, v: +m.init }); l.sort((a, b) => a.date.localeCompare(b.date) || (a.reset ? 1 : b.reset ? -1 : a.v - b.v)); return [l.filter(x => x.date <= k).pop(), l.find(x => x.date > k)]; };
  const odd = (m, k, v, reset, not) => { const [p, n] = around(m, k, not); if (!reset && p && v < p.v) return 'Lower than the reading before it (' + N2(p.v) + ' on ' + U.fmtShort(p.date) + ')' + (mode(m) === 'dial' ? '. If the meter was changed, tick “The meter was changed”.' : ''); if (n && !n.reset && v > n.v) return 'Higher than the next reading (' + N2(n.v) + ' on ' + U.fmtShort(n.date) + ')'; return ''; };
  const wild = (m, k, v, not) => { const [p] = around(m, k, not), a = pace(m); if (!p || !(a > 0) || points(m).length < 4) return ''; const d = Math.max(1, U.diffDays(p.date, k)), t = (v - p.v) * (+m.mf > 0 && mode(m) === 'dial' ? +m.mf : 1) / d; return t > a * 6 && v - p.v > 30 ? 'That is ' + N(t) + ' ' + unit(m) + ' a day; the usual is ' + N(a) + '. Is ' + N2(v) + ' right?' : ''; };
  const asPrev = m => { const z = now(m); return z ? 'Last: ' + N2(z.v) + ' on ' + U.fmtShort(z.date) : ''; };
  MT.editRead = (id, mid, plain) => {
    const w = W(), x = id ? w.reads.find(r => r.id === id) : null, m = MT.meter(x ? x.mid : mid); if (!m) return; const md = mode(m), fill = md === 'veh' && !plain && (!x || +x.qty > 0), F = fu(m), recKnown = x ? inMoney(x) : !!m.rec;
    const data = x ? Object.assign({ full: true }, x, { price: +x.amt > 0 && +x.qty > 0 ? r2(x.amt / x.qty) : null, rec: recKnown }) : { date: U.today(), v: null, qty: md === 'use' ? 1 : null, amt: null, price: null, full: true, rec: recKnown };
    if (!x && fill) { const lf = MT.fills(m).filter(f => f.price).pop(); if (lf) data.price = r2(lf.price); }
    const recF = { k: 'rec', label: 'Also record the amount in Money', type: 'check' };
    const fields = [{ k: 'date', label: 'Date', type: 'date', req: true }].concat(md === 'use' ? [] : [{ k: 'v', label: md === 'veh' ? 'Odometer (km)' : 'Reading', type: 'number', min: 0, step: 'any', req: !fill, hint: asPrev(m) }],
      fill ? [{ k: 'qty', label: F[0] + ' (' + F[1] + ')', type: 'number', min: 0, step: 'any', req: true }, { k: 'price', label: 'Price per ' + F[1] + ' (₹)', type: 'number', min: 0, step: 'any' }, { k: 'amt', label: 'Amount (₹)', type: 'number', min: 0, step: 'any' }, { k: 'full', label: 'Filled to the brim (needed for mileage)', type: 'check' }, { k: 'missed', label: 'I did not note one or more fills before this', type: 'check' }, { k: 'place', label: 'Pump', ph: 'optional' }, recF] : [],
      md === 'use' ? [{ k: 'qty', label: 'How many (' + unit(m) + ')', type: 'number', min: 0, step: 'any', req: true }, { k: 'amt', label: 'Amount (₹)', type: 'number', min: 0, step: 'any' }, recF] : [], md === 'dial' ? [{ k: 'reset', label: 'The meter was changed (or went back to zero)', type: 'check' }, { k: 'vOld', label: 'Last reading of the old meter', type: 'number', min: 0, step: 'any' }, { k: 'v0', label: 'New meter started at', type: 'number', min: 0, step: 'any' }] : [], [{ k: 'note', label: 'Note', ph: 'optional' }]);
    FX().form({
      title: (x ? '' : 'Add · ') + m.name, data, fields, ok: 'Save',
      check(v) { if (v.date > U.today()) return 'The date is in the future'; if (v.reset && has(v.vOld)) { const p = around(m, v.date, x && x.id)[0]; if (p && v.vOld < p.v) return 'The old meter’s last reading cannot be lower than ' + N2(p.v); } return has(v.v) ? odd(m, v.date, +v.v, v.reset, x && x.id) : ''; },
      async save(v, api) {
        const why = has(v.v) && !v.reset ? wild(m, v.date, +v.v, x && x.id) : ''; if (why && !await ED.ui.confirm({ title: 'Please check the reading', message: why, ok: 'Yes, save it' })) return;
        const want = !!v.rec; delete v.rec; delete v.price; if (!v.reset) { v.vOld = null; v.v0 = null; }
        ED.store.checkpoint('Meter reading'); let r = x; if (x) Object.assign(x, v, { updatedAt: Date.now() }); else { r = Object.assign({ id: U.uid('mr'), mid: m.id, createdAt: Date.now(), updatedAt: Date.now() }, v); w.reads.push(r); }
        let say = ''; if (fill || md === 'use') { say = money(m, r, want, r.date, md === 'use' ? m.name : F[0] + ' — ' + m.name + (r.place ? ' (' + r.place + ')' : '')); if (!!m.rec !== want) { m.rec = want; m.updatedAt = Date.now(); } }
        memo = null; ED.store.commit(); api.close(); const p = points(m).find(q => q.r === r), f = fill ? MT.fills(m).find(q => q.r === r) : null; ED.ui.toast(say || (f && f.mil ? 'Mileage ' + N(f.mil, 1) + ' km/' + F[1] : p && p.prev ? N(p.use) + ' ' + unit(m) + ' in ' + U.plural(p.days, 'day') : 'Saved'));
      },
      del: x ? async () => { ED.store.checkpoint('Delete entry'); dropRec(x); const y = W(); y.reads = y.reads.filter(r => r !== x); memo = null; ED.store.commit(); ED.ui.undoToast('Entry deleted'); } : null,
      mount(el) {
        const g = k => el.querySelector('[id$="-' + k + '"]');
        if (fill) { const q = g('qty'), p = g('price'), a = g('amt'), n = i => parseFloat(i.value); let lastTyped = 'price';   // any two of litres, price and amount give the third
          q.addEventListener('input', () => { if (lastTyped === 'amt' && n(a) > 0 && n(q) > 0) p.value = r2(n(a) / n(q)); else if (n(p) > 0 && n(q) > 0) a.value = r2(n(p) * n(q)); }); p.addEventListener('input', () => { lastTyped = 'price'; if (n(q) > 0 && n(p) > 0) a.value = r2(n(p) * n(q)); else if (n(a) > 0 && n(p) > 0) q.value = r2(n(a) / n(p)); });
          a.addEventListener('input', () => { lastTyped = 'amt'; if (n(p) > 0 && n(a) > 0 && !(n(q) > 0 && x)) q.value = r2(n(a) / n(p)); else if (n(q) > 0 && n(a) > 0) p.value = r2(n(a) / n(q)); }); }
        if (md === 'dial') { const c = g('reset'), upd = () => ['vOld', 'v0'].forEach(k => { const i = g(k); i.closest('div').hidden = !c.checked; el.querySelector('label[for="' + i.id + '"]').hidden = !c.checked; }); c.addEventListener('change', upd); upd(); }
        const v = g('v'), dt = g('date'); if (v) { const o = document.createElement('p'); o.className = 'mu-live'; o.setAttribute('aria-live', 'polite'); v.parentNode.appendChild(o); const upd = () => { const p = U.isKey(dt.value) ? around(m, dt.value, x && x.id)[0] : null, y = parseFloat(v.value); o.textContent = p && y >= p.v ? '+ ' + N2(r2(y - p.v)) + ' ' + unit(m) + ' in ' + U.plural(U.diffDays(p.date, dt.value), 'day') : ''; }; v.addEventListener('input', upd); dt.addEventListener('change', upd); if (x) upd(); }
      },
    });
  };
  /* one dialog for every meter: the date once, one box each */
  MT.noteAll = () => {
    const l = active().filter(m => mode(m) !== 'use'); if (!l.length) return;
    ED.ui.modal({
      title: 'Note readings', cls: 'st-modal', body: '<div class="st-form"><div class="mu-all"><label class="lbl" for="mu-ad">Date</label><input type="date" id="mu-ad" class="field" value="' + U.today() + '" max="' + U.today() + '">' + l.map(m => '<label class="lbl" for="mu-a-' + e(m.id) + '"><span aria-hidden="true">' + kind(m.kind)[1] + '</span> ' + e(m.name) + '<span class="hint">' + e(asPrev(m)) + '</span></label><div><input type="number" inputmode="decimal" min="0" step="any" class="field num" id="mu-a-' + e(m.id) + '" data-m="' + e(m.id) + '" placeholder="' + (mode(m) === 'veh' ? 'km' : 'reading') + '"><span class="mu-live"></span></div>').join('') + '</div><p class="hint">Leave a box empty to skip it. A fuel fill has its own button on the card.</p></div>',
      footer: '<span class="grow"></span><button type="button" class="btn" data-mclose>Cancel</button><button type="button" class="btn primary" data-x="ok">Save</button>',
      onMount(el, api) {
        const dt = el.querySelector('#mu-ad'), ins = U.$$('input[data-m]', el), upd = i => { const m = MT.meter(i.dataset.m), v = parseFloat(i.value), o = i.parentNode.querySelector('.mu-live'), p = U.isKey(dt.value) ? around(m, dt.value)[0] : null, bad = i.value !== '' ? odd(m, dt.value, v) : ''; o.textContent = bad || (p && v >= p.v ? '+ ' + N2(r2(v - p.v)) + ' ' + unit(m) : ''); o.classList.toggle('bad', !!bad); return bad; };
        ins.forEach(i => i.addEventListener('input', () => upd(i))); dt.addEventListener('change', () => ins.forEach(upd));
        const go = async () => { const f = ins.filter(i => i.value !== '' && isFinite(+i.value)); if (!U.isKey(dt.value) || dt.value > U.today()) { ED.ui.toast('Choose today or an earlier date'); return; } if (!f.length) { ED.ui.toast('Enter at least one reading'); return; } const bad = f.find(upd); if (bad) { bad.focus(); ED.ui.toast('Please check the reading marked in red'); return; }
          for (const i of f) { const m = MT.meter(i.dataset.m), why = wild(m, dt.value, +i.value); if (why && !await ED.ui.confirm({ title: m.name, message: why, ok: 'Yes, save it' })) return; }
          ED.store.checkpoint('Meter readings'); f.forEach(i => W().reads.push({ id: U.uid('mr'), mid: i.dataset.m, date: dt.value, v: +i.value, createdAt: Date.now(), updatedAt: Date.now() })); memo = null; ED.store.commit(); api.close(); ED.ui.undoToast(U.plural(f.length, 'reading') + ' saved'); };
        el.querySelector('[data-x="ok"]').addEventListener('click', go); el.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('input[data-m]')) { ev.preventDefault(); const n = ins[ins.indexOf(ev.target) + 1]; if (n) n.focus(); else go(); } }); setTimeout(() => ins[0].focus(), 60);
      },
    });
  };
  /* old readings pasted as lines */
  const toKey = s => { let q = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if (q) q = [0, q[3], q[2], q[1]]; else { q = s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2}|\d{4})$/); if (!q) { const t = s.match(/^(\d{1,2})[- ]?([A-Za-z]{3})[a-z]*[- ,]*(\d{2}|\d{4})$/), i = t ? U.MON.findIndex(x => x.toLowerCase() === t[2].toLowerCase()) : -1; if (i < 0) return ''; q = [0, t[1], i + 1, t[3]]; } } const y = +q[3] < 100 ? 2000 + +q[3] : +q[3], k = y + '-' + U.pad(+q[2]) + '-' + U.pad(+q[1]), dd = new Date(y, q[2] - 1, +q[1]); return dd.getMonth() === q[2] - 1 && dd.getDate() === +q[1] ? k : ''; };
  MT.parseMany = (m, text) => {
    const md = mode(m), ok = [], bad = [];
    String(text).split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(line => {
      const d = line.match(/^(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}[-\/.]\d{1,2}[-\/.]\d{2,4}|\d{1,2}[- ]?[A-Za-z]{3,9}[- ,]*\d{2,4})(.*)$/), k = d ? toKey(d[1]) : '', rest = d ? d[2] : '';
      const n = (/^,\S/.test(rest) ? rest.slice(1).split(',').map(x => x.trim()) : rest.match(/\d{1,3}(?:,\d{2,3})*,\d{3}(?!\d)(?:\.\d+)?|\d+(?:\.\d+)?/g) || []).map(x => parseFloat(x.replace(/[₹,"\s]/g, '')));   // "a,b,c" is a CSV line; elsewhere a comma belongs to the number (45,210)
      if (!k || k > U.today() || !(n[0] >= 0)) { bad.push(line); return; }
      ok.push(Object.assign({ date: k }, md === 'use' ? { qty: n[0], amt: n[1] >= 0 ? n[1] : null } : md === 'veh' ? { v: n[0], qty: n[1] > 0 ? n[1] : null, amt: n[2] > 0 ? n[2] : null, full: true } : { v: n[0] }));
    });
    return { ok, bad };
  };
  MT.many = mid => {
    const m = MT.meter(mid); if (!m) return; const md = mode(m), ex = md === 'veh' ? '05/11/2026  45210  30.5  2950' : md === 'use' ? '05/11/2026  1  903' : '05/11/2026  12345';
    FX().form({ title: 'Add many · ' + m.name, intro: 'One entry on each line: ' + (md === 'veh' ? 'date, km, litres, amount (litres and amount may be left out; each fill is taken as a full tank)' : md === 'use' ? 'date, how many, amount' : 'date, reading') + '. You can copy the columns from Excel.', data: { t: '' }, ok: 'Add them', fields: [{ k: 't', label: 'Entries', type: 'textarea', rows: 9, req: true, ph: ex, hint: 'Example: ' + ex.replace(/ {2}/g, '   ') + '. The day comes first in the date.' }],
      check: v => { const r = MT.parseMany(m, v.t); if (r.bad.length) return 'Not understood: ' + r.bad[0]; if (md !== 'use') { const l = r.ok.slice().sort(byDate); for (let i = 1; i < l.length; i++) if (l[i].v < l[i - 1].v) return U.fmtShort(l[i].date) + ': ' + N2(l[i].v) + ' is lower than the reading before it'; for (const y of l) { const o = y.date < (m.initOn || '') && y.v <= m.init ? '' : odd(m, y.date, y.v); if (o) return U.fmtShort(y.date) + ': ' + o; } } return r.ok.length ? '' : 'Nothing to add'; },
      save(v, api) { const r = MT.parseMany(m, v.t).ok, have = new Set(readsOf(m).map(x => x.date + '|' + (md === 'use' ? x.qty : x.v))), n = r.filter(x => !have.has(x.date + '|' + (md === 'use' ? x.qty : x.v))); ED.store.checkpoint('Add readings'); n.forEach(x => W().reads.push(Object.assign({ id: U.uid('mr'), mid: m.id, createdAt: Date.now(), updatedAt: Date.now() }, x))); memo = null; ED.store.commit(); api.close(); ED.ui.undoToast(U.plural(n.length, 'entry', 'entries') + ' added' + (r.length > n.length ? '; ' + (r.length - n.length) + ' were already there' : '')); } });
  };
  MT.editBill = (id, mid) => {
    const w = W(), x = id ? w.bills.find(b => b.id === id) : null, m = MT.meter(x ? x.mid : mid); if (!m) return; const pv = billsOf(m).filter(b => b !== x).pop(), d0 = pv ? pv.to : (points(m)[0] || {}).date || U.addMonths(U.today(), -1);
    const data = x ? Object.assign({}, x, { rec: inMoney(x) }) : { from: d0, to: U.addMonths(d0, 1) > U.today() ? U.today() : U.addMonths(d0, 1), open: pv && has(pv.close) ? pv.close : null, close: null, units: null, amt: null, due: '', paidOn: '', rec: !!m.rec };
    FX().form({ title: (x ? 'Bill · ' : 'Add a bill · ') + m.name, wide: true, data,
      fields: [{ k: 'from', label: 'Bill period from', type: 'date', req: true }, { k: 'to', label: 'to (reading date)', type: 'date', req: true }, { k: 'open', label: 'Previous reading', type: 'number', min: 0, step: 'any' }, { k: 'close', label: 'Present reading', type: 'number', min: 0, step: 'any' }, { k: 'units', label: 'Units billed', type: 'number', min: 0, step: 'any', hint: 'Worked out from the two readings if you leave it empty.' }, { k: 'amt', label: 'Amount (₹)', type: 'number', min: 0, step: 'any', req: true }, { k: 'due', label: 'Due date', type: 'date' }, { k: 'paidOn', label: 'Paid on', type: 'date', hint: 'Leave empty if it is not paid yet.' }, { k: 'rec', label: 'When paid, record it in Money', type: 'check' }, { k: 'no', label: 'Bill number', ph: 'optional' }, { k: 'note', label: 'Note', ph: 'optional' }],
      check: v => v.to <= v.from ? 'The end date must be after the start date' : has(v.open) && has(v.close) && +v.close < +v.open && !has(v.units) ? 'The present reading is lower than the previous one; enter the units billed' : billsOf(m).some(b => b !== x && b.from < v.to && b.to > v.from) ? 'Another bill already covers some of these days' : '',
      save(v, api) { ED.store.checkpoint('Bill'); const want = !!v.rec; delete v.rec; let b = x; if (x) Object.assign(x, v, { updatedAt: Date.now() }); else { b = Object.assign({ id: U.uid('mb'), mid: m.id, createdAt: Date.now(), updatedAt: Date.now() }, v); w.bills.push(b); } b.want = want; if (!!m.rec !== want) { m.rec = want; m.updatedAt = Date.now(); } const say = money(m, b, want && !!b.paidOn, b.paidOn || b.to, billDesc(m, b)); st().sel = m.id; memo = null; ED.store.commit(); api.close(); ED.ui.toast(say || 'Bill saved'); },
      del: x ? async () => { ED.store.checkpoint('Delete bill'); dropRec(x); const y = W(); y.bills = y.bills.filter(b => b !== x); memo = null; ED.store.commit(); ED.ui.undoToast('Bill deleted'); } : null });
  };
  const billDesc = (m, b) => m.name + ' bill, ' + U.fmtDM(b.from) + ' – ' + U.fmtDM(b.to);

  /* ---------------- actions ---------------- */
  const go = f => { f(st()); ED.app.render(); };
  A['mu-sel'] = el => { go(s => { s.sel = el.dataset.id; s.p = ''; s.a = ''; s.back = null; s.metric = ''; s.g = 'month'; s.allm = s.alle = false; }); if (window.matchMedia('(max-width: 760px)').matches) { const p = document.getElementById('pg-right'); if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  A['mu-tab'] = el => go(s => { s.tab = el.dataset.k; }); A['mu-metric'] = el => go(s => { s.metric = el.dataset.k; }); A['mu-g'] = el => go(s => { s.g = el.dataset.k; s.back = null; });
  A['mu-shift'] = el => go(s => { const d = +el.dataset.dir, a = s.a || U.today(), n = s.g === 'day' ? U.addMonths(a, d) : s.g === 'week' ? U.addDays(a, 182 * d) : s.g === 'month' ? U.addMonths(a, 12 * d) : U.addMonths(a, 120 * d); s.a = n > U.today() ? '' : n; });
  A['mu-drill'] = el => go(s => { const k = el.dataset.k; s.back = { g: s.g, a: s.a }; if (s.g === 'year') { s.g = 'month'; const z = k.slice(0, 4) + '-12-28'; s.a = z > U.today() ? '' : z; } else { s.g = 'day'; s.a = k; } });
  A['mu-back'] = () => go(s => { if (s.back) { s.g = s.back.g; s.a = s.back.a; } s.back = null; }); C['mu-cmp'] = el => go(s => { s.cmp = el.checked; });
  A['mu-p'] = el => go(s => { s.p = el.dataset.k; }); A['mu-allm'] = () => go(s => { s.allm = true; }); A['mu-alle'] = () => go(s => { s.alle = true; });
  A['mu-month'] = el => go(s => { s.mo = el.dataset.k; }); A['mu-hide'] = el => go(s => { const i = el.dataset.id; if (s.hide[i]) delete s.hide[i]; else s.hide[i] = 1; }); A['mu-ashift'] = el => go(s => { const n = U.addMonths(s.aa || U.firstOfMonth(U.today()), 12 * el.dataset.dir); s.aa = n >= U.firstOfMonth(U.today()) ? '' : n; });
  A['mu-edit'] = el => MT.edit(el.dataset.id || null, el.dataset.kind); A['mu-add'] = el => MT.editRead(null, el.dataset.id); A['mu-odo'] = el => MT.editRead(null, el.dataset.id, true); A['mu-read'] = el => MT.editRead(el.dataset.id); A['mu-all'] = () => MT.noteAll(); A['mu-many'] = el => MT.many(el.dataset.id); A['mu-bill'] = el => MT.editBill(el.dataset.id || null, el.dataset.mid);
  A['mu-pay'] = async el => { const b = W().bills.find(x => x.id === el.dataset.id), m = b && MT.meter(b.mid); if (!m) return; ED.store.checkpoint('Bill paid'); b.paidOn = U.today(); b.updatedAt = Date.now(); const say = money(m, b, b.want !== undefined ? b.want : !!m.rec, b.paidOn, billDesc(m, b)); memo = null; ED.store.commit(); ED.ui.undoToast(say || 'Paid today' + (inMoney(b) ? ' — recorded in Money' : '')); };
  MT.csv = () => { const q = v => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) || /^[=+@-]/.test(s) ? '"' + s.replace(/^([=+@-])/, "'$1").replace(/"/g, '""') + '"' : s; }, L = [['Meter', 'Kind', 'Entry', 'From', 'Date', 'Start reading', 'Reading', 'Quantity', 'Unit', 'Use since last', 'Mileage', 'Amount', 'Paid on', 'Note']];
    RD().list.forEach(m => { const f = new Map(mode(m) === 'veh' ? MT.fills(m).map(x => [x.r, x]) : []), k = kind(m.kind)[2].split(' — ')[0]; if (has(m.init)) L.push([m.name, k, 'Start', '', m.initOn, '', m.init, '', unit(m), '', '', '', '', '']); readsOf(m).forEach(r => { const p = points(m).find(x => x.r === r), x = f.get(r); L.push([m.name, k, x ? 'Fuel' : mode(m) === 'use' ? 'Bought' : 'Reading', '', r.date, '', r.v, r.qty, mode(m) === 'veh' && x ? fu(m)[1] : unit(m), p && p.prev ? r2(p.use) : '', x && x.mil ? r2(x.mil) : '', r.amt, '', [r.place, r.note].filter(Boolean).join(' · ')]); }); billsOf(m).forEach(b => L.push([m.name, k, 'Bill', b.from, b.to, b.open, b.close, billUnits(m, b) || '', unit(m), '', '', b.amt, b.paidOn, [b.no, b.note].filter(Boolean).join(' · ')])); });
    return '\ufeff' + L.map(r => r.map(q).join(',')).join('\r\n'); };
  A['mu-more'] = el => ED.ui.menu(el, [{ label: 'Save everything as an Excel (CSV) file', icon: 'download', onClick: () => U.download('meters-and-usage-' + U.today() + '.csv', MT.csv(), 'text/csv') }]);

  document.addEventListener('keydown', ev => { const b = (ev.key === 'Enter' || ev.key === ' ') && ev.target.closest && ev.target.closest('.mu-b[data-act]'); if (b) { ev.preventDefault(); ev.stopPropagation(); A[b.dataset.act](b, ev); } }, true);

  /* ---------------- reminders: one Daily task a month for each meter that asks for it; a reading closes it ---------------- */
  let busy = false; const TID = (m, k) => 'tk-mt-' + m.id + '-' + k;
  MT.reconcile = () => {
    const d = D(); if (busy || !d || !Array.isArray(d.tasks) || !d.meters || !Array.isArray(d.meters.list)) return false; busy = true; let ch = false;
    try {
      const today = U.today(), mk = today.slice(0, 7); d.meters.list.forEach(m => {
        const id = TID(m, mk), t = d.tasks.find(x => x.id === id), day = Math.round(+m.remDay || 0), on = mk + '-' + U.pad(Math.max(1, Math.min(28, day)));
        if (m.off || !day) { if (t && !M.isClosed(t.status)) { d.tasks = d.tasks.filter(x => x !== t); ch = true; } return; }
        const done = (d.meters.reads || []).some(r => r.mid === m.id && has(r.v) && r.date >= U.addDays(on, -3) && r.date.slice(0, 7) <= mk);
        if (t) { if (done && !M.isClosed(t.status)) { M.setStatus(t, t.date, 'done'); ch = true; } return; }
        if (done || m.skipRem === mk || on < U.key(new Date(m.createdAt || 0))) return;
        const title = kind(m.kind)[1] + ' Note the ' + (mode(m) === 'veh' ? 'km of ' : 'meter reading: ') + m.name, n = M.newTask({ id, title, date: on, prio: 'B', link: { k: 'meter', id: m.id }, categoryId: (d.categories.find(c => /home|financ/i.test(c.name || '')) || {}).id || null, notes: '<p>Finance → Meters &amp; Usage. It is ticked by itself when you save the reading.</p>' });
        n.num = M.nextNum(n.prio, n.date); d.tasks.push(n); ch = true;
      });
    } catch (err) { console.warn('[e-diary] meters', err); } finally { busy = false; } return ch;
  };
  const rec = () => { if (MT.reconcile()) ED.store.commit({ reason: 'meters' }); };
  ED.store.on((type, x) => { if (type === 'change') memo = null; if (type !== 'change' || (x && x.reason === 'meters')) return; rec(); }); setTimeout(rec, 0);
  let day0 = U.today(); setInterval(() => { const k = U.today(); if (k !== day0) { day0 = k; rec(); } }, 60e3);
  const open0 = A['task-open'];
  A['task-open'] = (el, ev) => { if (!(ev && ev.target && ev.target.closest && ev.target.closest('.tstat, .tmore'))) { const o = ED.tasksUI && ED.tasksUI.occFrom ? ED.tasksUI.occFrom(el) : null, m = o && o.t.link && o.t.link.k === 'meter' ? MT.meter(o.t.link.id) : null; if (m) { st().sel = m.id; ED.go.tab('meters'); setTimeout(() => MT.editRead(null, m.id, true), 60); return; } } return open0 && open0(el, ev); };
  const del0 = M.deleteTask; M.deleteTask = id => { const t = M.task(id); if (t && t.link && t.link.k === 'meter') { const m = MT.meter(t.link.id); if (m) { m.skipRem = t.date.slice(0, 7); m.updatedAt = Date.now(); } } return del0(id); };
  /* Money → Overview → Coming up: bills not paid yet */
  MT.dues = () => { const lim = U.addDays(U.today(), 45); return RD().bills.filter(b => U.isKey(b.due) && !b.paidOn && +b.amt > 0 && b.due <= lim && MT.meter(b.mid)).map(b => { const m = MT.meter(b.mid); return { kind: 'meter', item: b, date: b.due, amount: +b.amt, name: kind(m.kind)[1] + ' ' + m.name + ' — bill' }; }); };
})();
