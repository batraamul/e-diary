/* E-Diary — 1.26.17.9: the DoPT holiday lists for ANY year, computed by the diary (provisional).
   DoPT issues the list for a year each July; the diary has the official lists it was built with (2026, 2027), can pick
   up a newer official list put on its website (data/holidays-<year>.json), and can read one pasted from the O.M.
   For every other year it computes the same holidays itself, marked provisional:
     • fixed dates — Republic Day, Independence Day, Gandhi Jayanti, Christmas, New Year, Shivaji Jayanti, Vaisakhi…;
     • Hindu, Sikh and Jain festivals — from the diary's own Panchang (Delhi), as DoPT dates them;
     • Good Friday and Easter — the Gregorian Easter computus;
     • Islamic holidays — each month from the day after the first Delhi evening the new crescent can be seen (they may
       still move by a day: DoPT itself notes that these depend on the moon).
   ED.holcalc.year(y) → { gh: [[date, name]], rh: [[date, name]] }. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util;
  const P = () => ED.panchang;
  const pad = n => String(n).padStart(2, '0');
  const key = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);

  /* ---- Easter (Anonymous Gregorian algorithm) ---- */
  const easter = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return key(y, mo, da); };

  /* ---- tabular Hijri ↔ Julian day ---- */
  const hijriToJd = (y, m, d) => d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439 - 1;
  const jdToKey = jd => { const dt = new Date(Date.UTC(1970, 0, 1) + (jd - 2440588) * 864e5); return key(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()); };
  /* the Islamic month begins the day after the first evening in Delhi on which the new crescent can be seen: the first
     sunset at least 22 hours after the new moon (the new moon from the Panchang). Checked against DoPT's Islamic
     holidays of 2026–2027: 10 of 11 on the same day (DoPT itself notes these may move with the moon). */
  const AGE = 22;
  const newMoonNear = ms => {                                         // the new moon (end of Amavasya) closest before ms + 2 days
    const at = t => P().at(t).tithi;
    let t = ms + 2 * 864e5, prev = at(t);
    for (let i = 0; i < 64; i++) { const t2 = t - 3 * 3600e3, c = at(t2); if (c === 30 && prev === 1) { let a = t2, z = t; while (z - a > 60e3) { const m = (a + z) / 2; if (at(m) === 30) a = m; else z = m; } return z; } prev = c; t = t2; }
    return null;
  };
  const ist = ms => new Date(ms + 5.5 * 3600e3).toISOString().slice(0, 10);
  const monthStart = (hy, m) => {
    const tab = jdToKey(hijriToJd(hy, m, 1));
    try {
      const T = newMoonNear(Date.parse(tab + 'T12:00:00+05:30')); if (!T) return tab;
      const pl = P().place(); let k = ist(T);
      for (let i = 0; i < 4; i++) { const ss = Date.parse(k + 'T00:00:00+05:30') + P().sunTimes(k, pl).set * 60e3; if ((ss - T) / 3600e3 >= AGE) return U.addDays(k, 1); k = U.addDays(k, 1); }
    } catch (x) { }
    return U.addDays(tab, 1);                                         // no Panchang: the tabular date, a day later
  };
  // every Gregorian date in year y that is Hijri month m, day d
  const hijriIn = (y, m, d) => { const out = []; const hy0 = Math.floor((y - 622) * 33 / 32); for (let hy = hy0 - 1; hy <= hy0 + 2; hy++) { const k = U.addDays(monthStart(hy, m), d - 1); if (+k.slice(0, 4) === y && out.indexOf(k) < 0) out.push(k); } return out; };

  /* ---- the Panchang ---- */
  const cache = {};
  const days = y => {
    if (cache[y]) return cache[y];
    const out = []; let k = key(y, 1, 1);
    while (+k.slice(0, 4) === y) { let d = null; try { d = P().day(k); } catch (x) { } out.push([k, d]); k = U.addDays(k, 1); }
    return (cache[y] = out);
  };
  const low = s => String(s || '').toLowerCase();
  // the first day of the year whose festival line has a part starting with name
  const fest = (y, name) => { const n = low(name); for (const [k, d] of days(y)) { if (!d) continue; if ((d.festivals || []).some(f => String(f).split(/ · | \/ | — /).some(part => low(part).trim().startsWith(n)))) return k; } return null; };
  const tithi = (y, am, t) => { for (const [k, d] of days(y)) if (d && d.amanta === am && d.tithi === t && !d.adhik) return k; return null; };

  const year = y => {
    const gh = [], rh = [];
    const add = (list, k, name) => { if (k) (Array.isArray(k) ? k : [k]).forEach(x => list.push([x, name])); };
    const ea = easter(y);
    // gazetted (Annexure-I): the 14 compulsory holidays + the 3 DoPT chooses for Delhi (Holi, Ram Navami, Janmashtami)
    add(gh, key(y, 1, 26), 'Republic Day');
    const hd = fest(y, 'Holika Dahan');
    add(gh, hd ? U.addDays(hd, 1) : fest(y, 'Holi'), 'Holi');                     // DoPT: the day after Holika Dahan
    add(gh, hijriIn(y, 10, 1), 'Id-ul-Fitr');
    add(gh, fest(y, 'Ram Navami'), 'Ram Navami');
    add(gh, fest(y, 'Mahavir Jayanti'), 'Mahavir Jayanti');
    add(gh, U.addDays(ea, -2), 'Good Friday');
    add(gh, fest(y, 'Buddha Purnima'), 'Buddha Purnima');
    add(gh, hijriIn(y, 12, 10), 'Id-ul-Zuha (Bakrid)');
    add(gh, hijriIn(y, 1, 10), 'Muharram');
    add(gh, key(y, 8, 15), 'Independence Day');
    add(gh, hijriIn(y, 3, 12), 'Milad-un-Nabi (Id-e-Milad)');
    add(gh, tithi(y, 4, 23) || fest(y, 'Krishna Janmashtami'), 'Janmashtami (Vaishnava)');   // Vaishnava: Ashtami at sunrise
    add(gh, key(y, 10, 2), 'Mahatma Gandhi’s Birthday');
    add(gh, fest(y, 'Dussehra'), 'Dussehra (Vijaya Dashmi)');
    const dw = fest(y, 'Diwali');
    add(gh, dw, 'Diwali (Deepavali)');
    add(gh, fest(y, 'Guru Nanak Jayanti'), 'Guru Nanak’s Birthday');
    add(gh, key(y, 12, 25), 'Christmas Day');
    // restricted (Annexure-II)
    add(rh, key(y, 1, 1), 'New Year’s Day');
    add(rh, key(y, 1, 14), 'Makar Sankranti / Magha Bihu / Pongal');
    add(rh, tithi(y, 9, 7), 'Guru Gobind Singh’s Birthday');
    add(rh, fest(y, 'Vasant Panchami'), 'Basant Panchami / Sri Panchami');
    add(rh, fest(y, 'Guru Ravidas Jayanti'), 'Guru Ravi Das’s Birthday');
    add(rh, key(y, 2, 19), 'Shivaji Jayanti');
    add(rh, tithi(y, 10, 25), 'Swami Dayananda Saraswati’s Birthday');
    add(rh, fest(y, 'Maha Shivaratri'), 'Maha Shivratri');
    add(rh, fest(y, 'Holika Dahan'), 'Holika Dahan / Dolyatra');
    add(rh, fest(y, 'Chaitra Navratri begins'), 'Chaitra Sukladi / Gudi Padava / Ugadi / Cheti Chand');
    { const f = hijriIn(y, 10, 1); f.forEach(k => { let j = U.addDays(k, -1); while (U.dow(j) !== 5) j = U.addDays(j, -1); add(rh, j, 'Jamat-ul-Vida'); }); }
    add(rh, ea, 'Easter Sunday');
    add(rh, key(y, 4, 14), 'Vaisakhi / Vishu / Meshadi (Tamil New Year’s Day)');
    add(rh, key(y, 4, 15), 'Vaisakhadi (Bengal) / Bahag Bihu (Assam)');
    add(rh, key(y, 5, 9), 'Guru Rabindranath Tagore’s Birthday');
    add(rh, fest(y, 'Jagannath Rath Yatra'), 'Rath Yatra');
    add(rh, key(y, 8, 15), 'Parsi New Year’s Day / Navroz');
    add(rh, fest(y, 'Raksha Bandhan'), 'Raksha Bandhan');
    add(rh, fest(y, 'Ganesh Chaturthi'), 'Ganesh Chaturthi / Vinayaka Chaturthi');
    add(rh, fest(y, 'Onam'), 'Onam / Thiru Onam Day');
    const da = fest(y, 'Durga Ashtami');                                         // DoPT: Saptami and Mahanavmi either side of it
    if (da) { add(rh, U.addDays(da, -1), 'Dussehra (Saptami)'); add(rh, da, 'Dussehra (Mahashtami)'); add(rh, U.addDays(da, 1), 'Dussehra (Mahanavmi)'); }
    add(rh, tithi(y, 6, 15) || fest(y, 'Valmiki Jayanti'), 'Maharishi Valmiki’s Birthday');
    add(rh, fest(y, 'Karva Chauth'), 'Karaka Chaturthi (Karwa Chauth)');
    add(rh, fest(y, 'Narak Chaturdashi'), 'Naraka Chaturdasi');
    add(rh, dw ? U.addDays(dw, 1) : fest(y, 'Govardhan Puja'), 'Govardhan Puja');  // DoPT: the day after Diwali
    add(rh, fest(y, 'Bhai Dooj'), 'Bhai Duj');
    add(rh, fest(y, 'Chhath Puja'), 'Pratihar Shashthi / Surya Shashthi (Chhath Puja)');
    add(rh, key(y, 11, 24), 'Guru Teg Bahadur’s Martyrdom Day');
    add(rh, hijriIn(y, 7, 13), 'Hazarat Ali’s Birthday');
    add(rh, key(y, 12, 24), 'Christmas Eve');
    const by = (a, b) => a[0].localeCompare(b[0]);
    return { gh: gh.sort(by), rh: rh.sort(by) };
  };
  ED.holcalc = { year, easter, hijriIn };
})();
