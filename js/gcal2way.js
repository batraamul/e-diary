/* E-Diary — changes made in Google Calendar come back (1.26.17.51). Only for items this diary has put into Google Calendar (data.gcal.map):
   a new time, date, length, title or place there changes the task, event or study session here. The later change wins. Removing one in Google never
   deletes anything in the diary: the item is only marked "not in Google Calendar". Repeating items and reminders (gcal.rem) are left as they are.
   Google is asked only for what changed since the last look (updatedMin), before each sync and every few minutes while the diary is open.
   Works with the Google sign-in; inside Claude (connector) it is off. Off switch: settings.gcal.two = false. This device: localStorage "e-diary-gpull" = { cal, at }. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, M = ED.model, GC = ED.gcal, K = 'e-diary-gpull', G2 = (ED.gcal2 = {});
  const D = () => ED.store.data, G = () => D().settings.gcal || {}, cal = () => G().calendarId || 'primary';
  G2.on = () => G().two !== false && !!G().on && GC.via() === 'api' && !GC.blocked();
  const bare = s => String(s || '').replace(/^(✓|📚)\s*/u, '').replace(/^\[[A-D]\d*\]\s*/, '').trim();
  const local = x => { const d = new Date(x); return isNaN(d) ? null : { k: U.key(d), t: U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()), ms: +d }; };
  /* what a Google event says: { k, t (null = all day), min, title, loc } */
  const read = ev => { const s = ev.start || {}, f = ev.end || {}; if (s.dateTime) { const a = local(s.dateTime), b = f.dateTime ? local(f.dateTime) : null; if (!a) return null; return { k: a.k, t: a.t, min: b ? Math.max(5, Math.round((b.ms - a.ms) / 60000)) : 30, title: ev.summary || '', loc: ev.location || '' }; } return s.date ? { k: s.date, t: null, min: 0, title: ev.summary || '', loc: ev.location || '', days: f.date ? U.diffDays(s.date, f.date) : 1 } : null; };
  const item = key => { const id = key.slice(2); return key[0] === 't' ? M.task(id) : key[0] === 'e' ? M.event(id) : ED.study && ED.study.session(id); };
  /* put one change into the diary; returns what to say, or '' when nothing differs */
  G2.apply = (key, ev) => {
    const x = item(key), was = GC.bodyFor(key), n = read(ev); if (!x || !was || !n || x.repeat || ev.recurrence) return ''; const o = read(was); if (!o) return '';
    const time = n.k !== o.k || n.t !== o.t, len = n.t && n.min !== o.min, ti = bare(n.title), title = key[0] !== 's' && ti && ti !== bare(o.title), loc = key[0] === 'e' && n.loc !== o.loc; if (!time && !len && !title && !loc) return ''; if (!n.t && n.days > 1 && key[0] !== 'e') return '';
    if (key[0] === 't') { if (time) { x.date = n.k; x.time = n.t; x.allDay = !n.t; } if (len) x.dur = n.min; if (title) x.title = ti; }
    else if (key[0] === 'e') { if (time || len) { x.date = n.k; x.allDay = !n.t; if (n.t) { x.start = n.t; x.end = U.fromMin(Math.min(1439, U.toMin(n.t) + n.min)); } } if (title) x.title = ti; if (loc) x.location = n.loc; }
    else { if (!n.t) return ''; x.date = n.k; x.time = n.t; if (len) x.min = n.min; const w = ED.study.weekOf(n.k); x.week = w ? w.n : 0; }
    x.updatedAt = Date.now(); return (bare(n.title) || 'An item') + (time || len ? ', ' + U.fmtDM(x.date) + (n.t ? ' ' + U.fmtTime(n.t, D().settings.h12) : '') : '');
  };
  let busy = false, last = 0;
  G2.pull = async force => {
    if (!G2.on() || !GC.connected() || busy || (!force && Date.now() - last < 60000)) return 0; const map = D().gcal.map, ids = new Map(Object.keys(map).filter(k => map[k] && map[k].id).map(k => [map[k].id, k])); if (!ids.size) return 0;
    busy = true; last = Date.now(); const t0 = new Date(Date.now() - 5000).toISOString(); let c = U.lsGet(K, null); if (!c || c.cal !== cal()) { U.lsSet(K, { cal: cal(), at: t0 }); busy = false; return 0; }   // the first look only sets the starting point
    try {
      const evs = []; let tok = '', n = 0; const old = Date.now() - new Date(c.at).getTime() > 25 * 86400000, from = old ? new Date(Date.now() - 25 * 86400000).toISOString() : c.at;
      do { const r = await GC.api('GET', '/calendars/' + encodeURIComponent(cal()) + '/events?singleEvents=false&showDeleted=true&maxResults=250&updatedMin=' + encodeURIComponent(from) + (tok ? '&pageToken=' + encodeURIComponent(tok) : '')); ((r && r.items) || []).forEach(x => { if (ids.has(x.id)) evs.push(x); }); tok = (r && r.nextPageToken) || ''; } while (tok && ++n < 8);
      const said = [], gone = []; let cp = false; const mark = () => { if (!cp) { ED.store.checkpoint('From Google Calendar'); cp = true; } };
      evs.forEach(ev => {
        const key = ids.get(ev.id), m = D().gcal.map[key], x = item(key); if (!m || !x) return; if (ev.status === 'cancelled') { mark(); const gc = D().gcal; gc.no = gc.no || {}; gc.no[key] = 1; delete gc.map[key]; gone.push(x.title || 'A study session'); return; }
        const b = GC.bodyFor(key), mine = b && GC.hash(b) !== m.h; if (mine && (x.updatedAt || 0) >= new Date(ev.updated || 0).getTime()) return;   // changed here later than there: the sync sends ours
        const probe = U.clone(x); mark(); const s = G2.apply(key, ev); if (s) said.push(s); else Object.assign(x, probe);
      });
      U.lsSet(K, { cal: cal(), at: t0 }); if (said.length || gone.length) { ED.store.commit(); ED.ui.undoToast(said.length ? 'From Google Calendar: ' + said[0] + (said.length > 1 ? ' and ' + (said.length - 1) + ' more' : '') : '“' + gone[0] + '”' + (gone.length > 1 ? ' and ' + (gone.length - 1) + ' more' : '') + ' removed in Google Calendar. Kept in the diary'); } else if (cp) ED.store.undoStack.pop();
      return said.length + gone.length;
    } finally { busy = false; }
  };
  setInterval(() => { if (document.visibilityState === 'visible' && ED.store && ED.store.data) G2.pull().catch(() => {}); }, 180000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ED.store && ED.store.data) G2.pull().catch(() => {}); });
})();
