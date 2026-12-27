/* E-Diary — lectures from a link (1.26.17.27). In Study → Topics, ＋ takes a link in place of a name:
     • an NPTEL course or lecture (nptel.ac.in/courses/…)  the whole lecture list is read, you tick what you want, and each
                                                          lecture is added under the topic with its number, name and own link
     • a course on a Graphy / Spayee school (…/s/courses/<id>/take, 1.26.17.29)  that page needs your login, but the school's
                                                          public page of the same course (…/courses/x-<id>) lists every section with its
                                                          videos and notes: they are read from there. No password is asked for or kept.
     • any other link (YouTube, article, PDF…)             its title becomes the name (js/addlink.js), and the link is kept
   NPTEL does not let another site read its pages, so the public course page is fetched through Jina Reader, then Microlink
   (free, no key; only the NPTEL address is sent). If neither answers, the list can be copied from NPTEL and pasted. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const ST = ED.study, SL = (ED.studyLect = {}), AL = () => ED.addLink;
  const low = v => String(v || '').trim().toLowerCase();
  const NP = 'https://nptel.ac.in';

  /* { course, lesson } of an NPTEL address, or null */
  SL.nptel = s => { let u; try { u = new URL(s); } catch (err) { return null; } if (!/^(www\.)?nptel\.ac\.in$/i.test(u.hostname)) return null; const m = u.pathname.match(/^\/courses\/(\d+)(?:\/lesson\/([\w-]+))?/); return m ? { course: m[1], lesson: m[2] || '' } : null; };
  const clean = t => String(t || '').replace(/\s+/g, ' ').replace(/\s\d{1,2}:\d\d(:\d\d)?$/, '').replace(/[\s.…]+$/, '').trim();
  const finish = (title, list) => {            // number them through the whole course, as NPTEL does
    const seen = new Set(), out = []; list.forEach(x => { x.title = clean(x.title); if (!x.title || (x.id && seen.has(x.id))) return; if (x.id) seen.add(x.id); x.n = out.length + 1; out.push(x); });
    return { title: clean(title), list: out };
  };
  const un = v => Array.isArray(v) && v.length === 2 && (v[0] === 0 || v[0] === 1) ? (v[0] ? v[1].map(un) : un(v[1])) : v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).reduce((o, k) => { o[k] = un(v[k]); return o; }, {}) : v;
  /* the page's own data when it is there, else its links to lectures; also used for a list copied from the page */
  SL.parse = html => {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html');
    for (const el of d.querySelectorAll('astro-island[props]')) {
      try {
        const p = un(JSON.parse(el.getAttribute('props'))); if (!p.course || !Array.isArray(p.weeks)) continue;
        const l = []; p.weeks.forEach(w => (w.items || []).forEach(i => { if (/\/lesson\//.test(i.href || '')) l.push({ id: String(i.href).split('/lesson/')[1], title: i.title, url: NP + i.href, week: w.label || '' }); }));
        if (l.length) return finish(p.course.title, l);
      } catch (err) { /* read the links */ }
    }
    const l = []; let course = '';
    d.querySelectorAll('a[href*="/lesson/"]').forEach(a => {
      const m = (a.getAttribute('href') || '').match(/\/courses\/(\d+)\/lesson\/([\w-]+)/); if (!m || /#/.test(a.getAttribute('href'))) return;   // “Skip to content” is no lecture
      const sp = Array.from(a.children).filter(x => !x.children.length && x.textContent.trim()).map(x => x.textContent.trim()).sort((x, y) => y.length - x.length)[0], t = clean(sp || a.textContent);
      if (!t || /^(continue|start|next|previous|resume|open)\b.{0,12}$/i.test(t)) return;
      const w = a.closest('details'), s = w && w.querySelector('summary'), wk = s && (s.textContent.match(/(Week|Module|Unit)\s*\d+/i) || [])[0];
      course = m[1]; l.push({ id: m[2], title: t, url: NP + '/courses/' + m[1] + '/lesson/' + m[2], week: wk || '' });
    });
    const h = d.querySelector('h1'), tt = (d.title || '').split('·').map(x => x.trim()).filter(x => x && !/^nptel$/i.test(x)).pop();
    return finish((h && course && h.textContent) || tt || '', l);
  };
  /* a course on a Graphy / Spayee school: its id is in the address, signed in (/s/courses/<id>/take) or not (/courses/<name>-<id>) */
  SL.graphy = s => { let u; try { u = new URL(s); } catch (err) { return null; } const m = u.pathname.match(/^\/s\/courses\/([0-9a-f]{24})(?:\/|$)/i) || u.pathname.match(/^\/courses\/(?:[^/]*-)?([0-9a-f]{24})\/?$/i); return m ? { school: u.origin, course: m[1].toLowerCase(), lesson: '' } : null; };
  /* its outline: { title, nested, list: [{ sec, title, type: video | file…, min }] } — names made different within the course */
  SL.parseGraphy = html => {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html'), raw = []; let sec = '';
    const uniq = () => { const seen = new Map(); return n => { const k = low(n), c = (seen.get(k) || 0) + 1; seen.set(k, c); return c > 1 ? n + ' (' + c + ')' : n; }; }, us = uniq();
    d.querySelectorAll('.courseContents tr').forEach(tr => {
      const wide = tr.querySelector('td[colspan]'), ic = tr.querySelector('[data-type]'), ty = ic ? ic.dataset.type : '';
      if (wide) { const t = clean(wide.textContent); if (t) sec = us(t); return; }
      const td = Array.from(tr.querySelectorAll('td')).find(x => !x.querySelector('[data-type]') && x.textContent.trim()); if (!td) return;
      const sm = td.querySelector('small'), mn = sm && (sm.textContent.match(/\((\d+):\d\d(?::\d\d)?\)/) || [])[1]; if (sm) sm.remove();
      const t = clean(td.textContent); if (t) raw.push({ sec, title: t, type: ty, min: +mn || 0, url: '' });
    });
    const vids = new Set(raw.filter(x => x.type === 'video').map(x => low(x.title))), ui = uniq();
    raw.forEach((x, i) => { if (x.type !== 'video' && vids.has(low(x.title))) x.title += ' — notes'; x.title = ui(x.title); x.n = i + 1; x.week = x.sec; });
    const h = (d.querySelector('meta[property="og:title"]') || { content: '' }).content;
    return { title: clean(h || d.title), nested: true, list: raw };
  };
  /* any other list copied with its links */
  SL.anchors = html => { const d = new DOMParser().parseFromString(String(html || ''), 'text/html'), l = []; d.querySelectorAll('a[href]').forEach(a => { const u = AL().norm(a.getAttribute('href')), t = clean(a.textContent); if (u && t.length > 3) l.push({ id: u, title: t, url: u, week: '' }); }); return finish('', l.length > 1 ? l : []); };
  /* names only, one a line (a list pasted as plain text) */
  SL.lines = t => finish('', String(t || '').split(/\r?\n/).map(x => x.trim()).filter(x => x.length > 3 && !/^(week|module|unit|assignment)\s*\d*$/i.test(x) && !/^[\d:.\s]+$/.test(x)).map(x => ({ id: '', title: x.replace(/^\d+\s*[.):-]\s*/, ''), url: '', week: '' })));

  const get = async (url, opt) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 25000); try { const r = await fetch(url, Object.assign({ signal: c.signal }, opt)); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); } };
  const mem = {};
  SL.read = async np => {
    if (mem[np.course]) return mem[np.course];
    const gr = !!np.school, ml = 'https://api.microlink.io/?url=', tail = '&data.l.attr.t.type=text';
    const page = gr ? np.school + '/courses/x-' + np.course : NP + '/courses/' + np.course + (np.lesson ? '/lesson/' + np.lesson : '');
    const ways = [
      async () => { const j = await get('https://r.jina.ai/' + page, { headers: { Accept: 'application/json', 'X-Return-Format': 'html' } }), d = j.data || {}; return (gr ? SL.parseGraphy : SL.parse)(d.html || d.content || ''); },
      gr ? async () => { const j = await get(ml + encodeURIComponent(page) + '&data.l.selectorAll=' + encodeURIComponent('.courseContents tr') + tail), d = j.data || {}, l = SL.parseGraphy('<table class="courseContents">' + (d.l || []).map(x => '<tr>' + (x.t || '') + '</tr>').join('') + '</table>'); l.title = clean(d.title); return l; } :
      async () => {
        // t comes as the link's inner HTML; it is only parsed (never put on the page) and read as text
        const j = await get(ml + encodeURIComponent(page) + '&data.l.selectorAll=' + encodeURIComponent('a[href*="/lesson/"]') + tail + '&data.l.attr.h.attr=href'), d = j.data || {};
        const l = SL.parse((d.l || []).map(x => '<a href="' + e(x.h) + '">' + (x.t || '') + '</a>').join('')), t = String(d.title || '').split('·').map(x => x.trim()).filter(x => x && !/^nptel$/i.test(x)).pop(); l.title = clean(t); return l;
      },
    ];
    for (const w of ways) { try { const r = await w(); if (r.list.length) return (mem[np.course] = r); } catch (err) { console.warn('[e-diary] lecture list', err); } }
    return null;
  };

  /* ---------------- adding ---------------- */
  const names = tr => new Set(ST.topicsFor(tr).map(low));
  const bare = s => low(s).replace(/^\d+\s*[.):-]\s*/, '').replace(/[\s.…]+$/, '');
  const numOf = s => +(String(s).match(/^(\d+)\s*[.):-]/) || [])[1] || 0;
  /* the topic new lines go under; made when it is not there yet */
  const home = (tr, at, title) => {
    const p = ST.plan(); let t = at.id ? p.topics.find(x => x.id === at.id) : null; const n = at.name || title;
    if (!t && n) t = ST.topicNode(tr, n);
    if (!t && n) { t = { id: U.uid('tp'), trackId: tr, name: n, updatedAt: Date.now() }; p.topics.push(t); }
    return t;
  };
  const parentOf = (tr, at, title) => { const p = ST.plan(); return (at.id && p.topics.find(x => x.id === at.id)) || ST.topicNode(tr, at.name || title); };
  const findIn = (kids, x, all) => kids.find(k => k.url && x.url && AL().same(k.url, x.url)) || kids.find(k => bare(k.name) === low(x.title) && (numOf(k.name) ? numOf(k.name) === x.n : all.filter(y => low(y.title) === low(x.title)).length === 1));
  SL.put = (tr, at, course, picked, number) => {
    const p = ST.plan(), par = home(tr, at, course.title), have = names(tr), now = Date.now(); let add = 0, link = 0;
    picked.forEach(x => {
      const kids = p.topics.filter(k => k.trackId === tr && (par ? k.parent === par.id : !k.parent)), old = findIn(kids, x, course.list);
      if (old) { if (x.url && !old.url) { old.url = x.url; old.updatedAt = now; link++; } return; }
      const base = (number ? x.n + '. ' : '') + x.title; let nm = base; for (let i = 2; have.has(low(nm)); i++) nm = base + ' (' + i + ')'; have.add(low(nm));
      const t = Object.assign({ id: U.uid('tp'), trackId: tr, name: nm, updatedAt: now }, x.url ? { url: x.url } : {}, par ? { parent: par.id } : {});
      const nx = number && kids.find(k => numOf(k.name) > x.n), i = nx ? p.topics.indexOf(nx) : -1; if (i >= 0) p.topics.splice(i, 0, t); else p.topics.push(t); add++;
    });
    return { add, link };
  };

  /* a course with sections: topic → section → videos and notes. src remembers where each came from, so pasting the link again
     finds what is already here even after a rename or a move */
  const keyOf = (np, x) => 'gr:' + np.course + (x ? '|' + low(x.sec) + (x.title ? '|' + low(x.title) : '') : '');
  const bySrc = (tr, k) => ST.plan().topics.find(t => t.trackId === tr && t.src === k);
  SL.putNested = (tr, at, course, picked, np, url) => {
    const p = ST.plan(), have = names(tr), now = Date.now(); let add = 0;
    const free = n => { let nm = n; for (let i = 2; have.has(low(nm)); i++) nm = n + ' (' + i + ')'; have.add(low(nm)); return nm; };
    const mk = (n, parent, src) => { const t = Object.assign({ id: U.uid('tp'), trackId: tr, name: free(n), src, updatedAt: now }, parent ? { parent } : {}); p.topics.push(t); return t; };
    let par = bySrc(tr, keyOf(np)) || (at.id || at.name || ST.topicNode(tr, course.title) ? home(tr, at, course.title) : null) || mk(course.title || 'Course', null, keyOf(np));
    if (!par.src) par.src = keyOf(np); if (!par.url) par.url = url; par.updatedAt = now;
    picked.forEach(x => {
      if (bySrc(tr, keyOf(np, x))) return;
      let s = par;
      if (x.sec) { const k = keyOf(np, { sec: x.sec }); s = bySrc(tr, k) || p.topics.find(t => t.trackId === tr && t.parent === par.id && low(t.name) === low(x.sec)); if (!s) s = mk(x.sec, par.id, k); else if (!s.src) s.src = k; }
      const old = p.topics.find(t => t.trackId === tr && t.parent === s.id && low(t.name) === low(x.title));
      if (old) { old.src = keyOf(np, x); return; }
      mk(x.title, s.id, keyOf(np, x)); add++;
    });
    // in the order of the course, also when some are added later
    const ord = new Map(); course.list.forEach(x => { [keyOf(np, { sec: x.sec }), keyOf(np, x)].forEach(k => { if (!ord.has(k)) ord.set(k, ord.size); }); });
    const at_ = []; p.topics.forEach((t, i) => { if (t.trackId === tr && ord.has(t.src)) at_.push(i); });
    const l = at_.map(i => p.topics[i]).sort((a, b) => ord.get(a.src) - ord.get(b.src)); at_.forEach((i, j) => { p.topics[i] = l[j]; });
    return { add, link: 0 };
  };

  const choose = (tr, at, course, np, url) => {
    const nest = !!course.nested, anyV = nest && course.list.some(x => x.type === 'video');
    const par = (nest && bySrc(tr, keyOf(np))) || parentOf(tr, at, course.title), kids = par ? ST.topicKids(tr, par.id) : [];
    let wk = null;
    const rows = course.list.map((x, i) => {
      const old = nest ? bySrc(tr, keyOf(np, x)) : findIn(kids, x, course.list), full = old && (old.url || !x.url), on = !full && (!anyV || x.type === 'video') && (!np.lesson || !course.list.some(y => y.id === np.lesson) || x.id === np.lesson);
      const h = x.week && x.week !== wk ? '<li class="sl-wk"><b>' + e(x.week) + '</b> <button type="button" class="link-btn" data-wk="' + e(x.week) + '">tick / untick</button></li>' : ''; wk = x.week;
      return h + '<li><label><input type="checkbox" data-i="' + i + '" data-w="' + e(x.week) + '"' + (full ? ' disabled' : '') + (on ? ' checked' : '') + '><span>' + (nest ? (x.type === 'video' ? '🎬 ' : '📄 ') : x.n + '. ') + e(x.title) + (x.min ? ' <span class="hint num">· ' + x.min + ' min</span>' : '') + (old ? ' <span class="hint">· ' + (full ? 'already here' : 'already here — adds its link') + '</span>' : '') + '</span></label></li>';
    }).join('');
    ED.ui.modal({
      title: course.title || 'Lectures', cls: 'sl-modal',
      body: '<p class="hint">' + (nest ? U.plural(course.list.length, 'item') + ' in ' + U.plural(new Set(course.list.map(x => x.sec)).size, 'section') : U.plural(course.list.length, 'lecture')) + '. Tick the ones to add ' + (par || at.name || course.title ? 'under “' + e(par ? par.name : at.name || course.title) + '”' : 'as topics') + (nest ? '; each goes under its own section (Day-1, Day-2…). The course’s link opens the site, where you sign in as usual.</p>' : '; each keeps its own name' + (course.list.some(x => x.url) ? ' and link' : '') + '.</p>') +
        '<div class="row-btns"><button type="button" class="btn small" data-x="all">Tick all</button><button type="button" class="btn small ghost" data-x="none">Untick all</button>' + (nest ? (anyV ? '<button type="button" class="btn small ghost" data-x="vid">Videos only</button>' : '') : '<label class="sl-num"><input type="checkbox" data-x="num" checked> Number them</label>') + '</div><ul class="sl-list">' + rows + '</ul>',
      footer: '<button type="button" class="btn" data-mclose>Cancel</button><button type="button" class="btn primary" data-x="ok">Add</button>', noAutoFocus: true,
      onMount(el, api) {
        const bx = () => Array.from(el.querySelectorAll('input[data-i]:not(:disabled)')), ok = el.querySelector('[data-x="ok"]');
        const upd = () => { const n = bx().filter(b => b.checked).length; ok.textContent = n ? 'Add ' + n : 'Add'; ok.disabled = !n; }; upd();
        const f = el.querySelector('input[data-i]:checked'); if (f && np.lesson) setTimeout(() => f.scrollIntoView({ block: 'center' }), 60);
        el.addEventListener('change', upd);
        el.addEventListener('click', ev => {
          const b = ev.target.closest('[data-x],[data-wk]'); if (!b) return;
          if (b.dataset.x === 'all' || b.dataset.x === 'none') { bx().forEach(c => { c.checked = b.dataset.x === 'all'; }); upd(); }
          else if (b.dataset.x === 'vid') { bx().forEach(c => { c.checked = course.list[+c.dataset.i].type === 'video'; }); upd(); }
          else if (b.dataset.wk) { const l = bx().filter(c => c.dataset.w === b.dataset.wk), v = l.some(c => !c.checked); l.forEach(c => { c.checked = v; }); upd(); }
          else if (b.dataset.x === 'ok') {
            const pick = bx().filter(c => c.checked).map(c => course.list[+c.dataset.i]); if (!pick.length) return;
            ED.store.checkpoint('Lectures'); const r = nest ? SL.putNested(tr, at, course, pick, np, url) : SL.put(tr, at, course, pick, el.querySelector('[data-x="num"]').checked); ED.store.commit(); api.close();
            ED.ui.undoToast([r.add ? U.plural(r.add, nest ? 'item' : 'lecture') + ' added' : '', r.link ? U.plural(r.link, 'link') + ' added' : ''].filter(Boolean).join(', ') || 'Nothing new to add');
          }
        });
      },
    });
  };
  /* the list could not be read: copy it from the page and paste it, or name this one yourself */
  const byHand = (tr, at, url, np) => ED.ui.modal({
    title: 'The lecture list could not be read', cls: 'sl-modal',
    body: '<p>' + (np.other ? 'This page could not be read — it may need your login. The diary never asks for a password, but you can bring the list yourself:' : 'The course page could not be reached through the reader just now. Try again in a minute, or bring the list yourself:') + '</p><ol class="sl-how"><li><a href="' + e(url) + '" target="_blank" rel="noopener noreferrer">Open the page</a>' + (np.other || np.school ? ' and sign in' : '') + '</li><li>Select the lecture list there and copy it</li><li>Paste it here</li></ol><textarea class="field" rows="4" data-x="ta" placeholder="Paste the lecture list" aria-label="Lecture list"></textarea>' +
      '<p class="hint">The links come along when you copy from the page itself.</p><label class="lbl" for="sl-one">Or only this link, with the name</label><input id="sl-one" class="field" autocomplete="off">',
    footer: '<button type="button" class="btn" data-x="again">Try again</button><span class="grow"></span><button type="button" class="btn" data-mclose>Cancel</button><button type="button" class="btn primary" data-x="ok">Add</button>', noAutoFocus: true,
    onMount(el, api) {
      const go = c => { api.close(); choose(tr, at, c, np, url); };
      const ta = el.querySelector('[data-x="ta"]');
      ta.addEventListener('paste', ev => { const h = ev.clipboardData ? ev.clipboardData.getData('text/html') : ''; let c = np.school ? { list: [] } : SL.parse(h); if (!c.list.length) c = SL.anchors(h); if (c.list.length) { ev.preventDefault(); if (!c.list.some(x => x.url.indexOf('/' + np.course + '/') > 0)) c.title = ''; go(c); } });
      el.querySelector('[data-x="again"]').addEventListener('click', () => { api.close(); SL.fromLink(tr, at, url); });
      el.querySelector('[data-x="ok"]').addEventListener('click', () => {
        const nm = el.querySelector('#sl-one').value.trim(), c = SL.lines(ta.value);
        if (c.list.length) go(c); else if (nm) { if (one(tr, at, nm, url)) api.close(); } else ta.focus();
      });
    },
  });
  const one = (tr, at, nm, url) => {
    if (names(tr).has(low(nm))) { ED.ui.toast('That name is already in this subject’s list'); return false; }
    ED.store.checkpoint('Topic'); const par = at.id || at.name ? home(tr, at, '') : null;
    ST.plan().topics.push(Object.assign({ id: U.uid('tp'), trackId: tr, name: nm, url, updatedAt: Date.now() }, par ? { parent: par.id } : {})); ED.store.commit(); ED.ui.undoToast('Added with its link'); return true;
  };
  let busy = false;
  /* at: { id, name } of the topic to add under (empty = a topic of the subject) */
  SL.fromLink = async (tr, at, raw) => {
    if (busy) return; const url = AL().norm(raw), np = SL.nptel(url) || SL.graphy(url); busy = true;
    if (navigator.onLine !== false) ED.ui.toast(np ? 'Reading the lecture list…' : 'Reading the link…');
    try {
      if (np) { const c = await SL.read(np); if (c) choose(tr, at, c, np, url); else byHand(tr, at, url, np); return; }
      let d = {}; try { d = await AL().read(url); } catch (err) { d = { failed: 'The link could not be read.' }; }
      if (d.failed && !AL().isPrivate(url) && navigator.onLine !== false) { byHand(tr, at, url, { course: '', lesson: '', other: true }); return; }   // often a page behind a login
      const nm = await ED.ui.prompt({ title: at.name ? 'New subtopic · ' + at.name : 'New topic', label: 'Name', value: d.title || '', ok: 'Add', hint: e(d.failed || 'Taken from the link — change it if you like. The link is kept with it.') });
      if (nm && nm.trim()) one(tr, at, nm.trim(), url);
    } finally { busy = false; }
  };
})();
