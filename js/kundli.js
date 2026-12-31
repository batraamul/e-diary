/* E-Diary — colours of the day from the birth chart (kundli), for the Wardrobe (1.26.17.37). Worked out on the device.
   Date, time and place of birth are typed once. They are kept in wardrobe.kb and are never shown again anywhere in the diary —
   the form opens empty, only "saved" is said. (kb.z is coded so that it is not readable at a glance in a backup file; it is not
   encryption.) The place name goes to the free Open-Meteo place search only when it is not in the list of cities below.
   Traditional Jyotish rules, not science:
     • the ascendant (lagna) decides which planets are good for you: its lord and a yogakaraka most, then the lords of the 5th and 9th
     • the lord of the weekday, of the Moon's nakshatra that morning, of your Moon sign and of your running dasha add to it
     • each planet has its colours; the planet with the highest total gives the colour of the day */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const KD = (ED.kundli = {});
  const P = () => ED.panchang;
  const n360 = x => ((x % 360) + 360) % 360, R = Math.PI / 180;
  const W = () => ED.store.data.wardrobe || (ED.store.data.wardrobe = {});

  /* family: [name, colour, how to wear it at work when it is a strong colour] */
  const COL = {
    red: ['Red / maroon', '#a8232d', 'a maroon tie, a red pen or a handkerchief is enough'], orange: ['Orange / saffron', '#e07b22', 'a rust or saffron tie or handkerchief is enough'],
    yellow: ['Yellow / mustard', '#e2b128', 'a pale yellow shirt, or a mustard tie'], green: ['Green', '#2f8f4e', 'an olive or mint shirt, or a green tie'],
    white: ['White / cream', '#f8f4e6', 'a white or cream shirt'], pink: ['Light pink / lavender', '#efb7c8', 'a light pink or lavender shirt'], sky: ['Light blue', '#a8cfe9', 'a light blue shirt'],
    blue: ['Navy blue / black', '#1f2d57', 'navy or black trousers, blazer or tie'], grey: ['Grey / silver', '#9a9ea6', 'a grey shirt or trousers'], brown: ['Brown / beige', '#9a7650', 'beige or khaki trousers, a brown belt'],
  };
  KD.COL = COL;
  const PL = { Sun: ['orange', 'red'], Moon: ['white', 'grey'], Mars: ['red'], Mercury: ['green'], Jupiter: ['yellow', 'orange'], Venus: ['pink', 'white', 'sky'], Saturn: ['blue'], Rahu: ['grey'], Ketu: ['brown'] };
  const HI = { Sun: 'Surya', Moon: 'Chandra', Mars: 'Mangal', Mercury: 'Budh', Jupiter: 'Guru', Venus: 'Shukra', Saturn: 'Shani', Rahu: 'Rahu', Ketu: 'Ketu' };
  const LORD = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];   // Mesha … Meena
  const DAYL = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const DASHA = [['Ketu', 7], ['Venus', 20], ['Sun', 6], ['Moon', 10], ['Mars', 7], ['Rahu', 18], ['Jupiter', 16], ['Saturn', 19], ['Mercury', 17]];
  /* for each ascendant: planets that help (3 = its lord or a yogakaraka, 2 = other lords of the 5th / 9th) and that do not (-2) */
  const GOOD = [
    { Mars: 3, Sun: 2, Jupiter: 2, Mercury: -2, Venus: -2, Saturn: -2 }, { Venus: 3, Saturn: 3, Mercury: 2, Jupiter: -2, Moon: -2, Mars: -2 }, { Mercury: 3, Venus: 2, Saturn: 1, Mars: -2, Jupiter: -2, Sun: -2 },
    { Moon: 3, Mars: 3, Jupiter: 2, Mercury: -2, Venus: -2, Saturn: -2 }, { Sun: 3, Mars: 3, Jupiter: 2, Mercury: -2, Venus: -2, Saturn: -2 }, { Mercury: 3, Venus: 2, Saturn: 1, Mars: -2, Moon: -2, Jupiter: -2 },
    { Venus: 3, Saturn: 3, Mercury: 2, Sun: -2, Mars: -2, Jupiter: -2 }, { Mars: 3, Jupiter: 2, Moon: 2, Sun: 1, Mercury: -2, Venus: -2, Saturn: -2 }, { Jupiter: 3, Mars: 2, Sun: 2, Venus: -2, Saturn: -2, Mercury: -1 },
    { Saturn: 3, Venus: 3, Mercury: 2, Mars: -2, Jupiter: -2, Moon: -2 }, { Saturn: 3, Venus: 3, Mercury: 2, Jupiter: -2, Moon: -2, Mars: -2 }, { Jupiter: 3, Moon: 2, Mars: 2, Saturn: -2, Venus: -2, Sun: -2, Mercury: -2 },
  ];

  /* ---------------- the chart ---------------- */
  /* the moment of birth in UTC, from the clock of that place on that day (Intl knows old time zones) */
  const utcOf = (d, t, tz) => {
    const w = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), +t.slice(0, 2), +t.slice(3, 5));
    if (typeof tz === 'number') return w - tz * 36e5;
    let g = w; for (let i = 0; i < 3; i++) { const f = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz || 'Asia/Kolkata', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(g)).forEach(p => { f[p.type] = +p.value; }); g += w - Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second); }
    return g;
  };
  KD.chart = b => {
    const jd = utcOf(b.d, b.t, b.tz) / 864e5 + 2440587.5, T = (jd - 2451545) / 36525, ay = P().ayanamsa(jd);
    const th = n360(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T + b.lon) * R, eps = (23.4392911 - 0.0130042 * T) * R, la = b.lat * R;
    const asc = n360(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(la) * Math.sin(eps))) / R - ay), moon = n360(P().moon(jd) - ay);
    return { jd, asc, lagna: Math.floor(asc / 30), moon, rashi: Math.floor(moon / 30), nak: Math.floor(moon / (360 / 27)) };
  };
  /* running mahadasha and antardasha (Vimshottari) */
  KD.dasha = (c, jd) => {
    const f = c.moon / (360 / 27), i0 = Math.floor(f) % 9; let i = i0, t = c.jd - (f - Math.floor(f)) * DASHA[i0][1] * 365.25;
    for (let g = 0; g < 40; g++) { const y = DASHA[i][1] * 365.25; if (jd < t + y) { let a = t; for (let k = 0; k < 9; k++) { const s = DASHA[(i + k) % 9], q = y * s[1] / 120; if (jd < a + q) return [DASHA[i][0], s[0]]; a += q; } } t += y; i = (i + 1) % 9; }
    return ['', ''];
  };

  /* ---------------- kept details ---------------- */
  const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))), dec = z => { try { return JSON.parse(decodeURIComponent(escape(atob(z)))); } catch (err) { return null; } };
  let mem = { z: '', c: null, days: {} };
  const chart = () => { const k = W().kb; if (!k || !k.z) return null; if (mem.z !== k.z) { const b = dec(k.z); let c = null; try { c = b && P() ? KD.chart(b) : null; } catch (err) { c = null; } mem = { z: k.z, c, days: {} }; } return mem.c; };
  KD.has = () => !!chart();
  KD.day = k => {
    const c = chart(); if (!c) return null; if (mem.days[k]) return mem.days[k];
    const jd = Date.parse(k + 'T01:00:00Z') / 864e5 + 2440587.5, m = n360(P().moon(jd) - P().ayanamsa(jd)), vara = DAYL[U.dow(k)], nk = DASHA[Math.floor(m / (360 / 27)) % 9][0], ds = KD.dasha(c, jd), G = GOOD[c.lagna], own = LORD[c.lagna], ml = LORD[c.rashi];
    const house = ((Math.floor(m / 30) - c.rashi + 12) % 12) + 1, soft = [4, 8, 12].indexOf(house) >= 0;
    const why = {}, sc = {}; const add = (p, n, t) => { sc[p] = (sc[p] || 0) + n; if (n > 0 && t) (why[p] = why[p] || []).push(t); };
    Object.keys(PL).forEach(p => add(p, G[p] || 0, p === own ? 'lord of your ascendant' : G[p] > 0 ? 'a helpful planet for your ascendant' : ''));
    add(vara, 3, 'lord of ' + U.DAYS[U.dow(k)]); add(nk, 1, 'lord of the day’s nakshatra'); add(ml, 1, 'lord of your Moon sign'); if (ds[0]) add(ds[0], 1, 'your running dasha'); if (ds[1]) add(ds[1], 1, 'your running antardasha');
    if (soft) add('Moon', 2, 'calms a day when the Moon is weak for you');
    const o = Object.keys(sc).filter(p => p !== 'Rahu' && p !== 'Ketu').sort((a, b) => sc[b] - sc[a] || (a === vara ? -1 : b === vara ? 1 : 0)), top = o[0], next = o.filter(p => p !== top && sc[p] > 0).slice(0, 2);
    const main = PL[top][0], also = []; PL[top].slice(1).concat(next.map(p => PL[p][0])).forEach(x => { if (x !== main && also.indexOf(x) < 0) also.push(x); });
    const avoid = []; o.slice().reverse().filter(p => sc[p] <= -1).slice(0, 2).forEach(p => { const x = PL[p][0]; if (x !== main && also.indexOf(x) < 0 && avoid.indexOf(x) < 0) avoid.push(x); });
    return (mem.days[k] = { main, also: also.slice(0, 3), avoid, planet: top, hindi: HI[top], why: (why[top] || []).slice(0, 4), good: [main].concat(also.slice(0, 3)) });
  };

  /* the colour families named in a text ("White formal shirt", "navy / grey", "#1f3a5f") */
  const RX = [['sky', /light blue|sky|powder blue|baby blue/i], ['blue', /navy|(^|[^t] |[^ght] )blue|indigo|denim|black/i], ['red', /\bred\b|maroon|wine|burgundy|crimson|rust|coral/i], ['orange', /orange|saffron|peach|copper/i], ['yellow', /yellow|mustard|gold|lemon/i], ['green', /green|olive|mint|teal/i],
    ['white', /white|cream|ivory/i], ['pink', /pink|rose|magenta|lavender|purple|violet/i], ['grey', /gr[ea]y|silver|charcoal/i], ['brown', /brown|beige|khaki|\btan\b|camel|chocolate/i]];
  KD.families = text => {
    const s = String(text || ''), h = s.match(/#([0-9a-f]{6}|[0-9a-f]{3})\b/i);
    if (h) { const x = h[1].length === 3 ? h[1].replace(/./g, '$&$&') : h[1], rgb = [0, 2, 4].map(i => parseInt(x.substr(i, 2), 16)); let best = '', d0 = 1e9; Object.keys(COL).forEach(k => { const c = [1, 3, 5].map(i => parseInt(COL[k][1].substr(i, 2), 16)), d = c.reduce((a, v, i) => a + (v - rgb[i]) * (v - rgb[i]), 0); if (d < d0) { d0 = d; best = k; } }); return [best]; }
    const out = RX.filter(r => r[1].test(s)).map(r => r[0]); return out.indexOf('sky') >= 0 && !/navy|black|dark blue/i.test(s) ? out.filter(x => x !== 'blue') : out;
  };
  /* 2 = the colour of the day, 1 = also good, -1 = better on another day, 0 = neither */
  KD.fit = (x, k) => { const d = KD.day(k); if (!d || !x) return 0; const f = KD.families(x.color || x.name); return f.indexOf(d.main) >= 0 ? 2 : f.some(y => d.also.indexOf(y) >= 0) ? 1 : f.some(y => d.avoid.indexOf(y) >= 0) ? -1 : 0; };

  /* ---------------- on the page ---------------- */
  const dot = (f, big) => '<i class="kd-dot' + (big ? ' big' : '') + '" style="--c:' + COL[f][1] + '"></i>';
  KD.chips = k => { const d = KD.day(k); return d ? '<span class="kd-chips" title="' + e('Colour of the day: ' + COL[d.main][0] + (d.also.length ? '. Also good: ' + d.also.map(x => COL[x][0]).join(', ') : '')) + '">' + dot(d.main) + '<span>' + e(COL[d.main][0]) + '</span>' + d.also.slice(0, 2).map(x => dot(x)).join('') + '</span>' : ''; };
  KD.card = (k, items) => {
    if (!P()) return '';
    const d = KD.day(k), today = k === U.today();
    if (!d) return '<section class="kd-card kd-none"><b>' + 'Colour of the day' + '</b><p class="hint">Get a suggested colour for every day from your birth chart (kundli). Your birth details are used only for this and are never shown in the diary.</p><button type="button" class="btn small primary" data-act="kd-edit">' + ED.icon('plus') + 'Add birth details</button></section>';
    const fit = (items || []).map(x => [KD.fit(x, k), x]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || String(a[1].lastWorn || '').localeCompare(String(b[1].lastWorn || ''))).slice(0, 5);
    return '<section class="kd-card" style="--c:' + COL[d.main][1] + '"><div class="kd-top">' + dot(d.main, true) + '<div><span class="hint">' + (today ? 'Suggested colour today' : 'Suggested colour, ' + e(U.fmtShort(k))) + '</span><b class="kd-name">' + e(COL[d.main][0]) + '</b><span class="hint">At work: ' + e(COL[d.main][2]) + '.</span></div></div>' +
      (d.also.length ? '<p class="kd-l"><span>Also good</span>' + d.also.map(x => '<span class="kd-c">' + dot(x) + e(COL[x][0]) + '</span>').join('') + '</p>' : '') +
      (d.avoid.length ? '<p class="kd-l"><span>Better another day</span>' + d.avoid.map(x => '<span class="kd-c">' + dot(x) + e(COL[x][0]) + '</span>').join('') + '</p>' : '') +
      (items && items.length ? '<p class="kd-l"><span>From your clothes</span>' + (fit.length ? fit.map(x => '<span class="kd-c"><b>' + e(x[1].name) + '</b></span>').join('') : '<span class="hint">nothing in these colours — add the colour to each item to match it</span>') + '</p>' : '') +
      '<details class="kd-why"><summary>Why this colour?</summary><p class="hint">It is a colour of ' + e(d.planet === d.hindi ? d.planet : d.planet + ' (' + d.hindi + ')') + ': ' + e(d.why.join(', ')) + '. Traditional Jyotish colour rules — a custom, not science.</p></details>' +
      '<p class="kd-foot"><span class="hint">' + ED.icon('lock') + 'Birth details saved and hidden</span><button type="button" class="link-btn" data-act="kd-edit">Change</button></p></section>';
  };

  /* ---------------- entering the details ---------------- */
  const CITY = 'Agra 27.18 78.01|Ahmedabad 23.02 72.57|Ajmer 26.45 74.64|Aligarh 27.88 78.08|Allahabad (Prayagraj) 25.44 81.85|Ambala 30.38 76.78|Amritsar 31.63 74.87|Asansol 23.68 86.95|Aurangabad 19.88 75.34|Bareilly 28.37 79.43|Bathinda 30.21 74.95|Belgaum 15.85 74.50|Bengaluru 12.97 77.59|Bhopal 23.26 77.41|Bhubaneswar 20.30 85.82|Bikaner 28.02 73.31|Bilaspur 22.08 82.15|Chandigarh 30.73 76.78|Chennai 13.08 80.27|Coimbatore 11.02 76.96|Cuttack 20.46 85.88|Dehradun 30.32 78.03|Delhi 28.61 77.21|Dhanbad 23.80 86.43|Dharamshala 32.22 76.32|Dibrugarh 27.47 94.91|Durgapur 23.52 87.31|Faridabad 28.41 77.31|Firozpur 30.92 74.61|Gangtok 27.33 88.61|Gaya 24.79 85.00|Ghaziabad 28.67 77.45|Goa (Panaji) 15.49 73.83|Gorakhpur 26.76 83.37|Gurdaspur 32.04 75.40|Gurugram 28.46 77.03|Guwahati 26.14 91.74|Gwalior 26.22 78.18|Haridwar 29.95 78.16|Hisar 29.15 75.72|Hoshiarpur 31.53 75.91|Hubli 15.36 75.12|Hyderabad 17.39 78.49|Imphal 24.82 93.94|Indore 22.72 75.86|Jabalpur 23.18 79.99|Jaipur 26.91 75.79|Jalandhar 31.33 75.58|Jammu 32.73 74.86|Jamshedpur 22.80 86.20|Jhansi 25.45 78.57|Jodhpur 26.24 73.02|Kanpur 26.45 80.33|Karnal 29.69 76.99|Kochi 9.93 76.27|Kolkata 22.57 88.36|Kota 25.21 75.86|Kozhikode 11.26 75.78|Kurukshetra 29.97 76.88|Lucknow 26.85 80.95|Ludhiana 30.90 75.86|Madurai 9.93 78.12|Mangaluru 12.91 74.86|Mathura 27.49 77.67|Meerut 28.98 77.71|Moga 30.82 75.17|Mohali 30.70 76.72|Moradabad 28.84 78.77|Mumbai 19.08 72.88|Muzaffarpur 26.12 85.36|Mysuru 12.30 76.64|Nagpur 21.15 79.09|Nashik 20.00 73.79|Noida 28.57 77.32|Panipat 29.39 76.97|Pathankot 32.27 75.65|Patiala 30.34 76.39|Patna 25.59 85.14|Phagwara 31.22 75.77|Pondicherry 11.94 79.83|Pune 18.52 73.86|Raipur 21.25 81.63|Rajkot 22.30 70.80|Ranchi 23.34 85.31|Rohtak 28.90 76.61|Rourkela 22.26 84.85|Saharanpur 29.97 77.55|Salem 11.66 78.15|Shillong 25.58 91.89|Shimla 31.10 77.17|Siliguri 26.73 88.40|Solapur 17.66 75.91|Srinagar 34.08 74.80|Surat 21.17 72.83|Thane 19.22 72.98|Thiruvananthapuram 8.52 76.94|Tiruchirappalli 10.79 78.70|Tirupati 13.63 79.42|Udaipur 24.59 73.71|Ujjain 23.18 75.78|Vadodara 22.31 73.18|Varanasi 25.32 82.97|Vijayawada 16.51 80.65|Visakhapatnam 17.69 83.22|Warangal 17.97 79.59';
  const cities = () => CITY.split('|').map(x => { const m = x.match(/^(.*) ([\d.]+) ([\d.]+)$/); return { name: m[1], lat: +m[2], lon: +m[3], tz: 'Asia/Kolkata' }; });
  KD.cityNames = () => cities().map(c => c.name);
  KD.place = async q => {
    const s = String(q || '').trim().toLowerCase(), first = s.split(',')[0].trim(); if (!first) return null;
    const l = cities(), hit = l.find(c => c.name.toLowerCase() === first) || (/^(new delhi)$/.test(first) ? l.find(c => c.name === 'Delhi') : null) || (first.length > 3 ? l.find(c => c.name.toLowerCase().replace(/[()]/g, '').split(' ').indexOf(first) >= 0) : null);
    if (hit && (!s.includes(',') || /india|punjab|pradesh|[a-z]/.test(s))) return hit;
    try { const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&name=' + encodeURIComponent(first)), j = await r.json(), g = (j.results || []).find(x => !s.includes(',') || (x.country + ' ' + (x.admin1 || '')).toLowerCase().indexOf(s.split(',').pop().trim()) >= 0) || (j.results || [])[0]; return g ? { name: g.name, lat: g.latitude, lon: g.longitude, tz: g.timezone } : null; } catch (err) { return null; }
  };
  KD.edit = () => {
    const has = KD.has();
    ED.fx.form({
      title: 'Birth details', intro: has ? 'Your details are saved. For privacy they are not shown here — to change them, enter all three again.' : 'Used only to work out your colours. After you save, they are not shown anywhere in the diary.',
      data: {}, ok: 'Save', fields: [{ k: 'd', label: 'Date of birth', type: 'date', req: true }, { k: 't', label: 'Time of birth', type: 'time', req: true, hint: 'As exact as you can: the ascendant changes about every two hours.' }, { k: 'p', label: 'Place of birth', req: true, list: cities().map(c => c.name), ph: 'City', hint: 'For a small place, choose the nearest city. A place not in the list is looked up online — only its name is sent.' }],
      check: v => v.d > U.today() ? 'The date is in the future' : '',
      del: has ? async () => { ED.store.checkpoint('Birth details'); delete W().kb; ED.store.commit(); ED.ui.undoToast('Birth details removed'); } : null, delLabel: 'Remove them',
      async save(v, api) {
        const c = await KD.place(v.p); if (!c) { ED.ui.toast('That place was not found — choose the nearest city from the list', { kind: 'err' }); return; }
        ED.store.checkpoint('Birth details'); W().kb = { z: enc({ d: v.d, t: v.t, lat: Math.round(c.lat * 100) / 100, lon: Math.round(c.lon * 100) / 100, tz: c.tz }), updatedAt: Date.now() };
        ED.store.commit(); api.close(); ED.ui.toast(KD.has() ? 'Saved — your colours are ready' : 'The chart could not be worked out from these details');
      },
      mount(el) { U.$$('input', el).forEach(i => { i.autocomplete = 'off'; }); },
    });
  };
  (ED.actions = ED.actions || {})['kd-edit'] = () => KD.edit();
})();
