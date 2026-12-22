/* E-Diary — the swarm of the drone show (1.26.17.18): what the light drones draw in the sky.
     words(text, …)   any text: English letters and figures as single pen strokes made for this; Hindi, Punjabi and every other
                      script traced to the middle line of the device's own letters. Lines are broken and sized to fill the sky
     figures          the launch deck, the network globe, a drone made of drones, a double helix, a peacock, a lotus, a birthday
                      cake, a heart, the Tiranga, any small picture of the diary, a burst
     C.swarm(show)    the drones themselves: who flies where, on smooth curves, dark while they change places, linked to their
                      neighbours in the figure
   A figure is { n, X, Y, S (size), L (brightness), C (colour), pose(t), links, ord (who comes first), r (size of a light) }. */
(function () {
  'use strict';
  const C = window.ED.celebrate, A = C.air, K = C.kit, { TAU, R, clamp, cv, DEVA } = K;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, min = Math.min, max = Math.max, hyp = Math.hypot, rnd = Math.random, S5 = t => t * t * t * (t * (t * 6 - 15) + 10);
  const W3 = (C.sky3 = {});

  /* ---------------- the colours of the lights: ramps of 12 steps, the first the palest ---------------- */
  const PAL = [], ON = {}, rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const ramp = (name, l) => { const c = l.map(rgb), b = ON[name] == null ? (ON[name] = PAL.length) : ON[name]; for (let i = 0; i < 12; i++) { const u = i / 11 * (c.length - 1), k = min(c.length - 2, u | 0), f = u - k; PAL[b + i] = { c: [0, 1, 2].map(j => Math.round(c[k][j] + (c[k + 1][j] - c[k][j]) * f)).join(','), s: null }; } return b; };
  const tone = (name, u) => ON[name] + Math.round(clamp(u, 0, 1) * 11);
  ramp('ice', ['#f4fdff', '#b9efff', '#66d2ff', '#2b8dff']); ramp('gold', ['#fffaf0', '#ffe6ad', '#ffc75c', '#ff9330']); ramp('rose', ['#fff2f8', '#ffb5d6', '#ff6fae', '#ea3a86']); ramp('leaf', ['#f3fff2', '#a8f5b8', '#3fd98a', '#11a36b']); ramp('violet', ['#f8f3ff', '#d3baff', '#a17bff', '#6a4cf0']);
  ramp('saf', ['#ffe3c4', '#ffab57', '#ff8a24', '#ff7a12']); ramp('white', ['#ffffff', '#f3f7ff', '#dfe8ff', '#c9d6f7']); ramp('grn', ['#b8f5c6', '#45c96f', '#1fa14f', '#0f8a3e']); ramp('red', ['#ffe0dc', '#ff9184', '#ff5444', '#ef2f2a']); ramp('sea', ['#e6fffb', '#7ff0e2', '#21cdbf', '#0a94a8']); ramp('blue', ['#dfe9ff', '#83a8ff', '#3c6bff', '#2440d8']);
  const lone = {}, tint = (r, g, b) => { const k = [r, g, b].map(v => min(255, Math.round(v / 24) * 24)).join(','); if (lone[k] == null) { lone[k] = PAL.length; PAL.push({ c: k, s: null }); } return lone[k]; };
  /* one light: a white heart, its colour, a soft glow */
  const led = k => { const q = PAL[k]; if (q.s) return q.s; const c = cv(56, 56), x = c.getContext('2d'), g = x.createRadialGradient(28, 28, 0, 28, 28, 28); [[0, '255,255,255', 1], [.075, '255,255,255', .95], [.14, q.c, 1], [.25, q.c, .5], [.42, q.c, .16], [.7, q.c, .04], [1, q.c, 0]].forEach(p => g.addColorStop(p[0], 'rgba(' + p[1] + ',' + p[2] + ')')); x.fillStyle = g; x.fillRect(0, 0, 56, 56); return (q.s = c); };

  /* ---------------- letters: strokes in a box one high; y goes up from the line they stand on ---------------- */
  const ln = (...p) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i], p[i + 1]]); return o; };
  const ar = (cx, cy, rx, ry, a, b) => { const n = max(5, Math.ceil(abs(b - a) / 8)), o = []; for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * PI / 180; o.push([cx + rx * cos(t), cy + ry * sin(t)]); } return o; };
  const cu = (...p) => A.smooth(ln(...p), 7);
  const HEART = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * TAU; return [.5 + .5 * Math.pow(sin(a), 3), .52 + (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 33]; }), STAR = Array.from({ length: 11 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? .21 : .52; return [.5 + r * cos(a), .48 + r * sin(a)]; });
  const bowl = [...ln(0, 0, 0, 1, .37, 1), ...ar(.37, .73, .27, .27, 90, -90), [0, .46]];
  const G = {
    A: [.82, ln(0, 0, .41, 1, .82, 0), ln(.145, .35, .675, .35)], B: [.67, [...ln(0, 0, 0, 1, .35, 1), ...ar(.35, .765, .25, .235, 90, -90), [0, .53]], [...ln(.35, .53), ...ar(.39, .265, .28, .265, 90, -90), [0, 0]]], C: [.82, ar(.47, .5, .47, .5, 43, 317)],
    D: [.8, [...ln(0, 0, 0, 1, .3, 1), ...ar(.3, .5, .5, .5, 90, -90), [0, 0]]], E: [.6, ln(.6, 1, 0, 1, 0, 0, .6, 0), ln(0, .52, .5, .52)], F: [.58, ln(.58, 1, 0, 1, 0, 0), ln(0, .52, .48, .52)], G: [.92, [...ar(.47, .5, .47, .5, 43, 355), [.55, .456]]],
    H: [.74, ln(0, 0, 0, 1), ln(0, .51, .74, .51), ln(.74, 1, .74, 0)], I: [0, ln(0, 1, 0, 0)], J: [.5, [...ln(.5, 1, .5, .27), ...ar(.25, .27, .25, .27, 0, -180)]], K: [.68, ln(0, 0, 0, 1), ln(.64, 1, 0, .4), ln(.21, .6, .68, 0)], L: [.56, ln(0, 1, 0, 0, .56, 0)],
    M: [.92, ln(0, 0, 0, 1, .46, .26, .92, 1, .92, 0)], N: [.75, ln(0, 0, 0, 1, .75, 0, .75, 1)], O: [.96, ar(.48, .5, .48, .5, 90, 450)], P: [.64, bowl], Q: [.96, ar(.48, .5, .48, .5, 90, 450), ln(.6, .25, .94, -.06)], R: [.67, bowl, ln(.34, .46, .67, 0)],
    S: [.64, [...ar(.32, .745, .3, .255, 32, 270), ...ar(.32, .245, .32, .245, 90, -148)]], T: [.76, ln(0, 1, .76, 1), ln(.38, 1, .38, 0)], U: [.74, [...ln(0, 1, 0, .37), ...ar(.37, .37, .37, .37, 180, 360), [.74, 1]]], V: [.82, ln(0, 1, .41, 0, .82, 1)], W: [1.14, ln(0, 1, .285, 0, .57, .86, .855, 0, 1.14, 1)],
    X: [.75, ln(0, 1, .75, 0), ln(.75, 1, 0, 0)], Y: [.78, ln(0, 1, .39, .47, .78, 1), ln(.39, .47, .39, 0)], Z: [.7, ln(0, 1, .7, 1, 0, 0, .7, 0)],
    0: [.7, ar(.35, .5, .35, .5, 90, 450)], 1: [.26, ln(0, .78, .26, 1, .26, 0)], 2: [.66, [...ar(.33, .7, .32, .3, 165, -38), [0, 0], [.66, 0]]], 3: [.64, [...ar(.31, .765, .28, .235, 150, -90), ...ar(.31, .265, .33, .265, 90, -150)]], 4: [.7, ln(.52, 0, .52, 1, 0, .3, .7, .3)], 5: [.63, [...ln(.57, 1, .11, 1), ...ar(.29, .33, .34, .33, 124, -145)]],
    6: [.66, [...cu(.52, 1, .2, .76, .03, .46), ...ar(.33, .33, .33, .33, 157, 517)]], 7: [.66, ln(0, 1, .66, 1, .2, 0)], 8: [.64, ar(.32, .765, .26, .235, -90, 270), ar(.32, .265, .32, .265, 90, 450)], 9: [.66, [...ar(.33, .67, .33, .33, -23, 337), ...cu(.63, .54, .46, .24, .14, 0)]],
    '!': [0, ln(0, 1, 0, .3), [[0, 0]]], '.': [0, [[0, 0]]], ',': [.05, ln(.05, .05, 0, -.15)], '-': [.36, ln(0, .47, .36, .47)], "'": [0, ln(0, 1.02, 0, .8)], ':': [0, [[0, .62]], [[0, .14]]], '+': [.5, ln(0, .46, .5, .46), ln(.25, .72, .25, .2)], '&': [.76, cu(.76, 0, .4, .4, .17, .7, .19, .92, .34, 1, .49, .9, .45, .72, .12, .42, 0, .22, .1, .03, .34, 0, .58, .16, .72, .42)],
    '?': [.56, [...ar(.28, .74, .28, .26, 172, -62), [.28, .4], [.28, .28]], [[.28, 0]]], '♥': [1, HEART], '★': [1, STAR], '(': [.2, ar(.5, .5, .5, .62, 128, 232)], ')': [.2, ar(-.3, .5, .5, .62, 52, -52)], '%': [.8, ln(.1, 0, .7, 1), ar(.16, .8, .16, .19, 0, 360), ar(.64, .2, .16, .19, 0, 360)],
  };
  const KERN = {}; 'AV AY AT AW LT LY LV PA TA YA VA FA WA'.split(' ').forEach(k => { KERN[k] = .15; }); 'LO TO OT YO OY RT RY AO OA KO'.split(' ').forEach(k => { KERN[k] = .06; });
  const own = t => Array.from(t.toUpperCase()).every(c => c === ' ' || G[c]);
  const pen = t => { let x = 0; const S = [], c = Array.from(t.toUpperCase()); c.forEach((q, i) => { if (q === ' ') { x += .5; return; } if (i && c[i - 1] !== ' ') x += .235 - (KERN[c[i - 1] + q] || 0); G[q].slice(1).forEach(s => S.push(s.map(p => [p[0] + x, p[1]]))); x += G[q][0]; }); return { w: x, S }; };

  /* ---------------- every other script: the device's letters, thinned to their middle line and followed like a pen ---------------- */
  const FP = 84, UNIT = FP * .62, FONTS = DEVA.replace(/,serif$/, '') + ',"Noto Sans Gurmukhi","Gurmukhi MN",Raavi,system-ui,sans-serif';
  let ruler = null; const measure = t => { ruler = ruler || cv(8, 8).getContext('2d'); ruler.font = '500 ' + FP + 'px ' + FONTS; return ruler.measureText(t).width / UNIT; };
  const follow = t => {
    const w = Math.ceil(measure(t) * UNIT) + 48, h = Math.ceil(FP * 2.2), base = Math.round(FP * 1.4), c = cv(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.font = '500 ' + FP + 'px ' + FONTS; x.fillText(t, 24, base);
    const d = x.getImageData(0, 0, w, h).data, b = new Uint8Array(w * h), N8 = [-w, -w + 1, 1, w + 1, w, w - 1, -1, -w - 1]; let on = []; for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 120) { b[i] = 1; on.push(i); }
    for (let go = true, guard = 0; go && guard < 60; guard++) { go = false; for (const step of [0, 1]) { const out = []; for (const i of on) { const n = N8.map(k => b[i + k]), s = n.reduce((a, v) => a + v, 0); if (s < 2 || s > 6) continue; let tr = 0; for (let k = 0; k < 8; k++) if (!n[k] && n[(k + 1) & 7]) tr++; if (tr !== 1) continue; if (step ? !(n[0] && n[2] && n[6]) && !(n[0] && n[4] && n[6]) : !(n[0] && n[2] && n[4]) && !(n[2] && n[4] && n[6])) out.push(i); } if (out.length) { go = true; out.forEach(i => { b[i] = 0; }); on = on.filter(i => b[i]); } } }      // Zhang and Suen's thinning
    for (const i of on) { const n = N8.map(k => b[i + k]); if ((n[0] && n[2] && !n[5]) || (n[2] && n[4] && !n[7]) || (n[4] && n[6] && !n[1]) || (n[6] && n[0] && !n[3])) { const s = n.reduce((a, v) => a + v, 0); if (s > 1 && s < 5) b[i] = 0; } } on = on.filter(i => b[i]);      // no steps left at the corners
    const nb = i => N8.map(k => i + k).filter(k => b[k]), deg = {}; on.forEach(i => { deg[i] = nb(i).length; }); const seen = new Set(), S = [], at = i => [((i % w) - 24) / UNIT, (base - Math.floor(i / w)) / UNIT], len = P => P.slice(1).reduce((a, p, k) => a + hyp(p[0] - P[k][0], p[1] - P[k][1]), 0);
    const walk = (a, m) => { const P = [a, m]; let q = a, p = m; while (deg[p] === 2) { seen.add(p); const n = nb(p).find(k => k !== q && !(deg[k] === 2 && seen.has(k))); if (n == null) break; P.push(n); q = p; p = n; } return P; };
    on.forEach(i => { if (deg[i] === 0) S.push([at(i)]); else if (deg[i] !== 2) nb(i).forEach(m => { if (deg[m] === 2 ? seen.has(m) : m < i) return; const P = walk(i, m), l = P.map(at), short = len(l) < .13 && (deg[P[0]] === 1 || deg[P[P.length - 1]] === 1) && (deg[P[0]] > 2 || deg[P[P.length - 1]] > 2); if (!short) S.push(l); }); });
    on.forEach(i => { if (deg[i] === 2 && !seen.has(i)) { seen.add(i); const P = walk(i, nb(i)[0]); P.push(i); S.push(P.map(at)); } });
    const soft = P => P.length < 5 ? P : P.map((p, k) => { const a = max(0, k - 2), z = min(P.length - 1, k + 2), l = P.slice(a, z + 1); return k === 0 || k === P.length - 1 ? p : [l.reduce((s, q) => s + q[0], 0) / l.length, l.reduce((s, q) => s + q[1], 0) / l.length]; });
    return { w: (w - 48) / UNIT, S: S.map(soft).sort((p, q) => min(...p.map(v => v[0])) - min(...q.map(v => v[0]))) };
  };
  const known = {}, strokes = t => known[t] || (known[t] = own(t) ? pen(t) : follow(t)), wide = t => (known[t] ? known[t].w : own(t) ? (known[t] = pen(t)).w : measure(t));

  /* any text → its lines, each as large as it can be: 'a / b' breaks a line where you want it */
  const clean = t => String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u{2190}-\u{2604}\u{2606}-\u{2664}\u{2666}-\u{27BF}\uFE0F\u200B\u2060]/gu, ' ').replace(/[“”„"«»]/g, '').replace(/[–—]/g, '-').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
  const breakUp = (text, bw, bh) => {
    const hard = text.split(/\s*\/\s*/).filter(Boolean), w = text.split(' '); let best = null;
    const gr = /^(?:(?:wish\w*|very|many|a) )*(?:happy (?:birthday|anniversary|wedding anniversary|new year|\S+)|merry christmas|जन्मदिन (?:मुबारक|की (?:हार्दिक )?(?:शुभकामनाएँ|शुभकामनाएं|बधाई))|शुभ \S+)(?= \S)/i.exec(text), after = gr ? gr[0].split(' ').length : 0;
    const judge = L => { const W = L.map(wide), h0 = min(...W.map(v => bw / max(v, .7))), H = W.map(v => min(bw / max(v, .7), h0 * 1.55)), ex = L.map(l => own(l) ? 1 : 1.62), tot = H.reduce((a, h, i) => a + h * ex[i], 0) + (L.length - 1) * .46 * (H.reduce((a, h) => a + h, 0) / L.length), f = min(1, bh / tot), at = L.map(l => l.split(' ').length).reduce((a, n) => a.concat((a[a.length - 1] || 0) + n), []), sc = h0 * f * (1 - .055 * (L.length - 1)) * (after && !at.includes(after) ? .78 : 1); if (!best || sc > best.sc) best = { sc, L, H: H.map(h => h * f), ex, tot: tot * f }; };
    if (hard.length > 1) judge(hard); else if (w.length > 9) { for (let k = 2; k <= 5; k++) { const L = [], per = text.length / k; let l = ''; w.forEach(q => { if (l && (l + ' ' + q).length > per * 1.12 && L.length < k - 1) { L.push(l); l = q; } else l = l ? l + ' ' + q : q; }); L.push(l); judge(L); } } else for (let m = 0; m < 1 << (w.length - 1); m++) { const L = [w[0]]; for (let i = 1; i < w.length; i++) m >> (i - 1) & 1 ? L.push(w[i]) : (L[L.length - 1] += ' ' + w[i]); if (L.length < 6) judge(L); }
    return best;
  };
  /* lights along strokes, sp apart; none on top of another */
  const dots = (S, sp, put) => S.forEach((P, si) => {
    const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = l[l.length - 1]; if (len < sp * .5) { put(P[P.length >> 1], si, 0); return; }
    const ring = hyp(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < sp * .3, n = max(1, Math.round(len / sp)); for (let k = 0, j = 0; k < n + (ring ? 0 : 1); k++) { const q = len * k / n; while (j < l.length - 2 && l[j + 1] < q) j++; const f = (q - l[j]) / (l[j + 1] - l[j] || 1); put([P[j][0] + (P[j + 1][0] - P[j][0]) * f, P[j][1] + (P[j + 1][1] - P[j][1]) * f], si, k); }
  });
  const form = (n, pose, o) => Object.assign({ n, X: new Float32Array(n), Y: new Float32Array(n), S: new Float32Array(n).fill(1), L: new Float32Array(n).fill(1), C: new Uint16Array(n), pose, links: null, la: .2, lc: '150,215,255', ord: null, r: 1 }, o);

  /* the words of the show. box: { x, y (its middle), w, h }, N: at most so many lights, cols: a colour ramp for each line (the last one repeats) */
  W3.words = (text, box, N, cols, o) => {
    text = clean(text); if (!text) return null; o = o || {}; const B = breakUp(text, box.w, box.h), L = B.L.map(strokes); let sp = clamp(min(...B.H) * .098, 4.3, 12), P, Q, link;
    for (let turn = 0; turn < 7; turn++) {
      P = []; Q = []; link = []; const cell = {}, c = sp * .62; let y = box.y - B.tot / 2;
      L.forEach((q, i) => { const h = B.H[i], up = B.ex[i] > 1 ? .36 : 0; y += h * (1 + up); const x0 = box.x - q.w * h / 2; let last = -1, ls = -1; dots(q.S, sp / h, (p, si) => { const X = x0 + p[0] * h, Y = y - p[1] * h, gx = Math.floor(X / c), gy = Math.floor(Y / c); let hit = -1; for (let a = -1; a < 2 && hit < 0; a++) for (let b = -1; b < 2 && hit < 0; b++) { const m = cell[(gx + a) + ',' + (gy + b)]; if (m != null && hyp(P[m][0] - X, P[m][1] - Y) < c) hit = m; } if (hit < 0) { hit = P.length; P.push([X, Y]); Q.push([i, q.w ? p[0] / q.w : .5]); cell[gx + ',' + gy] = hit; } if (si === ls && last >= 0 && last !== hit) link.push(last, hit); last = hit; ls = si; }); y += h * (B.ex[i] - 1 - up) + .46 * (B.H.reduce((a, v) => a + v, 0) / L.length); });
      if (P.length <= N) break; sp *= max(1.02, P.length / N * 1.01);
    }
    const n = P.length, k = L.length, ord = Float32Array.from(Q, q => (q[0] + q[1]) / k), F = form(n, null, { links: Uint16Array.from(link), ord, la: .26, r: clamp(sp * .98, 4.6, 10.5), lines: B, box, sp });
    const seed = Float32Array.from({ length: n }, () => R(0, TAU)), half = box.w / 2;
    F.pose = t => {                                                      // it breathes: a slow turn, a wave, colours that flow, a gleam that runs across
      const a = .1 * sin(t * .42), ca = cos(a), sa = sin(a), run = ((t * .3) % 1.5) * 1.5 - .4, g = B.H[0] * .022;
      for (let i = 0; i < n; i++) { const x = P[i][0] - box.x, li = Q[i][0], u = Q[i][1], z = x * sa / half, m = 1 / (1 - z * .16), c = cols[min(li, cols.length - 1)], fl = .5 + .5 * sin(u * 3.4 - t * .8 + li * 1.3), gl = Math.exp(-Math.pow((u + li * .16 - run) / .07, 2)); F.X[i] = box.x + x * ca * m; F.Y[i] = box.y + (P[i][1] - box.y) * m + g * sin(x * .009 + t * 1.25); F.S[i] = m * (1 + gl * .32); F.L[i] = .84 + .16 * sin(t * 2.6 + seed[i]) + gl * .3; F.C[i] = tone(c, (.24 + .7 * fl) * (1 - gl)); }
    };
    return F;
  };

  /* ---------------- figures. q: { N lights, W, H, x, y (the middle of the figure), U (its size), small } ---------------- */
  /* a turn-table: (figure, light, x right, y up, z to the eye) in parts of U → its place in the sky; gives how near it is */
  const table = (q, yaw, tip, U) => { const a = cos(yaw), b = sin(yaw), c = cos(tip), d = sin(tip), u = U || q.U; return (F, i, x, y, z) => { const X = x * a + z * b, z0 = z * a - x * b, Y = y * c - z0 * d, Z = y * d + z0 * c, k = 1 / (1 - Z * .2); F.X[i] = q.x + X * u * k; F.Y[i] = q.y - Y * u * k; F.S[i] = k; return Z; }; };
  const size = q => clamp(min(q.W, q.H) / 82, 5.2, 10.6), FIG = (W3.figures = {});

  /* the drones on their deck, on the water: rows in true perspective; before the start a wave of colour tests every light */
  FIG.deck = (q, o) => {
    const cols = q.small ? 22 : 40, rows = Math.ceil(q.N / cols), P = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols && P.length < q.N; c++) { const z = o.z0 + (o.z1 - o.z0) * Math.pow(r / (rows - 1), 1.15), x = (c / (cols - 1) - .5) * 2 * o.half; const s = A.at([x, -o.eye, -z]); P.push([s[0], s[1], o.z0 / z, r / rows, c / cols]); }
    const F = form(q.N, null, { r: size(q) * .62, ord: Float32Array.from(P, p => p[3] * .55 + abs(p[4] - .5) * .9) }), HUE = ['ice', 'violet', 'rose', 'gold', 'leaf'];
    F.pose = t => { for (let i = 0; i < F.n; i++) { const p = P[i], w = t * 1.5 - p[3] * 1.1 - abs(p[4] - .5) * 1.6, k = max(0, Math.floor(w)), f = w - Math.floor(w), on = w > 0; F.X[i] = p[0]; F.Y[i] = p[1] - 2; F.S[i] = .5 + .5 * p[2]; F.L[i] = on ? .5 + .5 * Math.exp(-f * 5) : .1; F.C[i] = tone(HUE[k % 5], .75 - .5 * Math.exp(-f * 6)); } };
    return F;
  };

  /* the network: every drone linked to its neighbours. A message starts at one of them and spreads from hop to hop */
  FIG.globe = q => {
    const n1 = q.small ? 230 : 340, n2 = min(q.N - n1, q.small ? 96 : 190), P = [], gold = PI * (3 - Math.sqrt(5)), E = [], near = Array.from({ length: n1 }, () => []); for (let i = 0; i < n1; i++) { const y = 1 - 2 * (i + .5) / n1, r = Math.sqrt(1 - y * y), a = i * gold; P.push([r * cos(a), y, r * sin(a)]); }
    const reach = Math.sqrt(4 * PI / n1) * 1.32; for (let i = 0; i < n1; i++) for (let j = i + 1; j < n1; j++) if (hyp(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]) < reach) { E.push(i, j); near[i].push(j); near[j].push(i); }
    const F = form(n1 + n2, null, { links: Uint16Array.from(E), la: .3, lc: '96,190,255', r: size(q) * .92 }), pk = Array.from({ length: q.small ? 9 : 18 }, () => { const a = rnd() * n1 | 0; return { a, b: near[a][0], u: rnd(), v: R(1.6, 2.6) }; }); let src = P[8], born = 0;
    F.pose = t => {
      if (t - born > 2.3 || t < born) { born = t; src = P[rnd() * n1 | 0]; } const put = table(q, t * .32, .34), wave = (t - born) * 1.75;
      for (let i = 0; i < n1; i++) { const p = P[i], z = put(F, i, p[0], p[1], p[2]), a = Math.acos(clamp(p[0] * src[0] + p[1] * src[1] + p[2] * src[2], -1, 1)), g = Math.exp(-Math.pow((a - wave) / .17, 2)); F.L[i] = .4 + .4 * (z + 1) / 2 + g * .7; F.S[i] *= 1 + g * .45; F.C[i] = g > .3 ? tone('gold', 1 - g) : tone('ice', .5 + .3 * p[1] - .2 * z); }
      for (let i = 0; i < n2; i++) { const k = i % 2, a = i / n2 * TAU * 1 + t * (k ? -.42 : .5) + (k ? 1 : 0), r0 = k ? 1.5 : 1.3, tl = k ? .5 : -.42, x = r0 * cos(a), z = r0 * sin(a), Z = put(F, n1 + i, x * cos(tl), x * sin(tl), z), hid = Z < 0 && hyp(F.X[n1 + i] - q.x, F.Y[n1 + i] - q.y) < q.U * .98; F.L[n1 + i] = hid ? .12 : .5 + .3 * (Z / r0); F.C[n1 + i] = tone(k ? 'violet' : 'rose', .55); }
    };
    F.over = (x, dt, s) => { for (const e of pk) { e.u += e.v * dt; if (e.u >= 1) { const l = near[e.b]; e.a = e.b; e.b = l[rnd() * l.length | 0]; e.u = 0; } const X = F.X[e.a] + (F.X[e.b] - F.X[e.a]) * e.u, Y = F.Y[e.a] + (F.Y[e.b] - F.Y[e.a]) * e.u, r = 5 * F.S[e.a]; x.globalAlpha = s * (F.S[e.a] > 1 ? .95 : .35); x.drawImage(led(tone('white', 0)), X - r, Y - r, r * 2, r * 2); } };      // what they tell each other
    return F;
  };

  /* a drone made of drones, its four rotors turning */
  FIG.copter = q => {
    const P = [], L = [], add = (k, a, b, c, d) => P.push([k, a, b, c, d]), m = q.small ? .74 : 1, RC = [[.78, .74], [-.78, .74], [-.78, -.74], [.78, -.74]], R0 = .6;
    RC.forEach(([x, z], j) => { const n = 46 * m | 0, k = 24 * m | 0, b = P.length; for (let i = 0; i < n; i++) { add('ring', x, z, i / n * TAU, j); L.push(b + i, b + (i + 1) % n); } for (let i = 0; i < k; i++) add('in', x, z, i / k * TAU, j); for (let i = 0; i < 12; i++) add('bl', x, z, (i - 5.5) / 5.5, j); const a0 = P.length; for (let i = 0; i < 9; i++) { add('arm', x * (.3 + .7 * i / 8), .02 + .1 * i / 8, z * (.3 + .7 * i / 8), j); if (i) L.push(a0 + i - 1, a0 + i); } });
    [[0, 1, 26], [.1, .82, 20], [-.09, .84, 20]].forEach(([y, k, n]) => { n = n * m | 0; const b = P.length; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = cos(a), d = sin(a); add('body', .42 * k * Math.sign(c) * Math.pow(abs(c), .7), y, .24 * k * Math.sign(d) * Math.pow(abs(d), .7)); L.push(b + i, b + (i + 1) % n); } });
    for (let i = 0; i < 9; i++) add('eye', .34 + .06 * cos(i / 9 * TAU), -.2 + .06 * sin(i / 9 * TAU), 0); [-1, 1].forEach(d => { for (let i = 0; i < 7; i++) add('leg', (i / 6 - .5) * .7, -.42, d * .27); for (let i = 1; i < 4; i++) [-.2, .2].forEach(x => add('leg', x, -.1 - .32 * i / 4, d * (.16 + .11 * i / 4))); });
    const F = form(P.length, null, { links: Uint16Array.from(L), la: .24, r: size(q) * .95 });
    F.pose = t => { const put = table(q, .62 + .5 * sin(t * .35), .5 + .1 * sin(t * .5), q.U * .8), bob = .04 * sin(t * 1.4); P.forEach((p, i) => {
      if (p[0] === 'ring' || p[0] === 'in') { const r = p[0] === 'ring' ? R0 : R0 * .56, d = p[4] % 2 ? 1 : -1, a = p[3] + t * .5 * d; put(F, i, p[1] + r * cos(a), .2 + bob, p[2] + r * sin(a)); const s = .5 + .5 * cos(p[3] * 2 + t * 7 * d); F.L[i] = p[0] === 'ring' ? .5 + .5 * s : .3 + .35 * s; F.C[i] = tone('ice', .85 - .75 * s); }
      else if (p[0] === 'bl') { const a = t * 2.6 * (p[4] % 2 ? 1 : -1) + p[4], r = p[3] * R0 * .94; put(F, i, p[1] + r * cos(a), .21 + bob, p[2] + r * sin(a)); F.L[i] = .95; F.C[i] = tone('white', .1); }
      else { put(F, i, p[1], p[2] + bob, p[3]); const nav = p[0] === 'arm' && abs(p[1]) > .7; F.L[i] = nav ? .6 + .4 * sin(t * 5) : .85; F.C[i] = nav ? tone(p[3] < 0 ? 'red' : 'leaf', .7) : p[0] === 'body' ? tone('gold', .35 + .4 * abs(p[1])) : p[0] === 'eye' ? tone('rose', .5) : tone('violet', .5); }
    }); };
    return F;
  };

  /* two strands and their rungs, turning */
  FIG.helix = q => {
    const n = q.small ? 74 : 104, g = q.small ? 17 : 24, m = 7, P = [], L = []; for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { P.push([i / (n - 1), s, 1]); if (i) L.push(P.length - 2, P.length - 1); } for (let i = 0; i < g; i++) for (let j = 1; j < m; j++) { P.push([(i + .5) / g, 2, j / m * 2 - 1]); if (j > 1) L.push(P.length - 2, P.length - 1); }
    const F = form(P.length, null, { links: Uint16Array.from(L), la: .2, r: size(q) * .92 }); F.pose = t => { const put = table(q, 0, .16), tw = 9.4; P.forEach((p, i) => { const y = p[0], a = y * tw + t * .95 + (p[1] === 1 ? PI : 0), r = p[1] === 2 ? p[2] : 1, Z = put(F, i, (y - .5) * 3.5, .46 * r * cos(a) + .1 * sin(y * 5 + t * .8), .46 * r * sin(a)); F.L[i] = .5 + .5 * (Z + .5); F.C[i] = p[1] === 2 ? tone('white', .4 + .5 * abs(p[2])) : tone(p[1] ? 'rose' : 'sea', .72 - .8 * Z); }); }; return F;
  };

  /* a peacock opens its fan; light runs out along the feathers to the eyes */
  FIG.peacock = q => {
    const P = [], L = [], n = q.small ? 11 : 15, line = (k, l, o) => { const b = P.length; l.forEach((p, i) => { P.push([k, p[0], p[1], o]); if (i) L.push(b + i - 1, b + i); }); return b; };
    const feather = (a, l0, l1, big) => { const m = big ? 8 : 5, o = { a, l1 }; line('stem', Array.from({ length: m }, (_, i) => [l0 + (l1 - l0) * i / (m - 1), 0]), o); const e = big ? .118 : .082, k = big ? 12 : 8, b = P.length; for (let i = 0; i < k; i++) { const u = i / k * TAU, d = 1 + .32 * max(0, cos(u)); P.push(['eye', l1 + e * 1.05 + e * d * cos(u), e * .82 * sin(u), o]); L.push(b + i, b + (i + 1) % k); } const k2 = big ? 6 : 0; for (let i = 0; i < k2; i++) { const u = i / k2 * TAU; P.push(['iris', l1 + e * 1.05 + e * .5 * cos(u), e * .42 * sin(u), o]); } P.push(['pupil', l1 + e * 1.05, 0, o]); };
    for (let i = 0; i < n; i++) feather((i / (n - 1) - .5) * 2.86, .34, 1.12, 1); for (let i = 0; i < n - 1; i++) feather(((i + .5) / (n - 1) - .5) * 2.7, .3, .74, 0);
    const nb = q.small ? 26 : 34, side = A.smooth([[-.02, -.5], [-.17, -.36], [-.19, -.16], [-.1, .02], [-.045, .16], [-.05, .3], [-.015, .385], [.05, .385]], 6), other = A.smooth([[.02, -.5], [.16, -.36], [.18, -.16], [.1, .02], [.05, .14], [.045, .26], [.075, .3], [.05, .385]], 6), thin = (l, k) => Array.from({ length: k }, (_, i) => l[Math.round(i / (k - 1) * (l.length - 1))]);
    line('body', thin(side, nb)); line('body', thin(other, nb)); line('beak', [[.085, .345], [.125, .33], [.082, .315]]); [-.5, 0, .5].forEach(d => { line('crest', [[.02 + d * .05, .42], [.02 + d * .13, .49]]); P.push(['tuft', .02 + d * .17, .53]); }); [-1, 1].forEach(d => line('leg', [[d * .06, -.54], [d * .065, -.62], [d * .07, -.69], [d * .1, -.71]])); for (let r = 0; r < 4; r++) for (let i = 0; i < 4 + (r < 2 ? 1 : 0); i++) P.push(['breast', (i / (3 + (r < 2 ? 1 : 0)) - .5) * (.2 - r * .025), -.36 + r * .12]);
    const F = form(P.length, null, { links: Uint16Array.from(L), la: .2, r: size(q) * .8 });
    F.pose = t => { const op = .16 + .84 * S5(clamp((t - .4) / 2.6, 0, 1)), sway = .02 * sin(t * 1.1), U = q.U * .84, oy = -.42; P.forEach((p, i) => {
      if (p[3]) { const a = p[3].a * op + sway * (1 + abs(p[3].a)) + .012 * sin(t * 9 + p[3].a * 14) * (p[0] === 'stem' ? .4 : 1), rr = p[1] * (.7 + .3 * op), x = sin(a) * rr + cos(a) * p[2], y = cos(a) * rr - sin(a) * p[2], run = Math.exp(-Math.pow((((t * .62 - abs(p[3].a) * .1) % 1.35) - p[1] * .9) / .075, 2)); F.X[i] = q.x + x * U; F.Y[i] = q.y - (y + oy + .16) * U; F.S[i] = 1 + run * .2; F.L[i] = .74 + .3 * run; F.C[i] = p[0] === 'stem' ? tone('leaf', .85 - .7 * run) : p[0] === 'eye' ? tone('gold', .75 - .5 * run) : p[0] === 'iris' ? tone('sea', .55) : tone('blue', .6); }
      else { F.X[i] = q.x + (p[1] + .012 * sin(t * 1.3) * (p[2] + .5)) * U; F.Y[i] = q.y - (p[2] + oy + .16) * U; F.S[i] = 1.04; F.L[i] = 1; F.C[i] = p[0] === 'body' ? tone('blue', .5 + .3 * sin(p[2] * 9 - t * 2)) : p[0] === 'breast' ? tone('sea', .5 + .3 * sin(t * 2 + i)) : p[0] === 'beak' || p[0] === 'leg' ? tone('gold', .6) : p[0] === 'tuft' ? tone('sea', .3) : tone('ice', .6); }
    }); };
    return F;
  };

  /* a lotus opens on the water */
  FIG.lotus = q => {
    const P = [], L = [], LAY = q.small ? [[5, .62, .16, .5], [8, .9, .4, 1.02], [8, 1.12, .62, 1.36]] : [[6, .62, .14, .46], [8, .88, .36, .92], [10, 1.12, .58, 1.3]], m = q.small ? 6 : 7;
    LAY.forEach(([n, len, a0, a1], l) => { for (let k = 0; k < n; k++) { const az = (k + l * .5) / n * TAU, b = P.length, N = m * 2 + 1; for (let i = 0; i < N; i++) { const v = i <= m ? i / m : (N - 1 - i) / m, sd = i < m ? 1 : i > m ? -1 : 0; P.push(['petal', l, az, .16 + .84 * v, sd * Math.pow(sin(PI * min(1, .12 + v * .88)), .8) * (.2 + .05 * l), a0, a1, len]); if (i) L.push(b + i - 1, b + i); } for (let i = 1; i < 4; i++) P.push(['rib', l, az, .2 + .2 * i, 0, a0, a1, len]); } });
    const c = P.length; for (let i = 0; i < 12; i++) { P.push(['pod', 0, i / 12 * TAU, .13]); L.push(c + i, c + (i + 1) % 12); } for (let i = 0; i < (q.small ? 10 : 16); i++) P.push(['stamen', 0, i / (q.small ? 10 : 16) * TAU, .22]); const rn = q.small ? 34 : 52; for (let k = 0; k < 2; k++) for (let i = 0; i < rn; i++) P.push(['ring', k, i / rn * TAU, 1.35 + k * .3]);
    const F = form(P.length, null, { links: Uint16Array.from(L), la: .22, r: size(q) * .9 });
    F.pose = t => { const op = S5(clamp((t - .3) / 3.4, 0, 1)), put = table(q, t * .16, .42, q.U * .92); P.forEach((p, i) => {
      if (p[0] === 'petal' || p[0] === 'rib') { const v = p[3], len = p[7], a = p[5] * .55 + (p[6] - p[5] * .55) * op, bend = a * (.42 + .72 * v) - .5 * v * v * (1 - op * .4), r = len * v * sin(bend) + .06, y = len * v * cos(bend) - .44, w = p[4] * len * (.7 + .3 * op), Z = put(F, i, r * cos(p[2]) - w * sin(p[2]), y, r * sin(p[2]) + w * cos(p[2])); F.L[i] = (p[0] === 'rib' ? .4 : .66) + .3 * clamp(Z, -1, 1) + .14 * sin(t * 2 + p[2] * 3 + v * 5); F.C[i] = tone(p[1] === 2 ? 'rose' : p[1] === 1 ? 'rose' : 'gold', p[1] ? .2 + .75 * Math.pow(v, 1.5) - .1 * p[1] * (1 - v) : .1 + .3 * v); }
      else if (p[0] === 'ring') { const r = p[3] + .06 * sin(t * 1.4 - p[1] * 1.2); put(F, i, r * cos(p[2]), -.46 + .02 * sin(t * 2 + p[2] * 5), r * sin(p[2])); F.L[i] = (.3 + .3 * sin(p[2] * 3 - t * 1.6 + p[1])) * op; F.C[i] = tone('ice', .7); }
      else { put(F, i, p[3] * cos(p[2]), p[0] === 'pod' ? -.2 : -.12 + .03 * sin(t * 3 + p[2] * 4), p[3] * sin(p[2])); F.L[i] = .5 + .5 * op; F.C[i] = tone(p[0] === 'pod' ? 'leaf' : 'gold', .5); }
    }); };
    return F;
  };

  /* the birthday cake: two tiers, icing, candles whose flames flicker */
  FIG.cake = q => {
    const P = [], L = [], z = q.small ? .78 : 1, ring = (k, y, r, n, c) => { n = n * z | 0; const b = P.length; for (let i = 0; i < n; i++) { P.push([k, i / n * TAU, y, r, c]); L.push(b + i, b + (i + 1) % n); } };
    ring('rim', -.78, 1.3, 58, 'ice'); ring('rim', -.72, 1, 48, 'rose'); ring('rim', -.18, 1, 48, 'rose'); ring('icing', -.27, 1.005, 60, 'white'); ring('rim', -.16, .66, 34, 'violet'); ring('rim', .3, .66, 36, 'violet'); ring('icing', .22, .665, 42, 'white'); for (let i = 0; i < 34 * z; i++) P.push(['dot', i * 2.4, -.66 + (i * .618 % 1) * .3, 1.002, ['gold', 'leaf', 'ice'][i % 3]]); for (let i = 0; i < 16 * z; i++) P.push(['dot', i * 2.4 + .7, -.1 + (i * .618 % 1) * .22, .662, ['gold', 'rose', 'leaf'][i % 3]]);
    const nc = 7; for (let k = 0; k < nc; k++) { const a = k / nc * TAU + .3, b = P.length; for (let i = 0; i < 5; i++) { P.push(['wax', a, .32 + i * .068, .44, k % 2 ? 'ice' : 'rose']); if (i) L.push(b + i - 1, b + i); } for (let i = 0; i < 6; i++) P.push(['fire', a, .66 + [0, .05, .05, .105, .105, .175][i], .44, k, [0, -.03, .03, -.017, .017, 0][i]]); }
    const F = form(P.length, null, { links: Uint16Array.from(L), la: .2, r: size(q) * .92 });
    F.pose = t => { const yaw = t * .22, put = table(q, yaw, .3, q.U * .86); P.forEach((p, i) => {
      const a = p[1], r = p[3]; if (p[0] === 'fire') { const f = sin(t * 11 + p[4] * 2) * .5 + sin(t * 19 + p[4] * 5) * .3, lift = (p[2] - .66) / .175, X = r * cos(a) + (p[5] + .018 * f * lift) * cos(yaw), Z = r * sin(a) + (p[5] + .018 * f * lift) * sin(yaw); put(F, i, X, p[2] + .02 * f * lift, Z); const lit = clamp(t * 1.6 - 1.2 - p[4] * .3, 0, 1); F.L[i] = lit * (.85 + .3 * f); F.S[i] *= 1.15 - .25 * lift; F.C[i] = tone('gold', .08 + .85 * lift); return; }
      const y = p[0] === 'icing' ? p[2] - .055 * Math.pow(abs(sin(a * (r > .9 ? 6 : 5))), .7) : p[2], Z = put(F, i, r * cos(a), y, r * sin(a)); F.L[i] = p[0] === 'dot' ? (Z > 0 ? .55 + .45 * sin(t * 4 + i) : .05) : (Z > 0 ? .95 : .34); F.C[i] = tone(p[4], p[4] === 'white' ? .2 : .42 + .25 * sin(a * 2 + t));
    }); };
    return F;
  };

  /* a heart that beats */
  FIG.heart = q => { const P = [], L = [], z = q.small ? .78 : 1; [[1, 96], [.8, 76], [.6, 56], [.4, 38], [.2, 18]].forEach(([k, n], j) => { n = n * z | 0; const b = P.length; for (let i = 0; i < n; i++) { const a = i / n * TAU; P.push([k * 16 * Math.pow(sin(a), 3) / 15, k * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 15 + .12, j, a]); L.push(b + i, b + (i + 1) % n); } }); for (let i = 0; i < 60 * z; i++) P.push([0, 0, 9, i / (60 * z) * TAU]);
    const F = form(P.length, null, { links: Uint16Array.from(L), la: .2, r: size(q) }); F.pose = t => { const u = t % 1.25, bt = Math.exp(-Math.pow((u - .16) / .09, 2)) * .075 + Math.exp(-Math.pow((u - .42) / .1, 2)) * .045, put = table(q, .34 * sin(t * .5), .05); P.forEach((p, i) => { if (p[2] === 9) { const a = p[3] + t * .45, Z = put(F, i, 1.45 * cos(a), .22 * sin(a) + .16 * cos(a), 1.45 * sin(a)); F.L[i] = .4 + .3 * Z; F.C[i] = tone('gold', .4); return; } const k = 1 + bt * (1 + p[2] * .3), puffed = .34 * (1 - p[2] / 5) * 0 + (.42 * p[2] / 5); put(F, i, p[0] * k, p[1] * k, puffed); F.L[i] = .75 + .25 * sin(t * 3 - p[2] * .9 + p[3]); F.C[i] = tone(p[2] % 2 ? 'red' : 'rose', .25 + .17 * p[2]); }); }; return F; };

  /* the Tiranga in the wind, with its chakra of 24 spokes */
  FIG.flag = q => {
    const c = q.small ? 26 : 34, r = q.small ? 13 : 16, P = [], n = q.small ? 24 : 24; for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) { const x = (i / (c - 1) - .5) * 2.7, y = (.5 - j / (r - 1)) * 1.8; if (abs(y) < .3 && hyp(x, y) < .33) continue; P.push([x, y, y > .3 ? 'saf' : y < -.3 ? 'grn' : 'white']); } for (let i = 0; i < n; i++) P.push([.25 * cos(i / n * TAU), .25 * sin(i / n * TAU), 'blue']); for (let i = 0; i < 12; i++) P.push([.13 * cos(i / 12 * TAU), .13 * sin(i / 12 * TAU), 'blue']); P.push([0, 0, 'blue']);
    const F = form(P.length, null, { r: size(q) * .98 }); F.pose = t => { const put = table(q, -.18 + .1 * sin(t * .4), .04, q.U * .94); P.forEach((p, i) => { const w = (p[0] + 1.35) / 2.7, z = .2 * w * sin(p[0] * 3.1 - t * 2.9), y = p[1] + .07 * w * sin(p[0] * 2.6 - t * 2.6 + .6); put(F, i, p[0], y, z); F.L[i] = .72 + .34 * cos(p[0] * 3.1 - t * 2.9); F.C[i] = tone(p[2], p[2] === 'white' ? .2 : p[2] === 'blue' ? .75 : .62); }); }; return F;
  };

  /* any small picture of the diary (the day's own sign: a diya, a kite, a crescent …): lights along its edges and over it, in its colours */
  FIG.picture = (q, name) => {
    const h = 150, m = K.at(name).a.s[name], w = Math.round(h * m[2] / m[3]), c = cv(w + 8, h + 8), x = c.getContext('2d', { willReadFrequently: true }); x.translate((w + 8) / 2, (h + 8) / 2); K.spr(x, name, h); const W = w + 8, H = h + 8, d = x.getImageData(0, 0, W, H).data, a = (X, Y) => X < 0 || Y < 0 || X >= W || Y >= H ? 0 : d[(Y * W + X) * 4 + 3], P = [], room = min(q.N, q.small ? 430 : 620);
    const lum = (X, Y) => { const k = (Y * W + X) * 4; return d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11; }, edge = [], fill = []; for (let Y = 1; Y < H - 1; Y++) for (let X = 1; X < W - 1; X++) if (a(X, Y) > 128) { const rim = a(X - 1, Y) < 128 || a(X + 1, Y) < 128 || a(X, Y - 1) < 128 || a(X, Y + 1) < 128, k = abs(lum(X + 1, Y) - lum(X - 1, Y)) + abs(lum(X, Y + 1) - lum(X, Y - 1)); if (rim) edge.push([X, Y, 1e3]); else (k > 60 ? edge : fill).push([X, Y, k]); }
    const take = (l, sp, most) => { const cell = {}; let n = 0; for (const p of l) { if (n >= most) return true; const gx = Math.floor(p[0] / sp), gy = Math.floor(p[1] / sp); let ok = true; for (let i = -1; i < 2 && ok; i++) for (let j = -1; j < 2 && ok; j++) for (const o of cell[(gx + i) + ',' + (gy + j)] || []) if (hyp(o[0] - p[0], o[1] - p[1]) < sp) { ok = false; break; } if (!ok) continue; (cell[gx + ',' + gy] = cell[gx + ',' + gy] || []).push(p); P.push(p); n++; } return false; };
    edge.sort((p, o) => o[2] - p[2]); let s1 = 2.6; while (take(edge, s1, room * .66)) { P.length = 0; s1 *= 1.1; } const e = P.length; let s2 = s1 * 1.6; fill.sort(() => rnd() - .5); while (take(fill, s2, room - e)) { P.length = e; s2 *= 1.1; }
    const col = P.map(p => { const k = (p[1] * W + p[0]) * 4; let v = [d[k], d[k + 1], d[k + 2]]; const hi = max(...v), lo = min(...v); v = v.map(z => (z - lo * .55) / max(1, hi - lo * .55) * 255); return tint(...v); }), F = form(P.length, null, { r: size(q) * .9 }), k = 2 * q.U / max(h, w * .8);
    F.pose = t => { const put = table(q, .3 * sin(t * .6), 0); P.forEach((p, i) => { const X = (p[0] - W / 2) * k / q.U, Y = (H / 2 - p[1]) * k / q.U; put(F, i, X, Y, 0); const g = Math.exp(-Math.pow((X + Y + 2.4 - (t * 1.1) % 5.5) / .16, 2)); F.L[i] = (i < e ? .92 : .5) + .08 * sin(t * 3 + i) + g * .5; F.S[i] *= 1 + g * .3; F.C[i] = g > .5 ? tone('white', 0) : col[i]; }); };
    return F;
  };

  /* a diya with a living flame */
  FIG.diya = q => {
    const P = [], L = [], z = q.small ? .78 : 1, line = (k, l, ring) => { const b = P.length; l.forEach((p, i) => { P.push([k].concat(p)); if (i) L.push(b + i - 1, b + i); }); if (ring) L.push(b + l.length - 1, b); }, seq = (n, f) => Array.from({ length: Math.round(n * z) }, (_, i, m = Math.round(n * z)) => f(i / m, i, m));
    line('rim', seq(76, u => [1.12 * cos(u * TAU), .26 * sin(u * TAU) - .12]), 1); line('in', seq(54, u => [.82 * cos(u * TAU), .15 * sin(u * TAU) - .13]), 1); line('bowl', seq(46, (u, i, m) => { const a = PI + i / (m - 1) * PI; return [1.12 * cos(a), .74 * sin(a) - .12]; })); line('base', seq(24, u => [.36 * cos(u * TAU), .055 * sin(u * TAU) - .87]), 1); for (let k = 1; k < 4; k++) line('band', seq(26 - k * 3, (u, i, m) => { const a = PI + (.08 + .84 * i / (m - 1)) * PI; return [1.12 * (1 - k * .16) * cos(a), (.2 + k * .16) * sin(a) - .13 - k * .02]; }));
    [[1, 44], [.68, 30], [.38, 16]].forEach(([k, n], j) => line('fire', seq(n, u => [k, u * TAU, j]), 1)); line('wick', [[.02, -.1], [.03, -.02], [.02, .06]]); const c = P.length; for (let i = 0; i < 40 * z; i++) P.push(['ray', i / (40 * z) * TAU, i % 2]);
    const F = form(P.length, null, { links: Uint16Array.from(L), la: .2, r: size(q) * .96 }); F.pose = t => { const f = sin(t * 9) * .5 + sin(t * 15.7) * .3, h = .92 + .05 * f, U = q.U * .92; P.forEach((p, i) => { let x = p[1], y = p[2], l = .85, c; if (p[0] === 'fire') { const k = p[1], a = p[2], up = .5 - .5 * cos(a); x = .3 * k * sin(a) * Math.pow(1 - up, .55) * 1.35 + .07 * f * up * up; y = .06 + h * k * up; l = .85 + .3 * sin(t * 12 + a * 2); c = tone('gold', .95 - .42 * p[3]); } else if (p[0] === 'ray') { const a = p[1], r = 1.02 + .16 * p[2] + .05 * sin(t * 2 + a * 4); x = r * cos(a); y = .42 + r * .92 * sin(a); l = y < .1 ? 0 : .3 + .3 * sin(t * 3 + a * 6); c = tone('gold', .5); } else c = p[0] === 'rim' ? tone('saf', .5) : p[0] === 'band' ? tone('gold', .35) : p[0] === 'wick' ? tone('white', .3) : tone('red', .5); F.X[i] = q.x + x * U; F.Y[i] = q.y - (y - .12) * U; F.L[i] = l; F.C[i] = c; }); }; return F;
  };

  /* one great letter (ੴ, ॐ) in a ring of light */
  FIG.sign = (q, ch) => {
    const n = q.small ? 70 : 110, B = W3.words(ch, { x: q.x, y: q.y, w: q.U * 1.7, h: q.U * 1.36 }, min(q.N - n, 420), ['gold']), F = form(B.n + n, null, { links: B.links, la: .24, r: size(q) }), f0 = B.pose; F.pose = t => { f0(t); for (let i = 0; i < B.n; i++) { F.X[i] = B.X[i]; F.Y[i] = B.Y[i]; F.L[i] = B.L[i]; F.S[i] = B.S[i]; F.C[i] = B.C[i]; } for (let i = 0; i < n; i++) { const a = i / n * TAU + t * .12, r = q.U * (1.12 + .03 * sin(a * 12 - t * 2)); F.X[B.n + i] = q.x + r * cos(a); F.Y[B.n + i] = q.y + r * sin(a); F.L[B.n + i] = .5 + .4 * sin(a * 3 - t * 2.4); F.C[B.n + i] = tone('saf', .45); } }; return F;
  };

  /* a flower of light that opens over the whole sky and sinks */
  FIG.burst = q => {
    const n = q.N, P = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * PI * (3 - Math.sqrt(5)), k = i % 3; P.push([r * cos(a), y, r * sin(a), [1, .74, .48][k], k]); }
    const F = form(n, null, { r: size(q) }); F.pose = t => { const g = 1 - Math.exp(-t * 1.5), put = table(q, t * .2, .2, q.U * 1.5), fall = max(0, t - 1.1); P.forEach((p, i) => { const k = p[3] * g; put(F, i, p[0] * k, p[1] * k - .05 * fall * fall, p[2] * k); F.L[i] = clamp(1.25 - t * .17 + .35 * sin(t * 6 + i * 2.1), .15, 1.2); F.C[i] = tone(['gold', 'rose', 'ice'][p[4]], .15 + .7 * min(1, t / 3)); }); }; return F;
  };

  /* ---------------- the drones ---------------- */
  C.swarm = (s, N) => {
    const X = new Float32Array(N), Y = new Float32Array(N), V = new Float32Array(N), Z = new Float32Array(N).fill(1), RD = new Float32Array(N).fill(6), Q = new Uint16Array(N), ax = new Float32Array(N), ay = new Float32Array(N), rx = new Float32Array(N), ry = new Float32Array(N), sd = Float32Array.from({ length: N }, () => R(0, TAU));
    let a = null, b = null, ia = new Int16Array(N).fill(-1), ib = new Int16Array(N).fill(-1), t0 = 0, del = new Float32Array(N), dur = new Float32Array(N).fill(1), bow = new Float32Array(N), up = 0, end = 0, inv = null, ta = 0, tb = 0; const w = { N, dim: 1, get at() { return b; }, get done() { return end; } };
    const S = W3;
    /* pairs lights with places so that they fly side by side and hardly cross: both sets in columns by x, each column by y */
    const pair = (I, J, x1, y1, x2, y2) => { const k = max(1, Math.round(Math.sqrt(I.length) * .9)), cut = (l, x, y) => { l = l.slice().sort((p, q) => x[p] - x[q]); const o = [], m = Math.ceil(l.length / k); for (let i = 0; i < l.length; i += m) o.push(...l.slice(i, i + m).sort((p, q) => y[p] - y[q])); return o; }; return [cut(I, x1, y1), cut(J, x2, y2)]; };
    /* everyone to a new figure. o: { t, wave: how long the starts are spread, dur: how long one flies, by: 'order' (as it is written) | 'from' (in the order they stood) | nothing: at random, up: straight up first, bow: how round the path, at0: the time the figure begins } */
    w.go = (F, o) => {
      const t = o.t; pose(t); a = b; ia = ib; ta = tb; b = F; tb = o.at0 == null ? t + .2 : o.at0; t0 = t; up = o.up || 0; F.pose(max(0, t - tb)); const I = [], lit = [], dark = [], J = Array.from({ length: F.n }, (_, i) => i); for (let i = 0; i < N; i++) (V[i] > .05 ? lit : dark).push(i);
      const need = min(N, F.n); if (lit.length > need) { lit.sort((p, q) => X[p] - X[q]); for (let i = 0; i < need; i++) I.push(lit[Math.floor((i + .5) * lit.length / need)]); } else I.push(...lit, ...dark.slice(0, need - lit.length)); if (J.length > need) J.length = need;
      ib = new Int16Array(N).fill(-1); const [p, q] = pair(I, J, X, Y, F.X, F.Y); inv = new Int16Array(F.n).fill(-1); p.forEach((d, i) => { ib[d] = q[i]; inv[q[i]] = d; }); end = t; const ww = o.wave || 0;
      for (let i = 0; i < N; i++) { ax[i] = X[i]; ay[i] = Y[i]; const j = ib[i], k = j < 0 ? rnd() : o.by === 'order' && F.ord ? F.ord[j] : o.by === 'from' && a && a.ord && ia[i] >= 0 ? a.ord[ia[i]] : rnd(); del[i] = ww * (k * .92 + rnd() * .08); dur[i] = (o.dur || 2.4) * R(.9, 1.12); bow[i] = (o.bow == null ? .16 : o.bow) * R(.75, 1.25); if (j < 0) { rx[i] = X[i] + R(-60, 60); ry[i] = Y[i] - R(0, 50); } end = max(end, t + del[i] + dur[i]); }
    };
    /* where everyone is now */
    const pose = t => {
      if (!b) return; if (a && t < end) a.pose(max(0, t - ta)); b.pose(max(0, t - tb));
      for (let i = 0; i < N; i++) {
        const u = clamp((t - t0 - del[i]) / dur[i], 0, 1), e = S5(u), j = ib[i], k = ia[i]; let x1 = ax[i], y1 = ay[i], l1 = 0, z1 = 1, r1 = 6, c1 = Q[i], x2 = rx[i], y2 = ry[i], l2 = 0, z2 = 1, r2 = 6, c2 = c1;
        if (u < 1 && a && k >= 0) { x1 = a.X[k]; y1 = a.Y[k]; l1 = a.L[k]; z1 = a.S[k]; r1 = a.r; c1 = a.C[k]; } if (j >= 0) { x2 = b.X[j]; y2 = b.Y[j]; l2 = b.L[j]; z2 = b.S[j]; r2 = b.r; c2 = b.C[j]; }
        const ex = up ? S5(Math.pow(u, 1 + up)) : e, ey = up ? S5(Math.pow(u, 1 / (1 + up * .5))) : e, dx = x2 - x1, dy = y2 - y1, q = sin(PI * e) * bow[i]; X[i] = x1 + dx * ex - dy * q + .5 * sin(t * 1.9 + sd[i]); Y[i] = y1 + dy * ey + dx * q * .6 + .5 * cos(t * 1.6 + sd[i] * 2); V[i] = (l1 + (l2 - l1) * e) * (1 - .5 * sin(PI * u)); Z[i] = z1 + (z2 - z1) * e; RD[i] = r1 + (r2 - r1) * e; Q[i] = u < .5 ? c1 : c2;
      }
    };
    /* how much of the figure stands: 0…1 */
    w.ready = t => clamp((t - t0) / max(.1, end - t0), 0, 1);
    w.draw = (x, gl, dt, t) => {
      pose(t); if (!b) return; const D = w.dim, k = S5(clamp((t - (end - dur[0] * .55)) / (dur[0] * .75), 0, 1)); x.save(); x.globalCompositeOperation = 'lighter';
      if (b.links && k > .01) { x.strokeStyle = 'rgba(' + b.lc + ',' + (b.la * k * D).toFixed(3) + ')'; x.lineWidth = .8; x.beginPath(); for (let i = 0; i < b.links.length; i += 2) { const p = inv[b.links[i]], q = inv[b.links[i + 1]]; if (p < 0 || q < 0) continue; x.moveTo(X[p], Y[p]); x.lineTo(X[q], Y[q]); } x.stroke(); }
      for (let i = 0; i < N; i++) { const v = V[i] * D; if (v < .03) continue; const r = RD[i] * Z[i] * (v > 1 ? 1 + (v - 1) * .5 : 1); x.globalAlpha = min(1, v); x.drawImage(S.led(Q[i]), X[i] - r, Y[i] - r, r * 2, r * 2); }
      if (t < end) { gl.save(); for (let i = 0; i < N; i++) { const u = (t - t0 - del[i]) / dur[i]; if (u <= .02 || u >= .98 || ib[i] < 0 && ia[i] < 0) continue; const r = RD[i] * .62; gl.globalAlpha = .3 * sin(PI * u) * D; gl.drawImage(S.led(Q[i]), X[i] - r, Y[i] - r, r * 2, r * 2); } gl.restore(); }      // a thread of light behind those in flight
      if (b.over && k > .9) b.over(x, dt, D); x.restore();
    };
    return w;
  };
  Object.assign(W3, { PAL, ramp, tone, tint, led, form, clean, breakUp, own, S5, rgb });
})();
