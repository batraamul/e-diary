/* E-Diary — the national days (1.26.17.14): scenes for js/celebrate.js, with the pictures of icons/forces.webp.
     tricolour  Republic Day, Independence Day…: fighters in formation trailing saffron, white and green, with the confetti,
                doves and clouds of before
     airforce   nine-ship arrowhead, heavy transport with escorts and flares, helicopters with the flag, a vertical climb,
                the trident, attack helicopters
     navy       an aircraft carrier launching its fighters, destroyers and frigates dressed with flags, a submarine
                surfacing, a missile leaving a destroyer, gun salute, naval helicopter
     army       tanks, a howitzer battery whose salute opens in tricolour in the sky, a missile carrier that raises and
                launches its missile, rocket salvo, helicopters with the flag */
(function () {
  'use strict';
  const C = window.ED.celebrate, K = C.kit, { TAU, R, pick, clamp, ease, spr, at, GOLD, WARM, WHITE, AMB, MARI, puff, spark, halo, haze, lamp, flash, shower, day, clouds, paper, flock, flockFar } = K;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.random;
  const SAF = '255,118,28', WHI = '252,252,252', GRN = '18,132,62', TRI = [SAF, WHI, GRN];
  const dim = (n, w) => { const s = at(n).a.s[n]; return w * s[3] / s[2]; };              // the height of a picture w wide
  const pt = (n, k) => at(n).a.m[n][k];                                                  // a named point, as parts of the picture
  const spot = (n, k, w, X, Y, a, d) => { const p = pt(n, k), x = (p[0] - .5) * w * (d || 1), y = (p[1] - .5) * dim(n, w); return [X + x * cos(a) - y * sin(a), Y + x * sin(a) + y * cos(a)]; };
  const pic = (x, n, w, X, Y, a, d, how, sy) => { x.save(); x.translate(X, Y); x.rotate(a || 0); x.scale(d || 1, sy == null ? 1 : sy); spr(x, n, dim(n, w), how); x.restore(); };
  /* smoke let out along a path: one puff every few pixels, however fast it flies */
  const trail = (s, m, x, y, c, o) => {
    if (m.x == null) { m.x = x; m.y = y; return; } const gap = (o && o.gap || 13) / (s.q > .6 ? 1 : .55), d = Math.hypot(x - m.x, y - m.y), n = d / gap | 0; if (n > 60) { m.x = x; m.y = y; return; }
    for (let i = 1; i <= n; i++) { const k = i * gap / d; s.puff.push(Object.assign({ x: m.x + (x - m.x) * k, y: m.y + (y - m.y) * k, vx: R(-3, 3), vy: R(-3, 3), r: 7, vr: 13, t: 0, life: R(5, 6.6), a: .82, c, drag: 1.4, g: 0, rot: R(0, TAU), v: (rnd() * 3) | 0, top: false }, o)); }
    if (n) { m.x += (x - m.x) * n * gap / d; m.y += (y - m.y) * n * gap / d; }
  };

  /* ---- the flag, flying: drawn in narrow strips that ride a wave, with its shade ---- */
  let cloth = null;
  const flagCloth = () => cloth || (cloth = (() => { const c = document.createElement('canvas'); c.width = 480; c.height = 320; const x = c.getContext('2d'); x.scale(2, 2); [['#ff671f', 0], ['#ffffff', 53.33], ['#046a38', 106.66]].forEach(b => { x.fillStyle = b[0]; x.fillRect(0, b[1], 240, 54); }); x.strokeStyle = x.fillStyle = '#06038d'; x.lineWidth = 2.6; x.beginPath(); x.arc(120, 80, 20, 0, TAU); x.stroke(); x.beginPath(); x.arc(120, 80, 4, 0, TAU); x.fill(); x.lineWidth = 1; for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(120, 80); x.lineTo(120 + cos(i * PI / 12) * 19, 80 + sin(i * PI / 12) * 19); x.stroke(); } return c; })());
  const flag = (x, X, Y, W, t, d) => {                            // X, Y: the upper corner at the staff; d: which way it streams
    const f = flagCloth(), H = W * 2 / 3, n = Math.round(clamp(W / 1.6, 16, 70)), w = W / n, c = 480 / n;      // strip i counts from the staff; seen from the other side the cloth is the same, saffron on top
    for (let i = 0; i < n; i++) { const u = i / n, y = sin(u * 7 - t * 6.5) * H * .09 * Math.pow(u, .7) + u * H * .06, sh = cos(u * 7 - t * 6.5) * u, px = d > 0 ? X + i * w : X - (i + 1) * w; x.drawImage(f, (d > 0 ? i : n - 1 - i) * c, 0, c, 320, px, Y + y, w + .6, H); x.fillStyle = sh > 0 ? 'rgba(255,255,255,' + sh * .16 + ')' : 'rgba(10,10,30,' + -sh * .24 + ')'; x.fillRect(px, Y + y, w, H); }
  };

  /* ---- aircraft ---- */
  const wide = s => clamp(s.w * .082, 56, 128);
  const burner = (s, gl, n, w, X, Y, a, d, k) => ['ex', 'ex2'].forEach(e => { if (!at(n).a.m[n][e]) return; const p = spot(n, e, w, X, Y, a, d), f = R(.8, 1.1); halo(gl, WARM, p[0], p[1], w * .085 * f * k, .85); haze(gl, '255,140,60', p[0] - cos(a) * d * w * .05, p[1] - sin(a) * d * w * .05, w * .13 * k, .45); });
  /* a formation. o: at, T (seconds to cross), dir, y0 → y1 (parts of the height), planes: [[back, side, colour?]] in aircraft
     lengths, n: picture, w: length on screen */
  const formation = (s, o) => {
    const w = o.w || wide(s), P = o.planes.map(p => ({ b: p[0], s: p[1], c: p[2], n: p[3] || o.n || 'jet_su30_b', m: {}, p: R(0, 9) })).sort((a, b) => a.s - b.s), tail = Math.max(...P.map(p => p.b)) * w * 1.1, half = Math.max(...P.map(p => -p.s)) * w * .62 + w * .3, ya = Math.max(o.y0 * s.h, half), yb = Math.max(o.y1 * s.h, half), reach = s.w + tail + w * 3, a = Math.atan2(yb - ya, reach) * o.dir;     // the whole formation stays in sight
    s.back.push((x, gl, dt, t) => { const u = (t - o.at) / o.T; if (u < 0) return; if (u > 1) return false; const L = -w * 1.5 + u * reach, Y0 = ya + (yb - ya) * u + sin(t * .9) * 4;
      P.forEach(p => { const l = L - p.b * w * 1.1, X = o.dir > 0 ? l : s.w - l, Y = Y0 - (yb - ya) * (p.b * w * 1.1 / reach) + p.s * w * .62 + sin(t * 1.7 + p.p) * 1.6, e = spot(p.n, 'ex', w, X, Y, a, o.dir); if (p.c && X > -w * 2 && X < s.w + w * 2) trail(s, p.m, e[0] - cos(a) * o.dir * 6, e[1], p.c, { r: w * .055, vr: w * .115 }); p.X = X; p.Y = Y; }); });
    s.front.push((x, gl, dt, t) => { const u = (t - o.at) / o.T; if (u < 0) return; if (u > 1) return false; P.forEach(p => { if (p.X == null || p.X < -w * 2 || p.X > s.w + w * 2) return; pic(x, p.n, w, p.X, p.Y, a, o.dir); burner(s, gl, p.n, w, p.X, p.Y, a, o.dir, .5); }); });
  };
  const V = (n, c) => { const L = [[0, 0, c ? c(0) : 0]]; for (let i = 1; L.length < n; i++) L.push([i * .82, i * .92, c ? c(i) : 0], [i * .82, -i * .92, c ? c(-i) : 0]); return L; };
  const third = n => i => i < -n / 6 ? SAF : i > n / 6 ? GRN : WHI;                       // the upper third saffron, the middle white, the lower green
  const VT = n => V(n, third(n));
  /* helicopters: the blades turn too fast to see one by one, so a blurred disc and a few flickering blades */
  const rotor = (x, n, w, X, Y, a, d, t) => {
    const h = spot(n, 'hub', w, X, Y, a, d), q = spot(n, 'tail', w, X, Y, a, d), r = w * .56; x.save(); x.translate(h[0], h[1]); x.rotate(a - d * .05); x.fillStyle = 'rgba(40,46,52,.17)'; x.beginPath(); x.ellipse(0, 0, r, r * .085, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(30,34,38,.55)'; x.lineWidth = Math.max(1.2, w * .011); for (let i = 0; i < 4; i++) { const b = t * 31 + i * PI / 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(cos(b) * r, sin(b) * r * .085); x.stroke(); } x.restore();
    x.save(); x.translate(q[0], q[1]); x.fillStyle = 'rgba(40,46,52,.2)'; x.beginPath(); x.arc(0, 0, w * .085, 0, TAU); x.fill(); x.strokeStyle = 'rgba(30,34,38,.55)'; x.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const b = t * 47 + i * PI / 2; x.beginPath(); x.moveTo(-cos(b) * w * .085, -sin(b) * w * .085); x.lineTo(cos(b) * w * .085, sin(b) * w * .085); x.stroke(); } x.restore();
  };
  const helis = (s, o) => {                                       // o: at, T, dir, y, n, w, flag, list [[back, down]]
    const w = o.w || wide(s) * 1.25, reach = s.w + w * 2.4 + Math.max(...o.list.map(p => p[0])) * w; s.front.push((x, gl, dt, t) => { const u = (t - o.at) / o.T; if (u < 0) return; if (u > 1) return false; o.list.forEach((p, i) => { const l = -w * 1.2 + u * reach - p[0] * w, X = o.dir > 0 ? l : s.w - l, Y = o.y * s.h + p[1] * w * .5 + sin(t * 1.3 + i * 2) * 5, a = o.dir * .07 + sin(t * .8 + i) * .015; if (X < -w * 1.6 || X > s.w + w * 1.6) return; pic(x, o.n, w, X, Y, a, o.dir); rotor(x, o.n, w, X, Y, a, o.dir, t + i);
      if (o.flag && (o.flag > 1 || !i)) { const k = spot(o.n, 'hook', w, X, Y, a, o.dir), L = w * .95, bx = k[0] - o.dir * L * .16, by = k[1] + L; x.strokeStyle = 'rgba(40,40,40,.75)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(k[0], k[1]); x.lineTo(bx, by); x.stroke(); x.fillStyle = '#4b5056'; x.beginPath(); x.ellipse(bx, by, w * .025, w * .035, 0, 0, TAU); x.fill(); flag(x, k[0] - o.dir * L * .05, k[1] + L * .3, w * .85, t + i, -o.dir); } }); });
  };
  const flares = (s, X, Y, d, n) => { for (let i = 0; i < n; i++) { const a = R(-.9, .9); spark(s, X, Y, -d * R(40, 170) + cos(PI / 2 + a) * 120, R(40, 230), { c: WHITE, c2: AMB, turn: .6, g: 95, drag: .7, life: R(1.5, 2.5), w: 3, halo: 15, each: (S, p, dt) => { if (rnd() < dt * 26) puff(S, p.x, p.y, { r: 4, vr: 12, life: 2.6, a: .42, c: '245,245,248' }); } }); } };
  const transport = (s, o) => {                                   // the big one, with an escort at each wing, letting out flares
    const w = wide(s) * 3, e = w * .42, T = o.T, d = o.dir, m = [{}, {}]; let nx = 0; s.front.push((x, gl, dt, t) => { const u = (t - o.at) / T; if (u < 0) return; if (u > 1) return false; const l = -w + u * (s.w + w * 2.2), X = d > 0 ? l : s.w - l, Y = o.y * s.h - u * s.h * .05 + sin(t * .7) * 4, a = -d * .035; pic(x, 'jet_su30', e, X - d * w * .46, Y - w * .4, a, d); burner(s, gl, 'jet_su30', e, X - d * w * .46, Y - w * .4, a, d, 1); pic(x, 'c17', w, X, Y, a, d); pic(x, 'jet_su30', e, X - d * w * .4, Y + w * .4, a, d); burner(s, gl, 'jet_su30', e, X - d * w * .4, Y + w * .4, a, d, 1);
      if (u > .32 && u < .74 && t > nx) { nx = t + .24; flares(s, X - d * w * .16, Y + w * .06, d, 3 * s.q + 1 | 0); } void m; });
  };
  const climb = (s, o) => {                                       // Vertical Charlie: straight up, rolling on its own axis
    const w = wide(s) * 1.5, m = [{}, {}, {}]; s.back.push((x, gl, dt, t) => { const u = (t - o.at) / o.T; if (u < 0) return; if (u > 1) return false; const Y = s.h + w - (s.h + w * 2.6) * (u * .75 + u * u * .25), X = o.x * s.w; o.now = [X, Y, u]; [-1, 0, 1].forEach((j, i) => trail(s, m[i], X + sin(u * 26 + i * TAU / 3) * w * .13, Y + w * .5, TRI[i], { r: w * .05, vr: w * .08, gap: 11, life: R(4.5, 6) })); });
    s.front.push((x, gl, dt, t) => { const u = (t - o.at) / o.T; if (u < 0) return; if (u > 1) return false; if (!o.now) return; const r = cos(u * 22), n = r > 0 ? 'jet_su30_b' : 'jet_su30'; pic(x, n, w, o.now[0], o.now[1], -PI / 2, 1, null, Math.max(.32, Math.abs(r)) * (r > 0 ? 1 : -1)); burner(s, gl, n, w, o.now[0], o.now[1], -PI / 2, 1, 1.5); });
  };
  const trident = (s, o) => {                                     // three rise together, then the outer two break away — saffron, white, green
    const w = wide(s) * 1.1, m = [{}, {}, {}], N = []; const at_ = (j, u) => { const y = s.h * (1.1 - 1.35 * u), k = Math.max(0, u - .28); return [s.w * .5 + j * (w * .5 + k * k * s.w * .95), y + Math.abs(j) * k * k * s.h * .55]; };
    s.back.push((x, gl, dt, t) => { const u = (t - o.at) / o.T; if (u < 0) return; if (u > 1) return false; [-1, 0, 1].forEach((j, i) => { const p = at_(j, u), q = at_(j, u + .01), a = Math.atan2(q[1] - p[1], q[0] - p[0]); N[i] = [p[0], p[1], a]; trail(s, m[i], p[0] - cos(a) * w * .55, p[1] - sin(a) * w * .55, TRI[i], { r: w * .07, vr: w * .15, life: R(6, 7.5) }); }); });
    s.front.push((x, gl, dt, t) => { const u = (t - o.at) / o.T; if (u < 0) return; if (u > 1) return false; N.forEach(p => { pic(x, 'jet_su30_b', w, p[0], p[1], p[2], 1); burner(s, gl, 'jet_su30_b', w, p[0], p[1], p[2], 1, 1.3); }); });
  };
  /* with “Keep celebrating”, the same programme again when it has run */
  const programme = (s, L, len) => { let i = 0, base = 0; s.act.push((dt, t) => { while (i < L.length && t - base >= L[i][0]) { L[i][1](t); i++; } if (i >= L.length) { if (!s.o.loop) return false; if (t - base > len) { base = t; i = 0; } } }); };

  C.force = { SAF, WHI, GRN, TRI, dim, pt, spot, pic, trail, flag, wide, burner, formation, V, VT, helis, flares, climb, programme };      // for js/defence.js, js/science.js and js/occasions.js

  /* ---------------- Republic Day, Independence Day… ---------------- */
  C.scenes.tricolour = s => {
    s.dur = 21; day(s, .8); clouds(s, 7, .05, .5, '255,255,255', .7);
    const five = s.w < 620;
    programme(s, [[.4, t => formation(s, { at: t, T: 6.4, dir: 1, y0: .3, y1: .17, planes: VT(five ? 5 : 9) })], [6.6, t => formation(s, { at: t, T: 6, dir: -1, y0: .36, y1: .24, planes: VT(five ? 3 : 7), n: 'jet_tejas_b', w: wide(s) * .86 })], [12, t => trident(s, { at: t, T: 4.4 })]], 19);
    paper(s, ['255,120,30', '255,255,255', '10,125,60'], 34, true); flock(s, 5); shower(s, MARI, 5);
  };

  /* ---------------- Air Force Day ---------------- */
  C.scenes.airforce = s => {
    s.dur = 31; day(s, .86); clouds(s, 9, .04, .7, '255,255,255', .75); const small = s.w < 620, w = wide(s);
    programme(s, [
      [.4, t => formation(s, { at: t, T: 6.4, dir: 1, y0: .27, y1: .15, planes: VT(small ? 5 : 9) })],
      [3.4, t => helis(s, { at: t, T: 12, dir: 1, y: .56, n: 'heli1', flag: 1, list: small ? [[0, 0], [1.25, -.9]] : [[0, 0], [1.3, -1], [1.3, 1], [2.6, 0]] })],
      [6.6, t => transport(s, { at: t, T: 7.6, dir: -1, y: .28 })],
      [12.6, t => formation(s, { at: t, T: 5.6, dir: 1, y0: .5, y1: .34, w: w * .84, n: 'jet_tejas_b', planes: small ? V(3) : [[0, 0], [.9, .9], [.9, -.9], [1.8, 0]] })],
      [14, t => climb(s, { at: t, T: 4, x: .74 })],
      [15.4, t => helis(s, { at: t, T: 9.5, dir: -1, y: .7, n: 'heli2', w: w * 1.3, list: small ? [[0, 0], [1.2, .7]] : [[0, 0], [1.2, .75], [1.2, -.75], [2.4, 1.3], [2.4, -1.3]] })],
      [18.4, t => trident(s, { at: t, T: 4.4 })],
      [22, t => formation(s, { at: t, T: 6.6, dir: -1, y0: .2, y1: .2, w: w * .9, planes: VT(small ? 5 : 11) })],
      [23.2, t => formation(s, { at: t, T: 6, dir: 1, y0: .62, y1: .46, w: w * .8, n: 'jet_tejas_b', planes: V(small ? 3 : 5) })],
    ], 30); shower(s, MARI, 3);
  };

  /* ---------------- Navy Day ---------------- */
  const FLAGS = ['#d8232a', '#f6c50f', '#1c4fa1', '#ffffff', '#0e8a4b', '#ff7a1f'];
  C.scenes.navy = s => {
    s.dur = 32; s.night = [[0, '92,150,212', .9], [.34, '150,194,230', .9], [.52, '226,226,214', .92], [1, '60,110,150', .9]]; clouds(s, 7, .03, .4, '255,255,255', .8); flockFar(s); const small = s.w < 620, y0 = s.h * .53, W = s.w, unit = clamp(W * .56, 330, 900), rows = 15;
    const yAt = d => y0 + (s.h - y0) * Math.pow(d, 1.25);
    /* ships: picture, depth 0 (horizon) … 1 (near), length, from → to (parts of the width), time to sail it */
    const F = [
      { n: 'frigate', d: .07, w: unit * .27, a: 1.02, b: .62, T: 32, dir: -1 }, { n: 'frigate', d: .1, w: unit * .3, a: -.12, b: .3, T: 32, dir: 1 }, { n: 'destroyer', d: .2, w: unit * .46, a: 1, b: .7, T: 32, dir: -1, dress: 1 },
      { n: 'carrier', d: .44, w: unit * (small ? 1.05 : 1), a: small ? .3 : .16, b: small ? .62 : .5, T: 32, dir: 1, dress: 1, main: 1 }, { n: 'sub', d: .66, w: unit * .4, a: .98, b: .74, T: 32, dir: -1, sub: 1 }, { n: 'destroyer', d: .92, w: unit * (small ? .86 : .72), a: small ? .1 : -.03, b: small ? .5 : .36, T: 32, dir: 1, dress: 1, guns: 1 },
    ].map((q, i) => Object.assign(q, { p: i * 2.1, h: dim(q.n, q.w), wl: pt(q.n, 'wl')[1] })), carrier = F[3], near = F[5], sub = F[4];
    const place = (q, t) => { const u = clamp(s.o.loop ? (1 - cos(t * PI / q.T)) / 2 : t / q.T, 0, 1.1), dive = q.sub ? (1 - ease(clamp((t - 6) / 4, 0, 1))) * q.h * .62 : 0; q.X = (q.a + (q.b - q.a) * u) * W; q.Yw = yAt(q.d); q.r = sin(t * .8 + q.p) * .007 * (1.4 - q.d * .3); q.Y = q.Yw + q.h * (.5 - q.wl) + sin(t * 1.1 + q.p) * 2.6 * (.4 + q.d) + dive; q.dive = dive; };
    const P = (q, k) => spot(q.n, k, q.w, q.X, q.Y, q.r, q.dir);
    const dress = (x, q, t) => { const A = P(q, 'bow'), M = P(q, 'mast'), E = P(q, 'ens'); A[1] -= q.h * .3; [[A, M], [M, E]].forEach(l => { const n = 15; x.strokeStyle = 'rgba(60,60,60,.55)'; x.lineWidth = .7; x.beginPath(); x.moveTo(l[0][0], l[0][1]); x.quadraticCurveTo((l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2 + q.h * .1, l[1][0], l[1][1]); x.stroke(); for (let i = 1; i < n; i++) { const u = i / n, X = (1 - u) * (1 - u) * l[0][0] + 2 * u * (1 - u) * (l[0][0] + l[1][0]) / 2 + u * u * l[1][0], Y = (1 - u) * (1 - u) * l[0][1] + 2 * u * (1 - u) * ((l[0][1] + l[1][1]) / 2 + q.h * .1) + u * u * l[1][1], z = q.w * .014, k = sin(t * 7 + i * 1.3) * z * .3; x.fillStyle = FLAGS[i % 6]; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - q.dir * z, Y + k); x.lineTo(X - q.dir * z, Y + z * .85 + k); x.lineTo(X, Y + z * .85); x.fill(); } }); };
    const G = Array.from({ length: 80 * s.k | 0 }, () => [rnd(), Math.pow(rnd(), 1.3), R(0, 9), R(.5, 1.5)]), J = [];
    const strip = (x, j, t) => { const d = j / rows, y = yAt(d), am = 1 + 7 * d, L = 60 + 260 * d; x.beginPath(); x.moveTo(-5, s.h + 5); for (let X = -5; X <= W + 12; X += 12) x.lineTo(X, y + sin(X / L * TAU + t * (.5 + d) + j * 1.9) * am * .5 + sin(X / L * TAU * 2.3 - t * 1.1 + j) * am * .28); x.lineTo(W + 12, s.h + 5); x.closePath(); const c = [58 - 34 * d, 122 - 58 * d, 160 - 56 * d].map(Math.round); x.fillStyle = 'rgba(' + c + ',' + (.62 + .2 * d) + ')'; x.fill(); x.strokeStyle = 'rgba(215,235,245,' + (.16 + .1 * d) + ')'; x.lineWidth = .7 + d; x.stroke(); };
    s.back.push((x, gl, dt, t) => {
      x.globalAlpha = s.skyA; const g = x.createLinearGradient(0, y0, 0, s.h); g.addColorStop(0, '#8fb9cc'); g.addColorStop(.25, '#4b89a8'); g.addColorStop(1, '#143a58'); x.fillStyle = g; x.fillRect(0, y0, W, s.h - y0); F.forEach(q => place(q, t)); let k = 0;
      for (let j = 1; j <= rows; j++) { while (k < F.length && F[k].d < j / rows) { const q = F[k++]; if (q.dive < q.h * .6) { pic(x, q.n, q.w, q.X, q.Y, q.r, q.dir); if (q.n !== 'sub') { const e = P(q, 'ens'); flag(x, e[0], e[1], q.w * (q.main ? .055 : .075), t + q.p, -q.dir); } if (q.dress) dress(x, q, t);
          if (q.main) J.forEach(f => f(x, gl, t, true));
          // white water at the bow, along the side and behind
          const B = P(q, 'bow'), E = P(q, 'stern'), z = q.w * .013, vis = q.sub ? 1 - q.dive / (q.h * .62) : 1; for (let i = 0; i < 40; i++) { const u = i / 39, X = B[0] + (E[0] - B[0]) * u * 1.4, bw = Math.exp(-u * 11), hh = z * (1.1 + 1.5 * bw + (u > .72 ? .7 : 0)), ww = z * (4.2 + 3 * u); x.globalAlpha = s.skyA * vis * (.95 - .55 * u) * (.75 + .25 * sin(t * 4 + i * 2.3)); x.drawImage(K.puffOf('250,253,255')[i % 3], X - ww, q.Yw - hh * (1 + bw * .5) + sin(t * 3 + i * 1.7) * z * .25, ww * 2, hh * 2); } x.globalAlpha = s.skyA; } }
        strip(x, j, t); }
      G.forEach(q => { const y = yAt(.03 + .95 * (1 - q[1])), n = (y - y0) / (s.h - y0), X = ((q[0] + t * .006 * (1 + n)) % 1) * W; x.globalAlpha = s.skyA * (.06 + .16 * (.5 + .5 * sin(t * 2.1 + q[2]))); x.fillStyle = '#f2f8ff'; x.beginPath(); x.ellipse(X, y, (8 + 44 * n) * q[3], .6 + 1.4 * n, 0, 0, TAU); x.fill(); }); x.globalAlpha = 1;
    });
    /* a fighter runs along the deck, up the ski-jump and away */
    const launch = t0 => { const w = carrier.w * .1; let gone = null; const f = (x, gl, t) => { const u = (t - t0) / 2.1; if (u < 0 || gone) return; const a = P(carrier, 'run0'), k = P(carrier, 'knee'), b = P(carrier, 'run1'), v = u * u, e = v < .7 ? [a[0] + (k[0] - a[0]) * v / .7, a[1] + (k[1] - a[1]) * v / .7, 0] : [k[0] + (b[0] - k[0]) * (v - .7) / .3, k[1] + (b[1] - k[1]) * Math.pow((v - .7) / .3, 1.7), -.42 * (v - .7) / .3]; if (u >= 1) { gone = { x: b[0], y: b[1] - 1, t }; J.splice(J.indexOf(f), 1); fly(gone, w); return; } pic(x, 'jet_tejas', w, e[0], e[1] - w * .06, e[2], 1); burner(s, gl, 'jet_tejas', w, e[0], e[1] - w * .06, e[2], 1, 1.8); if (rnd() < .5) puff(s, e[0] - w * .6, e[1], { r: 4, vr: 16, vx: -60, life: 1.4, a: .22, c: '235,235,240' }); }; J.push(f); };
    const fly = (g, w) => { const m = {}; s.front.push((x, gl, dt, t) => { const u = t - g.t, X = g.x + u * W * .1 + u * u * W * .085, Y = g.y - u * s.h * .075 - u * u * s.h * .03, a = -.42 - u * .04, z = w * (1 + u * .22); if (X > W + z * 2 || Y < -z * 2) return false; const e = spot('jet_tejas_b', 'ex', z, X, Y, a, 1); trail(s, m, e[0], e[1], '244,244,248', { r: 3, vr: 7, life: 2.6, a: .4, gap: 9 }); pic(x, u > .5 ? 'jet_tejas_b' : 'jet_tejas', z, X, Y, a, 1); burner(s, gl, 'jet_tejas_b', z, X, Y, a, 1, 1.7); }); };
    const missile = t0 => { const q = near, w = clamp(q.w * .13, 44, 96), o = {}, m = {}; let st = null; s.front.push((x, gl, dt, t) => { if (t < t0) return; const u = t - t0; if (!st) { const p = P(q, 'vls'); st = p; flash(s, p[0], p[1], s.h * .5, .8, WARM, .6); for (let i = 0; i < 16; i++) puff(s, p[0], p[1], { r: 12, vr: 60, vx: R(-120, 120), vy: R(-70, 10), life: R(2, 3.4), a: .6, c: '238,236,232', top: true }); } const k = ease(clamp((u - 1.1) / .8, 0, 1)), a = -PI / 2 + k * (PI / 2 - .16), v = 90 + u * u * 230; o.x = (o.x == null ? st[0] : o.x) + cos(a) * v * dt; o.y = (o.y == null ? st[1] - w * .3 : o.y) + sin(a) * v * dt; if (o.x > W + w * 3 || o.y < -w * 3) return false; const e = [o.x - cos(a) * w * .5, o.y - sin(a) * w * .5]; trail(s, m, e[0], e[1], '244,242,238', { r: w * .09, vr: w * .3, life: R(3.6, 5), a: .72, gap: 8 }); pic(x, 'brahmos', w, o.x, o.y, a, 1); halo(gl, GOLD, e[0], e[1], w * .42 * R(.85, 1.1), 1); haze(gl, '255,150,50', e[0] - cos(a) * w * .2, e[1] - sin(a) * w * .2, w * .4, .8); for (let i = 0; i < 3; i++) spark(s, e[0], e[1], -cos(a) * R(60, 220) + R(-30, 30), -sin(a) * R(60, 220) + R(-30, 30), { c: GOLD, life: R(.15, .4), w: 1.8, g: 0 }); }); };
    const salute = () => [near, F[2]].forEach((q, i) => { const p = P(q, 'gun'), z = q.w / 420; if (p[0] < -20 || p[0] > W + 20) return; halo(s.glow, WHITE, p[0], p[1], 46 * z, 1); halo(s.glow, AMB, p[0] + q.dir * 16 * z, p[1], 70 * z, .8); for (let j = 0; j < 12; j++) puff(s, p[0], p[1], { vx: q.dir * R(60, 260) * z, vy: R(-50, 26) * z, r: 6 * z, vr: 44 * z, life: R(1.6, 3), a: .62, c: '226,226,228', top: true, drag: 2.4 }); void i; });
    const heli = o => helis(s, Object.assign({ n: 'heli_n', w: clamp(unit * .16, 74, 132) }, o));
    programme(s, [[1.6, salute], [2.6, t => heli({ at: t, T: 13, dir: 1, y: .34, flag: 1, list: small ? [[0, 0]] : [[0, 0], [1.5, .5]] })], [3.6, salute], [4.4, t => launch(t)], [5.6, salute], [7.6, t => missile(t)], [10.6, t => launch(t)], [12, t => formation(s, { at: t, T: 6.6, dir: -1, y0: .22, y1: .12, planes: VT(small ? 3 : 7), n: 'jet_tejas_b', w: wide(s) * .84 })], [15.6, t => launch(t)], [17.6, salute], [18.6, t => heli({ at: t, T: 12, dir: -1, y: .4, list: [[0, 0]] })], [19.6, t => missile(t)], [21.6, t => launch(t)], [22.6, t => formation(s, { at: t, T: 6.4, dir: 1, y0: .24, y1: .1, planes: VT(small ? 5 : 9) })], [25, salute], [26.4, salute]], 31);
  };

  /* ---------------- Army Day ---------------- */
  C.scenes.army = s => {
    s.dur = 32; s.night = [[0, '44,54,92', .9], [.4, '128,92,92', .88], [.66, '236,164,96', .9], [1, '120,84,52', .92]]; s.lit = true; clouds(s, 7, .06, .5, '250,190,150', .55); flockFar(s);
    const small = s.w < 620, W = s.w, H = s.h, g0 = H * .7, U = clamp(W * .24, 170, 380), T = 32;
    /* ridges of sand: [height, colour, colour below, wave] */
    const ridge = (x, y, c1, c2, am, L, p) => { const g = x.createLinearGradient(0, y - am, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.beginPath(); x.moveTo(-5, H + 5); for (let X = -5; X <= W + 20; X += 20) x.lineTo(X, y + sin(X / L + p) * am + sin(X / L * 2.7 + p * 2) * am * .3); x.lineTo(W + 20, H + 5); x.fill(); };
    const yR = (y, am, L, p, X) => y + sin(X / L + p) * am + sin(X / L * 2.7 + p * 2) * am * .3, sl = (y, am, L, p, X) => cos(X / L + p) * am / L + cos(X / L * 2.7 + p * 2) * am * .3 * 2.7 / L;
    const R1 = [g0 + H * .055, 9, 210, 1.2], R2 = [g0 + H * .135, 8, 300, 3.1], R3 = [H * .955, 6, 380, .4];
    const gr = (n, w, k) => { const p = pt(n, k || 'gr'); return (p[1] - .5) * dim(n, w); };          // from the middle of the picture down to the ground
    const lead = (a, b, t) => (a + (b - a) * (s.o.loop ? (1 - cos(t * PI / T)) / 2 : t / T)) * W;
    /* tanks: ridge, size, from → to, direction, when they fire */
    const TK = [{ r: R1, w: U * .5, a: .97, b: .5, d: -1 }, { r: R1, w: U * .5, a: 1.17, b: .7, d: -1 }, { r: R1, w: U * .5, a: 1.37, b: .9, d: -1 }, { r: R3, w: U * (small ? 1.05 : 1.12), a: small ? .05 : -.03, b: small ? .5 : .36, d: 1, big: 1 }].concat(small ? [] : [{ r: R3, w: U * 1.12, a: -.42, b: -.03, d: 1, big: 1 }]).map((q, i) => Object.assign(q, { n: 'tank', rec: 0, p: i * 1.7 }));
    const GN = (small ? [.2] : [.07, .2, .33]).map((p, i) => ({ n: 'gun', w: U * .66, X: p * W, d: 1, r: R2, rec: 0, i }));
    const TEL = { n: 'tel', w: U * (small ? 1.15 : 1.35), r: R2, d: -1 }, stop = small ? .68 : .74; let up = 0, away = null, hot = 0;
    const put = (x, q) => { const y = yR(...q.r, q.X), a = Math.atan(sl(...q.r, q.X)) * .8, off = gr(q.n, q.w); q.A = a; q.Y = y - off + (q.bob || 0); const rx = -q.d * q.rec * q.w * .05; x.save(); x.globalAlpha = .42; x.fillStyle = '#1c120a'; x.beginPath(); x.ellipse(q.X, y - 1, q.w * .46, q.w * .03, a, 0, TAU); x.fill(); x.restore(); pic(x, q.n, q.w, q.X + rx, q.Y, a - q.d * q.rec * .03, q.d); q.gy = y; };
    const dust = (q, dt, v) => { if (rnd() < dt * v * s.q) puff(s, q.X - q.d * q.w * R(.1, .5), q.gy, { r: q.w * .05, vr: q.w * .11, vx: -q.d * R(10, 50), vy: -R(4, 22), life: R(1.8, 3.4), a: .32, c: pick(['206,164,112', '184,142,96']), top: true }); };
    const fire = (q, k) => { const p = spot(q.n, 'muz', q.w, q.X, q.Y, q.A, q.d), z = q.w / 300, an = q.n === 'gun' ? -.56 : -.02; q.rec = 1; const cx = cos(an) * q.d, sy = sin(an); flash(s, p[0], p[1], H * .55 * clamp(z, .5, 1.1), .9, WARM, .3); halo(s.glow, WHITE, p[0], p[1], 60 * z, 1); halo(s.glow, AMB, p[0] + cx * 34 * z, p[1] + sy * 34 * z, 90 * z, .9); for (let i = 0; i < 26 * s.q; i++) { const v = R(120, 620) * z; spark(s, p[0], p[1], cx * v + R(-70, 70) * z, sy * v + R(-70, 70) * z, { c: GOLD, c2: AMB, life: R(.1, .4), w: 2.2, drag: 3, g: 60 }); }
      for (let i = 0; i < 15; i++) puff(s, p[0], p[1], { vx: cx * R(40, 330) * z + R(-40, 40), vy: sy * R(40, 330) * z + R(-46, 30), r: 9 * z, vr: 58 * z, life: R(2, 3.8), a: .55, c: pick(['226,214,200', '196,184,172']), top: true, drag: 2.5 }); for (let i = 0; i < 9; i++) puff(s, q.X + R(-.5, .5) * q.w, q.gy, { vx: R(-90, 90), vy: -R(5, 40), r: 10 * z, vr: 48 * z, life: R(1.6, 3), a: .36, c: '206,164,112', top: true });
      if (k != null) shell(p, k); };
    /* the salute: each shell climbs and opens in one colour of the flag */
    const shell = (p, k) => { const tx = W * (.42 + .2 * (k % 3) + R(-.03, .03)), ty = H * R(.13, .24), t = 1.35, g = 430, c = TRI[k % 3]; spark(s, p[0], p[1], (tx - p[0]) / t, (ty - p[1] - .5 * g * t * t) / t, { g, drag: 0, life: t, c: GOLD, w: 2.2, halo: 6, end: (S, q) => { flash(S, q.x, q.y, H * .5, .6, c === GRN ? '110,230,140' : c, .7); halo(S.glow, WHITE, q.x, q.y, 50, 1); const n = 34; for (let i = 0; i < n; i++) { const a = i / n * TAU, v = R(120, 330) * clamp(H / 900, .6, 1); S.puff.push({ x: q.x, y: q.y, vx: cos(a) * v, vy: sin(a) * v, r: 14, vr: 34, t: 0, life: R(3.6, 5.2), a: .72, c, drag: 2.1, g: 14, rot: R(0, TAU), v: (rnd() * 3) | 0, top: false }); } for (let i = 0; i < 60 * S.q; i++) { const a = R(0, TAU), v = R(60, 380); spark(S, q.x, q.y, cos(a) * v, sin(a) * v, { c: c === GRN ? '90,240,130' : c, life: R(.9, 2), drag: 1.7, g: 70, w: 1.9, halo: 4 }); } } }); };
    const rockets = n => { for (let i = 0; i < n; i++) { let m = {}; const t0 = s.t + i * .28, X0 = W * .92, Y0 = yR(...R1, X0) - 14, a = -2.42 + R(-.05, .05); s.front.push((x, gl, dt, t) => { const u = t - t0; if (u < 0) return; if (u > 2.4) return false; const l = u * 260 + u * u * 330, X = X0 + cos(a) * l, Y = Y0 + sin(a) * l + u * u * 18; trail(s, m, X, Y, '240,228,214', { r: 4, vr: 13, life: R(2.4, 3.8), a: .55, gap: 8 }); halo(gl, GOLD, X, Y, 22, 1); lamp(s, X, Y, 170, .5, WARM); }); flash(s, X0, Y0, H * .3, .4, WARM, .3); } };
    s.back.push((x, gl, dt, t) => {
      x.globalAlpha = s.skyA; haze(x, '255,206,130', W * .5, g0, H * .5, .55 * s.skyA); x.globalAlpha = s.skyA; ridge(x, g0 - 4, '#8c6a60', '#8a6248', 13, 170, 5); ridge(x, R1[0], '#a97a4e', '#94683f', R1[1], R1[2], R1[3]);
      TK.forEach(q => { q.rec = Math.max(0, q.rec - dt * 3.2); q.X = lead(q.a, q.b, t); q.bob = sin(t * 9 + q.p) * q.w * .0035; if (!q.big) { put(x, q); dust(q, dt, 9); } });
      ridge(x, R2[0], '#b98a58', '#9c6f43', R2[1], R2[2], R2[3]);
      GN.forEach(q => { q.rec = Math.max(0, q.rec - dt * 2.2); put(x, q); });
      const go = ease(clamp(t / 5, 0, 1)); TEL.X = (1.25 + (stop - 1.25) * go) * W; TEL.rec = 0; TEL.bob = go < 1 ? sin(t * 10) * .8 : 0; put(x, TEL); if (go < 1) dust(TEL, dt, 16);
      // the missile lies on the carrier, is raised, and leaves
      const w = TEL.w * .74, hg = spot('tel', 'hinge', TEL.w, TEL.X, TEL.Y, TEL.A, -1); up = ease(clamp((t - 6.2) / 3.6, 0, 1)); hot = clamp((t - 11) / .5, 0, 1); const lie = PI + TEL.A, a = lie + up * (PI / 2 - TEL.A), fx = dim('missile', w) * .34;
      if (!away) { const cx = hg[0] + cos(a) * w * .5 + sin(a) * fx * (1 - up) * 0, cy = hg[1] + sin(a) * w * .5 - fx * (1 - up); x.strokeStyle = '#3b3f30'; x.lineWidth = TEL.w * .022; x.beginPath(); x.moveTo(TEL.X - TEL.w * -.08, TEL.Y - TEL.w * .02); x.lineTo(hg[0] + cos(a) * w * .42, hg[1] + sin(a) * w * .42 - fx * (1 - up)); x.stroke(); pic(x, 'missile', w, cx, cy, a, 1, null, -1); if (t > 11.5) { away = { x: cx, y: cy, v: 0, t }; flash(s, hg[0], hg[1], H * 1.1, .95, GOLD, 1.2); } else if (hot) { halo(gl, GOLD, hg[0], hg[1], 40 * hot, 1); for (let i = 0; i < 4; i++) puff(s, hg[0], hg[1], { vx: R(-260, 260), vy: R(-36, 6), r: 14, vr: 74, life: R(2.6, 4.4), a: .6, c: '240,232,222', top: true, drag: 1.6 }); } }
      ridge(x, R3[0], '#8f6238', '#5e3f24', R3[1], R3[2], R3[3]); TK.forEach(q => { if (q.big) { put(x, q); dust(q, dt, 22); } }); x.globalAlpha = 1;
      [[.02, 1]].forEach((f, i) => { const X = f[0] * W, Y = H * .52; x.strokeStyle = '#c9cdd2'; x.lineWidth = 3; x.beginPath(); x.moveTo(X, H); x.lineTo(X, Y); x.stroke(); flag(x, X, Y, clamp(W * .1, 70, 150), t + i, f[1]); });
    });
    const mt = {}; s.front.push((x, gl, dt, t) => { if (!away) return; const w = TEL.w * .74, u = t - away.t; away.v += (70 + u * 150) * dt; away.y -= away.v * dt; away.x -= Math.max(0, u - 2.4) * 26 * dt; const k = -PI / 2 - Math.max(0, u - 2.4) * .03, ex = away.x - cos(k) * w * .5, ey = away.y - sin(k) * w * .5; if (ey < -w) { if (s.o.loop && t - away.t > 14) away = null; return; } trail(s, mt, ex, ey + 8, '246,238,228', { r: w * .055, vr: w * .16, life: R(6, 8), a: .74, gap: 9, top: true }); pic(x, 'missile', w, away.x, away.y, k, 1);
      const F = R(.85, 1.1); halo(gl, WHITE, ex, ey + 6, w * .16 * F, 1); for (let i = 0; i < 5; i++) haze(gl, i < 2 ? '255,236,170' : '255,140,40', ex, ey + w * (.06 + i * .1) * F, w * (.15 - i * .018), .85 - i * .12); lamp(s, ex, ey + 20, H * .85, .95, GOLD); for (let i = 0; i < 7 * s.q; i++) spark(s, ex + R(-5, 5), ey + 8, R(-60, 60), R(160, 520), { c: GOLD, c2: AMB, life: R(.2, .6), w: 2.2, g: 100 }); if (u < 2.2) for (let i = 0; i < 3; i++) puff(s, away.x + R(-12, 12), TEL.gy, { vx: R(-420, 420), vy: -R(0, 36), r: 16, vr: 84, life: R(3, 5), a: .6, c: pick(['240,232,222', '222,196,160']), top: true, drag: 1.5 }); });
    let n = 0; const big = () => TK.filter(q => q.big && q.X > 0), volley = t => GN.forEach((q, i) => { let done = false; s.act.push((dt, t2) => { if (t2 > t + i * .45 && !done) { done = true; fire(q, n++); return false; } }); });
    programme(s, [[1.4, volley], [2.6, t => helis(s, { at: t, T: 12, dir: 1, y: .3, n: 'heli1', flag: 2, list: small ? [[0, 0]] : [[0, 0], [1.5, -.4], [3, .2]] })], [4.4, () => TK[0].X < W && fire(TK[0])], [5.4, () => big().forEach(q => fire(q))], [6.8, volley], [8.8, () => TK.slice(0, 2).forEach(q => q.X < W && fire(q))], [14.4, volley], [16, () => big().forEach(q => fire(q))], [17, () => rockets(small ? 4 : 8)], [18.6, () => TK.slice(0, 3).forEach(q => q.X < W && fire(q))], [20, t => formation(s, { at: t, T: 6.4, dir: -1, y0: .26, y1: .14, planes: VT(small ? 3 : 5) })], [20.6, volley], [22.6, () => big().forEach(q => fire(q))], [24, () => rockets(small ? 4 : 8)], [25.6, volley], [27.2, volley], [27.8, () => TK.forEach(q => q.X > 0 && q.X < W && fire(q))]], 31);
  };
})();
