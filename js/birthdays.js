/* E-Diary — 1.26.15: birthdays of the family, with a decorated diary on the day.
   Settings → Birthdays: add each person (name, relation, date of birth — the year may be left out), a look for their day
   (balloons, flowers & marigold, stars & sparkle, cake & candles, diyas & rangoli), a colour and an optional message,
   and choose how the diary is decorated (banner with name and age, garland across the top, decorations at the sides,
   confetti when the page opens, gentle movement; Daily page only or every page).
   On the day the Daily page (or every page) carries the decorations; the Daily page shown for any date is decorated
   when that date is someone's birthday. Nothing else in the diary changes.
   Data: ED.store.data.birthdays = { list: [ { id, name, rel, date: 'YYYY-MM-DD' | '--MM-DD', theme, color, msg, updatedAt } ],
                                    opt: { on, where: 'daily' | 'all', banner, garland, sides, confetti, motion, updatedAt } }
   Painted by B.paint(viewId) from app.render (after the picture of the day). Synced with nested('birthdays', ['list']). */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const B = (ED.birthdays = {});
  const D = () => ED.store.data;
  const BD = () => { const d = D(); if (!d.birthdays || typeof d.birthdays !== 'object') d.birthdays = { list: [], opt: {} }; if (!Array.isArray(d.birthdays.list)) d.birthdays.list = []; if (!d.birthdays.opt) d.birthdays.opt = {}; return d.birthdays; };
  const RD = () => (D() && D().birthdays) || { list: [], opt: {} };     // reading never changes the diary
  const OPT = () => Object.assign({ on: true, where: 'daily', banner: true, garland: true, sides: true, confetti: true, motion: true }, RD().opt || {});

  B.THEMES = [
    ['balloons', '🎈 Balloons & bunting'], ['flowers', '🌼 Flowers & marigold'], ['stars', '✨ Stars & sparkle'],
    ['cake', '🎂 Cake & candles'], ['diyas', '🪔 Diyas & rangoli'],
  ];
  B.COLORS = [['#e8538f', 'Pink'], ['#3b82f6', 'Blue'], ['#d4a017', 'Gold'], ['#16a34a', 'Green'], ['#8b5cf6', 'Purple'], ['#f97316', 'Orange'], ['#dc2626', 'Red'], ['#0d9488', 'Teal']];
  const RELS = ['Self', 'Wife', 'Husband', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Grandfather', 'Grandmother', 'Father-in-law', 'Mother-in-law', 'Friend', 'Other'];

  /* ---------------- whose birthday on a day ---------------- */
  const md = x => String(x.date || '').slice(-5);                       // 'MM-DD'
  const year = x => /^\d{4}-/.test(x.date || '') ? +x.date.slice(0, 4) : null;
  const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  B.on = k => RD().list.filter(x => x && x.name && /^\d{2}-\d{2}$/.test(md(x)) && (md(x) === k.slice(5) || (md(x) === '02-29' && !leap(+k.slice(0, 4)) && k.slice(5) === '02-28')));
  B.age = (x, k) => { const y = year(x); return y && y <= +k.slice(0, 4) ? +k.slice(0, 4) - y : null; };
  B.next = (x, from) => {                                                // the next birthday on or after `from`
    from = from || U.today(); let y = +from.slice(0, 4);
    for (let i = 0; i < 9; i++, y++) { let d = md(x); if (d === '02-29' && !leap(y)) d = '02-28'; const k = y + '-' + d; if (k >= from) return k; }
    return null;
  };
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

  /* ---------------- the decorations (drawn, no pictures to download) ---------------- */
  const shade = (hex, f) => { const n = parseInt(String(hex).replace('#', ''), 16); if (isNaN(n)) return hex; const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  const pal = c => [c, shade(c, 0.45), '#f5c542', shade(c, -0.25), '#ffffff'];
  // a string across the top: bunting, marigold toran, stars, or bunting with lights
  const garland = (theme, c) => {
    const p = pal(c), W = 600, n = 15, pts = [];
    for (let i = 0; i <= n; i++) { const x = i * W / n, y = 8 + 22 * Math.sin(Math.PI * i / n) * (1 - Math.abs(Math.sin(Math.PI * i * 2 / n)) * 0.15); pts.push([x, y]); }
    const line = '<path d="M0 6 Q' + W / 2 + ' 52 ' + W + ' 6" fill="none" stroke="' + shade(c, -0.35) + '" stroke-width="1.6"/>';
    const yAt = x => { const t = x / W; return (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 52 + t * t * 6; };
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * W / n, y = yAt(x), col = p[i % 4];
      if (theme === 'flowers' || theme === 'diyas') {
        out += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><path d="M-7 2 q7 22 14 0" fill="#3f8f3a" opacity=".85"/>' +
          [0, 1, 2].map(j => '<circle cy="' + (8 + j * 9) + '" r="' + (6 - j * .6) + '" fill="' + (j % 2 ? '#f59e0b' : '#f97316') + '"/><circle cy="' + (8 + j * 9) + '" r="2" fill="#b45309"/>').join('') + '</g>';
      } else if (theme === 'stars') {
        out += '<g transform="translate(' + x.toFixed(1) + ' ' + (y + 12).toFixed(1) + ') scale(' + (i % 2 ? .55 : .75) + ')"><line y1="-14" y2="-4" stroke="' + shade(c, -0.35) + '"/><path d="M0-10l3 6.5 7 .8-5.2 4.8 1.4 7L0 15.6l-6.2 3.5 1.4-7L-10-2.7l7-.8z" fill="' + (i % 2 ? '#f5c542' : p[0]) + '"/></g>';
      } else {
        out += '<path d="M' + (x - 14).toFixed(1) + ' ' + yAt(x - 14).toFixed(1) + ' L' + (x + 14).toFixed(1) + ' ' + yAt(x + 14).toFixed(1) + ' L' + x.toFixed(1) + ' ' + (y + 30).toFixed(1) + 'z" fill="' + col + '" stroke="rgba(0,0,0,.12)"/>';
        if (theme === 'cake') out += '<circle cx="' + x.toFixed(1) + '" cy="' + (y + 2).toFixed(1) + '" r="3" fill="#fde68a" class="bd-twinkle" style="animation-delay:' + (i % 5) * .3 + 's"/>';
      }
    }
    return '<svg class="bd-garland" viewBox="0 0 ' + W + ' 70" preserveAspectRatio="none" aria-hidden="true">' + line + out + '</svg>';
  };
  const balloon = (x, y, col, s, d) => '<g class="bd-float" style="animation-delay:' + d + 's" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 46 q-6 20 4 40 q8 14 -2 30" fill="none" stroke="#777" stroke-width="1"/><ellipse cx="0" cy="20" rx="17" ry="22" fill="' + col + '"/><path d="M-3 41 l3 5 3-5z" fill="' + col + '"/><ellipse cx="-6" cy="11" rx="4" ry="7" fill="#fff" opacity=".35"/></g>';
  const side = (theme, c, right) => {
    const p = pal(c); let g;
    if (theme === 'balloons') g = balloon(40, 10, p[0], 1.15, 0) + balloon(78, 34, p[2], .95, .8) + balloon(14, 52, p[1], .9, 1.6);
    else if (theme === 'cake') g = balloon(92, 0, p[1], .7, .4) +
      '<g transform="translate(10 70)"><rect x="0" y="40" width="84" height="34" rx="5" fill="' + p[1] + '"/><rect x="8" y="14" width="68" height="30" rx="5" fill="' + p[0] + '"/><path d="M8 22 q8 8 17 0 q8 8 17 0 q8 8 17 0 q8 8 17 0" fill="none" stroke="#fff" stroke-width="3"/><path d="M0 50 q10 9 21 0 q10 9 21 0 q10 9 21 0 q10 9 21 0" fill="none" stroke="#fff" stroke-width="3"/><rect x="-6" y="72" width="96" height="5" rx="2.5" fill="#cbd5e1"/>' +
      [22, 42, 62].map((x, i) => '<rect x="' + (x - 2) + '" y="-2" width="4" height="16" fill="' + (i % 2 ? '#93c5fd' : '#fca5a5') + '"/><path class="bd-flame" d="M' + x + ' -14 q5 7 0 11 q-5 -4 0 -11" fill="#f59e0b"/>').join('') + '</g>';
    else if (theme === 'flowers') g = [[30, 30, 1], [70, 64, .8], [24, 100, .9], [78, 128, .7]].map(([x, y, s], i) => '<g class="bd-float" style="animation-delay:' + i * .5 + 's" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + [0, 60, 120, 180, 240, 300].map(a => '<ellipse rx="7" ry="15" cy="-12" fill="' + (i % 2 ? '#f59e0b' : p[0]) + '" transform="rotate(' + a + ')"/>').join('') + '<circle r="7" fill="#b45309"/></g>').join('');
    else if (theme === 'diyas') g = '<g transform="translate(55 95)">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => '<circle r="' + (44 - i * 0) + '" fill="none" stroke="' + (i % 2 ? p[0] : '#f59e0b') + '" stroke-width="3" stroke-dasharray="4 7" transform="rotate(' + i * 22 + ')" opacity=".55"/>').slice(0, 2).join('') +
      [0, 60, 120, 180, 240, 300].map(a => '<ellipse rx="8" ry="20" cy="-20" fill="' + p[1] + '" opacity=".8" transform="rotate(' + a + ')"/>').join('') + '<circle r="9" fill="#f59e0b"/></g>' +
      [[22, 150], [60, 160], [98, 150]].map(([x, y]) => '<g transform="translate(' + x + ' ' + y + ')"><path d="M-16 0 q16 16 32 0z" fill="#b45309"/><path class="bd-flame" d="M0 -16 q6 8 0 14 q-6 -6 0 -14" fill="#f59e0b"/></g>').join('');
    else g = [[30, 26, 1.1], [80, 60, .7], [44, 104, .9], [90, 140, .6], [18, 160, .5]].map(([x, y, s], i) => '<path class="bd-twinkle" style="animation-delay:' + i * .4 + 's" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0-18 C2-4 4-2 18 0 C4 2 2 4 0 18 C-2 4-4 2-18 0 C-4-2-2-4 0-18z" fill="' + (i % 2 ? '#f5c542' : p[0]) + '"/>').join('');
    return '<svg class="bd-side' + (right ? ' r' : '') + '" viewBox="0 0 120 190" aria-hidden="true">' + g + '</svg>';
  };

  /* ---------------- painting the pages ---------------- */
  B.preview = null;                                                    // Settings → Preview: show a person's decorations now
  B.today = viewId => {
    const o = OPT(); if (!B.preview && !o.on) return null;
    const k = viewId === 'daily' && U.isKey(ED.state.date) ? ED.state.date : U.today();
    if (B.preview) { const x = RD().list.find(p => p.id === B.preview); return x ? { k, who: [x], preview: true } : null; }
    if (viewId !== 'daily' && o.where !== 'all') return null;
    const who = B.on(k); return who.length ? { k, who } : null;
  };
  const bannerHtml = (t, o) => {
    const names = t.who.map(x => x.name), first = t.who[0], c = first.color || B.COLORS[0][0];
    const lines = t.who.map(x => { const a = B.age(x, t.k); return (a ? 'turns ' + a + ' — ' + ord(a) + ' birthday' : 'birthday') + (x.rel && x.rel !== 'Other' ? ' · ' + x.rel : ''); });
    const msg = t.who.map(x => x.msg).filter(Boolean).join(' · ');
    const isToday = t.k === U.today();
    const wish = 'Happy Birthday ' + names.join(' & ') + '! 🎂🎉' + (msg ? ' ' + msg : '');
    return '<div class="bd-banner" style="--bd:' + e(c) + '" role="note">' +
      '<div class="bd-b-emo" aria-hidden="true">' + ({ balloons: '🎈', flowers: '🌼', stars: '✨', cake: '🎂', diyas: '🪔' }[first.theme] || '🎂') + '</div>' +
      '<div class="bd-b-txt"><div class="bd-b-h">Happy Birthday, ' + e(names.join(' & ')) + '!</div>' +
      '<div class="bd-b-sub">' + (t.preview ? 'Preview of the decorations · ' : isToday ? 'Today · ' : e(U.fmtShort(t.k)) + ' · ') + t.who.map((x, i) => (t.who.length > 1 ? e(x.name) + ' ' : '') + e(lines[i])).join(' · ') + '</div>' +
      (msg ? '<div class="bd-b-msg">' + e(msg) + '</div>' : '') + '</div>' +
      '<div class="bd-b-acts">' + (o.confetti ? '<button type="button" class="btn small" data-act="bd-burst">🎉 Celebrate</button>' : '') +
      '<a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(wish) + '">Send wishes</a>' +
      (t.preview ? '<button type="button" class="btn small ghost" data-act="bd-stop">End preview</button>' : '') + '</div></div>';
  };
  B.paint = viewId => {
    const spread = document.getElementById('spread'); if (!spread) return;
    const t = B.today(viewId), o = OPT();
    U.$$('.pg-bd', spread).forEach(x => { if (!t) x.remove(); });
    spread.classList.toggle('bd-day', !!t);
    spread.classList.toggle('bd-still', !!t && !o.motion);
    if (!t) return;
    const first = t.who[0], c = /^#[0-9a-f]{6}$/i.test(first.color || '') ? first.color : B.COLORS[0][0], th = first.theme || 'balloons';
    spread.style.setProperty('--bd', c);
    const key = t.k + '|' + t.who.map(x => x.id + x.updatedAt).join(',') + '|' + JSON.stringify(o) + '|' + !!t.preview;
    ['.page-left', '.page-right'].forEach((sel, i) => {
      const pg = spread.querySelector(':scope > ' + sel); if (!pg) return;
      let lay = pg.querySelector(':scope > .pg-bd');
      if (!lay) { lay = document.createElement('div'); lay.className = 'pg-bd'; const wm = pg.querySelector(':scope > .pg-wm'); pg.insertBefore(lay, wm ? wm.nextSibling : pg.firstChild); }
      if (lay.dataset.key === key) return;
      lay.dataset.key = key;
      lay.innerHTML = '<div class="bd-wash"></div>' + (o.garland ? garland(th, c) : '') + (o.sides ? side(th, c, i === 1) : '');
    });
    if (o.banner || t.preview) {
      const L = document.getElementById('pg-left');
      if (L && !L.querySelector(':scope > .bd-banner')) L.insertAdjacentHTML('afterbegin', bannerHtml(t, o));
    }
    // confetti once a day on this device (and once per preview)
    if (o.confetti) {
      const mark = 'ed-bd-burst', want = t.preview ? 'p:' + first.id + ':' + B.previewAt : t.k + ':' + t.who.map(x => x.id).join(',');
      let seen = ''; try { seen = localStorage.getItem(mark) || ''; } catch (err) { /* ignore */ }
      if (seen !== want) { try { localStorage.setItem(mark, want); } catch (err) { /* ignore */ } setTimeout(() => B.burst(c), 350); }
    }
  };
  B.burst = c => {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = document.createElement('div'); host.className = 'bd-confetti'; host.setAttribute('aria-hidden', 'true');
    const cols = pal(c || B.COLORS[0][0]).concat(['#22c55e', '#38bdf8']);
    let h = '';
    for (let i = 0; i < 90; i++) {
      const l = Math.random() * 100, dl = Math.random() * .9, du = 2.4 + Math.random() * 1.8, r = Math.random() * 720 - 360, dx = Math.random() * 120 - 60;
      h += '<i style="left:' + l.toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + dl.toFixed(2) + 's;animation-duration:' + du.toFixed(2) + 's;--r:' + r.toFixed(0) + 'deg;--dx:' + dx.toFixed(0) + 'px;' + (i % 3 ? '' : 'border-radius:50%;') + '"></i>';
    }
    host.innerHTML = h; document.body.appendChild(host);
    setTimeout(() => host.remove(), 5200);
  };
  ED.actions['bd-burst'] = () => { const t = B.today(ED.state.tab); B.burst(t && t.who[0].color); };
  ED.actions['bd-stop'] = () => { B.preview = null; ED.app.render(); };

  /* ---------------- Settings → Birthdays ---------------- */
  let editId = null;
  const sw = (k, on, label) => '<label class="switch bd-sw"><input type="checkbox" data-bdo="' + k + '"' + (on ? ' checked' : '') + '><span class="track"></span><span>' + e(label) + '</span></label>';
  const nextLine = x => { const n = B.next(x), d = n ? U.diffDays(U.today(), n) : null; const a = n ? B.age(x, n) : null; return n ? (d === 0 ? '<b>Today!</b>' : 'in ' + U.plural(d, 'day')) + ' · ' + e(U.fmtShort(n)) + (a ? ' · turns ' + a : '') : ''; };
  B.settingsHtml = () => {
    const o = OPT(), list = RD().list.slice().sort((a, b) => (B.next(a) || '9').localeCompare(B.next(b) || '9'));
    const x = editId ? RD().list.find(p => p.id === editId) || {} : {};
    const noYear = x.date ? !/^\d{4}-/.test(x.date) : false;
    const dVal = x.date ? (noYear ? '2000' + x.date.slice(1) : x.date) : '';
    const dob = D().dreams && D().dreams.dob, hasSelf = RD().list.some(p => p.rel === 'Self');
    return '<h3 class="set-h">Decorate the diary on birthdays</h3>' +
      '<div class="bd-opts">' + sw('on', o.on, 'Decorate the diary on the birthdays below') +
      '<div class="set-row bd-where"><span>Where</span><label><input type="radio" name="bd-where" value="daily"' + (o.where !== 'all' ? ' checked' : '') + '> Daily page (the day shown)</label><label><input type="radio" name="bd-where" value="all"' + (o.where === 'all' ? ' checked' : '') + '> Every page on the day</label></div>' +
      sw('banner', o.banner, 'Banner with the name and age') + sw('garland', o.garland, 'Garland across the top of the pages') + sw('sides', o.sides, 'Decorations at the sides (balloons, flowers, cake…)') +
      sw('confetti', o.confetti, 'Confetti when the page opens (once a day)') + sw('motion', o.motion, 'Gentle movement (floating balloons, flickering candles)') + '</div>' +
      '<h3 class="set-h">Birthdays</h3>' +
      (list.length ? '<ul class="bd-list">' + list.map(p => '<li style="--bd:' + e(p.color || B.COLORS[0][0]) + '"><span class="bd-dot"></span><div><b>' + e(p.name) + '</b>' + (p.rel ? ' <span class="hint">' + e(p.rel) + '</span>' : '') +
        '<div class="hint">' + (/^\d{4}-/.test(p.date) ? e(U.fmtShort(p.date)) : e(+md(p).slice(3) + ' ' + U.MON[+md(p).slice(0, 2) - 1])) + ' · ' + e((B.THEMES.find(t => t[0] === p.theme) || B.THEMES[0])[1]) + ' · ' + nextLine(p) + '</div></div>' +
        '<div class="bd-li-acts"><button type="button" class="btn small ghost" data-bdx="preview" data-id="' + e(p.id) + '">Preview</button><button type="button" class="btn small ghost" data-bdx="edit" data-id="' + e(p.id) + '">Edit</button><button type="button" class="icon-btn" data-bdx="del" data-id="' + e(p.id) + '" aria-label="Delete ' + e(p.name) + '">' + ED.icon('trash') + '</button></div></li>').join('') + '</ul>'
        : '<p class="hint">No birthdays yet. Add your family below.</p>') +
      (dob && !hasSelf ? '<p><button type="button" class="btn small ghost" data-bdx="self">Add my own birthday (' + e(U.fmtShort(dob)) + ', from Dreams)</button></p>' : '') +
      '<h3 class="set-h">' + (editId ? 'Change ' + e(x.name || '') : 'Add a birthday') + '</h3>' +
      '<div class="bd-form">' +
      '<label>Name<input class="field" id="bd-name" value="' + e(x.name || '') + '" placeholder="e.g. Neha"></label>' +
      '<label>Relation<select class="field" id="bd-rel">' + RELS.map(r => '<option' + ((x.rel || '') === r ? ' selected' : '') + '>' + e(r) + '</option>').join('') + '</select></label>' +
      '<label>Date of birth<input class="field" type="date" id="bd-date" value="' + e(dVal) + '"></label>' +
      '<label class="bd-chk"><input type="checkbox" id="bd-noyear"' + (noYear ? ' checked' : '') + '> Year not known (no age shown)</label>' +
      '<label>Look<select class="field" id="bd-theme">' + B.THEMES.map(t => '<option value="' + t[0] + '"' + ((x.theme || 'balloons') === t[0] ? ' selected' : '') + '>' + e(t[1]) + '</option>').join('') + '</select></label>' +
      '<div class="bd-colors"><span>Colour</span>' + B.COLORS.map(cl => '<button type="button" class="bd-col' + ((x.color || B.COLORS[0][0]) === cl[0] ? ' on' : '') + '" data-col="' + cl[0] + '" style="background:' + cl[0] + '" aria-label="' + cl[1] + '" title="' + cl[1] + '"></button>').join('') +
      '<input type="color" id="bd-color" value="' + e(x.color || B.COLORS[0][0]) + '" aria-label="Any colour"></div>' +
      '<label class="bd-wide">Message on the banner (optional)<input class="field" id="bd-msg" maxlength="160" value="' + e(x.msg || '') + '" placeholder="e.g. Many happy returns of the day!"></label>' +
      '<div class="bd-wide"><button type="button" class="btn primary small" data-bdx="save">' + (editId ? 'Save changes' : 'Add birthday') + '</button>' + (editId ? ' <button type="button" class="btn small ghost" data-bdx="cancel">Cancel</button>' : '') + '</div></div>' +
      '<p class="hint">On the day, the diary is decorated as chosen above. The Daily page of any date that is a birthday shows it too. <b>Preview</b> shows a person\'s decorations now. Birthdays sync to your other devices like the rest of the diary.</p>';
  };
  B.bindSettings = body => {
    if (body.dataset.bdBound) return; body.dataset.bdBound = '1';      // the settings body stays while tabs change: listen once (delegated)
    const redo = () => { if (ED.settings && ED.settings.refresh) ED.settings.refresh(); ED.app.render(); };
    body.addEventListener('change', ev => {
      const t = ev.target;
      if (t.dataset && t.dataset.bdo) { const b = BD(); b.opt = Object.assign({}, OPT(), { [t.dataset.bdo]: t.checked, updatedAt: Date.now() }); ED.store.commit(); ED.app.render(); }
      if (t.name === 'bd-where') { const b = BD(); b.opt = Object.assign({}, OPT(), { where: t.value, updatedAt: Date.now() }); ED.store.commit(); ED.app.render(); }
      if (t.id === 'bd-color') U.$$('.bd-col', body).forEach(x => x.classList.remove('on'));
    });
    body.addEventListener('click', ev => {
      const col = ev.target.closest('.bd-col');
      if (col) { U.$$('.bd-col', body).forEach(x => x.classList.toggle('on', x === col)); body.querySelector('#bd-color').value = col.dataset.col; return; }
      const b = ev.target.closest('[data-bdx]'); if (!b) return;
      const k = b.dataset.bdx, id = b.dataset.id;
      if (k === 'edit') { editId = id; redo(); const f = body.querySelector('#bd-name'); if (f) f.focus(); }
      if (k === 'cancel') { editId = null; redo(); }
      if (k === 'preview') { B.preview = id; B.previewAt = Date.now(); if (ED.settings.api) ED.settings.api.close(); if (ED.go && ED.go.tab) ED.go.tab('daily'); else ED.app.render(); }
      if (k === 'del') {
        const p = RD().list.find(x => x.id === id); if (!p) return;
        ED.store.checkpoint('Delete birthday'); BD().list = BD().list.filter(x => x.id !== id); if (editId === id) editId = null;
        ED.store.commit(); redo(); ED.ui.undoToast('Birthday of ' + p.name + ' deleted');
      }
      if (k === 'self') {
        const dob = D().dreams && D().dreams.dob; if (!U.isKey(dob)) return;
        BD().list.push({ id: U.uid('bd'), name: (D().settings && D().settings.ownerName) || 'Me', rel: 'Self', date: dob, theme: 'balloons', color: B.COLORS[1][0], msg: '', updatedAt: Date.now() });
        ED.store.commit(); redo();
      }
      if (k === 'save') {
        const v = s => (body.querySelector(s) || {}).value || '';
        const name = v('#bd-name').trim(), d = v('#bd-date'), noYear = body.querySelector('#bd-noyear').checked;
        if (!name) { ED.ui.toast('Type the name first', { kind: 'err' }); return; }
        if (!U.isKey(d)) { ED.ui.toast('Choose the date of birth', { kind: 'err' }); return; }
        if (!noYear && d > U.today()) { ED.ui.toast('That date of birth is in the future', { kind: 'err' }); return; }
        const color = /^#[0-9a-f]{6}$/i.test(v('#bd-color')) ? v('#bd-color') : B.COLORS[0][0];
        const rec = { name: name.slice(0, 60), rel: v('#bd-rel'), date: noYear ? '--' + d.slice(5) : d, theme: v('#bd-theme') || 'balloons', color, msg: v('#bd-msg').trim().slice(0, 160), updatedAt: Date.now() };
        const list = BD().list, cur = editId && list.find(x => x.id === editId);
        if (cur) Object.assign(cur, rec); else list.push(Object.assign({ id: U.uid('bd') }, rec));
        editId = null; ED.store.commit(); redo();
        ED.ui.toast((cur ? 'Saved — ' : 'Added — ') + name + "'s birthday");
      }
    });
  };
})();
