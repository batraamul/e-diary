/* E-Diary — lighter Google Drive sync (1.26.17.46): pictures and scanned cards are most of a diary's size and hardly ever change, so each one goes to
   Google Drive once, as a small file of its own in the folder "E-Diary sync", and the device copies (js/gdrive.js) only name it.
     device copy   { …, slim: <diary with "ediary-pic:<sha-256>" in place of each long text>, no "data" }. A version before 1.26.17.46 does not take
                   such a file for a diary (it stops with a message), so it can never read a name as a picture.
     picture       appProperties { ediary: 'pic', h: <sha-256> }; the content is the JSON text whose SHA-256 is the name, checked after each download.
   A device sends light copies only when every device that saved in the last 60 days says it can read them (appProperties pv) and the diary password is
   off (a locked diary goes as one sealed file, as before). Reading: a picture is taken from this device when it has it, otherwise fetched; a copy is
   never merged with a picture missing. Pictures that no device names any more go to Drive's trash after two days. */
(function () {
  'use strict';
  const ED = window.ED, MIN = 20000, TAG = 'ediary-pic:', RX = /^ediary-pic:[0-9a-f]{64}$/, API = 'https://www.googleapis.com/drive/v3', qs = encodeURIComponent, enc = new TextEncoder();
  const GP = (ED.gdpics = { PV: '1', OLD: 60 * 86400000, last: null });
  GP.can = () => !!(window.crypto && crypto.subtle);
  const hash = async json => { const b = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(json))); let s = ''; b.forEach(x => { s += (x < 16 ? '0' : '') + x.toString(16); }); return s; };
  /* every long text of the diary, once */
  const longs = (x, set) => { if (typeof x === 'string') { if (x.length > MIN) set.add(x); } else if (x && typeof x === 'object') (Array.isArray(x) ? x : Object.values(x)).forEach(v => longs(v, set)); return set; };
  const map = (x, f) => { if (typeof x === 'string') return f(x); if (Array.isArray(x)) return x.map(v => (v === undefined ? null : map(v, f))); if (x && typeof x === 'object') { const o = {}; Object.keys(x).forEach(k => { if (x[k] !== undefined) o[k] = map(x[k], f); }); return o; } return x; };
  GP.index = async d => { const byText = new Map(), byHash = new Map(); for (const s of longs(d, new Set())) { const j = JSON.stringify(s), h = await hash(j); byText.set(s, h); byHash.set(h, j); } return { byText, byHash }; };
  /* the diary with names in place of the long texts, and those texts */
  GP.slim = async d => { const ix = await GP.index(d); return { data: map(d, s => (s.length > MIN ? TAG + ix.byText.get(s) : s)), pics: ix.byHash }; };
  const names = (x, set) => { if (typeof x === 'string') { if (RX.test(x)) set.add(x.slice(TAG.length)); } else if (x && typeof x === 'object') (Array.isArray(x) ? x : Object.values(x)).forEach(v => names(v, set)); return set; };

  /* ---------------- in Google Drive ---------------- */
  GP.list = async (api, trashed) => { const out = new Map(); let t = ''; do { const r = await api('GET', API + '/files?q=' + qs("appProperties has { key='ediary' and value='pic' }" + (trashed ? '' : ' and trashed = false')) + '&fields=' + qs('nextPageToken,files(id,createdTime,appProperties)') + '&pageSize=1000&spaces=drive' + (t ? '&pageToken=' + qs(t) : '')); ((r && r.files) || []).forEach(f => { const h = (f.appProperties || {}).h; if (h) (out.get(h) || out.set(h, []).get(h)).push({ id: f.id, at: f.createdTime }); }); t = (r && r.nextPageToken) || ''; } while (t); return out; };
  const pool = async (jobs, n) => { let i = 0; const run = async () => { while (i < jobs.length) await jobs[i++](); }; await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, run)); };
  /* send the pictures that are not in Drive yet; the list is read each time, so a picture removed there is sent again */
  GP.push = async (pics, api, upload, folder) => { if (!pics.size) return 0; const have = await GP.list(api), todo = [...pics].filter(p => !have.has(p[0])); await pool(todo.map(([h, j]) => async () => { await upload(j, { name: 'picture ' + h.slice(0, 12) + '.json', mimeType: 'application/json', parents: [folder], appProperties: { ediary: 'pic', h } }, null); }), 3); return todo.length; };
  /* names → pictures: from this device first, then from Drive. Throws { code: 'pics' } when one cannot be had. */
  GP.fill = async (d, mine, api, download) => {
    const need = names(d, new Set()); if (!need.size) return d; const have = new Map();
    for (const src of mine) { if ([...need].every(h => have.has(h))) break; const o = await src(); if (o) (await GP.index(o)).byHash.forEach((j, h) => { if (need.has(h)) have.set(h, j); }); }
    const left = [...need].filter(h => !have.has(h));
    if (left.length) { let l = await GP.list(api); if (left.some(h => !l.has(h))) l = await GP.list(api, true); await pool(left.map(h => async () => { for (const f of l.get(h) || []) { const j = await download(f.id).catch(err => { if (err && err.code === 404) return ''; throw err; }); if (j && await hash(j) === h) { have.set(h, j); return; } } throw Object.assign(new Error('A picture from another device has not reached Google Drive yet. The diary tries again by itself.'), { code: 'pics' }); }), 3); }
    const txt = new Map([...have].map(([h, j]) => [h, JSON.parse(j)])); return map(d, s => (RX.test(s) ? txt.get(s.slice(TAG.length)) : s));
  };
  /* once a day: pictures that neither this device nor any other device's copy names go to the trash */
  GP.clean = async (copies, api, now) => { const used = new Set(); for (const d of copies) (await GP.index(d)).byHash.forEach((j, h) => used.add(h)); const l = await GP.list(api), old = new Date(Date.now() - (now ? 0 : 2 * 86400000)).toISOString(); let n = 0; for (const [h, fs] of l) if (!used.has(h)) for (const f of fs) if (String(f.at) < old) { await api('PATCH', API + '/files/' + f.id, { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) }); n++; } return n; };
})();
