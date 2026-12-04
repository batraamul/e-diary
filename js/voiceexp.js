/* E-Diary — 1.26.14: expenses from the voice-command phone app (Expense Voice).
   The phone app saves what you spoke as a JSON file ({ app: 'E-Diary Expenses', kind: 'finance-records', records: [ …money
   records… ], categories }); other reasonable shapes (a list of {amount, date, description, category}) are read too. The diary can
     · take that file by hand (Finance → Money → 🎙 Voice → Upload the file): a preview lists every entry with the
       category it will go to (you can change any), then adds the ones you keep;
     · pick the files up by itself from a folder on this computer (Chrome / Edge: a folder the app or Google Drive for
       desktop saves into) or from a Google Drive folder (read-only access, the same Client ID as Drive sync).
   Data integrity: an entry becomes an ordinary Money record that keeps the app's own id (or one made from the entry
   itself, `fr-vx-…`), so
     · the same entry is never added twice — not from the same file read again, a newer file that repeats it, or two
       devices adding it at once (sync merges records by id);
     · a record you deleted is not brought back (its deletion marker is checked);
     · one that matches a record already there (same date, amount and description — typed by hand, or the app's .csv
       imported through Import records) is not added by itself;
     · a whole-diary backup is refused (that is Settings → Import backup);
     · nothing already in the diary is changed: no other record, category, budget or setting is touched.
   Everything works like a record you typed: edit, delete, Undo right after, budgets, graphs and sync. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const VX = (ED.voiceExp = {});
  const D = () => ED.store.data, F = () => D().finance;
  const CFG = () => (F() && F().voice && typeof F().voice === 'object' ? F().voice : {});                     // reading the settings never changes the diary
  const CFGW = () => { const f = F(); if (!f.voice || typeof f.voice !== 'object') f.voice = {}; return f.voice; };
  const FN = () => ED.finance;

  /* ---------------- reading the app's file (any reasonable shape) ---------------- */
  const low = v => String(v == null ? '' : v).trim().toLowerCase();
  const pickKey = (o, names) => { for (const n of names) { for (const k in o) if (low(k) === n && o[k] != null && o[k] !== '') return o[k]; } return undefined; };
  const A_AMT = ['amount', 'amt', 'value', 'price', 'cost', 'total', 'spent', 'expense', 'rupees', 'inr', 'money', 'sum'];
  const A_DATE = ['date', 'day', 'expensedate', 'expense_date', 'spenton', 'spent_on', 'on', 'datetime', 'timestamp', 'time_stamp', 'createdat', 'created_at', 'created', 'recordedat', 'recorded_at', 'when', 'time'];
  const A_DESC = ['description', 'desc', 'item', 'title', 'name', 'note', 'notes', 'details', 'purpose', 'what', 'text', 'remark', 'remarks', 'transcript', 'spoken', 'spokentext', 'voicetext', 'raw'];
  const A_CAT = ['category', 'cat', 'categoryname', 'category_name', 'head', 'tag', 'group', 'kind'];
  const A_PAY = ['paymentmode', 'payment_mode', 'payment', 'paymentmethod', 'payment_method', 'mode', 'method', 'paidby', 'paid_by', 'paidvia', 'paid_via', 'account', 'source', 'wallet'];
  const A_ID = ['id', 'uuid', 'entryid', 'entry_id', '_id', 'key', 'uid'];
  const A_TYPE = ['type', 'txntype', 'transactiontype', 'direction', 'flow'];
  const amountOf = v => {
    if (typeof v === 'number') return v;
    const s = String(v == null ? '' : v).replace(/[,\s]/g, '').replace(/(rs\.?|inr|₹|rupees?)/gi, '');
    const m = s.match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN;
  };
  // dates: ISO (with a time zone → local day), epoch seconds / milliseconds, or what the statement import reads (05/12/2026, 5 Dec 2026 …)
  const dayOf = v => {
    if (v == null || v === '') return null;
    if (typeof v === 'number' || /^\d{10,13}$/.test(String(v).trim())) { const n = +v, ms = n > 1e11 ? n : n > 1e9 ? n * 1000 : NaN; if (ms) return U.key(new Date(ms)); }
    const s = String(v).trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(Z|[+-]\d{2}:?\d{2})$/.test(s)) { const t = Date.parse(s); if (!isNaN(t)) return U.key(new Date(t)); }
    return ED.xlsx.anyDate(s);
  };
  const timeOf = v => { const m = String(v == null ? '' : v).match(/(?:T|\s)(\d{1,2}):(\d{2})/); return m ? U.pad(+m[1]) + ':' + m[2] : ''; };
  const looksLikeEntry = o => o && typeof o === 'object' && !Array.isArray(o) && Number.isFinite(amountOf(pickKey(o, A_AMT)));
  // find the list of entries: an array, or {expenses|entries|items|records|transactions|data: […]}, or {'2026-12-04': […]}
  const findList = (j, depth) => {
    if (Array.isArray(j)) return j.some(looksLikeEntry) ? j.map(x => [x, null]) : [];
    if (!j || typeof j !== 'object' || depth > 3) return [];
    const keys = Object.keys(j);
    for (const k of ['expenses', 'entries', 'items', 'records', 'transactions', 'data', 'list', 'logs']) {
      const hit = keys.find(x => low(x) === k); if (hit) { const r = findList(j[hit], depth + 1); if (r.length) return r; }
    }
    const byDay = keys.filter(k => ED.xlsx.anyDate(k) && Array.isArray(j[k]));
    if (byDay.length) return [].concat(...byDay.map(k => j[k].filter(looksLikeEntry).map(x => [x, ED.xlsx.anyDate(k)])));
    for (const k of keys) { const r = findList(j[k], depth + 1); if (r.length) return r; }
    return [];
  };
  // a short, stable fingerprint (two 32-bit FNV-1a hashes)
  const hash = s => { let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0; } return a.toString(36) + b.toString(36); };
  const isBackup = j => !!(j && typeof j === 'object' && !Array.isArray(j) && ((j.app === 'E-Diary' && j.data) || (j.meta && j.finance && (j.tasks || j.days || j.settings))));
  /* the Expense Voice app's own file (its "kind": "finance-records"): each entry is already an E-Diary money record
     { id, date, type, amount, categoryId, accountId, desc, notes, createdAt, updatedAt }, with the category names in
     "categories". Its own id is kept, so the same expense is the same record wherever and however often it is read. */
  const fromApp = (j, fileName) => {
    const names = {}; (Array.isArray(j.categories) ? j.categories : []).forEach(c => { if (c && c.id) names[c.id] = c.name; });
    const out = [], ids = new Set();
    (Array.isArray(j.records) ? j.records : []).forEach(r => {
      if (!r || typeof r !== 'object') return;
      const type = r.type === 'income' ? 'income' : (r.type === 'expense' || r.type == null) ? 'expense' : null; if (!type) return;   // no transfers from a file
      const amount = Math.round(Math.abs(amountOf(r.amount)) * 100) / 100; if (!(amount > 0)) return;
      const date = /^\d{4}-\d{2}-\d{2}$/.test(String(r.date)) ? r.date : dayOf(r.date); if (!date) return;
      const desc = String(r.desc == null ? '' : r.desc).replace(/\s+/g, ' ').trim().slice(0, 140), notes = String(r.notes == null ? '' : r.notes).trim().slice(0, 500);
      let id = typeof r.id === 'string' && /^[\w-]{3,64}$/.test(r.id) ? r.id : 'fr-vx-' + hash([date, type, amount, low(desc), r.createdAt || ''].join('|'));
      if (ids.has(id)) return; ids.add(id);
      const pm = notes.match(/paid\s+(?:by|via|with|from|through)\s+([^·,;]+)/i);
      out.push({ id, date, time: '', amount, desc: desc || names[r.categoryId] || 'Expense', cat: names[r.categoryId] || String(r.category || ''), catId: r.categoryId || '', accId: r.accountId || '',
        pay: pm ? pm[1].trim() : '', notes, createdAt: Number.isFinite(r.createdAt) ? r.createdAt : null, type, file: fileName || '', app: true });
    });
    return out;
  };
  VX.parse = (json, fileName) => {
    if (isBackup(json)) throw new Error('“' + (fileName || 'This file') + '” is a whole-diary backup, not expenses — use Settings → Backup & Sync → Import backup for it.');
    if (json && (json.kind === 'finance-records' || json.app === 'E-Diary Expenses') && Array.isArray(json.records)) return fromApp(json, fileName);
    const list = findList(json, 0), seen = {}, out = [];
    list.forEach(([o, dayKey]) => {
      if (!looksLikeEntry(o)) return;
      let amount = amountOf(pickKey(o, A_AMT));
      const tRaw = low(pickKey(o, A_TYPE));
      const income = /income|credit|received|^in$/.test(tRaw) || (amount < 0 && /refund/.test(low(pickKey(o, A_DESC))));
      amount = Math.round(Math.abs(amount) * 100) / 100; if (!(amount > 0)) return;
      const dRaw = pickKey(o, A_DATE), date = dayOf(dRaw) || dayKey || dayOf(pickKey(o, ['time'])) || null;
      if (!date) return;
      const desc = String(pickKey(o, A_DESC) || '').replace(/\s+/g, ' ').trim().slice(0, 140);
      const cat = String(pickKey(o, A_CAT) || '').trim(), pay = String(pickKey(o, A_PAY) || '').trim(), time = timeOf(dRaw);
      const own = pickKey(o, A_ID);
      let key;
      if (own != null && own !== '') key = 'id:' + String(own);
      else { const sig = [date, time, amount, low(desc), low(cat)].join('|'); seen[sig] = (seen[sig] || 0) + 1; key = 'sig:' + sig + '#' + seen[sig]; }   // two identical teas on one day stay two
      out.push({ id: 'fr-vx-' + hash(key), date, time, amount, desc: desc || cat || 'Voice entry', cat, pay, type: income ? 'income' : 'expense', file: fileName || '' });
    });
    return out;
  };

  let seen = { dir: {}, drive: {}, ids: {} };   // this device only — see “which files were read already” below

  /* ---------------- category and account for an entry ---------------- */
  const ALIAS = [
    [/food|dining|restaurant|eat|meal|snack|tea|coffee|lunch|dinner|breakfast|entertain|movie|leisure|outing/, 'fc-food'], [/grocer|vegetable|fruit|milk|kirana|ration|provision/, 'fc-grocery'],
    [/fuel|petrol|diesel|cng/, 'fc-transport'], [/transport|cab|taxi|auto|metro|bus|commute|parking|toll|conveyance/, 'fc-transport'], [/travel|trip|flight|train|hotel|tour|holiday/, 'fc-travel'],
    [/electric|water|gas|utilit|bill/, 'fc-utility'], [/mobile|phone|recharge|internet|broadband|wifi|dth/, 'fc-phone'], [/health|medic|doctor|pharma|hospital|clinic/, 'fc-health'],
    [/educat|book|school|fee|tuition|course|stationer/, 'fc-edu'], [/shop|cloth|apparel|shoe|electronic|amazon|flipkart/, 'fc-shop'], [/rent|house|home|maintenance|repair/, 'fc-home'],
    [/gift|donat|charity|temple|puja|pooja/, 'fc-gifts'], [/insur|premium/, 'fc-ins'], [/emi|loan/, 'fc-emi'],
  ];
  const words = s => low(s).split(/[^a-z0-9ऀ-ॿ]+/).filter(w => w.length > 2);
  VX.catFor = x => {
    const cats = F().cats.filter(c => c.kind === x.type);
    if (x.catId && cats.some(c => c.id === x.catId)) return x.catId;   // the app uses the diary's own category ids (fc-grocery, fc-food …)
    const c0 = low(x.cat);
    if (c0) {
      const m = cats.find(c => low(c.name) === c0); if (m) return m.id;
      const cw = words(x.cat); const n = cats.find(c => { const w = words(c.name); return cw.some(a => w.some(b => b === a || (a.length > 4 && (b.indexOf(a) === 0 || a.indexOf(b) === 0)))); }); if (n) return n.id;
      for (const [re, id] of ALIAS) if (re.test(c0) && cats.some(c => c.id === id)) return id;
    }
    const g = FN().guess(x.desc + ' ' + x.cat, x.type); if (g) return g;
    for (const [re, id] of ALIAS) if (re.test(low(x.desc)) && cats.some(c => c.id === id)) return id;
    return x.type === 'income' ? (FN().cat('fc-otherin') ? 'fc-otherin' : (cats[0] || {}).id) : (FN().cat('fc-other') ? 'fc-other' : (cats[0] || {}).id);
  };
  VX.accountFor = x => {
    const acc = F().accounts, p = low(x.pay), def = CFG().account || null;
    if (x.accId && acc.some(a => a.id === x.accId)) return x.accId;
    if (!p) return def && acc.some(a => a.id === def) ? def : null;
    const byName = acc.find(a => low(a.name) === p) || acc.find(a => words(a.name).some(w => words(p).indexOf(w) >= 0));
    if (byName) return byName.id;
    const type = /cash/.test(p) ? 'cash' : /card|credit|debit/.test(p) ? 'card' : /upi|gpay|google ?pay|phonepe|paytm|bhim|wallet/.test(p) ? 'wallet' : '';
    const byType = type && acc.find(a => a.type === type);
    return byType ? byType.id : def && acc.some(a => a.id === def) ? def : null;
  };
  // what happens to each entry: new, already in the diary, or deleted by you earlier
  // (deletion markers last 120 days; this device also remembers every voice entry it added, so an older deletion holds too)
  // 'same': a record with the same date, amount and description is already there (typed by hand, or a bank statement /
  // the app's .csv imported earlier) — not added by itself; in the list you can still tick it
  const sig = r => r.date + '|' + r.type + '|' + (+r.amount) + '|' + low(r.desc);
  VX.sameSet = () => new Set(F().records.map(sig));
  const status = (x, same) => F().records.some(r => r.id === x.id) ? 'have' : ((D().meta && D().meta.gone && D().meta.gone[x.id]) || seen.ids[x.id]) ? 'gone' : (same || VX.sameSet()).has(sig(x)) ? 'same' : 'new';
  const toRecord = (x, catId, accId) => {
    const r = { id: x.id, date: x.date, type: x.type, amount: x.amount, categoryId: catId, accountId: accId || null, desc: x.desc,
      notes: x.app ? [x.notes, 'From Expense Voice'].filter(Boolean).join(' · ')
        : 'From the voice app' + (x.time ? ' · ' + x.time : '') + (x.pay ? ' · ' + x.pay : '') + (x.cat ? ' · said: ' + x.cat : '') + (x.file ? ' · ' + x.file : ''),
      src: 'voice' };
    if (x.createdAt) r.createdAt = x.createdAt;
    return r;
  };
  // adds the new entries; returns how many were added (no checkpoint/commit here)
  const addAll = (items, choose) => {   // choose: what you ticked in the list — only then is an entry you deleted earlier added back
    let n = 0; const same = VX.sameSet();   // taken before adding: two equal entries in one file (two teas) are both added
    items.forEach(x => {
      const st = status(x, same); if (st === 'have' || (st !== 'new' && !choose)) return;
      const c = choose ? choose(x) : { cat: VX.catFor(x), acc: VX.accountFor(x) };
      if (!c || c.skip) return;
      FN().addRecord(toRecord(x, c.cat, c.acc)); seen.ids[x.id] = 1; n++;
    });
    return n;
  };

  /* ---------------- upload by hand: preview, then add ---------------- */
  const readJson = async file => { const t = await file.text(); try { return JSON.parse(t.replace(/^﻿/, '')); } catch (err) { throw new Error('“' + file.name + '” is not a JSON file the diary can read.'); } };
  VX.upload = async () => {
    const files = await U.pickFile('.json,application/json', true);
    return VX.fromFiles(files || []);
  };
  VX.fromFiles = async list => {   // also used by Finance → ⋯ → Import records for a .json file
    list = Array.from(list || []);
    if (!list.length) return;
    let items = [];
    try { for (const f of list) items = items.concat(VX.parse(await readJson(f), f.name)); }
    catch (err) { ED.ui.toast(err.message || String(err), { kind: 'err', timeout: 8000 }); return; }
    if (!items.length) { ED.ui.toast('No expenses found in ' + (list.length === 1 ? '“' + list[0].name + '”' : 'these files') + ' — each entry needs an amount and a date.', { kind: 'err', timeout: 9000 }); return; }
    const uniq = []; const ids = new Set(); items.forEach(x => { if (!ids.has(x.id)) { ids.add(x.id); uniq.push(x); } });
    VX.preview(uniq, list.map(f => f.name).join(', '));
  };
  VX.preview = (items, from) => {
    const cats = t => F().cats.filter(c => c.kind === t);
    const opt = (v, l, s) => '<option value="' + e(v) + '"' + (s ? ' selected' : '') + '>' + e(l) + '</option>';
    const M$ = v => FN().money ? FN().money(v) : v;
    const rows = items.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const same = VX.sameSet(), st0 = rows.map(x => status(x, same)), fresh = rows.filter((x, i) => st0[i] === 'new');
    const body = '<p class="hint">From ' + e(from) + ': ' + U.plural(rows.length, 'entry', 'entries') + (rows.length - fresh.length ? ' — ' + (rows.length - fresh.length) + ' already in your diary (or deleted by you), so not ticked' : '') + '. Change a category or account if needed, untick what you do not want, then add. Only these expenses are added; nothing already in the diary changes.</p>' +
      '<div class="vx-wrap"><table class="vx-table"><thead><tr><th></th><th>Date</th><th>What</th><th class="num">Amount</th><th>Category</th><th>Account</th></tr></thead><tbody>' +
      rows.map((x, i) => {
        const st = st0[i], on = st !== 'have', cid = VX.catFor(x), aid = VX.accountFor(x);
        return '<tr class="' + (st === 'new' ? '' : 'vx-old') + '" data-i="' + i + '"><td><input type="checkbox" class="vx-on"' + (st === 'new' ? ' checked' : st === 'have' ? ' disabled' : '') + ' aria-label="Add this one"></td>' +
          '<td>' + e(U.fmtShort(x.date)) + (x.time ? '<br><small class="hint">' + e(x.time) + '</small>' : '') + '</td>' +
          '<td>' + e(x.desc) + (x.type === 'income' ? ' <small class="hint">(received)</small>' : '') + (st === 'have' ? '<br><small class="hint">already added</small>' : st === 'gone' ? '<br><small class="hint">you deleted it earlier — tick to add it again</small>' : st === 'same' ? '<br><small class="hint">a record with this date, amount and description is already there — tick to add it anyway</small>' : '') + '</td>' +
          '<td class="num">' + e(M$(x.amount)) + '</td>' +
          '<td><select class="field vx-cat"' + (on ? '' : ' disabled') + '>' + cats(x.type).map(c => opt(c.id, (c.icon ? c.icon + ' ' : '') + c.name, c.id === cid)).join('') + '</select>' + (x.cat && !(x.app && x.catId === cid) ? '<br><small class="hint">' + (x.app ? 'on the phone: ' : 'said: ') + e(x.cat) + '</small>' : '') + '</td>' +
          '<td><select class="field vx-acc"' + (on ? '' : ' disabled') + '>' + opt('', '—', !aid) + F().accounts.map(a => opt(a.id, a.name, a.id === aid)).join('') + '</select>' + (x.pay ? '<br><small class="hint">' + e(x.pay) + '</small>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    ED.ui.modal({
      title: 'Voice expenses', cls: 'wide vx-modal', body,
      footer: '<button type="button" class="btn" data-mclose>Cancel</button><button type="button" class="btn primary" data-vx="add"' + (fresh.length ? '' : ' disabled') + '>Add ' + U.plural(fresh.length, 'expense') + '</button>',
      onMount(el, api) {
        const btn = el.querySelector('[data-vx="add"]');
        const count = () => { const n = el.querySelectorAll('.vx-on:checked').length; btn.textContent = 'Add ' + U.plural(n, 'expense'); btn.disabled = !n; };
        el.addEventListener('change', ev => { if (ev.target.classList.contains('vx-on')) count(); });
        btn.addEventListener('click', () => {
          const pick = new Map();
          el.querySelectorAll('tbody tr').forEach(tr => {
            const x = rows[+tr.dataset.i], on = tr.querySelector('.vx-on');
            if (on && on.checked) pick.set(x.id, { cat: tr.querySelector('.vx-cat').value, acc: tr.querySelector('.vx-acc').value || null });
          });
          if (!pick.size) return;
          ED.store.checkpoint('Voice expenses');
          const n = addAll(rows.filter(x => pick.has(x.id)), x => pick.get(x.id));
          CFGW().lastAt = Date.now(); CFGW().lastN = n;
          ED.store.commit(); settle(); api.close();
          ED.ui.undoToast(U.plural(n, 'expense') + ' added from the voice app');
        });
      },
    });
  };

  /* ---------------- automatic pick-up: a folder on this computer ---------------- */
  const dir = { handle: null, perm: '', name: '' };
  VX.dirSupported = () => typeof window.showDirectoryPicker === 'function' && !(ED.env && (ED.env.framed || ED.env.claude));
  const dirInit = async () => {
    if (!VX.dirSupported()) return;
    try { await ED.idb.open(); dir.handle = (await ED.idb.get('voice-dir')) || null; } catch (err) { dir.handle = null; }
    if (dir.handle) { dir.name = dir.handle.name; try { dir.perm = await dir.handle.queryPermission({ mode: 'read' }); } catch (err) { dir.perm = 'prompt'; } }
  };
  VX.linkDir = async () => {
    let h; try { h = await window.showDirectoryPicker({ id: 'ediary-voice', mode: 'read' }); } catch (err) { return false; }
    dir.handle = h; dir.name = h.name; dir.perm = 'granted';
    try { await ED.idb.set('voice-dir', h); } catch (err) { /* linked until the diary closes */ }
    return true;
  };
  VX.allowDir = async () => { if (!dir.handle) return false; try { dir.perm = await dir.handle.requestPermission({ mode: 'read' }); } catch (err) { dir.perm = 'denied'; } return dir.perm === 'granted'; };
  VX.forgetDir = async () => { try { await ED.idb.del('voice-dir'); } catch (err) { /* ignore */ } dir.handle = null; dir.perm = ''; dir.name = ''; };
  /* which files were read already: kept on this device only (not in the diary data, so looking for files never
     changes the diary or starts a sync). A file counts as read once none of its entries is still waiting to be added. */
  let pend = [];
  const OWN = /^e-diary(\s+—\s|-backup-)/i;   // “E-Diary — <device>.json” (Drive sync) and “e-diary-backup-<date>.json”
  const loadSeen = async () => { try { const v = await ED.idb.get('voice-seen'); if (v && typeof v === 'object') seen = { dir: v.dir || {}, drive: v.drive || {}, ids: v.ids || {}, at: v.at || 0 }; } catch (err) { /* start afresh */ } };
  const settle = () => {
    const same = VX.sameSet();
    pend = pend.filter(p => { if (p.items.some(x => status(x, same) === 'new')) return true; seen[p.store][p.key] = p.sig; return false; });
    F().records.forEach(r => { if (r.src === 'voice') seen.ids[r.id] = 1; });
    seen.at = Date.now();
    Promise.resolve().then(() => ED.idb.set('voice-seen', seen)).catch(() => {});
  };
  const note = (store, key, sig, list) => { pend = pend.filter(p => !(p.store === store && p.key === key)); pend.push({ store, key, sig, items: list }); };
  const readDir = async () => {
    const out = [];
    for await (const [name, h] of dir.handle.entries()) {
      if (h.kind !== 'file' || !/\.json$/i.test(name) || OWN.test(name)) continue;   // never the diary's own copies
      const f = await h.getFile(); const sig = f.size + ':' + f.lastModified;
      if (seen.dir[name] === sig) continue;
      let list = []; try { list = VX.parse(JSON.parse((await f.text()).replace(/^﻿/, '')), name); } catch (err) { /* not a voice file */ }
      note('dir', name, sig, list); out.push(...list);
    }
    return out;
  };

  /* ---------------- automatic pick-up: a Google Drive folder ---------------- */
  VX.driveReady = () => !!(ED.exercise && ED.exercise.driveTokenNow && ED.exercise.driveTokenNow());
  const readDrive = async interactive => {
    const X = ED.exercise; if (!X || !X.driveToken) throw new Error('Google Drive reading is not available in this copy.');
    const t = interactive ? await X.driveToken() : X.driveTokenNow(); if (!t) return null;
    const G = (u) => fetch('https://www.googleapis.com/drive/v3/' + u, { headers: { Authorization: 'Bearer ' + t } }).then(async r => {
      if (r.status === 403) { const j = await r.json().catch(() => ({})); throw new Error(/has not been used|disabled/i.test(JSON.stringify(j)) ? 'Turn on the Google Drive API for your Client ID’s project (Google Cloud Console).' : 'Google refused: ' + ((j.error && j.error.message) || r.status)); }
      if (!r.ok) throw new Error('Google Drive: ' + r.status); return r;
    });
    const fname = (CFG().driveFolder || 'Expense Voice').trim();
    const fq = encodeURIComponent("name = '" + fname.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
    const folders = (await (await G('files?q=' + fq + '&pageSize=10&fields=files(id,name)')).json()).files || [];
    if (!folders.length) throw new Error('No folder called “' + fname + '” in your Google Drive. Check the name under 🎙 Voice → Google Drive.');
    const out = [];
    for (const fo of folders) {
      const q = encodeURIComponent("'" + fo.id + "' in parents and trashed = false and (mimeType = 'application/json' or name contains '.json')");
      const files = (await (await G('files?q=' + q + '&orderBy=modifiedTime desc&pageSize=100&fields=files(id,name,modifiedTime)')).json()).files || [];
      for (const f of files) {
        if (seen.drive[f.id] === f.modifiedTime || OWN.test(f.name)) continue;
        let list = []; try { list = VX.parse(await (await G('files/' + f.id + '?alt=media')).json(), f.name); } catch (err) { /* not a voice file */ }
        note('drive', f.id, f.modifiedTime, list); out.push(...list);
      }
    }
    return out;
  };

  /* ---------------- one pick-up run ---------------- */
  let busy = false; const offered = new Set();
  VX.pickUp = async (opts) => {
    opts = opts || {};
    if (busy) return null; busy = true;
    const cfg = CFG(); let items = [], from = [], err = null;
    try {
      if (dir.handle && (dir.perm === 'granted' || (opts.interactive && await VX.allowDir()))) { items = items.concat(await readDir()); from.push('folder “' + dir.name + '”'); }
      if (cfg.driveOn && (VX.driveReady() || opts.interactive)) { const r = await readDrive(!!opts.interactive); if (r) { items = items.concat(r); from.push('Google Drive “' + (cfg.driveFolder || 'Expense Voice') + '”'); } }
    } catch (x) { err = x; } finally { busy = false; }
    const ids = new Set(), same = VX.sameSet(), uniq = items.filter(x => !ids.has(x.id) && ids.add(x.id) && status(x, same) === 'new');
    if (err && opts.interactive) ED.ui.toast(err.message || String(err), { kind: 'err', timeout: 9000 });
    if (!uniq.length) { settle(); if (opts.interactive && !err) ED.ui.toast(from.length ? 'No new voice expenses in the ' + from.join(' and ') : 'Link a folder or turn on Google Drive first'); return 0; }
    if (cfg.ask) {   // you see the list first: by itself it only tells you (once per new entry); Check now opens the list
      if (opts.interactive) { VX.preview(uniq, from.join(' and ')); return uniq.length; }
      const fresh = uniq.filter(x => !offered.has(x.id)); fresh.forEach(x => offered.add(x.id));
      if (fresh.length) ED.ui.toast('🎙 ' + U.plural(uniq.length, 'new voice expense') + ' to add', { action: 'Review', onAction: () => VX.preview(uniq, from.join(' and ')), timeout: 12000 });
      return uniq.length;
    }
    ED.store.checkpoint('Voice expenses');
    const n = addAll(uniq);
    CFGW().lastAt = Date.now(); CFGW().lastN = n;
    ED.store.commit(); settle();
    if (n) ED.ui.undoToast(U.plural(n, 'expense') + ' added from the voice app (' + from.join(' and ') + ')');
    return n;
  };
  // by itself: shortly after opening, every 10 minutes, and when the diary comes back to the screen
  let last = 0;
  const auto = () => {
    const cfg = D() && D().finance && D().finance.voice; if (!cfg || cfg.auto === false) return;
    if (Date.now() - last < 60000) return; last = Date.now();
    if ((dir.handle && dir.perm === 'granted') || (cfg.driveOn && VX.driveReady())) VX.pickUp({}).catch(() => {});
  };
  VX.start = async () => { await loadSeen(); await dirInit(); setTimeout(auto, 8000); setInterval(() => { last = 0; auto(); }, 10 * 60000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') auto(); }); };

  /* ---------------- the Voice expenses window ---------------- */
  VX.open = () => {
    const cfg = CFG();
    const draw = () => {
      const dirLine = !VX.dirSupported() ? '<p class="hint">Picking up from a folder works in Chrome or Edge on a computer. On a phone, use Google Drive below or upload the file.</p>'
        : dir.handle ? '<p>Linked: <b>📁 ' + e(dir.name) + '</b>' + (dir.perm === 'granted' ? ' <span class="chip ok-chip">reading</span>' : ' — <button type="button" class="btn small" data-vx="allow">Allow reading</button>') + ' <button type="button" class="btn small ghost" data-vx="forget">Unlink</button></p>'
        : '<p><button type="button" class="btn small" data-vx="link">' + ED.icon('upload') + 'Choose the folder…</button></p>';
      const acc = F().accounts;
      return '<section class="vx-sec"><h3>Upload the app’s file</h3><p class="hint">Choose the JSON file (or several) the voice app saved. You see every entry with its category before anything is added.</p>' +
        '<p><button type="button" class="btn primary" data-vx="upload">' + ED.icon('upload') + 'Upload the file…</button></p></section>' +
        '<section class="vx-sec"><h3>Pick up by itself — a folder on this computer</h3><p class="hint">The folder the voice app saves into — for example a folder of <b>Google Drive for desktop</b> on this PC. New files are read when the diary opens and every 10 minutes.</p>' + dirLine + '</section>' +
        '<section class="vx-sec"><h3>Pick up by itself — Google Drive</h3><label class="vx-row"><input type="checkbox" data-vx="drive"' + (cfg.driveOn ? ' checked' : '') + '> <span>Read the voice app’s files from a Google Drive folder</span></label>' +
        '<label class="vx-row vx-f">Folder name <input class="field" data-vx="dname" value="' + e(cfg.driveFolder || 'Expense Voice') + '" style="max-width:240px"></label>' +
        '<p class="hint">Uses read-only Drive access with your Client ID (Settings → Google Calendar), the same as Exercise → Read from Google Drive. Google asks once per session: press <b>Check now</b>; after that the diary looks again by itself every 10 minutes while it is open.</p>' +
        '<p><button type="button" class="btn small" data-vx="now">' + ED.icon('sync') + 'Check now</button></p></section>' +
        '<section class="vx-sec"><h3>How to add</h3><label class="vx-row"><input type="checkbox" data-vx="ask"' + (cfg.ask ? ' checked' : '') + '> <span>Show me the list before adding (otherwise new expenses are added by themselves, with Undo)</span></label>' +
        '<label class="vx-row"><input type="checkbox" data-vx="auto"' + (cfg.auto !== false ? ' checked' : '') + '> <span>Look for new files by themselves</span></label>' +
        '<label class="vx-row vx-f">Account when the app does not say <select class="field" data-vx="acc"><option value="">—</option>' + acc.map(a => '<option value="' + e(a.id) + '"' + (cfg.account === a.id ? ' selected' : '') + '>' + e(a.name) + '</option>').join('') + '</select></label>' +
        (cfg.lastAt ? '<p class="hint">Last added: ' + U.plural(cfg.lastN || 0, 'expense') + ', ' + e(U.fmtStamp(cfg.lastAt)) + (seen.at ? ' · last looked ' + e(U.fmtStamp(seen.at)) : '') + '</p>' : seen.at ? '<p class="hint">Last looked ' + e(U.fmtStamp(seen.at)) + '</p>' : '') +
        '<p class="hint">Each entry becomes a normal expense in Money (its notes say it came from the phone). The same entry is never added twice, one you delete is not added again, and nothing already in the diary is changed. The app’s .json also works in ⋯ → Import records.</p></section>';
    };
    ED.ui.modal({
      title: '🎙 Voice expenses', cls: 'vx-modal', body: '<div class="vx-body">' + draw() + '</div>',
      onMount(el, api) {
        const redraw = () => { el.querySelector('.vx-body').innerHTML = draw(); };
        el.addEventListener('click', async ev => {
          const b = ev.target.closest('button[data-vx]'); if (!b) return;
          const k = b.dataset.vx;
          if (k === 'upload') { api.close(); VX.upload(); }
          if (k === 'link') { if (await VX.linkDir()) { redraw(); VX.pickUp({ interactive: true }); } }
          if (k === 'allow') { await VX.allowDir(); redraw(); if (dir.perm === 'granted') VX.pickUp({ interactive: true }); }
          if (k === 'forget') { await VX.forgetDir(); redraw(); }
          if (k === 'now') { b.disabled = true; try { await VX.pickUp({ interactive: true }); } finally { b.disabled = false; redraw(); } }
        });
        el.addEventListener('change', ev => {
          const t = ev.target, k = t.dataset && t.dataset.vx; if (!k) return;
          const c = CFGW();
          if (k === 'drive') c.driveOn = t.checked;
          if (k === 'ask') c.ask = t.checked;
          if (k === 'auto') c.auto = t.checked;
          if (k === 'acc') c.account = t.value || null;
          if (k === 'dname') { const v = t.value.trim(); if (v !== (c.driveFolder || '')) { c.driveFolder = v || 'Expense Voice'; seen.drive = {}; } }
          c.updatedAt = Date.now(); ED.store.commit({ silent: true });
        });
      },
    });
  };

  (ED.actions = ED.actions || {})['vx-open'] = () => VX.open();
  if (document.readyState === 'complete') VX.start(); else window.addEventListener('load', () => VX.start());
})();
