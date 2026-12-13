/* E-Diary — 1.26.17: sun and moon for the day, for the city in Settings → Weather.
   Sunrise and sunset (the Panchang's NOAA times), moonrise and moonset with the direction the moon rises in
   (compass bearing), the moon's height and bearing now, and how much of it is lit.
   Moon position and rise/set: the low-precision lunar theory used by SunCalc (V. Agafonkin, BSD; formulas from
   Astronomy Answers) — good to a few minutes. Worked out on the device; nothing is downloaded.
   ED.sky.day(k) → { rise, set, moonrise, moonset, riseAz, setAz, alt, az, lit, phase, emoji, up }.
   Shown under the weather on the Daily page and in Pooja & Vrat's Panchang card. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const SK = (ED.sky = {});
  const rad = Math.PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, ob = rad * 23.4397;
  const toDays = ms => ms / dayMs - 0.5 + J1970 - J2000;
  const ra = (l, b) => Math.atan2(Math.sin(l) * Math.cos(ob) - Math.tan(b) * Math.sin(ob), Math.cos(l));
  const dec = (l, b) => Math.asin(Math.sin(b) * Math.cos(ob) + Math.cos(b) * Math.sin(ob) * Math.sin(l));
  const azim = (H, phi, d) => Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(d) * Math.cos(phi));
  const alti = (H, phi, d) => Math.asin(Math.sin(phi) * Math.sin(d) + Math.cos(phi) * Math.cos(d) * Math.cos(H));
  const sid = (d, lw) => rad * (280.16 + 360.9856235 * d) - lw;
  const refr = h => { if (h < 0) h = 0; return 0.0002967 / Math.tan(h + 0.00312536 / (h + 0.08901179)); };
  const moonC = d => {
    const L = rad * (218.316 + 13.176396 * d), M = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.229350 * d);
    const l = L + rad * 6.289 * Math.sin(M), b = rad * 5.128 * Math.sin(F), dist = 385001 - 20905 * Math.cos(M);
    return { ra: ra(l, b), dec: dec(l, b), dist };
  };
  const sunC = d => {
    const M = rad * (357.5291 + 0.98560028 * d), C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    const L = M + C + rad * 102.9372 + Math.PI; return { ra: ra(L, 0), dec: dec(L, 0) };
  };
  SK.moonPos = (ms, lat, lon) => {
    const lw = rad * -lon, phi = rad * lat, d = toDays(ms), c = moonC(d), H = sid(d, lw) - c.ra;
    let h = alti(H, phi, c.dec); h += refr(h);
    return { alt: h / rad, az: ((azim(H, phi, c.dec) / rad) + 180 + 360) % 360 };   // az: compass bearing from north
  };
  SK.moonLit = ms => {
    const d = toDays(ms), s = sunC(d), m = moonC(d), sd = 149598000;
    const phi = Math.acos(Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra));
    const inc = Math.atan2(sd * Math.sin(phi), m.dist - sd * Math.cos(phi));
    const ang = Math.atan2(Math.cos(s.dec) * Math.sin(s.ra - m.ra), Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra));
    return { lit: (1 + Math.cos(inc)) / 2, phase: 0.5 + 0.5 * inc * (ang < 0 ? -1 : 1) / Math.PI };
  };
  // moonrise / moonset during the local day k (hours after midnight), SunCalc's hour-by-hour search
  SK.moonTimes = (k, lat, lon) => {
    const [y, mo, d] = U.ymd(k), t0 = new Date(y, mo - 1, d).getTime(), hc = 0.133;
    const alt = hr => SK.moonPos(t0 + hr * 36e5, lat, lon).alt - hc;
    let h0 = alt(0), rise = null, set = null;
    for (let i = 1; i <= 24; i += 2) {
      const h1 = alt(i), h2 = alt(i + 1), a = (h0 + h2) / 2 - h1, b = (h2 - h0) / 2, xe = -b / (2 * a), ye = (a * xe + b) * xe + h1, D = b * b - 4 * a * h1;
      let roots = 0, x1 = 0, x2 = 0;
      if (D >= 0) { const dx = Math.sqrt(D) / (Math.abs(a) * 2); x1 = xe - dx; x2 = xe + dx; if (Math.abs(x1) <= 1) roots++; if (Math.abs(x2) <= 1) roots++; if (x1 < -1) x1 = x2; }
      if (roots === 1) { if (h0 < 0) rise = i + x1; else set = i + x1; }
      else if (roots === 2) { rise = i + (ye < 0 ? x2 : x1); set = i + (ye < 0 ? x1 : x2); }
      if (rise != null && set != null) break;
      h0 = h2;
    }
    const ms = hr => hr == null ? null : t0 + hr * 36e5;
    return { rise: ms(rise), set: ms(set) };
  };
  const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  SK.dir = az => DIRS[Math.round(az / 22.5) % 16];
  const EMO = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
  const hm = ms => { const d = new Date(ms); return U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()); };
  SK.place = () => ED.panchang ? ED.panchang.place() : (() => { const w = (ED.store.data.settings || {}).weather || {}; return { lat: +w.lat || 28.6139, lon: +w.lon || 77.209, name: w.name || 'New Delhi' }; })();
  SK.day = k => {
    const pl = SK.place(), mt = SK.moonTimes(k, pl.lat, pl.lon);
    const st = ED.panchang ? ED.panchang.sunTimes(k, pl) : null;
    const isToday = k === U.today(), now = isToday ? Date.now() : (() => { const [y, mo, d] = U.ymd(k); return new Date(y, mo - 1, d, 21).getTime(); })();
    const mp = SK.moonPos(now, pl.lat, pl.lon), il = SK.moonLit(now);
    return {
      place: pl.name, rise: st ? U.fromMin(st.rise) : '', set: st ? U.fromMin(st.set) : '',
      moonrise: mt.rise ? hm(mt.rise) : '', moonset: mt.set ? hm(mt.set) : '',
      riseAz: mt.rise ? SK.moonPos(mt.rise, pl.lat, pl.lon).az : null, setAz: mt.set ? SK.moonPos(mt.set, pl.lat, pl.lon).az : null,
      alt: mp.alt, az: mp.az, up: mp.alt > 0, now: isToday,
      lit: Math.round(il.lit * 100), phase: il.phase, emoji: EMO[Math.round(il.phase * 8) % 8], waxing: il.phase < 0.5,
    };
  };
  const T = t => t ? (ED.fx && ED.fx.time ? ED.fx.time(t) : t) : '—';
  // one line for the weather card on the Daily page
  SK.line = k => {
    let s; try { s = SK.day(k); } catch (err) { return ''; }
    const deg = a => Math.round(a) + '° ' + SK.dir(a);
    return '<div class="wx-sky" title="Sun and moon for ' + e(s.place) + '. The moon\'s direction is its compass bearing (0° north, 90° east); its height is degrees above the horizon.">' +
      '<span>🌅 Sunrise <b>' + e(T(s.rise)) + '</b></span><span>🌇 Sunset <b>' + e(T(s.set)) + '</b></span>' +
      '<span>🌙 Moonrise <b>' + e(T(s.moonrise)) + '</b>' + (s.riseAz != null ? ' <small>at ' + e(deg(s.riseAz)) + '</small>' : '') + '</span>' +
      '<span>Moonset <b>' + e(T(s.moonset)) + '</b>' + (s.setAz != null ? ' <small>at ' + e(deg(s.setAz)) + '</small>' : '') + '</span>' +
      '<span>' + s.emoji + ' ' + s.lit + '% lit' + (s.now ? ' · now ' + (s.up ? e(Math.round(s.alt) + '° up, ' + deg(s.az)) : 'below the horizon') : '') + '</span></div>';
  };
  // rows for the Panchang card (Pooja & Vrat)
  SK.rows = (k, row) => {
    let s; try { s = SK.day(k); } catch (err) { return ''; }
    const deg = a => Math.round(a) + '° ' + SK.dir(a);
    return row('Moonrise · Moonset', e(T(s.moonrise)) + (s.riseAz != null ? ' <span class="hint">(rises at ' + e(deg(s.riseAz)) + ')</span>' : '') + ' · ' + e(T(s.moonset)) + (s.setAz != null ? ' <span class="hint">(sets at ' + e(deg(s.setAz)) + ')</span>' : '')) +
      row('Moon', s.emoji + ' ' + s.lit + '% lit, ' + (s.waxing ? 'waxing' : 'waning') + (s.now ? ' · now ' + (s.up ? e(Math.round(s.alt) + '° above the horizon, bearing ' + deg(s.az)) : 'below the horizon') : ''));
  };
})();
