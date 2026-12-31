/* E-Diary — Jyotish & Vastu: the calculations (1.26.17.40). Fetched only when the page is opened (js/jyotish.js).
   Everything is worked out on the device, with the rules most Indian almanacs and Jyotish books share:
     • planets: a short VSOP87 series (from the MIT-licensed Astronomy Engine), Sun and Moon from js/panchang.js, Lahiri ayanamsa,
       mean Rahu — within 0.02° of the Swiss Ephemeris for 1900–2100
     • chart: whole-sign houses from the ascendant (from the Moon when the birth time is not known), dignity, nakshatra, Ashtakavarga (337 points)
     • Vimshottari dasha (120 years): maha, antar and pratyantar
     • gochar: transits from the birth Moon, with vedha, and Jupiter's and Saturn's hold on the 10th house ("double transit")
     • a day for a purpose: tara bala, chandra bala, nakshatra, weekday, tithi, Sarvartha Siddhi; the hours: hora, choghadiya, Rahu Kaal, Abhijit
     • numbers: mulank, bhagyank, Chaldean name number, personal year / month / day
   A tradition for planning and encouragement, not science and not a promise. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, P = ED.panchang, JC = (ED.jcalc = {});
  const R = Math.PI / 180, n360 = x => ((x % 360) + 360) % 360, NK = 360 / 27, DAY = 864e5;
  const jdMs = ms => ms / DAY + 2440587.5, msJd = jd => (jd - 2440587.5) * DAY;
  const once = f => { const m = new Map(); return (k, ...a) => { if (!m.has(k)) { if (m.size > 3000) m.clear(); m.set(k, f(k, ...a)); } return m.get(k); }; };

  /* ---------------- where the planets are ---------------- */
  /* The table below is shortened from Astronomy Engine, https://github.com/cosinekitty/astronomy
     MIT License. Copyright (c) 2019-2023 Don Cross <cosinekitty@gmail.com>
     Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to
     deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
     sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright
     notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT
     WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
     NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF
     CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. */
  const VS = {
    Me: '440250710 0 0,40989415 1.483 26087.903,5046294 4.4779 52175.806,855347 1.1652 78263.709,165590 4.1197 104351.613,34562 0.7793 130439.516,7583 3.7135 156527.419;2608790313686 0 0,1131200 6.2187 26087.903,292242 3.0445 52175.806,75775 6.0857 78263.709,19677 2.8097 104351.613|11737529 1.9836 26087.903,2388077 5.0374 52175.806,1222840 3.1416 0,543252 1.7964 78263.709,129779 4.8323 104351.613,31867 1.5809 130439.516,7963 4.6097 156527.419;274646 3.9501 26087.903,99738 3.1416 0|39528272 0 0,7834132 6.1923 26087.903,795526 2.9599 52175.806,121282 6.0106 78263.709,21922 2.7782 104351.613,4354 5.8289 130439.516;217348 4.6562 26087.903,44142 1.4239 52175.806',
    Ve: '317614667 0 0,1353968 5.5931 10213.286,89892 5.3065 20426.571,5477 4.4163 7860.419,3456 2.6996 11790.629,2372 2.9938 3930.21,1317 5.1867 26.298,1664 4.2502 1577.344,1438 4.1575 9683.595,1201 6.1536 30639.857;1021328554622 0 0,95618 2.4641 10213.286,7787 0.6248 20426.571|5923638 0.267 10213.286,40108 1.1474 20426.571,32815 3.1416 0;287821 1.8896 10213.286|72334821 0 0,489824 4.0215 10213.286,1658 4.9021 20426.571,1378 1.1285 11790.629,1632 2.8455 7860.419,498 2.5868 9683.595,222 2.0135 19367.189,237 2.5514 15720.839;34551 0.892 10213.286',
    Ea: '175347046 0 0,3341656 4.6693 6283.076,34894 4.6261 12566.152,3418 2.8289 3.523,3497 2.7441 5753.385,3136 3.6277 77713.771,2676 4.4181 7860.419,2343 6.1352 3930.21,1273 2.0371 529.691,1324 0.7425 11506.77,902 2.0451 26.298,1199 1.1096 1577.344,857 3.5085 398.149,780 1.1788 5223.694,990 5.2327 5884.927,753 2.5334 5507.553,505 4.5829 18849.228,492 4.2051 775.523,357 2.9195 0.067,284 1.8987 796.298,243 0.3448 5486.778,317 5.849 11790.629,271 0.3149 10977.079,206 4.8065 2544.314,205 1.8695 5573.143,202 2.4577 6069.777,126 1.083 20.775,156 0.8331 213.299;628307584999 0 0,206059 2.6782 6283.076,4303 2.6351 12566.152;8722 1.0725 6283.076|;227778 3.4138 6283.076,3806 3.3706 12566.152|100013989 0 0,1670700 3.0985 6283.076,13956 3.0552 12566.152,3084 5.1985 77713.771,1628 1.1739 5753.385,1576 2.8469 7860.419,925 5.4529 11506.77,542 4.5641 3930.21,472 3.661 5884.927,175 3.0119 18849.228,243 4.2735 11790.629;103019 1.1075 6283.076,1721 1.0644 12566.152;4359 5.7846 6283.076',
    Ma: '620347712 0 0,18656368 5.0504 3340.612,1108217 5.401 6681.225,91798 5.7548 10021.837,27745 5.9705 3.523,10610 2.9396 2281.23,12316 0.8496 2810.921,8927 4.157 0.017,8716 6.1101 13362.45,6798 0.3646 398.149,7775 3.3397 5621.843,3575 1.6619 2544.314,4161 0.2281 2942.463,3075 0.857 191.448,2628 0.6481 3337.089,2938 6.0789 0.067,2389 5.039 796.298,2580 0.03 3344.136,1528 1.1498 6151.534,1799 0.6563 529.691,1264 3.6228 5092.152,1286 3.068 2146.165,1546 2.9158 1751.54,1025 3.6933 8962.455,892 0.1829 16703.062,859 2.4009 2914.014,833 2.4642 3340.595,833 4.495 3340.63,713 3.6634 1059.382,749 3.8225 155.42,724 0.675 3738.761,636 2.9218 8432.764,655 0.4886 3127.313,550 3.81 0.98,553 4.4748 1748.016,426 0.5536 6283.076,415 0.4966 213.299,472 3.6255 1194.447,307 0.3805 6684.748,312 0.9985 6677.702,293 4.2213 20.775,302 4.4862 3532.061,274 0.5422 3340.545,281 5.8816 1349.867,284 5.7689 3149.164,274 0.1337 3340.68,299 2.7832 6254.627;334061242701 0 0,1457555 3.6043 3340.612,168415 3.9232 6681.225,20623 4.2611 10021.837,3452 4.7321 3.523,2586 4.6067 13362.45,842 4.4586 2281.23;58153 2.0496 3340.612,13460 2.4574 6681.225|3197135 3.7683 3340.612,298033 4.1062 6681.225,289105 0 0,31366 4.4465 10021.837,3484 4.7881 13362.45;217311 6.0447 3340.612,20977 3.1416 0,12835 1.6081 6681.225|153033488 0 0,14184953 3.4797 3340.612,660776 3.8178 6681.225,46179 4.156 10021.837,8110 5.5596 2810.921,7485 1.7724 5621.843,5523 1.3644 2281.23,3825 4.4941 13362.45,2307 0.0908 2544.314,1999 5.3606 3337.089,2484 4.9255 2942.463,1960 4.7425 3344.136,1167 2.1126 5092.152,1103 5.0091 398.149,899 4.4079 529.691,992 5.8386 6151.534,807 2.1022 1059.382,798 3.4484 796.298,741 1.4991 2146.165;1107433 2.0325 3340.612,103176 2.3707 6681.225,12877 0 0,10816 2.7089 10021.837;44242 0.4793 3340.612,8138 0.87 6681.225',
    Ju: '59954691 0 0,9695899 5.0619 529.691,573610 1.4441 7.114,306389 5.4173 1059.382,97178 4.1426 632.784,72903 3.6404 522.577,64264 3.4115 103.093,39806 2.2938 419.485,38858 1.2723 316.392,27965 1.7845 536.805,13590 5.7748 1589.073,8246 3.5823 206.186,8769 3.63 949.176,7368 5.081 735.877,6263 0.025 213.299,6114 4.5132 1162.475,4905 1.3208 110.206,5305 1.3067 14.227,5305 4.1863 1052.268,4647 4.6996 3.932,3045 4.3168 426.598,2610 1.5667 846.083,2028 1.0638 3.181,1765 2.1415 1066.495,1723 3.8804 1265.567,1921 0.9717 639.897,1633 3.582 515.464,1432 4.2969 625.67,973 4.0976 95.979;52969096509 0 0,489503 4.2208 529.691,228917 6.0265 7.114,30099 4.5454 1059.382,20721 5.4594 522.577,12104 0.1699 536.805,6068 4.4242 103.093,5434 3.9848 419.485,4238 5.8901 14.227;47234 4.3215 7.114,30649 2.9298 529.691,14838 3.1416 0|2268616 3.5585 529.691,109972 3.9081 1059.382,110090 0 0,8101 3.6051 522.577,6044 4.2588 1589.073,6438 0.3063 536.805;78203 1.5238 529.691|520887429 0 0,25209327 3.4911 529.691,610600 3.8412 1059.382,282029 2.5742 632.784,187647 2.0759 522.577,86793 0.71 419.485,72063 0.2147 536.805,65517 5.98 316.392,29135 1.6776 103.093,30135 2.1613 949.176,23453 3.5402 735.877,22284 4.1936 1589.073,23947 0.2746 7.114,13033 2.9604 1162.475,9703 1.9067 206.186,12749 2.7155 1052.268,7058 2.1818 1265.567,6138 6.2642 846.083;1271802 2.6494 529.691,61662 3.0008 1059.382,53444 3.8972 522.577,31185 4.8828 536.805,41390 0 0',
    Sa: '87401354 0 0,11107660 3.9621 213.299,1414151 4.5858 7.114,398379 0.5211 206.186,350769 3.3033 426.598,206816 0.2466 103.093,79271 3.8401 220.413,23990 4.6698 110.206,16574 0.4372 419.485,14907 5.769 316.392,15820 0.9381 632.784,14610 1.5652 3.932,13160 4.4489 14.227,15054 2.7167 639.897,13005 5.9812 11.046,10725 3.1294 202.253,5863 0.2366 529.691,5228 4.2078 3.181,6126 1.7633 277.035,5020 3.1779 433.712,4593 0.6198 199.072,4006 2.2448 63.736,2954 0.9828 95.979,3874 3.2228 138.517,2461 2.0316 735.877,3269 0.7749 949.176,1758 3.2658 522.577,1640 5.505 846.083,1391 4.0233 323.505,1581 4.3727 309.278,1123 2.8373 415.552,1017 3.717 227.526,849 3.1915 209.367;21329909522 0 0,1297371 1.8283 213.299,564345 2.885 7.114,93734 1.0631 426.598,107675 2.2777 206.186,40244 2.0411 220.413,19942 1.2795 103.093,10512 2.7488 14.227,6416 0.3824 639.897,4849 2.4304 419.485,4057 2.9213 110.206,3769 3.6497 3.932;116441 1.1799 7.114,91842 0.0733 213.299,36662 0 0,15274 4.0649 206.186|4330678 3.6028 213.299,240348 2.8524 426.598,84746 0 0,30863 3.4844 220.413,34116 0.573 206.186,14734 2.1185 639.897,9917 5.79 419.485,6994 4.736 7.114,4808 5.4331 316.392;198928 4.939 213.299,36948 3.1416 0,17967 0.5198 426.598|955758135 0 0,52921383 2.3923 213.299,1873680 5.2355 206.186,1464664 1.6476 426.598,821891 5.9352 316.392,547507 5.0153 103.093,371685 2.2711 220.413,361779 3.139 7.114,140618 5.7041 632.784,108975 3.2931 110.206,69007 5.941 419.485,61053 0.9404 639.897,48913 1.5573 202.253,34144 0.1952 277.035,32402 5.4708 949.176,20937 0.4635 735.877,9796 5.2048 1265.567,11993 5.9805 846.083,20839 1.521 433.712,15298 3.0594 529.691,6466 0.1773 1052.268,11380 1.7311 522.577;6182981 0.2584 213.299,506577 0.7111 206.186,341394 5.7964 426.598,188491 0.4722 220.413,186261 3.1416 0,143891 1.4074 7.114;436903 4.7867 213.299'
  };
  const SR = {}; for (const p in VS) SR[p] = VS[p].split('|').map(v => v.split(';').map(l => l ? l.split(',').map(t => t.split(' ').map(Number)) : []));
  const ser = (l, t) => { let s = 0, tp = 1; for (const a of l) { let q = 0; for (const x of a) q += x[0] * Math.cos(x[1] + x[2] * t); s += q * tp; tp *= t; } return s / 1e8; };
  const hel = (p, jd) => { const t = (jd - 2451545) / 365250, l = ser(SR[p][0], t), b = ser(SR[p][1], t), r = ser(SR[p][2], t); return [r * Math.cos(b) * Math.cos(l), r * Math.cos(b) * Math.sin(l), r * Math.sin(b)]; };
  const geo = (p, jd) => { jd += 0.0008; let tau = 0, d; for (let i = 0; i < 2; i++) { const a = hel(p, jd - tau), e = hel('Ea', jd - tau); d = [a[0] - e[0], a[1] - e[1], a[2] - e[2]]; tau = Math.hypot(d[0], d[1], d[2]) * 0.0057755; } return n360(Math.atan2(d[1], d[0]) / R - 23.8531); };
  const PLS = (JC.PLS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke']);
  const lon = (JC.lon = (p, jd) => {
    if (p === 'Su') return n360(P.sun(jd) - P.ayanamsa(jd)); if (p === 'Mo') return n360(P.moon(jd) - P.ayanamsa(jd));
    if (p === 'Ra' || p === 'Ke') { const T = (jd - 2451545) / 36525; return n360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T - P.ayanamsa(jd) + (p === 'Ke' ? 180 : 0)); }
    return geo(p, jd);
  });
  const pos = (JC.pos = once(jd => { const o = {}; PLS.forEach(p => { o[p] = lon(p, jd); }); return o; }));
  const noon = k => jdMs(Date.parse(k + 'T06:30:00Z'));                       // 12:00 in India
  const sgn = x => Math.floor(x / 30), hs = (s, from) => ((s - from + 12) % 12) + 1;
  JC.hs = hs; JC.noon = noon; JC.sgn = sgn;

  /* ---------------- the chart ---------------- */
  const LORD = (JC.LORD = ['Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju']), EX = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6, Ra: 1, Ke: 7 };
  JC.dig = (p, s) => EX[p] === s ? 'exalted' : (EX[p] + 6) % 12 === s ? 'low' : LORD[s] === p ? 'own' : '';
  JC.owns = (c, p) => LORD.map((l, s) => l === p ? hs(s, c.base) : 0).filter(Boolean);
  /* the places where each planet gives a point, from Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn and the ascendant (Parashara) */
  const AV = { Su: '1,2,4,7,8,9,10,11|3,6,10,11|1,2,4,7,8,9,10,11|3,5,6,9,10,11,12|5,6,9,11|6,7,12|1,2,4,7,8,9,10,11|3,4,6,10,11,12', Mo: '3,6,7,8,10,11|1,3,6,7,10,11|2,3,5,6,9,10,11|1,3,4,5,7,8,10,11|1,4,7,8,10,11,12|3,4,5,7,9,10,11|3,5,6,11|3,6,10,11',
    Ma: '3,5,6,10,11|3,6,11|1,2,4,7,8,10,11|3,5,6,11|6,10,11,12|6,8,11,12|1,4,7,8,9,10,11|1,3,6,10,11', Me: '5,6,9,11,12|2,4,6,8,10,11|1,2,4,7,8,9,10,11|1,3,5,6,9,10,11,12|6,8,11,12|1,2,3,4,5,8,9,11|1,2,4,7,8,9,10,11|1,2,4,6,8,10,11',
    Ju: '1,2,3,4,7,8,9,10,11|2,5,7,9,11|1,2,4,7,8,10,11|1,2,4,5,6,9,10,11|1,2,3,4,7,8,10,11|2,5,6,9,10,11|3,5,6,12|1,2,4,5,6,7,9,10,11', Ve: '8,11,12|1,2,3,4,5,8,9,11,12|3,5,6,9,11,12|3,5,6,9,11|5,8,9,10,11|1,2,3,4,5,8,9,10,11|3,4,5,8,9,10,11|1,2,3,4,5,8,9,11',
    Sa: '1,2,4,7,8,10,11|3,6,11|3,5,6,10,11,12|6,8,9,10,11,12|5,6,11,12|6,11,12|3,5,6,11|1,3,4,6,10,11' };
  const AVT = {}; for (const p in AV) AVT[p] = AV[p].split('|').map(x => x.split(',').map(Number)); JC.AVT = AVT;
  JC.utc = (d, t, tz) => {                                                     // the clock of that place on that day (Intl knows old time zones)
    const w = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), +t.slice(0, 2), +t.slice(3, 5)); if (typeof tz === 'number') return w - tz * 36e5;
    return w - offMin(tz, w) * 6e4;
  };
  const offMin = (tz, ms) => { let g = ms, o = 0; for (let i = 0; i < 2; i++) { const f = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz || 'Asia/Kolkata', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(g)).forEach(p => { f[p.type] = +p.value; }); o = (Date.UTC(f.year, f.month - 1, f.day, f.hour, f.minute, f.second) - Math.floor(g / 1000) * 1000) / 6e4; g = ms - o * 6e4; } return o; };
  JC.asc = (jd, la, lo) => { const T = (jd - 2451545) / 36525, th = n360(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T + lo) * R, eps = (23.4392911 - 0.0130042 * T) * R; return n360(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(la * R) * Math.sin(eps))) / R - P.ayanamsa(jd)); };
  JC.chart = b => {
    const jd = jdMs(JC.utc(b.d, b.noTime ? '12:00' : b.t, b.tz)), L = pos(jd), asc = b.noTime ? null : JC.asc(jd, b.lat, b.lon), c = { jd, noTime: !!b.noTime, d: b.d, asc, lagna: asc == null ? null : sgn(asc), rashi: sgn(L.Mo), moon: L.Mo, nak: Math.floor(L.Mo / NK), p: {} };
    c.base = c.lagna == null ? c.rashi : c.lagna; c.pada = Math.floor((L.Mo % NK) / (NK / 4)) + 1;
    PLS.forEach(p => { const x = L[p]; let v = lon(p, jd + 0.5) - lon(p, jd - 0.5); if (v > 180) v -= 360; if (v < -180) v += 360; c.p[p] = { lon: x, s: sgn(x), h: hs(sgn(x), c.base), hm: hs(sgn(x), c.rashi), nak: Math.floor(x / NK), pada: Math.floor((x % NK) / (NK / 4)) + 1, retro: v < 0 && p !== 'Ra' && p !== 'Ke', dig: JC.dig(p, sgn(x)) }; });
    const ref = PLS.slice(0, 7).map(p => c.p[p].s).concat(c.base); c.bav = {}; c.sav = Array(12).fill(0);
    for (const p in AVT) { const a = Array(12).fill(0); AVT[p].forEach((l, i) => l.forEach(h => { a[(ref[i] + h - 1) % 12]++; })); c.bav[p] = a; a.forEach((v, i) => { c.sav[i] += v; }); }
    c.at = h => c.sav[(c.base + h - 1) % 12]; c.lordOf = h => LORD[(c.base + h - 1) % 12]; c.inH = h => PLS.filter(p => c.p[p].h === h);
    return c;
  };

  /* ---------------- Vimshottari dasha ---------------- */
  const DS = [['Ke', 7], ['Ve', 20], ['Su', 6], ['Mo', 10], ['Ma', 7], ['Ra', 18], ['Ju', 16], ['Sa', 19], ['Me', 17]], YR = 365.25;
  const split = (i, t, yrs) => DS.map((_, k) => { const s = DS[(i + k) % 9], q = yrs * s[1] / 120 * YR, r = { p: s[0], i: (i + k) % 9, a: t, b: t + q, y: yrs * s[1] / 120 }; t += q; return r; });
  JC.maha = c => { if (c.md) return c.md; const f = c.moon / NK, i = Math.floor(f) % 9; let t = c.jd - (f - Math.floor(f)) * DS[i][1] * YR; return (c.md = split(i, t, 120)); };
  JC.sub = x => x.sub || (x.sub = split(x.i, x.a, x.y));
  /* the periods running at a moment: [maha, antar, pratyantar] */
  JC.run = (c, jd) => { const out = []; let l = JC.maha(c); if (jd >= l[8].b) jd = l[8].b - 1; for (let g = 0; g < 3; g++) { const x = l.find(y => jd >= y.a && jd < y.b) || l[0]; out.push(x); l = JC.sub(x); } return out; };
  /* the antardashas (level 1) or pratyantars (level 2) that begin between two moments */
  JC.changes = (c, a, b, lv) => { const out = []; JC.maha(c).forEach(m => { if (m.b < a || m.a > b) return; JC.sub(m).forEach(x => { if (x.b < a || x.a > b) return; if (lv < 2) { if (x.a >= a && x.a < b) out.push({ jd: x.a, md: m.p, p: x.p, end: x.b, maha: x.a === m.a }); } else JC.sub(x).forEach(y => { if (y.a >= a && y.a < b) out.push({ jd: y.a, md: m.p, ad: x.p, p: y.p, end: y.b }); }); }); }); return out; };
  JC.key = jd => U.key(new Date(msJd(jd)));

  /* how a planet helps work and selection in this chart: the houses it owns and sits in (2, 6, 10, 11 give employment) */
  const HW = [0, 1.5, 2.2, 0.8, 0.6, 1.1, 2.2, 0.6, -0.9, 1.6, 3, 3, -0.9], NAT = { Su: 1, Sa: 0.8, Me: 0.8, Ju: 1, Ma: 0.4, Ve: 0.3, Mo: 0.2, Ra: 0.3, Ke: 0 };
  JC.job = (c, p) => { c.jb = c.jb || {}; if (c.jb[p] != null) return c.jb[p]; const x = c.p[p]; let own = JC.owns(c, p); if (p === 'Ra' || p === 'Ke') own = JC.owns(c, LORD[x.s]); let s = HW[x.h] + own.reduce((t, h) => t + HW[h], 0) * (p === 'Ra' || p === 'Ke' ? 0.5 : 0.8) + NAT[p]; if (x.dig === 'exalted') s += 1.4; else if (x.dig === 'own') s += 1; else if (x.dig === 'low') s -= 0.4; return (c.jb[p] = s); };
  /* a planet that is good for this ascendant: lord of 1, 5, 9 (or of a kendra and a trikona) */
  JC.kind = (c, p) => { const o = p === 'Ra' || p === 'Ke' ? JC.owns(c, LORD[c.p[p].s]) : JC.owns(c, p); return o.some(h => h === 1 || h === 5 || h === 9) ? 2 : o.some(h => h === 10 || h === 11 || h === 2 || h === 4 || h === 7) ? 1 : 0; };

  /* ---------------- gochar: the transits ---------------- */
  const GOOD = (JC.GOOD = { Su: [3, 6, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [3, 6, 11], Me: [2, 4, 6, 8, 10, 11], Ju: [2, 5, 7, 9, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12], Sa: [3, 6, 11], Ra: [3, 6, 10, 11], Ke: [3, 6, 11] });
  const VED = { Su: [9, 12, 4, 5], Mo: [5, 9, 12, 2, 4, 8], Ma: [12, 9, 5], Me: [5, 3, 9, 1, 8, 12], Ju: [12, 4, 3, 10, 8], Ve: [8, 7, 1, 10, 9, 5, 11, 3, 6], Sa: [12, 9, 5], Ra: [12, 9, 4, 5], Ke: [12, 9, 5] };
  const PAIR = { Su: 'Sa', Sa: 'Su', Mo: 'Me', Me: 'Mo' };
  JC.gochar = (c, jd) => {
    const L = pos(jd), o = {}; PLS.forEach(p => { const s = sgn(L[p]); o[p] = { s, m: hs(s, c.rashi), h: hs(s, c.base), pts: c.bav[p] ? c.bav[p][s] : null }; });
    PLS.forEach(p => { const x = o[p], i = GOOD[p].indexOf(x.m); x.good = i >= 0; x.held = x.good && PLS.some(q => q !== p && q !== PAIR[p] && q !== 'Ra' && q !== 'Ke' && o[q].m === VED[p][i]); }); return o;
  };
  /* does a transiting planet sit on or look at a sign? (all: 7th; Mars 4, 8; Jupiter 5, 9; Saturn 3, 10) */
  const ASP = { Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10] }; const sees = (JC.sees = (p, from, to) => { const h = hs(to, from); return h === 1 || (ASP[p] || [7]).indexOf(h) >= 0; });
  JC.double = (c, g) => { const t = (c.base + 9) % 12, l = c.p[c.lordOf(10)].s, m = (c.rashi + 9) % 12, on = p => sees(p, g[p].s, t) || sees(p, g[p].s, l), om = p => sees(p, g[p].s, m); return { ju: on('Ju'), sa: on('Sa'), both: (on('Ju') && on('Sa')) || (om('Ju') && om('Sa')) }; };

  /* ---------------- numbers ---------------- */
  const red = (JC.red = n => { while (n > 9) n = String(n).split('').reduce((t, x) => t + +x, 0); return n; }), CHAL = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };
  JC.NUM = [null, 'Su', 'Mo', 'Ju', 'Ra', 'Me', 'Ve', 'Ke', 'Sa', 'Ma'];
  const FR = { Su: 'Mo Ma Ju', Mo: 'Su Me', Ma: 'Su Mo Ju', Me: 'Su Ve', Ju: 'Su Mo Ma', Ve: 'Me Sa', Sa: 'Me Ve', Ra: 'Ve Sa Me', Ke: 'Ma Ju Ve' }, FO = { Su: 'Ve Sa', Mo: '', Ma: 'Me', Me: 'Mo', Ju: 'Me Ve', Ve: 'Su Mo', Sa: 'Su Mo Ma', Ra: 'Su Mo Ma', Ke: 'Su Mo' };
  JC.friend = (a, b) => a === b ? 2 : FR[a].indexOf(b) >= 0 ? 1 : FO[a].indexOf(b) >= 0 ? -1 : 0;
  JC.numbers = (d, nm) => {
    const D = +d.slice(8), Mo = +d.slice(5, 7), Y = d.slice(0, 4), mul = red(D), bha = red(d.replace(/\D/g, '').split('').reduce((t, x) => t + +x, 0)), sum = String(nm || '').toUpperCase().replace(/[^A-Z]/g, '').split('').reduce((t, x) => t + (CHAL[x] || 0), 0);
    const grid = {}; d.replace(/\D/g, '').split('').forEach(x => { if (+x) grid[x] = (grid[x] || 0) + 1; }); if (D > 9 && D !== 10 && D !== 20 && D !== 30) grid[mul] = (grid[mul] || 0) + 1; grid[bha] = (grid[bha] || 0) + 1;   // Lo Shu: the digits of the date, the mulank (when the day has two digits) and the bhagyank
    return { mul, bha, name: sum ? red(sum) : 0, sum, grid, D, Mo, Y: +Y };
  };
  JC.pYear = (n, y) => red(red(n.D) + red(n.Mo) + red(y)); JC.pMonth = (n, y, m) => red(JC.pYear(n, y) + m); JC.pDay = (n, k) => red(JC.pMonth(n, +k.slice(0, 4), +k.slice(5, 7)) + red(+k.slice(8)));
  /* the numbers that suit someone: friends of the planet of the mulank, and of the bhagyank */
  JC.lucky = n => { const a = JC.NUM[n.mul], b = JC.NUM[n.bha]; return [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [i, JC.friend(a, JC.NUM[i]) * 1.2 + JC.friend(b, JC.NUM[i])]).sort((x, y) => y[1] - x[1]).filter(x => x[1] > 0.9).slice(0, 4).map(x => x[0]); };

  /* ---------------- a day, for a purpose ---------------- */
  const PUR = (JC.PUR = {
    interview: { best: [0, 12, 21, 7, 16, 26], good: [3, 4, 6, 13, 14, 11, 20, 25, 22], wd: [1.2, 1, 0.2, 2, 2, 1.5, 0], hora: { Me: 3, Ju: 3, Su: 2, Ve: 1, Mo: 1 } },
    apply: { best: [0, 7, 12], good: [3, 4, 6, 13, 14, 16, 21, 22, 26], wd: [1, 1, 0, 2, 2, 1.2, 0], hora: { Me: 3, Ju: 3, Ve: 1, Su: 1, Mo: 1 } },
    exam: { best: [0, 7, 12, 6, 21], good: [4, 13, 14, 16, 20, 22, 23, 26], wd: [1, 1, 0.8, 2, 2, 1, 0], hora: { Me: 3, Ju: 3, Su: 1, Mo: 1 }, jaya: 1 },
    meet: { best: [4, 13, 16, 26], good: [0, 3, 7, 11, 12, 20, 21, 25], wd: [1.6, 1.3, 0, 1.5, 2, 1.5, 0.2], hora: { Su: 3, Ju: 3, Ve: 2, Mo: 1, Me: 1 } },
    join: { best: [3, 11, 20, 25, 7, 12, 16, 26], good: [0, 4, 6, 13, 21, 22], wd: [1.4, 1.2, -0.6, 2, 2, 1.3, -0.6], hora: { Ju: 3, Su: 2, Me: 2, Ve: 2, Mo: 1 }, firm: 1 },
    start: { best: [0, 3, 7, 11, 12, 20, 25], good: [4, 6, 13, 14, 16, 21, 22, 26], wd: [1.2, 1.1, -0.4, 2, 2, 1.5, -0.4], hora: { Ju: 3, Me: 3, Ve: 1, Su: 1, Mo: 1 }, firm: 1 },
  });
  const HARSH = [1, 5, 8, 9, 10, 17, 18, 19, 24], SARV = [[0, 7, 12, 11, 20, 25, 18], [21, 3, 4, 7, 16], [0, 25, 2, 8], [3, 16, 12, 2, 4], [26, 16, 0, 6, 7], [26, 16, 0, 6, 21], [21, 3, 14]];
  const TB = [0, 0, 10, -7, 8, -7, 13, -9, 8, 10], CB = [0, 6, 2, 9, -6, 1, 8, 8, -12, 2, 11, 12, -6], VARA = (JC.VARA = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa']);
  /* tithi and nakshatra at 11 in the morning (the working day), the same for everyone; kept by day */
  const base = once(k => { const jd = noon(k) - 1 / 24, m = lon('Mo', jd), s = lon('Su', jd); return { jd, m, tithi: Math.floor(n360(m - s) / 12) + 1, nak: Math.floor(m / NK), sign: sgn(m), wd: U.dow(k) }; });
  JC.base = base;
  JC.tara = (c, nak) => ((nak - c.nak + 27) % 27) % 9 + 1;
  JC.day = (c, k, num, govt) => {
    c.dc = c.dc || {}; const ck = k + (govt ? 'g' : ''); if (c.dc[ck]) return c.dc[ck];
    const x = base(k), t = JC.tara(c, x.nak), h = hs(x.sign, c.rashi), ti = ((x.tithi - 1) % 15) + 1, sarv = SARV[x.wd].indexOf(x.nak) >= 0, vl = VARA[x.wd], pn = num ? JC.pDay(num, k) : 0, dn = red(+k.slice(8)), sc = {};
    const com = 50 + TB[t] + CB[h] + (x.tithi === 30 ? -8 : ti === 4 || ti === 9 || ti === 14 ? -5 : ti === 5 || ti === 10 || ti === 15 ? 4 : 2) + (x.tithi < 16 ? 2 : 0) + (sarv ? 7 : 0) + (JC.kind(c, vl) === 2 ? 4 : JC.kind(c, vl) ? 1 : -1) + (num ? 1.6 * JC.friend(JC.NUM[num.mul], JC.NUM[dn]) + (pn === 1 || pn === 8 ? 3 : pn === 3 || pn === 5 ? 2 : 0) : 0);
    for (const q in PUR) { const a = PUR[q]; let v = com + (a.best.indexOf(x.nak) >= 0 ? 12 : a.good.indexOf(x.nak) >= 0 ? 6 : HARSH.indexOf(x.nak) >= 0 ? -5 : 0) + 5 * (x.wd === 0 && !govt ? a.wd[0] * 0.5 : a.wd[x.wd]); if (a.jaya && (ti === 3 || ti === 8 || ti === 13)) v += 4; if (a.firm && [2, 3, 5, 7, 10, 11, 13].indexOf(ti) >= 0) v += 3; if (a.firm && (ti === 4 || ti === 9 || ti === 14)) v -= 4; if (x.wd === 0 && q !== 'exam') v -= 3; sc[q] = Math.max(8, Math.min(98, Math.round(v))); }
    /* the Moon in the 8th from the birth Moon, or the seventh tara: a calm day, never more than Good */
    const calm = h === 8 || t === 7; if (calm) for (const q in sc) sc[q] = Math.min(sc[q], 65);
    return (c.dc[ck] = { k, t, h, calm, tithi: x.tithi, nak: x.nak, wd: x.wd, sign: x.sign, sarv, pushya: x.nak === 7 && (x.wd === 4 || x.wd === 0), pn, sc, all: Math.round((sc.interview + sc.apply + sc.meet + sc.start + sc.join + sc.exam) / 6) });
  };
  JC.level = v => v >= 83 ? 4 : v >= 67 ? 3 : v >= 50 ? 2 : 1;

  /* ---------------- the hours of a day (clock minutes at the place) ---------------- */
  const SEQ = ['Su', 'Ve', 'Me', 'Mo', 'Sa', 'Ju', 'Ma'], CHO = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'], CH0 = [0, 3, 6, 2, 5, 1, 4], CV = { Amrit: 2, Shubh: 2, Labh: 2, Char: 1, Udveg: -1, Kaal: -1, Rog: -1 }, RAHU = [7, 1, 6, 4, 5, 3, 2];
  JC.sun = (k, pl) => { const s = P.sunTimes(k, pl), dev = -new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8), 12).getTimezoneOffset(), off = pl && pl.tz && typeof pl.tz === 'string' ? offMin(pl.tz, Date.parse(k + 'T12:00:00Z')) : dev; return { rise: s.rise - dev + off, set: s.set - dev + off }; };
  JC.hours = (k, pl) => {
    const s = JC.sun(k, pl), wd = U.dow(k), len = s.set - s.rise, i0 = SEQ.indexOf(VARA[wd]), mid = (s.rise + s.set) / 2;
    return { rise: s.rise, set: s.set, hora: Array.from({ length: 12 }, (_, i) => ({ p: SEQ[(i0 + i) % 7], a: s.rise + len * i / 12, b: s.rise + len * (i + 1) / 12 })), cho: Array.from({ length: 8 }, (_, i) => ({ n: CHO[(CH0[wd] + i) % 7], a: s.rise + len * i / 8, b: s.rise + len * (i + 1) / 8 })), rahu: [s.rise + len * RAHU[wd] / 8, s.rise + len * (RAHU[wd] + 1) / 8], abhijit: wd === 3 ? null : [mid - len / 30, mid + len / 30], brahma: [s.rise - 96, s.rise - 48] };
  };
  /* the best stretches between two clock times for a purpose: quarter by quarter, joined, Rahu Kaal left out */
  JC.slots = (k, pl, q, from, to) => {
    const H = JC.hours(k, pl), w = PUR[q].hora, S = []; from = from == null ? 540 : from; to = to == null ? 1080 : to;
    for (let m = from; m < to; m += 5) { const h = H.hora.find(x => m >= x.a && m < x.b), c = H.cho.find(x => m >= x.a && m < x.b); if (!h || !c || (m + 5 > H.rahu[0] && m < H.rahu[1])) { S.push(null); continue; } S.push({ m, p: h.p, c: c.n, v: (w[h.p] || 0) + CV[c.n] + (H.abhijit && m >= H.abhijit[0] && m < H.abhijit[1] ? 1.5 : 0) }); }
    const runs = []; let r = null; S.forEach(x => { if (x && r && r.p === x.p && r.c === x.c) { r.b = x.m + 5; r.v += x.v; r.n++; } else { r = x ? { a: x.m, b: x.m + 5, p: x.p, c: x.c, v: x.v, n: 1 } : null; if (r) runs.push(r); } });
    return runs.filter(x => x.b - x.a >= 20).map(x => Object.assign(x, { v: x.v / x.n })).sort((a, b) => b.v - a.v || a.a - b.a).slice(0, 3).sort((a, b) => a.a - b.a);
  };

  /* ---------------- a month: how strongly it supports work, selection, money, learning, people, energy ---------------- */
  JC.span = (c, a, b, num) => {                                                 // a, b: first and last day
    const n = Math.max(1, Math.min(4, Math.round(U.diffDays(a, b) / 8))), o = { career: 0, jobs: 0, money: 0, learn: 0, people: 0, energy: 0 }, why = {};
    for (let i = 0; i < n; i++) {
      const jd = noon(U.addDays(a, Math.round(U.diffDays(a, b) * (i + 0.5) / n))), g = JC.gochar(c, jd), d = JC.double(c, g), r = JC.run(c, jd), f = (p, v, miss) => { const x = g[p]; let w = x.good ? v * (x.held ? 0.5 : 1) : -(miss || 0); if (x.pts != null) w += (x.pts - 4) * v * 0.09; return w; };
      const ds = JC.job(c, r[0].p) * 0.9 + JC.job(c, r[1].p) * 1.3 + JC.job(c, r[2].p) * 0.7;
      const su = f('Su', 6, 1.5), ju = f('Ju', 7, 1), sa = f('Sa', 6, 1.5), ma = f('Ma', 4, 1), me = f('Me', 4, 0.5), ve = f('Ve', 3, 0.5), ra = f('Ra', 3, 0.5), sl = [10, 11, 6, 3].indexOf(g.Su.h) >= 0 ? 3 : 0, jl = [2, 5, 6, 9, 10, 11].indexOf(g.Ju.h) >= 0 ? 3 : 0;
      const dt = (d.ju ? 4 : 0) + (d.sa ? 2 : 0) + (d.both ? 5 : 0), hd = l => r.reduce((t, x, z) => t + (l.indexOf(c.p[x.p].h) >= 0 || JC.owns(c, x.p).some(h => l.indexOf(h) >= 0) ? [1.5, 2.2, 1.2][z] : 0), 0);
      o.career += 40 + ds + su + sl + ju + jl + sa + dt + me * 0.5 + ra * 0.6; o.jobs += 40 + ds * 0.8 + su * 0.7 + sl + ma * 1.2 + me * 1.2 + ju * 0.9 + sa * 0.7 + dt * 0.8 + ra + hd([6, 3, 11]) * 1.3; o.money += 42 + ju * 1.2 + ve * 1.6 + me + sa * 0.6 + hd([2, 11, 9]) * 2;
      o.learn += 44 + ju * 1.3 + me * 2 + hd([4, 5, 9]) * 1.8 + (c.p.Me.dig === 'exalted' || c.p.Me.dig === 'own' ? 2 : 0); o.people += 45 + ve * 2.2 + me * 0.8 + ju + hd([7, 4, 11]) * 1.4; o.energy += 45 + su * 1.1 + ma * 1.6 + sa * 0.7 + hd([1, 3, 5]) * 1.3;
    }
    for (const q in o) o[q] = o[q] / n; if (num) { const m = JC.pMonth(num, +a.slice(0, 4), +a.slice(5, 7)), w = [0, 5, 0, 3, 1, 3, 1, 0, 5, 2][m]; o.career += w; o.jobs += w * 0.8; o.money += m === 8 || m === 6 ? 3 : 0; o.learn += m === 3 || m === 7 ? 4 : 0; o.people += m === 2 || m === 6 ? 4 : 0; o.energy += m === 1 || m === 9 ? 3 : 0; }
    return o;
  };
  /* 1 – 5 for a value, against the same person's own months around it, so that every year has its best months */
  JC.scale = (vals, v) => { const s = vals.slice().sort((a, b) => a - b), i = s.filter(x => x < v - 1e-9).length / Math.max(1, s.length - 1); return i >= 0.8 ? 5 : i >= 0.55 ? 4 : i >= 0.28 ? 3 : 2; };
  /* the days on which planets change sign between two days */
  JC.ingress = (a, b, list) => { const out = [], n = U.diffDays(a, b); (list || PLS).forEach(p => { if (p === 'Mo' || p === 'Ke') return; let s0 = sgn(lon(p, noon(a))); for (let i = 1; i <= n + 1; i++) { const k = U.addDays(a, i), s = sgn(lon(p, noon(k))); if (s !== s0) { let lo = noon(U.addDays(a, i - 1)), hi = noon(k); for (let q = 0; q < 14; q++) { const m = (lo + hi) / 2; if (sgn(lon(p, m)) === s0) lo = m; else hi = m; } const kk = JC.key(hi); if (kk <= b && kk >= a) out.push({ p, s, from: s0, k: kk, back: (s - s0 + 12) % 12 === 11 && p !== 'Ra' }); s0 = s; } } }); return out.sort((x, y) => x.k.localeCompare(y.k)); };

  /* ---------------- good combinations (yogas) in the chart ---------------- */
  JC.yogas = c => {
    const p = c.p, out = [], add = (k, w) => out.push([k, w]), K = [1, 4, 7, 10], T = [1, 5, 9], kend = q => K.indexOf(p[q].h) >= 0 || (c.noTime && K.indexOf(p[q].hm) >= 0), same = (a, b) => a !== b && (p[a].s === p[b].s || Math.abs(p[a].s - p[b].s) === 6), swap = (a, b) => LORD[p[a].s] === b && LORD[p[b].s] === a;
    const l9 = c.lordOf(9), l10 = c.lordOf(10), join = (a, b) => a !== b && (same(a, b) || swap(a, b));
    if (l9 === l10) add('yogakaraka', [l9]); else if (join(l9, l10)) add('dharmakarma', [l9, l10]);
    else { let f = null; K.forEach(k => T.forEach(t => { if (f || k === t) return; const a = c.lordOf(k), b = c.lordOf(t); if (join(a, b)) f = [a, b]; })); if (f) add('raja', f); }
    [['Ma', 'ruchaka'], ['Me', 'bhadra'], ['Ju', 'hamsa'], ['Ve', 'malavya'], ['Sa', 'shasha']].forEach(x => { if ((p[x[0]].dig === 'own' || p[x[0]].dig === 'exalted') && kend(x[0])) add(x[1], [x[0]]); });
    if (K.indexOf(hs(p.Ju.s, c.rashi)) >= 0) add('gajakesari', ['Ju', 'Mo']); if (p.Su.s === p.Me.s) add('budhaditya', ['Su', 'Me']); if (same('Mo', 'Ma')) add('chandramangal', ['Mo', 'Ma']);
    const b10 = ['Ju', 'Ve', 'Me'].filter(q => p[q].h === 10 || p[q].hm === 10); if (b10.length) add('amala', b10); const s10 = ['Su', 'Ma', 'Sa'].filter(q => p[q].h === 10); if (s10.length) add('tenth', s10);
    const up = ['Su', 'Ma', 'Sa', 'Ra'].filter(q => [3, 6, 11].indexOf(p[q].h) >= 0); if (up.length) add('upachaya', up);
    const dh = [[2, 11], [2, 9], [5, 11], [9, 11], [2, 5]].map(x => [c.lordOf(x[0]), c.lordOf(x[1])]).find(x => join(x[0], x[1])); if (dh) add('dhana', dh); if (['Ju', 'Ve', 'Me'].every(q => [1, 2, 4, 5, 7, 9, 10].indexOf(p[q].h) >= 0)) add('saraswati', ['Ju', 'Ve', 'Me']);
    const vip = [6, 8, 12].map(h => c.lordOf(h)).filter((q, i, l) => [6, 8, 12].indexOf(p[q].h) >= 0 && l.indexOf(q) === i && JC.owns(c, q).indexOf(1) < 0); if (vip.length) add('vipareet', vip);
    PLS.slice(0, 7).forEach(q => { if (p[q].dig !== 'low') return; const dl = LORD[p[q].s], xl = LORD[EX[q]]; if (kend(dl) || kend(xl) || K.indexOf(p[dl].hm) >= 0) add('neechabhanga', [q]); });
    if (c.at(11) > c.at(10)) add('gains', []); return out;
  };
  JC.strong = c => PLS.slice(0, 7).map(q => [q, (c.p[q].dig === 'exalted' ? 4 : c.p[q].dig === 'own' ? 3 : c.p[q].dig === 'low' ? -2 : 0) + ([1, 4, 5, 7, 9, 10, 11].indexOf(c.p[q].h) >= 0 ? 1.5 : 0) + (c.bav[q][c.p[q].s] - 4) * 0.5]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
})();
