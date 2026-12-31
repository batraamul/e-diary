/* E-Diary — reminders when the diary is closed (1.26.17.45). A web page cannot ring while it is closed, so medicines, bills and last dates are written
   to the linked Google Calendar (js/gcal.js) as short events with an alert, and the phone's own calendar app shows them.
     medicines   one event for each time of the day, for the next 14 days (kept rolling; paused, ended and already ticked doses are left out)
     bills       09:00 on the due day, alerts then and a day before: bills, renewals, premiums, meter bills, planned withdrawals
     last dates  09:00 on the day, alerts then and three days before: Govt jobs, applications, exam forms, revised papers
   Settings: settings.gcal.rem = { on, med, only (medicines marked "Remind me" only), names (write their names), bill, last }; nothing is sent before you turn it on.
   What is in Google: data.gcal.rem = { key: { id, h, cal, s } }, apart from gcal.map so that an older version on another device leaves it alone. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc, A = (ED.actions = ED.actions || {}), CR = (ED.calrem = {}), DAYS = 14, AHEAD = 60, FROM = 'From E-Diary (reminder)';
  const D = () => ED.store.data, G = () => D().settings.gcal || {}, DEF = { on: false, med: true, only: false, names: false, bill: true, last: true };
  CR.opt = () => Object.assign({}, DEF, G().rem || {}); CR.on = () => !!CR.opt().on; CR.isMine = x => String((x && x.desc) || '').indexOf(FROM) >= 0;
  const body = (key, title, text, k, t, len, mins) => { const a = U.toMin(t), b = Math.min(1439, a + len), tz = CR.tz; return { summary: title, description: text + '\n\n' + FROM, extendedProperties: { private: { ediary: key } }, reminders: { useDefault: false, overrides: mins.map(m => ({ method: 'popup', minutes: m })) }, transparency: 'transparent', start: { dateTime: k + 'T' + U.fromMin(a) + ':00', timeZone: tz }, end: { dateTime: k + 'T' + U.fromMin(b) + ':00', timeZone: tz } }; };
  try { CR.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) { CR.tz = 'UTC'; }
  const meds = (o, out) => {
    if (!ED.health) return; const t0 = U.today();
    for (let i = 0; i < DAYS; i++) {
      const k = U.addDays(t0, i), at = {}; ED.health.doses(k).forEach(x => { if (!x.m.sample && (!o.only || x.m.remind)) (at[x.t] = at[x.t] || []).push(x); });
      Object.keys(at).forEach(t => { const l = at[t]; if (!/^\d\d:\d\d$/.test(t) || l.every(x => x.st)) return; const key = 'm:' + k + '@' + t, n = l.map(x => x.m.name + (x.m.dose ? ' ' + x.m.dose : '')); out.set(key, body(key, o.names ? 'Medicine: ' + n.join(', ') : U.plural(l.length, 'medicine') + ' to take', 'Tick them in E-Diary, Health.', k, t, 10, [0])); });
    }
  };
  const bills = (o, out) => {
    if (!ED.finance) return; const t0 = U.today(), seen = new Set(), add = (kind, id, date, name) => { const key = 'b:' + kind + ':' + id + ':' + date; if (!U.isKey(date) || date < t0 || seen.has(key)) return; seen.add(key); out.set(key, body(key, ({ renewal: 'Renewal due ', bill: 'Bill due ', meter: 'Bill due ' }[kind] || 'Due ') + U.fmtDM(date) + ': ' + name, 'Mark it paid in E-Diary, Finance.', date, '09:00', 15, [1440, 0])); };
    ED.finance.dues().forEach(x => { if (x.kind !== 'purchase' && x.kind !== 'sip' && !(x.item && x.item.sample)) add(x.kind, (x.item && x.item.id) || x.key || x.name, x.date, String(x.name || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/ — renewal$/, '')); });
    /* the bills of the coming month, so that one due on the 1st is not missed */
    const m = U.addMonths(U.firstOfMonth(t0), 1), mk = m.slice(0, 7); D().finance.bills.forEach(b => { if (b.active !== false && !b.sample && !(b.paid && b.paid[mk])) add('bill', b.id, mk + '-' + U.pad(Math.min(b.dueDay || 1, U.daysInMonth(+m.slice(0, 4), +m.slice(5, 7) - 1))), b.name); });
  };
  const lasts = (o, out) => {
    const d = D(), t0 = U.today(), lim = U.addDays(t0, AHEAD), add = (kind, id, date, title) => { if (!U.isKey(date) || date < t0 || date > lim) return; const key = 'l:' + kind + ':' + id + ':' + date; out.set(key, body(key, 'Last date ' + U.fmtDM(date) + ': ' + title, 'See it in E-Diary.', date, '09:00', 15, [4320, 0])); }, nm = (a, b) => [a, b].filter(Boolean).join(', '), apps = (d.apps && d.apps.list) || [];
    ((d.jobs && d.jobs.items) || []).forEach(j => { if ((!j.status || j.status === 'interested') && !j.sample && !apps.some(a => a.jobId === j.id)) add('job', j.id, j.lastDate, 'apply for ' + nm(j.post, j.org)); });
    apps.forEach(a => { if (a.stage === 'Preparing' || a.stage === 'Given to my office') add('app', a.id, a.lastDate, 'application for ' + nm(a.post, a.org)); });
    ((d.exam && d.exam.list) || []).forEach(x => { if (!x.sample && (!x.status || x.status === 'Planning')) add('exam', x.id, x.apply, 'form of ' + x.name); });
    ((d.papers && d.papers.list) || []).forEach(p => { if (p.stage === 'Revision') add('paper', p.id, p.revDue, 'send the revised paper, ' + String(p.title || '').slice(0, 70)); });
  };
  /* key → Google event: what the calendar should hold now */
  CR.want = force => { const o = CR.opt(), out = new Map(); if (!o.on && !force) return out; [['med', meds], ['bill', bills], ['last', lasts]].forEach(x => { if (o[x[0]]) try { x[1](o, out); } catch (err) { console.warn('[e-diary] calendar reminders', x[0], err); } }); return out; };
  CR.count = force => { const o = { m: 0, b: 0, l: 0 }; CR.want(force).forEach((v, k) => { o[k[0]]++; }); return o; };
  /* worth asking for Google's pass? A bill or date within ten days, or medicines that would run out within a week */
  CR.urgent = ops => { const near = U.addDays(U.today(), 10); if (ops.some(x => x.op !== 'delete' && x.key[0] !== 'm' && x.key.slice(-10) <= near)) return true; if (!ops.some(x => x.op === 'insert')) return false; const lim = U.addDays(U.today(), 7), last = Object.keys((D().gcal && D().gcal.rem) || {}).filter(k => k[0] === 'm').map(k => k.slice(2, 12)).sort().pop(); return !last || last < lim; };

  const say = o => { const c = CR.count(true); return [o.med && c.m ? 'medicines' : '', o.bill && c.b ? 'bills' : '', o.last && c.l ? 'last dates' : ''].filter(Boolean); };
  CR.notice = () => { if (!G().on || G().rem || (ED.env && ED.env.file)) return ''; const l = say(DEF); if (!l.length) return ''; return '<div class="notice info">' + ED.icon('bell') + '<span class="grow"><b>Reminders on your phone:</b> let Google Calendar alert you for ' + e(l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0]) + ', also when the diary is closed?</span><button type="button" class="btn small primary" data-act="calrem-on">Turn on</button><button type="button" class="btn small" data-act="open-settings" data-tab="gcal">Choose</button><button type="button" class="btn small ghost" data-act="calrem-no">Not now</button></div>'; };
  const set = o => { G().rem = Object.assign(CR.opt(), o); ED.store.commit(); if (G().on && ED.gcal) ED.gcal.sync(true); };
  A['calrem-on'] = () => set({ on: true });
  A['calrem-no'] = () => { G().rem = Object.assign(CR.opt(), { on: false }); ED.store.commit(); ED.ui.toast('You can turn it on later in Settings, Google Calendar'); };
  CR.settingsHtml = () => {
    const o = CR.opt(), c = CR.count(true), sw = (k, t, hint) => '<div class="set-row"><label class="switch"><input type="checkbox" data-rem="' + k + '"' + (o[k] ? ' checked' : '') + '><span class="track"></span><span>' + e(t) + '</span></label>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</div>';
    return '<h3 class="set-h">Reminders when the diary is closed</h3><p class="hint">These go to Google Calendar as short events, and your phone’s calendar app alerts you. ' + (G().on ? '' : 'Link Google Calendar above first. ') + 'Keep notifications on for the Google Calendar app.</p>' + sw('on', 'Send reminders to Google Calendar', '') +
      '<div class="' + (o.on ? '' : 'gc-auto-off') + '">' + sw('med', 'Medicines' + (c.m ? ' (' + c.m + ' reminders in 14 days)' : ''), 'One alert for each time of the day. It covers 14 days and is extended whenever the diary is open.') + sw('only', 'Only medicines marked “Remind me”', '') + sw('names', 'Write the names of the medicines', 'Off: the alert says only how many to take, because others may see your calendar.') + sw('bill', 'Bills, renewals and premiums' + (c.b ? ' (' + c.b + ')' : ''), 'A day before and at 9:00 AM on the due day.') + sw('last', 'Last dates of jobs, applications, exam forms and papers' + (c.l ? ' (' + c.l + ')' : ''), 'Three days before and at 9:00 AM on the day.') + '</div>';
  };
  CR.bind = b => b.querySelectorAll('[data-rem]').forEach(x => x.addEventListener('change', () => { set({ [x.dataset.rem]: x.checked }); ED.settings.refresh(); }));
})();
