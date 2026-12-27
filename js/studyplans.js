/* E-Diary — 1.26.17.4: study plans kept apart.
   Each plan is whole on its own: its subjects, topics, books, weeks and sessions. One plan is active (study.plan +
   study.sessions); the others wait on the shelf (study.shelf = [{ id, plan, sessions }]) and come back unchanged when
   made active. Plans are never merged:
     • every session carries the id of its plan (s.pid);
     • a sync merges plan by plan (ST.merge3, called by js/sync.js): a session can only ever land in its own plan, so a
       device that still showed another plan can no longer push that plan's sessions into the one shown here;
     • the active plan is the one chosen last on any device (study.activeAt).
   Repair of diaries mixed up by earlier versions (ST.repair, once, and whenever something looks wrong):
     • plans that had been "shown together" (plan.parts) become separate plans again;
     • a session found both in the plan shown and in a plan kept aside belongs to the plan kept aside (syncs only ever
       pushed sessions into the plan shown); a session in two plans shown on two devices belongs to the plan that
       existed when it was made;
     • copies of the same session (same day, time, minutes, subject, topic and book) made by "show together" or a sync
       become one again — ticks are kept: a session ticked in any copy stays ticked;
     • subjects of the same name inside one plan become one; "Subject (restored)", "Older subject…" and the
       "Sessions put aside" plan of 1.26.17.3 go away (their sessions go back to their own plans).
   Also: copy subjects with their topics, books and lectures from one plan into another (Plan studio → Copy). */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, ST = ED.study;
  const D = () => ED.store.data;
  const REST = 'Subject (restored)', ASIDE = 'sp-aside', VER = 2;
  const SERIES = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)', 'var(--s6)', 'var(--s7)', 'var(--s8)'];
  const LISTS = ['topics', 'books', 'lectures', 'items', 'srcCats'];
  // when an id made by U.uid was made (ms); others: never
  const tOf = id => { const m = /^(?:sp|ss)([0-9a-z]{8})/.exec(String(id || '')); if (!m) return Infinity; const v = parseInt(m[1], 36); return isFinite(v) && v > 1.5e12 && v < 4e12 ? v : Infinity; };
  const isJunkTrack = t => !t || t.name === REST || /^Older subject \d+$/.test(t.name || '');
  const low = s => String(s || '').trim().toLowerCase();

  /* ---------------- every plan in one study object, as separate entries ---------------- */
  const entries = (st, side) => {
    const out = []; if (!st || typeof st !== 'object') return out;
    const p = st.plan;
    if (p && typeof p === 'object') {
      const parts = Array.isArray(p.parts) ? p.parts.filter(x => x && x.id) : [];
      const tracks = Array.isArray(p.tracks) ? p.tracks : [];
      const partOf = new Map(); tracks.forEach(t => { if (t && t.part) partOf.set(t.id, t.part); });
      const pIds = new Set(parts.map(x => x.id));
      const byPart = new Map(parts.map(x => [x.id, []])), own = [];
      (st.sessions || []).forEach(z => { if (!z) return; const pt = (z.part && pIds.has(z.part) && z.part) || partOf.get(z.trackId); if (pt && byPart.has(pt)) byPart.get(pt).push(z); else own.push(z); });
      const isPart = y => y && ((y.part && pIds.has(y.part)) || (y.trackId && partOf.has(y.trackId)));
      const main = Object.assign({}, p, { tracks: tracks.filter(t => t && !partOf.has(t.id)) });
      LISTS.forEach(k => { if (Array.isArray(p[k])) main[k] = p[k].filter(y => !isPart(y)); });
      delete main.parts;
      out.push({ id: p.id || 'sp-noid', plan: main, sessions: own, role: 'active', side, activeAt: +st.activeAt || 0 });
      parts.forEach(x => {
        const tids = new Set(tracks.filter(t => t.part === x.id).map(t => t.id));
        const strip = y => { const c = Object.assign({}, y); delete c.part; return c; };
        const pl = Object.assign({ tracks: tracks.filter(t => t.part === x.id).map(strip) }, U.clone(x.meta || {}), { id: x.id, title: x.title || (x.meta && x.meta.title) || 'Plan', updatedAt: +x.at || 0 });
        LISTS.forEach(k => { pl[k] = (p[k] || []).filter(y => y && (y.part === x.id || (y.trackId && tids.has(y.trackId)))).map(strip); });
        out.push({ id: x.id, plan: pl, sessions: byPart.get(x.id).map(strip), role: 'part', side });
      });
    }
    (Array.isArray(st.shelf) ? st.shelf : []).forEach(x => {
      if (!x || !x.plan) return;
      const id = x.id || x.plan.id; if (!id) return;
      out.push({ id, plan: x.plan, sessions: x.sessions || [], role: id === ASIDE || x.plan.aside ? 'aside' : 'shelf', side, savedAt: x.savedAt });
    });
    return out;
  };
  const PRI = { part: 3, shelf: 3, active: 2, aside: 1 };

  /* ---------------- put plans together again from one or more copies of the study section ---------------- */
  ST.consolidate = (sides, opt) => {
    opt = opt || {};
    const gone = opt.gone || {};
    const dropped = new Set(); sides.forEach(s => ((s.st && s.st.dropped) || []).forEach(x => dropped.add(x)));
    const E = []; sides.forEach((s, i) => entries(s.st, i).forEach(en => { if (!dropped.has(en.id)) E.push(en); }));
    const report = { plans: 0, moved: 0, merged: 0, ticks: 0 };

    // 1. the plans: the copy changed last; its lists keep items only the other copies have
    const plans = new Map();
    E.forEach(en => { const x = plans.get(en.id) || { id: en.id, copies: [] }; x.copies.push(en); plans.set(en.id, x); });
    plans.forEach(x => {
      const real = x.copies.filter(c => c.role !== 'aside');
      const pool = real.length ? real : x.copies;
      const best = pool.slice().sort((a, b) => (+b.plan.updatedAt || 0) - (+a.plan.updatedAt || 0) || a.side - b.side || PRI[b.role] - PRI[a.role])[0];
      const pl = Object.assign({}, best.plan, { id: x.id });
      delete pl.parts;
      ['tracks'].concat(LISTS).forEach(k => {
        const seen = new Set(), list = [];
        [best].concat(pool.filter(c => c !== best)).forEach(c => (Array.isArray(c.plan[k]) ? c.plan[k] : []).forEach(y => {
          if (!y || typeof y !== 'object') return;
          const key = y.id || (k + ':' + low(y.name || y.title));
          if (seen.has(key)) return;
          if (y.id && gone[y.id] && !(+y.updatedAt > gone[y.id]) && c !== best) return;
          seen.add(key); const c2 = Object.assign({}, y); delete c2.part; list.push(c2);
        }));
        pl[k] = list;
      });
      if (x.id !== ASIDE) pl.tracks = pl.tracks.filter(t => !isJunkTrack(t));
      if (x.id === ASIDE) pl.aside = true;
      x.plan = pl; x.sessions = []; x.best = best;
    });

    // 2. every session to its own plan
    const copies = new Map();
    E.forEach(en => (en.sessions || []).forEach(z => { if (!z || !z.id) return; (copies.get(z.id) || copies.set(z.id, []).get(z.id)).push({ en, z }); }));
    copies.forEach((list, id) => {
      const isGone = !!(gone[id] && !list.some(c => (+c.z.updatedAt || 0) > gone[id]));    // deleted on a device (looked at again below)
      const top = Math.max.apply(null, list.map(c => PRI[c.en.role]));
      const cand = list.filter(c => PRI[c.en.role] === top);
      const pids = Array.from(new Set(cand.map(c => c.en.id)));
      let owner = pids[0];
      if (pids.length > 1) {
        // the plan that existed when the session was made (the latest such); else the oldest
        const ts = tOf(id), byAge = pids.slice().sort((a, b) => tOf(a) - tOf(b));
        const before = byAge.filter(p => tOf(p) <= ts + 15 * 60e3);
        owner = before.length ? before[before.length - 1] : byAge[0];
      }
      if (pids.length > 1 || list.some(c => c.en.id !== owner)) report.moved++;
      const mine = list.filter(c => c.en.id === owner);
      const v = mine.slice().sort((a, b) => (+b.z.updatedAt || 0) - (+a.z.updatedAt || 0))[0].z;
      const s = Object.assign({}, v); delete s.part; s.pid = owner;
      if (!s.done) { const d = list.filter(c => c.z.done).sort((a, b) => (+b.z.updatedAt || 0) - (+a.z.updatedAt || 0))[0]; if (d) { s.done = true; s.doneAt = d.z.doneAt; s.doneOn = d.z.doneOn; if (d.z.spent != null) s.spent = d.z.spent; report.ticks++; } }
      const sig = Array.from(new Set(list.map(c => c.en.side + c.en.role))).sort().join(',');
      plans.get(owner).sessions.push({ s, sig, top, gone: isGone });
    });

    // 2a. a session "deleted" on a device whose twin sits in ANOTHER plan there was not deleted: the merge of two plans
    // had moved it (and its copy took its place). It comes back to its own plan; the twin goes; ticks and later edits kept.
    const trackName = new Map(); plans.forEach(x => x.plan.tracks.forEach(t => trackName.set(x.id + '|' + t.id, t.name)));
    const subj = (pid, z) => low(trackName.get(pid + '|' + z.trackId) || '');
    const resurrected = [];
    {
      const idx = new Map();                                            // day|minutes|subject → live sessions
      plans.forEach(x => x.sessions.forEach(o => { if (o.gone) return; const k = [o.s.date, o.s.min, subj(x.id, o.s)].join('|'); (idx.get(k) || idx.set(k, []).get(k)).push({ x, o }); }));
      const used = new Set();
      plans.forEach(x => {
        x.sessions = x.sessions.filter(o => {
          if (!o.gone) return true;
          const k = [o.s.date, o.s.min, subj(x.id, o.s)].join('|');
          const tw = (idx.get(k) || []).filter(y => y.x !== x && !used.has(y.o) && y.o.top <= 2 && (!o.s.time || !y.o.s.time || o.s.time === y.o.s.time));
          if (!tw.length) return false;                                  // really deleted
          const t = tw.find(y => low(y.o.s.topic) === low(o.s.topic)) || (tw.length === 1 ? tw[0] : null);
          if (!t) return false;
          used.add(t.o);
          if ((+t.o.s.updatedAt || 0) > (+o.s.updatedAt || 0)) ['topic', 'sourceId', 'source', 'note', 'spent', 'done', 'doneAt', 'doneOn', 'time'].forEach(f => { if (t.o.s[f] !== undefined) o.s[f] = t.o.s[f]; });
          if (t.o.s.done && !o.s.done) { o.s.done = true; o.s.doneAt = t.o.s.doneAt; o.s.doneOn = t.o.s.doneOn; }
          o.gone = false; o.top = 3; resurrected.push(o.s.id); report.moved++;
          return true;
        });
      });
      if (used.size) plans.forEach(x => { x.sessions = x.sessions.filter(o => !used.has(o)); });
    }

    // 3. inside each plan: one subject per name, one session per copy
    plans.forEach(x => {
      const pl = x.plan, n = new Map();
      x.sessions.forEach(o => n.set(o.s.trackId, (n.get(o.s.trackId) || 0) + 1));
      const byName = new Map(), map = {};
      pl.tracks.forEach(t => { const k = low(t.name); const c = byName.get(k); if (!c) byName.set(k, t); else { const keep = (n.get(t.id) || 0) > (n.get(c.id) || 0) ? t : c, drop = keep === t ? c : t; map[drop.id] = keep.id; byName.set(k, keep); } });
      if (Object.keys(map).length) {
        pl.tracks = pl.tracks.filter(t => !map[t.id]);
        x.sessions.forEach(o => { if (map[o.s.trackId]) o.s.trackId = map[o.s.trackId]; });
        LISTS.forEach(k => (pl[k] || []).forEach(y => { if (y.trackId && map[y.trackId]) y.trackId = map[y.trackId]; }));
        (pl.weeks || []).forEach(w => { if (w && w.themes) Object.keys(map).forEach(a => { if (w.themes[a] && !w.themes[map[a]]) w.themes[map[a]] = w.themes[a]; delete w.themes[a]; }); });
      }
      pl.tracks.forEach((t, i) => { t.idx = i; if (!t.color) t.color = SERIES[i % 8]; });
      // copies: same day, time, minutes, subject, topic and book — only between copies that came from different places
      const slotT = no => { const sl = (pl.slots || []).find(z => z && z.no === (no || 1)); return (sl && sl.time) || ''; };
      const key = s => [s.date, s.time || slotT(s.slotNo), s.min, s.trackId, low(s.topic), s.sourceId || '', low(s.source)].join('|');
      const seen = new Map(), keep = [];
      x.sessions.sort((a, b) => tOf(a.s.id) - tOf(b.s.id) || String(a.s.id).localeCompare(String(b.s.id)));
      x.sessions.forEach(o => {
        const k = key(o.s), f = seen.get(k);
        if (f && f.some(y => y.sig !== o.sig)) {
          const y = f.find(q => q.sig !== o.sig);
          if (o.s.done && !y.s.done) { y.s.done = true; y.s.doneAt = o.s.doneAt; y.s.doneOn = o.s.doneOn; if (o.s.spent != null) y.s.spent = o.s.spent; }
          if (o.s.note && !y.s.note) y.s.note = o.s.note;
          report.merged++; return;
        }
        (f || seen.set(k, []).get(k)).push(o); keep.push(o);
      });
      x.sessions = keep;
    });
    // a session left in the plan shown by an old sync, that is a copy of one in a plan kept aside, goes
    const nameKey = (pid, s) => [s.date, s.min, low(trackName.get(pid + '|' + s.trackId) || ''), low(s.topic), s.sourceId || '', low(s.source)].join('|');
    const sameTime = (a, b) => !a.time || !b.time || a.time === b.time;
    const homeKeys = new Map();
    plans.forEach(x => x.sessions.forEach(o => { if (o.top >= 2) { const k = nameKey(x.id, o.s); if (!homeKeys.has(k)) homeKeys.set(k, []); homeKeys.get(k).push({ x, o }); } }));
    // the original: a session in a plan kept aside, or an older one (a copy is made after its original)
    const isHome = (y, o) => y.o.top >= 3 || (y.o.top === 2 && tOf(y.o.s.id) < tOf(o.s.id));
    plans.forEach(x => {
      x.sessions = x.sessions.filter(o => {
        if (o.top !== 2 && x.id !== ASIDE) return true;
        const k = nameKey(x.id, o.s), h = (homeKeys.get(k) || []).find(y => y.x !== x && sameTime(y.o.s, o.s) && isHome(y, o));
        if (!h) {
          if (x.id !== ASIDE) return true;
          // the sessions put aside by 1.26.17.3: back to a plan with the same day, time, minutes and topic
          let home = null; plans.forEach(y => { if (y !== x && !home && y.sessions.some(q => q.s.date === o.s.date && q.s.min === o.s.min && low(q.s.topic) === low(o.s.topic) && sameTime(q.s, o.s))) home = y; });
          if (!home) return true;
          report.merged++; return false;
        }
        if (o.s.done && !h.o.s.done) { h.o.s.done = true; h.o.s.doneAt = o.s.doneAt; h.o.s.doneOn = o.s.doneOn; }
        report.merged++; return false;
      });
    });

    // 2b. a session older than the plan it sits in, that no plan kept aside claims, goes to the plan of its time — only for
    // a few sessions of a plan (a plan given its id late would have all its sessions "older") and only where that plan has
    // the same subject; sessions put aside by 1.26.17.3 go to the plan of their time. Their other copies win at the next sync.
    const realIds = Array.from(plans.keys()).filter(id => id !== ASIDE && isFinite(tOf(id)));
    const tname = (x, tid) => { const t = x.plan.tracks.find(q => q.id === tid); return t ? low(t.name) : ''; };
    plans.forEach(x => {
      const isAside = x.id === ASIDE, tx = isAside ? Infinity : tOf(x.id);
      const cand = x.sessions.filter(o => (isAside || (o.top === 2 && o.sig.indexOf('shelf') < 0 && o.sig.indexOf('part') < 0)) && isFinite(tOf(o.s.id)) && (isAside || tOf(o.s.id) < tx - 15 * 60e3));
      if (!cand.length || (!isAside && cand.length * 2 >= x.sessions.length)) return;
      const go = new Set();
      cand.forEach(o => {
        const ts = tOf(o.s.id), ys = realIds.filter(id => id !== x.id && tOf(id) <= ts + 15 * 60e3).sort((m, n) => tOf(m) - tOf(n));
        const y = ys.length ? plans.get(ys[ys.length - 1]) : null; if (!y) return;
        if (!isAside) { const nm = tname(x, o.s.trackId); if (!nm || !y.plan.tracks.some(t => low(t.name) === nm)) return; const t = y.plan.tracks.find(q => low(q.name) === nm); o.s.trackId = t.id; }
        else if (!y.plan.tracks.some(t => t.id === o.s.trackId) && y.plan.tracks[0]) o.s.trackId = y.plan.tracks[0].id;
        o.s.pid = y.id; o.s.updatedAt = 1; y.sessions.push(o); go.add(o); report.moved++;
      });
      if (go.size) x.sessions = x.sessions.filter(o => !go.has(o));
    });

    // copies that were moved to other days (e.g. "Catch up" while two plans were shown together): same subject, topic,
    // book and minutes, and the only such pair — inside a plan the two become one (the later-changed date wins, the
    // older id stays); a copy in the plan shown whose twin sits in a plan kept aside goes
    const loose = (pid, s) => s.topic && String(s.topic).trim() ? [low(trackName.get(pid + '|' + s.trackId) || s.trackId), low(s.topic), s.sourceId || '', low(s.source), s.min].join('|') : null;
    const groups = new Map();
    plans.forEach(x => x.sessions.forEach(o => { const k = loose(x.id, o.s); if (!k) return; (groups.get(k) || groups.set(k, []).get(k)).push({ x, o }); }));
    const dropO = new Set();
    groups.forEach(g => {
      if (g.length !== 2 || g[0].o.sig === g[1].o.sig) return;
      const [a, b] = g;
      if (a.x === b.x) {
        const keep = tOf(a.o.s.id) <= tOf(b.o.s.id) ? a : b, other = keep === a ? b : a;
        if ((+other.o.s.updatedAt || 0) > (+keep.o.s.updatedAt || 0) && !keep.o.s.done) ['date', 'time', 'slotNo', 'week'].forEach(f => { if (other.o.s[f] !== undefined) keep.o.s[f] = other.o.s[f]; });
        if (other.o.s.done && !keep.o.s.done) { keep.o.s.done = true; keep.o.s.doneAt = other.o.s.doneAt; keep.o.s.doneOn = other.o.s.doneOn; }
        dropO.add(other.o); report.merged++;
      } else {
        const z = a.o.top === 2 && isHome(b, a.o) ? a : b.o.top === 2 && isHome(a, b.o) ? b : null; if (!z) return;
        const h = z === a ? b : a;
        if (z.o.s.done && !h.o.s.done) { h.o.s.done = true; h.o.s.doneAt = z.o.s.doneAt; h.o.s.doneOn = z.o.s.doneOn; }
        dropO.add(z.o); report.merged++;
      }
    });
    // the same slot edited on one device (another topic): same plan, day, start time, minutes and subject, one on each side
    plans.forEach(x => {
      const g = new Map();
      x.sessions.forEach(o => { if (dropO.has(o) || !o.s.time) return; const k = [o.s.date, o.s.time, o.s.min, o.s.trackId].join('|'); (g.get(k) || g.set(k, []).get(k)).push(o); });
      g.forEach(l => {
        if (l.length !== 2 || l[0].sig === l[1].sig) return;
        const keep = tOf(l[0].s.id) <= tOf(l[1].s.id) ? l[0] : l[1], other = keep === l[0] ? l[1] : l[0];
        if ((+other.s.updatedAt || 0) > (+keep.s.updatedAt || 0)) ['topic', 'sourceId', 'source', 'note', 'moreTopics', 'moreSrc', 'spent', 'done', 'doneAt', 'doneOn'].forEach(f => { if (other.s[f] !== undefined) keep.s[f] = other.s[f]; });
        if (other.s.done && !keep.s.done) { keep.s.done = true; keep.s.doneAt = other.s.doneAt; keep.s.doneOn = other.s.doneOn; }
        dropO.add(other); report.merged++;
      });
    });
    if (dropO.size) plans.forEach(x => { x.sessions = x.sessions.filter(o => !dropO.has(o)); });
    // a copy in the plan shown, edited there (another topic), of a session of a plan kept aside: same day, start time,
    // minutes and subject, one on each side
    {
      const slot = (pid, z) => z.time ? [z.date, z.time, z.min, subj(pid, z)].join('|') : null;
      const home = new Map(), here = new Map();
      plans.forEach(x => x.sessions.forEach(o => { const k = slot(x.id, o.s); if (!k || o.top < 2) return; (here.get(k) || here.set(k, []).get(k)).push({ x, o }); }));
      const drop2 = new Set();
      here.forEach((l0, k) => {
        if (l0.length !== 2 || l0[0].x === l0[1].x) return;
        const [a, b] = l0, l = isHome(b, a.o) && a.o.top === 2 ? [a] : isHome(a, b.o) && b.o.top === 2 ? [b] : null; if (!l) return;
        const h = [l[0] === a ? b : a];
        const z = l[0].o, y = h[0].o;
        if ((+z.s.updatedAt || 0) > (+y.s.updatedAt || 0)) ['topic', 'sourceId', 'source', 'note', 'spent'].forEach(f => { if (z.s[f] !== undefined) y.s[f] = z.s[f]; });
        if (z.s.done && !y.s.done) { y.s.done = true; y.s.doneAt = z.s.doneAt; y.s.doneOn = z.s.doneOn; }
        drop2.add(z); report.merged++;
      });
      if (drop2.size) plans.forEach(x => { x.sessions = x.sessions.filter(o => !drop2.has(o)); });
    }
    // subjects left empty in a plan that another plan holds with sessions — brought in by a merge — go, with their topics
    // and books (that plan has them); subjects you copied on purpose (copiedAt) or made there stay
    plans.forEach(x => {
      if (x.id === ASIDE) return;
      const used = new Set(x.sessions.map(o => o.s.trackId));
      const elsewhere = t => { let f = false; plans.forEach(y => { if (!f && y !== x && y.id !== ASIDE && tOf(y.id) < tOf(x.id) && y.plan.tracks.some(q => q.id === t.id || (low(q.name) === low(t.name) && /^tr-p[0-9a-z]{8}/.test(t.id)))) f = true; }); return f; };
      const drop = x.plan.tracks.filter(t => !used.has(t.id) && !t.copiedAt && x.plan.tracks.length > 1 && elsewhere(t));
      if (!drop.length || drop.length >= x.plan.tracks.length) return;
      const ids = new Set(drop.map(t => t.id));
      x.plan.tracks = x.plan.tracks.filter(t => !ids.has(t.id)); x.plan.tracks.forEach((t, i) => { t.idx = i; });
      LISTS.forEach(k => { if (Array.isArray(x.plan[k])) x.plan[k] = x.plan[k].filter(y => !(y.trackId && ids.has(y.trackId))); });
      (x.plan.weeks || []).forEach(w => { if (w && w.themes) ids.forEach(i => { delete w.themes[i]; }); });
    });

    // 4. which plan is active: the one chosen last on any device; else this device's
    const act = E.filter(en => en.role === 'active');
    let activeId = null, activeAt = 0;
    act.forEach(en => { if (en.activeAt > activeAt) { activeAt = en.activeAt; activeId = en.id; } });
    if (!activeId) { const a0 = act.find(en => en.side === 0) || act[0]; activeId = a0 ? a0.id : null; }
    if (activeId === ASIDE || (activeId && !plans.has(activeId))) activeId = null;
    if (!activeId) { const real = Array.from(plans.keys()).filter(id => id !== ASIDE); activeId = real[real.length - 1] || null; }
    const aside = plans.get(ASIDE); if (aside && !aside.sessions.length) plans.delete(ASIDE);

    // 5. the study section again
    const base = sides[0] && sides[0].st || {};
    const order = [];
    sides.forEach(s => entries(s.st, 0).forEach(en => { if (plans.has(en.id) && order.indexOf(en.id) < 0) order.push(en.id); }));
    const sessOf = x => x.sessions.map(o => o.s).sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.time || '99').localeCompare(String(b.time || '99')) || (a.slotNo || 9) - (b.slotNo || 9));
    const out = Object.assign({}, base);
    const A = activeId ? plans.get(activeId) : null;
    out.plan = A ? A.plan : null; out.sessions = A ? sessOf(A) : [];
    out.shelf = order.filter(id => id !== activeId).map(id => { const x = plans.get(id), sv = (x.copies.find(c => c.savedAt) || {}).savedAt; return { id, plan: x.plan, sessions: sessOf(x), savedAt: sv || Date.now(), updatedAt: Date.now() }; });
    out.dropped = Array.from(dropped).slice(-50);
    if (activeAt) out.activeAt = activeAt; else delete out.activeAt;
    out.v = VER;
    report.plans = plans.size;
    ST.lastRepair = report; ST.lastResurrected = resurrected;
    return out;
  };

  /* ---------------- sync: plan by plan ---------------- */
  ST.merge3 = (b, l, r, gone) => {
    if (!l && !r) return undefined;
    if (!l || !l.plan && !(l.shelf || []).length) return r || l;
    if (!r || !r.plan && !(r.shelf || []).length) return l;
    return ST.consolidate([{ st: l }, { st: r }], { gone: gone || {} });
  };

  /* ---------------- this device's copy: repaired when something looks wrong ---------------- */
  const looksWrong = sd => {
    const p = sd.plan; if (!p) return (sd.shelf || []).length > 0 && false;
    if (sd.v !== VER) return true;
    if ((p.parts || []).length) return true;
    if ((p.tracks || []).some(isJunkTrack)) return true;
    const sh = Array.isArray(sd.shelf) ? sd.shelf : [];
    const ids = new Set([p.id]);
    for (const x of sh) { if (!x || !x.id || ids.has(x.id) || x.id === ASIDE) return true; ids.add(x.id); if ((x.sessions || []).some(z => z && z.pid !== x.id)) return true; }
    if ((sd.sessions || []).some(z => z && z.pid && z.pid !== p.id)) return true;
    if (sh.length) { const inShelf = new Set(); sh.forEach(x => (x.sessions || []).forEach(z => z && inShelf.add(z.id))); if ((sd.sessions || []).some(z => z && inShelf.has(z.id))) return true; }
    return false;
  };
  ST.repair = () => {
    const sd = D().study; if (!sd || !sd.plan) return false;
    if (!sd.plan.id) sd.plan.id = U.uid('sp');
    if (looksWrong(sd)) {
      const out = ST.consolidate([{ st: sd }], { gone: {} });
      Object.keys(sd).forEach(k => { if (!(k in out)) delete sd[k]; });
      Object.assign(sd, out);
      return true;
    }
    let ch = false;                                                   // sessions made since: they belong to the plan shown
    (sd.sessions || []).forEach(z => { if (z && !z.pid) { z.pid = sd.plan.id; ch = true; } });
    return ch;
  };
  ST.separate = ST.repair;                                            // the name used by keepInStep before 1.26.17.4

  /* ---------------- switching, from anywhere ---------------- */
  ST.allPlans = () => { const p = ST.plan(), out = []; if (p) out.push({ id: p.id, plan: p, sessions: ST.sessions(), on: true }); ST.shelf().forEach(x => out.push({ id: x.id, plan: x.plan, sessions: x.sessions || [], on: false })); return out; };
  ST.planBar = () => {
    const all = ST.allPlans(); if (all.length < 2) return '';
    const e = U.esc;
    return '<div class="spb" role="group" aria-label="Your study plans"><span class="spb-l">' + ED.icon('book') + 'Plans</span>' +
      all.map(x => { const n = x.sessions.length, d = x.sessions.filter(z => z.done).length; return '<button type="button" class="spb-c' + (x.on ? ' on' : '') + '"' + (x.on ? ' aria-current="true" data-act="spe-open" data-k="plans"' : ' data-act="study-switch" data-id="' + e(x.id) + '"') + ' title="' + e(x.plan.title) + (x.on ? ' — active' : ' — click to make it active') + '"><i style="--p:' + (n ? Math.round(d / n * 100) : 0) + '"></i><span>' + e(x.plan.title) + '</span>' + (x.on ? '<b>active</b>' : '') + '</button>'; }).join('') +
      '<button type="button" class="spb-c spb-m" data-act="spe-open" data-k="plans" title="Plan studio — plans, subjects, copy">' + ED.icon('settings') + 'Manage</button></div>';
  };
  (ED.actions = ED.actions || {})['study-switch'] = el => ST.switchTo(el.dataset.id);

  /* ---------------- 1.26.17.11: rename any plan — the active one or one kept aside ---------------- */
  // the change time is stamped, so the new name wins at the next sync over an older copy on another device
  ST.renamePlan = (id, name) => {
    name = String(name == null ? '' : name).replace(/\s+/g, ' ').trim().slice(0, 120); if (!name) return null;
    const p = ST.plan(); let pl = p && p.id === id ? p : null, entry = null;
    if (!pl) { entry = ST.shelf().find(x => x.id === id); pl = entry && entry.plan; }
    if (!pl) return null;
    if (pl.title === name) return { same: true, was: name, title: name };
    const was = pl.title; pl.title = name; pl.updatedAt = Date.now(); if (entry) entry.updatedAt = Date.now();
    return { was, title: name, dup: ST.allPlans().some(x => x.id !== id && low(x.plan.title) === low(name)) };
  };
  ST.renamePrompt = async id => {
    const x = ST.allPlans().find(y => y.id === (id || (ST.plan() || {}).id)); if (!x) return null;
    const v = await ED.ui.prompt({ title: 'Rename the study plan', label: 'Plan name', value: x.plan.title, ok: 'Rename', hint: 'Only the name changes — its subjects, sessions and ticks stay as they are.' });
    if (v == null) return null;
    if (!String(v).trim()) { ED.ui.toast('A plan needs a name'); return null; }
    ED.store.checkpoint('Rename plan'); const r = ST.renamePlan(x.id, v); ED.store.commit();
    if (r && !r.same) ED.ui.undoToast('Renamed “' + r.was + '” to “' + r.title + '”' + (r.dup ? ' — another plan has the same name' : ''));
    return r;
  };

  /* ---------------- copy subjects, topics, books from another plan ---------------- */
  /* 1.26.17.10 — copy whole subjects or single items. sel = {
       tracks:   Set of source subject ids copied whole (the subject itself, all its topics, books, lectures and papers),
       topics, books, lectures, readings: Sets of source item ids chosen one by one,
       dest:     { sourceSubjectId: activeSubjectId | 'new' } — where a subject's items go (default: the subject of the
                 same name in the active plan, else a new subject) }.
     The pre-1.26.17.10 form { tracks, loose: bool, items: bool } still works. A topic keeps its place under its parent
     when the parent is copied too (or the active plan has a topic of the parent's name), else it goes to the top level.
     Books, lectures and papers tied to a subject that the other plan no longer has count as not tied to a subject.
     Items already in the active plan (same name in the same place) are not copied twice. Nothing is taken from the
     other plan, and no sessions are copied. */
  ST.copyFrom = (srcId, sel) => {
    const p = ST.plan(), x = ST.shelf().find(y => y.id === srcId); if (!p || !x) return null;
    sel = sel || {};
    const src = x.plan, srcTr = new Map((src.tracks || []).map(t => [t.id, t]));
    const tied = y => (y && y.trackId && srcTr.has(y.trackId) ? y.trackId : '');
    const asSet = v => (v instanceof Set ? v : Array.isArray(v) ? new Set(v) : null);
    const whole = asSet(sel.tracks) || new Set();
    const pick = (list, ids, legacy) => { const S = asSet(ids); return (list || []).filter(y => y && (S ? S.has(y.id) || (tied(y) && whole.has(y.trackId)) : legacy(y))); };
    const topics = pick(src.topics, sel.topics, y => whole.has(y.trackId)).filter(y => srcTr.has(y.trackId));
    const books = pick(src.books, sel.books, y => (tied(y) ? whole.has(y.trackId) : !!sel.loose));
    const lectures = pick(src.lectures, sel.lectures, y => (tied(y) ? whole.has(y.trackId) : !!sel.loose));
    const readings = pick((src.items || []).filter(y => !y.sample), sel.readings, y => sel.items === true && (!tied(y) || whole.has(y.trackId)));
    const need = new Set(Array.from(whole).filter(id => srcTr.has(id)));
    topics.concat(books, lectures, readings).forEach(y => { const t = tied(y); if (t) need.add(t); });
    const dest = sel.dest || {}, map = {}, n = { tracks: 0, into: 0, topics: 0, books: 0, lectures: 0, items: 0, skipped: 0 };
    (src.tracks || []).forEach(t => {
      if (!need.has(t.id)) return;
      const want = dest[t.id], exact = p.tracks.find(y => low(y.name) === low(t.name));
      if (want && want !== 'new' && p.tracks.some(y => y.id === want)) { map[t.id] = want; n.into++; return; }
      if (exact) { map[t.id] = exact.id; n.into++; return; }
      const i = p.tracks.length, nt = { id: 'tr-' + U.uid('c'), copiedAt: Date.now(), name: t.name, short: t.short || '', day: null, slot: '', idx: i, color: t.color || SERIES[i % 8] };
      p.tracks.push(nt); map[t.id] = nt.id; n.tracks++;
    });
    const label = tid => { const dt = p.tracks.find(q => q.id === tid); return dt ? dt.short || dt.name : ''; };
    // topics: parents before children
    p.topics = p.topics || [];
    const byId = new Map((src.topics || []).map(y => [y.id, y]));
    const depth = y => { let d = 0, q = y; const seen = new Set(); while (q && q.parent && byId.has(q.parent) && !seen.has(q.parent) && d < 30) { seen.add(q.parent); q = byId.get(q.parent); d++; } return d; };
    const tmap = {};
    topics.slice().sort((a, b) => depth(a) - depth(b)).forEach(y => {
      const tid = map[y.trackId]; if (!tid) return;
      let par = null;
      if (y.parent) {
        if (tmap[y.parent]) par = tmap[y.parent];
        else { const sp = byId.get(y.parent); const ex = sp && p.topics.find(z => z.trackId === tid && low(z.name) === low(sp.name)); if (ex) par = ex.id; }
      }
      const have = p.topics.find(z => z.trackId === tid && low(z.name) === low(y.name) && (z.parent || null) === par);
      if (have) { if (y.url && !have.url) have.url = y.url; tmap[y.id] = have.id; n.skipped++; return; }
      const c = U.clone(y); c.id = U.uid('tp'); c.trackId = tid; c.updatedAt = Date.now(); delete c.auto; delete c.stat;   // progress belongs to the plan it was made in
      if (par) c.parent = par; else delete c.parent;
      tmap[y.id] = c.id; p.topics.push(c); n.topics++;
    });
    // books and lectures
    [['books', books, 'bk'], ['lectures', lectures, 'lc']].forEach(([k, list, pre]) => {
      p[k] = p[k] || [];
      list.forEach(y => {
        if (p[k].some(z => low(z.title) === low(y.title))) { n.skipped++; return; }
        const t = tied(y), c = U.clone(y); c.id = U.uid(pre); c.trackId = t ? map[t] || '' : ''; c.updatedAt = Date.now();
        if (c.trackId) c.track = label(c.trackId);
        p[k].push(c); n[k]++;
      });
    });
    // papers, patents and reading
    if (readings.length) {
      p.items = p.items || []; p.srcCats = p.srcCats || [];
      (src.srcCats || []).forEach(c => { if (!p.srcCats.some(z => z.id === c.id)) p.srcCats.push(U.clone(c)); });
      readings.forEach(y => {
        if (p.items.some(z => low(z.title) === low(y.title) && z.kind === y.kind)) { n.skipped++; return; }
        const t = tied(y), c = U.clone(y); c.id = U.uid('ri'); c.trackId = t ? map[t] || '' : ''; c.updatedAt = Date.now();
        c.track = c.trackId ? label(c.trackId) : (t ? '' : c.track || '');
        p.items.push(c); n.items++;
      });
    }
    p.updatedAt = Date.now();
    return n;
  };
})();
