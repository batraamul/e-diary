/* E-Diary — the drones of the drone show, in 3D (1.26.17.18). Every machine is made here by code: nothing is downloaded.
     tri · quad · hexa · hepta · octa   multicopters with 3, 4, 6, 7 and 8 rotors
     heli                               helicopter: main and tail rotor
     vtol · tilt                        hybrids: a quadplane, and a tilt-rotor whose nacelles turn
     fixed · wing                       fixed wing: a long-endurance twin-boom aircraft, and a flying wing
     mini                               a light drone of the swarm
   Model axes: x forward, y left, z up. ED.celebrate.air: .ready() · .begin(view) · .draw(name, matrix, state) · .end()
   Drawn with WebGL on a canvas of its own, which js/drones.js puts into the show. No WebGL: .ready() is false and the show
   uses pictures of the same machines (icons/drones.webp). */
(function () {
  'use strict';
  const C = window.ED.celebrate, A = (C.air = {});
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, sqrt = Math.sqrt;

  /* ---------------- matrices (column by column) and vectors ---------------- */
  const M = (A.M = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul: (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    t: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
    s: (x, y, z) => [x, 0, 0, 0, 0, y == null ? x : y, 0, 0, 0, 0, z == null ? x : z, 0, 0, 0, 0, 1],
    rx: a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    ry: a => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    rz: a => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    pt: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
    dir: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]],
    all: (...l) => l.reduce(M.mul),
  });
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => sqrt(dot(a, a)), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  Object.assign(A, { cross, unit, dot });

  /* ---------------- paints ---------------- */
  const lin = h => { const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return [f(n >> 16), f((n >> 8) & 255), f(n & 255)]; };
  const mat = (h, ro, me, o) => Object.assign({ c: lin(h), ro, me: me || 0, em: 0, ac: 0 }, o);
  const WHITE = mat('#e8ecf1', .3), PEARL = mat('#cfd6de', .3), GREY = mat('#7d8791', .42), GUN = mat('#434b55', .36, .35), DARK = mat('#1b2026', .42), CARBON = mat('#23282e', .27, .15), BLACK = mat('#0c0e11', .34), RUBBER = mat('#15171a', .8),
    STEEL = mat('#c6ccd3', .24, 1), COPPER = mat('#c87a42', .34, 1), LENS = mat('#070b14', .05, .2), ACC = mat('#ffffff', .32, 0, { ac: 1 }), GLOW = mat('#ffffff', .5, 0, { ac: 1, em: 2.6 }), LAMP = mat('#fff4d8', .5, 0, { em: 5 }), KRAFT = mat('#b98a5a', .75);

  /* ---------------- shapes. Every surface is a grid f(u, v); its outside is where v × u points ---------------- */
  const shape = () => {
    const g = { p: [], n: [], c: [], k: [], i: [], m: M.id() };
    const det = m => m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]);
    const vert = (p, n, q) => { g.p.push(p[0], p[1], p[2]); g.n.push(n[0], n[1], n[2]); g.c.push(q.c[0], q.c[1], q.c[2]); g.k.push(q.ro, q.me, q.em, q.ac); return g.p.length / 3 - 1; };
    g.at = (m, f) => { const o = g.m; g.m = M.mul(o, m); f(); g.m = o; return g; };
    /* m.paint(point, u, v) → another paint, or nothing: chosen cell by cell, so a stripe has a clean edge on a smooth surface */
    g.surf = (nu, nv, f, m, o) => {
      o = o || {}; const W = nv + 1, P = [], N = [], F = [], fl = !!o.fl !== det(g.m) < 0;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(M.pt(g.m, f(i / nu, j / nv))); N.push([0, 0, 0]); }
      const ad = (a, v) => { a[0] += v[0]; a[1] += v[1]; a[2] += v[2]; };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a = i * W + j, B = a + 1, c = a + W + 1, d = a + W, n1 = cross(sub(P[B], P[a]), sub(P[c], P[a])), n2 = cross(sub(P[c], P[a]), sub(P[d], P[a])); ad(N[a], n1); ad(N[B], n1); ad(N[c], n1); ad(N[a], n2); ad(N[c], n2); ad(N[d], n2);
        const q = m.paint ? m.paint([0, 1, 2].map(k => (P[a][k] + P[B][k] + P[c][k] + P[d][k]) / 4), (i + .5) / nu, (j + .5) / nv) || m : m; if (len(n1) > 1e-10) F.push([q, a, B, c]); if (len(n2) > 1e-10) F.push([q, a, c, d]);
      }
      const join = l => { const s = [0, 0, 0]; l.forEach(k => ad(s, N[k])); l.forEach(k => { N[k] = s.slice(); }); };
      if (o.cv) for (let i = 0; i <= nu; i++) join([i * W, i * W + nv]); if (o.cu) for (let j = 0; j <= nv; j++) join([j, nu * W + j]);
      [0, nu].forEach(i => { const l = Array.from({ length: W }, (_, j) => i * W + j); if (l.every(k => len(sub(P[k], P[l[0]])) < 1e-6)) join(l); });      // a pole
      const made = new Map(), at = (q, k) => { let t = made.get(q); if (!t) made.set(q, t = {}); if (t[k] == null) { const n = unit(N[k]); t[k] = vert(P[k], fl ? [-n[0], -n[1], -n[2]] : n, q); } return t[k]; };
      F.forEach(([q, a, B, c]) => { const x = at(q, a), y = at(q, B), z = at(q, c); fl ? g.i.push(x, z, y) : g.i.push(x, y, z); }); return g;
    };
    /* turned on the z axis: [radius, height] from the middle of the bottom, outward, up, to the middle of the top; sharp corners stay sharp */
    g.lathe = (pr, seg, m, sq) => {
      let run = [pr[0]]; const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), done = () => { const q = run, n = q.length - 1; if (n > 0) g.surf(n, seg, (u, v) => { const k = Math.round(u * n), a = v * TAU, r = q[k][0] * (sq ? sq(a) : 1); return [r * cos(a), r * sin(a), q[k][1]]; }, m, { cv: 1 }); };
      for (let i = 1; i < pr.length; i++) { run.push(pr[i]); if (i < pr.length - 1) { let d = abs(ang(pr[i - 1], pr[i]) - ang(pr[i], pr[i + 1])); if (d > PI) d = TAU - d; if (d > .62) { done(); run = [pr[i]]; } } }
      done(); return g;
    };
    g.ball = (r, seg, m) => { const q = Array.isArray(r) ? r : [r, r, r]; return g.surf(max(4, seg >> 1), seg, (u, v) => { const a = (u - .5) * PI, b = v * TAU; return [q[0] * cos(a) * cos(b), q[1] * cos(a) * sin(b), q[2] * sin(a)]; }, m, { cv: 1 }); };
    /* a pipe along points; r: a number, or one for each point; fl: how flat it is (height ÷ width); sm: points between, on a smooth curve */
    g.tube = (P, r, seg, m, o) => {
      o = o || {}; let Q = P, R = Array.isArray(r) ? r : P.map(() => r); if (o.sm) { const q = smooth(P.map((p, i) => p.concat(R[i])), o.sm); Q = q.map(p => p.slice(0, 3)); R = q.map(p => p[3]); }
      const n = Q.length - 1, F = []; let up = o.up || [0, 0, 1];
      for (let i = 0; i <= n; i++) { const t = unit(sub(Q[min(n, i + 1)], Q[max(0, i - 1)])); if (abs(dot(t, up)) > .96) up = abs(t[0]) < .8 ? [1, 0, 0] : [0, 1, 0]; const b = unit(cross(t, up)), a = cross(b, t); up = a; F.push([a, b]); }
      const ring = (i, a, k) => { const w = R[i] * k, x = w * cos(a) * (o.fl || 1), y = w * sin(a), f = F[i], q = Q[i]; return [q[0] + f[0][0] * x - f[1][0] * y, q[1] + f[0][1] * x - f[1][1] * y, q[2] + f[0][2] * x - f[1][2] * y]; };
      g.surf(n, seg, (u, v) => ring(Math.round(u * n), v * TAU, 1), m, { cv: 1 });
      if (!o.open) { g.surf(1, seg, (u, v) => ring(0, v * TAU, u), m, { cv: 1 }); g.surf(1, seg, (u, v) => ring(n, v * TAU, 1 - u), m, { cv: 1 }); } return g;
    };
    /* a body along x: [x, half width, height above, height below, middle z, squareness] from the tail to the nose */
    g.loft = (S, seg, m, sub2) => { const q = smooth(S, sub2 || 3), n = q.length - 1; return g.surf(n, seg, (u, v) => { const s = q[Math.round(u * n)], a = v * TAU, c = cos(a), d = sin(a), e = 2 / (s[5] || 2.3), y = s[1] * Math.sign(c) * Math.pow(abs(c), e), z = (d > 0 ? s[2] : s[3]) * Math.sign(d) * Math.pow(abs(d), e); return [s[0], y, s[4] + z]; }, m, { cv: 1 }); };
    /* a wing: [x, y, z of the leading edge, chord, thickness, twist] from the root to the tip; up: which way its upper side looks */
    g.wing = (S, m, o) => {
      o = o || {}; const up = o.up || [0, 0, 1], q = o.sm ? smooth(S, o.sm) : S.slice(), z = q[q.length - 1], y = q[q.length - 2], ds = unit(sub(z, y)), n0 = o.n || 18;
      q.push([z[0] - z[3] * .06, z[1] + ds[1] * z[3] * .05, z[2] + ds[2] * z[3] * .05, z[3] * .86, z[4] * .62, z[5] || 0], [z[0] - z[3] * .2, z[1] + ds[1] * z[3] * .08, z[2] + ds[2] * z[3] * .08, z[3] * .55, z[4] * .06, z[5] || 0]);
      const n = q.length - 1, foil = q.map((s, i) => { const t = unit(sub(q[min(n, i + 1)], q[max(0, i - 1)])); let N = unit(cross([1, 0, 0], t)); const f = dot(N, up) < 0; if (f) N = N.map(v => -v); return { N, f }; }), fl = foil[0].f;
      return g.surf(n, n0, (u, v) => { const s = q[Math.round(u * n)], N = foil[Math.round(u * n)].N, a = v * TAU, x = .5 * (1 + cos(a)), th = 5 * s[4] * (.2969 * sqrt(x) - .126 * x - .3516 * x * x + .2843 * x * x * x - .1036 * x * x * x * x), h = (a < PI ? th : -th) + (o.cam || 0) * sin(PI * x), w = s[5] || 0, X = -x * s[3] * cos(w) + h * s[3] * sin(w), Z = h * s[3] * cos(w) + (x - .3) * s[3] * sin(w) * -1; return [s[0] + X, s[1] + N[1] * Z, s[2] + N[2] * Z]; }, m, { cv: 1, fl });
    };
    /* a box with rounded edges */
    g.box = (sx, sy, sz, b, m) => {
      const S = [sx / 2, sy / 2, sz / 2]; b = min(b, S[0], S[1], S[2]); const fl = det(g.m) < 0;
      for (let ax = 0; ax < 3; ax++) for (const d of [1, -1]) {
        const a1 = (ax + 1) % 3, a2 = (ax + 2) % 3, l = a => [-S[a], -S[a] + b, S[a] - b, S[a]], q = g.p.length / 3, P = [];
        l(a1).forEach(u => l(a2).forEach(v => { const p = []; p[ax] = d * S[ax]; p[a1] = u; p[a2] = v; const i = p.map((x, k) => max(-(S[k] - b), min(S[k] - b, x))), e = unit(sub(p, i)), w = M.pt(g.m, [i[0] + e[0] * b, i[1] + e[1] * b, i[2] + e[2] * b]); vert(w, unit(M.dir(g.m, e)), m); P.push(w); }));
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = q + i * 4 + j, t = [a, a + 4, a + 5, a, a + 5, a + 1]; if (d > 0 === fl) t.reverse(); g.i.push(...t); }
      }
      return g;
    };
    return g;
  };
  /* points between points, on a smooth curve (each number of a row by itself) */
  const smooth = (P, k) => { const o = [], n = P.length - 1; for (let i = 0; i < n; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(n, i + 2)]; for (let j = 0; j < k; j++) { const t = j / k; o.push(b.map((_, q) => { const m0 = (c[q] - a[q]) / 2, m1 = (d[q] - b[q]) / 2, w = t * t * t, v = t * t; return (2 * w - 3 * v + 1) * b[q] + (w - 2 * v + t) * m0 + (-2 * w + 3 * v) * c[q] + (w - v) * m1; })); } } o.push(P[n]); return o; };
  A.lin = lin; A.shape = shape; A.mat = mat; A.smooth = smooth;
  A.paints = { WHITE, PEARL, GREY, GUN, DARK, CARBON, BLACK, RUBBER, STEEL, COPPER, LENS, ACC, GLOW, LAMP, KRAFT };

  /* ---------------- parts that many of them share ---------------- */
  const up = v => sin(v * TAU), coat = (base, f) => Object.assign({}, base, { paint: f });
  const motor = (g, r, z) => g.at(M.t(0, 0, z), () => {
    g.lathe([[0, -.62 * r], [.74 * r, -.62 * r], [.84 * r, -.5 * r], [.84 * r, -.06 * r]], 16, DARK); g.lathe([[.8 * r, -.06 * r], [.8 * r, .06 * r]], 16, COPPER);
    g.lathe([[.86 * r, .05 * r], [r, .07 * r], [r, .62 * r], [.9 * r, .78 * r], [.34 * r, .84 * r], [.22 * r, 1.1 * r], [0, 1.16 * r]], 20, GUN); g.lathe([[1.012 * r, .26 * r], [1.03 * r, .28 * r], [1.03 * r, .42 * r], [1.012 * r, .44 * r]], 20, ACC);
  });
  const turret = (g, r) => { g.lathe([[r * .78, .5 * r], [r * .86, .7 * r], [r * .86, 1.15 * r]], 18, GUN); g.ball(r, 20, DARK); g.at(M.ry(PI / 2 + .22), () => { g.lathe([[r * .44, r * .82], [r * .46, r * 1.02], [r * .38, r * 1.05], [r * .36, r * .98], [0, r * .97]], 16, LENS); g.at(M.t(-.5 * r, .34 * r, 0), () => g.lathe([[r * .17, r * .7], [r * .18, r * .98], [0, r * .99]], 12, LENS)); }); };
  const NAV = { r: '255,60,50', g: '60,255,120', w: '255,255,255' };

  /* ---------------- the machines. Each gives { g, rot: rotors, led: lights, node: what turns } ---------------- */
  const RAD = { 3: .62, 4: .56, 6: .455, 7: .4, 8: .355 };
  const multi = (n, o) => {
    const g = shape(), R = 1, rot = [], led = [], pol = a => 1 - .075 * cos(n * a), z = .013;
    g.lathe([[0, -.034], [.268, -.034], [.276, -.027], [.268, -.02], [0, -.02]], n * 6, CARBON, pol); g.lathe([[0, .044], [.26, .044], [.268, .051], [.26, .058], [0, .058]], n * 6, CARBON, pol); g.lathe([[.17, -.02], [.17, .044]], 24, DARK);
    for (let i = 0; i < n; i++) {
      const a = (i + .5) * TAU / n, dz = o.dih || .045, zm = z + dz;
      g.at(M.rz(a), () => {
        g.tube([[.16, 0, z], [R - .02, 0, zm]], .0225, 12, CARBON); g.at(M.t(.232, 0, z), () => g.box(.115, .072, .066, .012, DARK)); g.tube([[.385, 0, z + dz * .28], [.445, 0, z + dz * .34]], .0275, 14, ACC); g.tube([[.46, 0, z + dz * .36], [.468, 0, z + dz * .37]], .0275, 14, STEEL);
        g.at(M.t(R, 0, zm), () => { g.at(M.t(-.012, 0, 0), () => g.box(.135, .092, .05, .014, DARK)); motor(g, .066, .066); g.ball([.034, .034, .03].map(v => v), 12, DARK); g.at(M.t(0, 0, -.026), () => g.ball([.026, .026, .017], 12, GLOW)); });
      });
      const x = cos(a) * R, y = sin(a) * R; rot.push({ p: [x, y, zm + .152], r: RAD[n], n: 2, d: i % 2 ? 1 : -1 }); led.push({ p: [x, y, zm - .05], c: abs(y) < .1 ? NAV.w : y > 0 ? NAV.r : NAV.g, k: 'nav' });
    }
    if (o.dome) { g.lathe([[.236, .058], [.238, .08], [.214, .128], [.166, .162], [.096, .182], [0, .188]], 36, o.dome); g.lathe([[.239, .06], [.2445, .064], [.2445, .073], [.239, .077]], 36, GLOW); }
    if (o.gps !== 0) { g.tube([[-.13, 0, .14], [-.13, 0, .335]], .008, 8, STEEL); g.at(M.t(-.13, 0, .335), () => g.lathe([[0, 0], [.056, 0], [.06, .01], [.056, .026], [.03, .036], [0, .038]], 20, o.puck || WHITE)); }
    [-1, 1].forEach(q => g.tube([[-.2, q * .09, .06], [-.27, q * .17, .27]], .0055, 6, BLACK));
    if (o.gear) [-1, 1].forEach(q => { g.at(M.t(0, q * .15, -.04), () => g.box(.1, .07, .05, .012, DARK)); g.tube([[0, q * .15, -.05], [0, q * o.gear[0], -o.gear[1]]], .0165, 10, CARBON); const y = q * o.gear[0], h = -o.gear[1]; g.tube([[-.36, y, h], [.36, y, h]], .0165, 10, CARBON); [-1, 1].forEach(e => g.tube([[e * .27, y, h], [e * .38, y, h]], .0245, 10, RUBBER)); });
    if (o.load) o.load(g, led); return { g, rot, led, size: 2 * (R + RAD[n]) };
  };
  const MODELS = {
    tri: () => multi(3, { dome: null, gps: 0, dih: .02, load: g => {      // a small racer
      g.loft([[-.3, .02, .02, .02, .1], [-.27, .09, .055, .045, .1], [-.05, .12, .085, .045, .1], [.16, .1, .075, .045, .1], [.27, .062, .045, .04, .095], [.31, .02, .015, .015, .09]], 26, coat(WHITE, (p, u, v) => up(v) > .95 ? ACC : up(v) < -.1 ? DARK : null));
      g.at(M.all(M.t(.27, 0, .09), M.ry(-.35)), () => { g.box(.07, .075, .07, .018, BLACK); g.at(M.all(M.t(.034, 0, 0), M.ry(PI / 2)), () => g.lathe([[.026, 0], [.026, .022], [.019, .026], [0, .02]], 16, LENS)); }); g.tube([[-.25, 0, .12], [-.36, 0, .24]], .007, 6, BLACK); g.at(M.t(-.366, 0, .25), () => g.ball([.02, .02, .026], 12, ACC));
    } }),
    quad() {                                                            // the camera drone: a shaped body, folding arms
      const g = shape(), rot = [], led = [], two = coat(WHITE, (p, u, v) => up(v) < -.32 ? GREY : up(v) < -.12 && p[0] > -.42 && p[0] < .36 ? ACC : null);
      g.loft([[-.5, .03, .02, .02, .012, 2.6], [-.475, .098, .05, .045, .012, 3], [-.38, .148, .082, .066, .012, 3], [-.12, .172, .108, .078, .012, 2.9], [.14, .162, .106, .074, .012, 2.8], [.31, .132, .082, .06, .012, 2.7], [.41, .09, .05, .046, .012, 2.5], [.45, .03, .018, .018, .012, 2.2]], 34, two, 4);
      g.loft([[-.4, .06, .02, .02, .1, 3], [-.37, .1, .034, .03, .1, 3.4], [-.06, .108, .038, .03, .108, 3.4], [-.02, .07, .02, .02, .1, 3]], 26, GUN);      // the battery
      for (let i = 0; i < 4; i++) g.at(M.t(-.345 + i * .034, -.052, .135), () => g.box(.018, .009, .006, .002, GLOW));
      [-1, 1].forEach(q => {
        [[[.2, .13, .035], [.36, .33, .06], [.63, .69, .085], 1], [[-.24, .14, .015], [-.36, .32, .03], [-.6, .68, .05], 0]].forEach(([a, b, c, fr]) => {
          const P = [a, b, c].map(p => [p[0], p[1] * q, p[2]]); g.tube(P, [.05, .036, .03], 14, WHITE, { sm: 5, fl: .72 }); g.at(M.t(P[0][0], P[0][1], P[0][2]), () => g.lathe([[0, -.05], [.058, -.05], [.064, -.04], [.064, .045], [.056, .055], [0, .057]], 20, GREY));
          g.at(M.t(c[0], c[1] * q, c[2]), () => { g.lathe([[0, -.05], [.04, -.05], [.056, -.03], [.058, .03], [.05, .042]], 18, WHITE); motor(g, .058, .072); if (fr) g.tube([[0, 0, -.04], [.012, 0, -.21]], [.021, .013], 10, WHITE); g.at(M.t(0, 0, fr ? -.215 : -.055), () => g.ball([.02, .02, .014], 10, GLOW)); });
          rot.push({ p: [c[0], c[1] * q, c[2] + .148], r: .53, n: 2, d: q * (fr ? 1 : -1) }); led.push({ p: [c[0], c[1] * q, c[2] - .07], c: q > 0 ? NAV.r : NAV.g, k: 'nav' });
        });
        g.at(M.all(M.t(.443, q * .052, .03), M.ry(PI / 2 - .1)), () => g.lathe([[.017, -.01], [.019, .004], [.013, .007], [0, .004]], 14, LENS)); g.at(M.t(.415, q * .1, .002), () => g.box(.03, .012, .012, .004, LAMP)); g.at(M.t(-.482, q * .06, .02), () => g.box(.014, .05, .014, .004, GLOW));
      });
      g.at(M.t(.33, 0, -.07), () => { g.box(.12, .1, .028, .01, GUN); g.tube([[-.01, .062, -.01], [-.02, .068, -.07], [0, .058, -.085]], .012, 8, GUN, { sm: 3 }); g.at(M.all(M.t(.012, 0, -.082), M.ry(.12)), () => { g.box(.094, .1, .088, .024, DARK); g.at(M.all(M.t(.046, 0, 0), M.ry(PI / 2)), () => g.lathe([[.036, 0], [.037, .026], [.03, .032], [.027, .024], [0, .02]], 20, LENS)); }); });
      led.push({ p: [.44, 0, .02], c: '255,244,220', k: 'lamp' }); return { g, rot, led, size: 2.3 };
    },
    hexa: () => multi(6, { dome: WHITE, gear: [.36, .5], load: g => {      // brings a present
      g.at(M.t(0, 0, -.215), () => { g.box(.33, .27, .22, .016, KRAFT); g.box(.052, .276, .226, .004, ACC); g.box(.336, .052, .226, .004, ACC); }); [-1, 1].forEach(q => g.tube([[q * .1, 0, -.03], [q * .1, 0, -.11]], .012, 8, STEEL));
      [-1, 1].forEach(q => g.at(M.all(M.t(q * .04, 0, -.1), M.ry(q * .5)), () => g.tube([[0, 0, 0], [.03 * q, .035, .012], [.085 * q, 0, .02], [.03 * q, -.035, .012], [0, 0, 0]], .009, 8, ACC, { sm: 4 })));
    } }),
    hepta: () => multi(7, { dome: mat('#24496b', .24), puck: PEARL, gear: [.38, .46], load: (g, led) => {      // carries a searchlight
      g.at(M.t(0, 0, -.075), () => { g.lathe([[0, -.115], [.075, -.115], [.088, -.1], [.088, .0], [.07, .03], [0, .032]], 26, GUN); g.at(M.t(0, 0, -.118), () => g.lathe([[0, -.004], [.066, -.004], [.066, .002]], 24, LAMP)); }); for (let i = 0; i < 8; i++) g.at(M.all(M.rz(i * TAU / 8), M.t(.09, 0, -.12)), () => g.box(.006, .03, .075, .002, STEEL));
      led.push({ p: [0, 0, -.21], c: '255,246,224', k: 'beam' });
    } }),
    octa: () => multi(8, { dome: BLACK, puck: ACC, gear: [.44, .3], load: g => {      // the cinema camera
      g.at(M.t(.02, 0, -.06), () => { g.lathe([[0, -.03], [.09, -.03], [.1, -.02], [.1, .02], [0, .026]], 22, GUN); g.tube([[0, 0, -.02], [-.12, 0, -.07], [-.15, 0, -.2], [-.13, 0, -.25]], .017, 10, STEEL, { sm: 4 }); g.tube([[-.13, 0, -.25], [-.12, .13, -.25], [0, .165, -.25]], .017, 10, STEEL, { sm: 4 });
        g.at(M.all(M.t(.01, 0, -.25), M.ry(.08)), () => { g.box(.2, .14, .15, .02, DARK); g.box(.16, .144, .03, .006, ACC); g.at(M.all(M.t(.1, 0, .005), M.ry(PI / 2)), () => { g.lathe([[.058, 0], [.058, .06], [.066, .066], [.066, .15], [.058, .156], [.05, .14], [0, .125]], 26, BLACK); g.lathe([[.0665, .085], [.0685, .088], [.0685, .1], [.0665, .103]], 26, ACC); }); g.at(M.t(0, .165, 0), () => g.at(M.rx(PI / 2), () => g.lathe([[0, -.02], [.034, -.02], [.034, .02], [0, .02]], 18, GUN))); }); });
    } }),
    heli() {
      const g = shape(), rot = [], led = [], body = coat(WHITE, (p, u, v) => p[0] > .69 ? DARK : up(v) < -.42 && p[0] > -.55 ? GREY : up(v) < -.12 && p[0] > -1.02 && p[0] < .69 ? ACC : null);
      g.loft([[-1.36, .012, .014, .014, .13], [-1.32, .028, .032, .032, .13], [-1, .038, .044, .044, .115], [-.66, .056, .066, .06, .095], [-.5, .088, .11, .1, .07], [-.34, .15, .175, .165, .03], [-.12, .2, .225, .215, .005], [.14, .218, .235, .225, 0, 2.4], [.4, .19, .2, .2, -.01, 2.4], [.6, .135, .135, .15, -.03], [.72, .072, .07, .085, -.05], [.765, .016, .016, .018, -.055]], 32, body, 5);
      g.loft([[-.46, .02, .02, .02, .2], [-.4, .07, .055, .05, .2], [-.18, .098, .1, .08, .2], [.06, .1, .11, .08, .2], [.2, .074, .072, .06, .195], [.28, .02, .015, .015, .19]], 24, WHITE); [-1, 1].forEach(q => { g.at(M.t(.12, q * .094, .235), () => g.box(.12, .02, .07, .008, BLACK)); g.tube([[-.2, q * .08, .23], [-.33, q * .125, .25]], [.03, .034], 12, STEEL); });
      g.lathe([[.05, .27], [.044, .32], [.028, .34], [.028, .5]], 16, GUN); g.at(M.t(0, 0, .5), () => { g.lathe([[0, -.03], [.05, -.03], [.056, -.02], [.056, .02], [.03, .036], [0, .04]], 18, STEEL); g.tube([[-.17, 0, 0], [.17, 0, 0]], .021, 10, GUN); }); for (let i = 0; i < 3; i++) g.at(M.rz(i * TAU / 3 + .4), () => g.tube([[.045, 0, .36], [.05, 0, .48]], .007, 6, STEEL));
      rot.push({ p: [0, 0, .53], r: 1.28, n: 2, d: 1, heli: 1 });
      g.wing([[-1.2, 0, .14, .16, .12], [-1.31, 0, .3, .13, .12], [-1.4, 0, .44, .1, .11]], WHITE, { up: [0, 1, 0] }); g.wing([[-1.22, 0, .1, .13, .12], [-1.3, 0, -.03, .09, .1]], WHITE, { up: [0, 1, 0] }); [-1, 1].forEach(q => g.wing([[-.9, 0, .11, .14, .12], [-.95, q * .3, .11, .1, .1]], WHITE)); [-1, 1].forEach(q => g.wing([[-.92, q * .3, .03, .12, .1], [-.95, q * .3, .2, .1, .1]], ACC, { up: [0, q, 0] }));
      g.at(M.t(-1.33, .05, .2), () => g.at(M.rx(-PI / 2), () => g.lathe([[0, -.03], [.03, -.03], [.03, .02], [0, .024]], 14, STEEL))); rot.push({ p: [-1.33, .085, .2], m: M.rx(-PI / 2), r: .21, n: 2, d: -1, fast: 1 });
      [-1, 1].forEach(q => { g.tube([[-.42, q * .31, -.42], [.3, q * .31, -.42], [.46, q * .31, -.4], [.54, q * .31, -.34]], .018, 10, GUN, { sm: 4 }); [-.24, .22].forEach(x => g.tube([[x, q * .1, -.2], [x, q * .24, -.27], [x, q * .31, -.415]], .015, 10, GUN, { sm: 4 })); }); g.at(M.t(.5, 0, -.225), () => turret(g, .078));
      led.push({ p: [-.95, .31, .11], c: NAV.r, k: 'nav' }, { p: [-.95, -.31, .11], c: NAV.g, k: 'nav' }, { p: [-1.45, 0, .46], c: NAV.w, k: 'strobe' }, { p: [.6, 0, -.17], c: '255,246,224', k: 'lamp' }); return { g, rot, led, size: 2.7 };
    },
    fixed() {                                                           // long endurance: long wings, two booms, the engine pushes
      const g = shape(), rot = [], led = [], b = .42;
      g.loft([[-.66, .05, .05, .05, .01], [-.6, .075, .078, .075, .01], [-.42, .09, .094, .088, .005], [-.1, .096, .1, .096, 0], [.22, .1, .108, .1, .004], [.48, .112, .138, .108, .014], [.68, .108, .134, .1, .014], [.81, .078, .094, .076, .002], [.88, .034, .04, .036, -.008], [.895, .008, .01, .01, -.01]], 30, coat(PEARL, (p, u, v) => p[0] > .84 ? DARK : up(v) < -.42 ? GREY : up(v) < -.12 && p[0] > -.5 && p[0] < .7 ? ACC : null), 5);
      g.loft([[-.56, .02, .01, .01, .1], [-.5, .045, .045, .03, .1], [-.32, .05, .06, .03, .1], [-.2, .036, .034, .02, .1], [-.165, .03, .028, .018, .1]], 18, PEARL); g.at(M.all(M.t(-.162, 0, .102), M.ry(PI / 2)), () => g.lathe([[.026, -.02], [.028, .006], [.022, .01], [.02, -.01], [0, -.012]], 16, BLACK));      // the air intake
      [-1, 1].forEach(q => {
        g.wing([[.2, 0, .07, .3, .13], [.187, q * b, .078, .285, .13], [.15, q * .95, .1, .22, .12], [.105, q * 1.5, .135, .15, .11], [.09, q * 1.61, .15, .135, .1], [.05, q * 1.69, .2, .11, .1], [.005, q * 1.715, .29, .08, .09]], coat(PEARL, p => abs(p[1]) > 1.62 ? ACC : null), { sm: 3, cam: .025 });
        g.at(M.t(0, q * b, .045), () => g.loft([[-1.22, .012, .012, .012, 0], [-1.18, .024, .026, .024, 0], [-.7, .028, .03, .028, 0], [-.1, .034, .042, .034, 0], [.17, .034, .042, .034, 0], [.27, .01, .01, .01, 0]], 14, PEARL, 3));
        g.wing([[-.96, q * b, .05, .24, .11], [-1.06, q * b, .24, .19, .11], [-1.15, q * b, .4, .14, .1]], coat(PEARL, p => p[2] > .33 ? ACC : null), { up: [0, 1, 0] }); g.wing([[-1.08, q * b, .055, .13, .1], [-1.12, q * b, -.06, .09, .1]], PEARL, { up: [0, 1, 0] });
        led.push({ p: [.02, q * 1.72, .26], c: q > 0 ? NAV.r : NAV.g, k: 'nav' });
      });
      g.wing([[-1.085, -b, .335, .16, .1], [-1.085, 0, .335, .16, .1], [-1.085, b, .335, .16, .1]], PEARL, { n: 14 }); g.tube([[.14, 1.02, .1], [.3, 1.02, .1]], .006, 6, STEEL); g.at(M.t(.05, 0, -.1), () => g.box(.09, .008, .05, .003, DARK));      // the gear is up in flight
      g.at(M.t(.5, 0, -.165), () => turret(g, .068)); g.tube([[.3, 0, .1], [.27, 0, .2]], [.012, .006], 6, WHITE); g.at(M.all(M.t(-.66, 0, .01), M.ry(-PI / 2)), () => { g.lathe([[.052, 0], [.05, .02], [.034, .07], [.012, .1], [0, .104]], 18, ACC); });
      rot.push({ p: [-.705, 0, .01], m: M.ry(-PI / 2), r: .3, n: 3, d: 1, fast: 1 }); led.push({ p: [-1.22, b, .43], c: NAV.w, k: 'strobe' }, { p: [-1.22, -b, .43], c: NAV.w, k: 'strobe' }, { p: [.88, 0, -.02], c: '255,246,224', k: 'lamp' });
      return { g, rot, led, tips: [[.0, 1.72, .28], [.0, -1.72, .28]], size: 3.45 };
    },
    wing() {                                                            // the flying wing: body and wing are one
      const g = shape(), led = [], S = [[.52, 0, 0, 1, .15], [.44, .14, .002, .86, .135], [.3, .3, .008, .62, .105], [.1, .56, .018, .42, .095], [-.16, .9, .035, .28, .09], [-.215, .97, .042, .25, .09], [-.25, 1.0, .07, .22, .085], [-.32, 1.02, .19, .13, .08]];
      const top = coat(PEARL, (p, u, v) => abs(p[1]) > .985 ? ACC : abs(v - .5) < .045 && abs(p[1]) > .14 ? GLOW : v > .5 ? GREY : null);
      [-1, 1].forEach(q => g.wing(S.map(v => [v[0], v[1] * q, v[2], v[3], v[4]]), top, { sm: 4, n: 26, cam: .012 }));
      g.loft([[-.3, .03, .012, .01, .05], [-.2, .07, .045, .02, .05], [.05, .078, .062, .02, .052], [.2, .05, .034, .02, .05], [.28, .014, .01, .01, .045]], 20, PEARL); g.at(M.all(M.t(.29, 0, -.045), M.ry(.5)), () => g.ball([.045, .045, .04], 16, LENS));
      g.at(M.all(M.t(-.47, 0, .012), M.ry(-PI / 2)), () => { g.lathe([[.045, -.05], [.045, .0], [.034, .02], [.014, .06], [0, .064]], 16, DARK); }); [-1, 1].forEach(q => led.push({ p: [-.34, q * 1.02, .19], c: q > 0 ? NAV.r : NAV.g, k: 'nav' }));
      return { g, rot: [{ p: [-.495, 0, .012], m: M.ry(-PI / 2), r: .2, n: 2, d: 1, fast: 1 }], led, tips: [[-.42, 1.02, .16], [-.42, -1.02, .16]], size: 2.1 };
    },
    vtol() {                                                            // the hybrid: four rotors lift it, the wing and a pusher carry it
      const g = shape(), rot = [], led = [], b = .46;
      g.loft([[-.62, .042, .042, .04, .02], [-.55, .066, .068, .06, .018], [-.36, .09, .094, .086, .01], [-.05, .108, .118, .108, 0], [.24, .112, .124, .112, 0], [.46, .096, .104, .094, -.004], [.6, .062, .064, .06, -.014], [.665, .024, .024, .024, -.02], [.675, .006, .006, .006, -.02]], 28, coat(WHITE, (p, u, v) => p[0] > .625 ? DARK : up(v) < -.42 ? GREY : up(v) < -.12 && p[0] > -.52 ? ACC : null), 5);
      g.loft([[-.3, .03, .02, .01, .1], [-.2, .066, .03, .01, .108], [.1, .068, .034, .01, .112], [.2, .03, .014, .01, .11]], 18, GUN);
      [-1, 1].forEach(q => {
        g.wing([[.17, 0, .108, .29, .13], [.165, q * b, .112, .28, .125], [.13, q * .9, .128, .22, .115], [.085, q * 1.27, .148, .16, .105], [.065, q * 1.33, .165, .14, .1], [.02, q * 1.37, .24, .1, .1]], coat(WHITE, p => abs(p[1]) > 1.31 ? ACC : null), { sm: 3, cam: .025 });
        g.at(M.t(0, q * b, .1), () => { g.tube([[-.98, 0, 0], [.6, 0, 0]], .0235, 12, CARBON); g.at(M.t(.06, 0, 0), () => g.loft([[-.2, .012, .012, .012, 0], [-.14, .036, .04, .036, 0], [.08, .036, .04, .036, 0], [.15, .012, .012, .012, 0]], 14, WHITE)); [.58, -.52].forEach((x, i) => { g.at(M.t(x, 0, 0), () => { g.lathe([[0, -.034], [.034, -.034], [.042, -.022], [.042, .02], [.036, .03]], 16, DARK); motor(g, .05, .058); }); rot.push({ p: [x, q * b, .1 + .125], r: .33, n: 2, d: q * (i ? 1 : -1), lift: 1 }); }); g.at(M.t(.6, 0, 0), () => g.ball([.05, .0245, .0245], 12, ACC)); });
        g.wing([[-.82, q * b, .1, .16, .11], [-.87, q * b * .5, .27, .14, .11], [-.915, 0, .43, .12, .11]], WHITE, { up: [0, q, 1] }); g.tube([[.2, q * .07, -.09], [.22, q * .2, -.3]], [.015, .012], 8, CARBON); g.tube([[-.3, q * .06, -.07], [-.33, q * .2, -.3]], [.015, .012], 8, CARBON); g.tube([[-.4, q * .2, -.3], [.3, q * .2, -.3]], .013, 8, CARBON);
        led.push({ p: [.0, q * 1.375, .21], c: q > 0 ? NAV.r : NAV.g, k: 'nav' });
      });
      g.at(M.t(-.965, 0, .43), () => g.ball([.085, .019, .019], 12, ACC)); g.at(M.t(.38, 0, -.145), () => turret(g, .056)); g.tube([[.665, 0, -.02], [.78, 0, -.02]], .006, 6, STEEL);
      g.at(M.all(M.t(-.62, 0, .02), M.ry(-PI / 2)), () => g.lathe([[.043, -.01], [.042, .02], [.028, .06], [.01, .085], [0, .088]], 16, ACC)); rot.push({ p: [-.665, 0, .02], m: M.ry(-PI / 2), r: .25, n: 2, d: 1, fast: 1, push: 1 });
      led.push({ p: [-1.03, 0, .45], c: NAV.w, k: 'strobe' }, { p: [.6, 0, .02], c: '255,246,224', k: 'lamp' }); return { g, rot, led, tips: [[-.04, 1.37, .24], [-.04, -1.37, .24]], size: 2.75 };
    },
    tilt() {                                                            // the other hybrid: the rotors themselves turn from lifting to pulling
      const g = shape(), h = shape(), rot = [], led = [], y0 = .88;
      g.loft([[-1.02, .02, .02, .02, .07], [-.96, .05, .052, .05, .065], [-.6, .088, .096, .09, .035], [-.24, .118, .128, .124, 0], [.12, .124, .134, .13, 0], [.4, .112, .118, .12, -.006], [.58, .08, .082, .086, -.022], [.68, .036, .036, .038, -.034], [.7, .008, .008, .008, -.036]], 28, coat(PEARL, (p, u, v) => p[0] > .655 ? DARK : up(v) < -.42 ? GREY : up(v) < -.12 && p[0] > -.9 ? ACC : null), 5);
      [-1, 1].forEach(q => { g.wing([[.17, 0, .12, .3, .16], [.17, q * .5, .13, .29, .15], [.165, q * y0, .14, .27, .15]], PEARL, { cam: .02 }); g.wing([[-.76, 0, .1, .22, .11], [-.84, q * .4, .13, .16, .11]], PEARL); g.wing([[-.78, q * .4, .02, .22, .1], [-.84, q * .4, .16, .2, .1], [-.92, q * .4, .34, .14, .1]], coat(PEARL, p => p[2] > .27 ? ACC : null), { up: [0, 1, 0] }); g.at(M.t(.0, q * .13, -.1), () => g.loft([[-.3, .01, .01, .01, 0], [-.22, .05, .04, .045, 0], [.16, .05, .04, .045, 0], [.26, .01, .01, .01, 0]], 14, PEARL)); rot.push({ node: q, p: [.32, 0, 0], m: M.ry(PI / 2), r: .56, n: 3, d: q }); led.push({ node: q, p: [-.12, q * .06, 0], c: q > 0 ? NAV.r : NAV.g, k: 'nav' }); });
      h.loft([[-.24, .03, .03, .03, 0], [-.2, .056, .056, .056, 0], [-.02, .078, .082, .082, 0], [.16, .068, .07, .07, 0], [.23, .052, .052, .052, 0]], 20, coat(PEARL, p => p[0] < -.18 ? DARK : null)); h.at(M.all(M.t(.23, 0, 0), M.ry(PI / 2)), () => h.lathe([[.053, 0], [.05, .04], [.034, .1], [.012, .14], [0, .145]], 18, ACC));
      g.at(M.t(.44, 0, -.15), () => turret(g, .055)); g.loft([[-.2, .02, .012, .01, .125], [-.12, .062, .05, .02, .125], [.1, .07, .062, .02, .13], [.26, .05, .04, .02, .12], [.33, .015, .01, .01, .115]], 18, PEARL); led.push({ p: [-1.02, 0, .1], c: NAV.w, k: 'strobe' }, { p: [.66, 0, -.06], c: '255,246,224', k: 'lamp' });
      return { g, node: h, nodes: [[1, [.06, y0 + .02, .14]], [-1, [.06, -y0 - .02, .14]]], rot, led, size: 2.9 };
    },
    mini() {                                                            // one light of the swarm
      const g = shape(), rot = []; g.loft([[-.3, .03, .02, .02, 0, 3], [-.26, .15, .07, .05, 0, 3], [0, .19, .1, .06, 0, 2.8], [.26, .15, .07, .05, 0, 3], [.3, .03, .02, .02, 0, 3]], 22, WHITE, 3); g.at(M.t(0, 0, -.1), () => g.ball([.15, .15, .14], 22, Object.assign({}, GLOW, { em: 3.4 }))); g.lathe([[.155, -.075], [.17, -.07], [.17, -.045]], 24, DARK);
      for (let i = 0; i < 4; i++) { const a = (i + .5) * PI / 2, x = cos(a) * .52, y = sin(a) * .52; g.tube([[x * .3, y * .3, .02], [x, y, .04]], [.045, .032], 10, WHITE, { fl: .7 }); g.at(M.t(x, y, .04), () => { g.lathe([[0, -.04], [.04, -.04], [.05, -.02], [.05, .03]], 14, WHITE); motor(g, .045, .056); }); rot.push({ p: [x, y, .16], r: .32, n: 2, d: i % 2 ? 1 : -1 }); }
      return { g, rot, led: [], size: 1.7 };
    },
  };
  A.MODELS = MODELS;

  /* ---------------- the renderer ---------------- */
  const VS = 'attribute vec3 p,n,c;attribute vec4 k;uniform mat4 W,Q;varying vec3 vp,vn,vc;varying vec4 vk;void main(){vec4 w=W*vec4(p,1.);vp=w.xyz;vn=mat3(W[0].xyz,W[1].xyz,W[2].xyz)*n;vc=c;vk=k;gl_Position=Q*w;}';
  const FS = `precision highp float;varying vec3 vp,vn,vc;varying vec4 vk;uniform vec3 acc,L[4],K[4],sk,hz,gr,fc;uniform float fog,al,em,amb;
    vec3 env(vec3 d,float r){float w=.1+r*.8;vec3 c=mix(hz,sk,smoothstep(-w*.2,w+.3,d.y));return mix(gr,c,smoothstep(-w,w*.4,d.y));}
    void main(){vec3 n=normalize(vn),v=normalize(-vp),b=mix(vc,acc,vk.w);float ro=vk.x,me=vk.y,nv=max(dot(n,v),0.),a=max(ro*ro,.012),s=2./(a*a)-2.;
      vec3 f0=mix(vec3(.045),b,me),D=vec3(0.),S=vec3(0.);
      for(int i=0;i<4;i++){vec3 l=L[i],h=normalize(l+v);float nl=max(dot(n,l),0.);D+=K[i]*nl;S+=K[i]*nl*pow(max(dot(n,h),0.),min(s,900.))*(min(s,900.)+8.)*.04*(f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.));}
      vec3 F=f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.),c=b*(1.-me)*(D*.34+env(n,1.)*amb)+S*.5+env(reflect(-v,n),ro)*F*amb*1.6+b*vk.z*em;
      c=mix(c,fc,fog);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.)*al;}`;
  /* a turning rotor: the grey blur of its blades, their ghosts as the eye catches them, light on one side, and the bright ring its tips draw */
  const VR = 'attribute vec2 p;uniform mat4 W,Q;varying vec2 v;void main(){v=p;gl_Position=Q*W*vec4(p,0.,1.);}';
  const FR = `precision highp float;varying vec2 v;uniform float nb,ph,sp,al,la,lk,rg;uniform vec3 tint,tip;
    void main(){float r=length(v);if(r>1.)discard;float t=atan(v.y,v.x),e=smoothstep(.07,.15,r)*(1.-smoothstep(.97,1.,r)),cv=clamp(nb*.05/(r+.1),0.,.42),gh=pow(.5+.5*cos(nb*(t-ph)),30.),sh=pow(.5+.5*cos(t-la),4.)+.35*pow(.5+.5*cos(t-la+3.14159),6.);
      float a=e*(cv*.62+gh*.3)*sp*al,ring=exp(-pow((r-.963)/.013,2.))+.25*exp(-pow((r-.94)/.05,2.));gl_FragColor=vec4(tint*(.55+lk*sh)*a+tip*ring*rg*al*sp,a);}`;
  let gl = null, cvs = null, P1 = null, P2 = null, disc = null, dead = false, Q = null, view = null, V = null; const made = {}, blades = {};
  const prog = (vs, fs) => {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program: ' + gl.getProgramInfoLog(p));
    const o = { p, a: {}, u: {} }; for (let i = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i--;) { const n = gl.getActiveAttrib(p, i).name; o.a[n] = gl.getAttribLocation(p, n); } for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; o.u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return o;
  };
  const toCard = g => { const n = g.p.length / 3, f = new Float32Array(n * 13); for (let i = 0; i < n; i++) { f.set([g.p[i * 3], g.p[i * 3 + 1], g.p[i * 3 + 2], g.n[i * 3], g.n[i * 3 + 1], g.n[i * 3 + 2], g.c[i * 3], g.c[i * 3 + 1], g.c[i * 3 + 2], g.k[i * 4], g.k[i * 4 + 1], g.k[i * 4 + 2], g.k[i * 4 + 3]], i * 13); } const v = gl.createBuffer(), x = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, x); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i), gl.STATIC_DRAW); return { v, x, n: g.i.length, verts: n }; };
  const blade = (n, heli) => blades[n + (heli ? 'h' : '')] || (blades[n + (heli ? 'h' : '')] = (() => { const g = shape(), S = heli ? [[.02, .09, 0, .035, .16, .1], [.024, .17, 0, .05, .13, .12], [.024, .6, 0, .05, .11, .06], [.02, 1, 0, .045, .1, .02]] : [[.02, .05, 0, .06, .22, .5], [.045, .17, 0, .13, .13, .46], [.052, .34, 0, .15, .1, .32], [.042, .62, 0, .12, .09, .2], [.028, .88, 0, .085, .08, .14], [.014, .985, 0, .05, .08, .12]]; for (let i = 0; i < n; i++) g.at(M.rz(i * TAU / n), () => g.wing(S, heli ? GUN : CARBON, { sm: 2, n: 10 })); return toCard(g); })());
  A.build = n => made[n] || (made[n] = (() => { const m = MODELS[n](), buffer = gl ? toCard : () => null; return { rot: m.rot, led: m.led, tips: m.tips || [], nodes: m.nodes || [], size: m.size, body: buffer(m.g), node: m.node ? buffer(m.node) : null }; })());
  const lose = () => { gl = null; P1 = P2 = disc = null; [made, blades].forEach(o => Object.keys(o).forEach(k => delete o[k])); };
  /* true when it can draw; A.canvas is its canvas */
  A.ready = () => {
    if (dead) return false; if (gl && !gl.isContextLost()) return true;
    try {
      lose(); cvs = document.createElement('canvas'); cvs.className = 'air'; gl = cvs.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, depth: true, stencil: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no WebGL');
      cvs.addEventListener('webglcontextlost', ev => { ev.preventDefault(); lose(); }); P1 = prog(VS, FS); P2 = prog(VR, FR); const d = [0, 0]; for (let i = 0; i <= 72; i++) d.push(cos(i / 72 * TAU), sin(i / 72 * TAU)); disc = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, disc); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); A.canvas = cvs; return true;
    } catch (err) { dead = true; gl = null; console.info('[e-diary] drones without 3D:', err && err.message); return false; }
  };
  /* view: { w, h (pixels of the page), d (sharpness), fov (radians, up and down), pitch (how far the eye looks up) } */
  A.view = v => { view = v; const f = 1 / Math.tan(v.fov / 2), n = .1, r = 400; V = M.rx(-v.pitch); Q = M.mul([f * v.h / v.w, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], V); return A; };
  /* where a point of the world is on the page: [x, y, how far] */
  A.at = p => { const x = Q[0] * p[0] + Q[4] * p[1] + Q[8] * p[2] + Q[12], y = Q[1] * p[0] + Q[5] * p[1] + Q[9] * p[2] + Q[13], w = Q[3] * p[0] + Q[7] * p[1] + Q[11] * p[2] + Q[15]; return [(x / w * .5 + .5) * view.w, (.5 - y / w * .5) * view.h, w]; };
  /* the world point seen at x, y (−1…1, up is +) at a distance along the line of sight */
  A.from = (x, y, dist) => { const t = Math.tan(view.fov / 2), q = [x * t * view.w / view.h * dist, y * t * dist, -dist]; return M.dir(M.rx(view.pitch), q); };
  /* a machine at p, its nose along f, its top towards u */
  A.pose = (p, f, u, s) => { u = unit(u); const l = unit(cross(u, f)), x = cross(l, u); s = s || 1; return [x[0] * s, x[1] * s, x[2] * s, 0, l[0] * s, l[1] * s, l[2] * s, 0, u[0] * s, u[1] * s, u[2] * s, 0, p[0], p[1], p[2], 1]; };
  A.LIGHT = { L: [[-.45, .75, .55], [.8, .22, -.55], [-.75, .35, -.6], [.1, -1, .25]], K: [[1.9, 2.1, 2.5], [2.6, 1.25, .75], [.8, 1.3, 2.6], [.25, .35, .6]], sk: [.05, .075, .17], hz: [.3, .2, .24], gr: [.012, .018, .035], fc: [.02, .025, .06], amb: 1 };
  let light = A.LIGHT;
  A.begin = o => {
    if (!A.ready()) return false; const W = Math.round(view.w * view.d), H = Math.round(view.h * view.d); if (cvs.width !== W || cvs.height !== H) { cvs.width = W; cvs.height = H; } light = Object.assign({}, A.LIGHT, o);
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); later.length = 0; return true;
  };
  const later = [], N3 = a => [].concat(...a);
  const use1 = () => { const u = P1.u; gl.useProgram(P1.p); gl.uniformMatrix4fv(u.Q, false, Q); gl.uniform3fv(u.L, N3(light.L.map(unit))); gl.uniform3fv(u.K, N3(light.K)); ['sk', 'hz', 'gr', 'fc'].forEach(k => gl.uniform3fv(u[k], light[k])); gl.uniform1f(u.amb, light.amb); };
  const mesh = (b, W, st, al) => {
    const u = P1.u, a = P1.a; gl.uniformMatrix4fv(u.W, false, W); gl.uniform3fv(u.acc, st.acc || [.1, .6, 1]); gl.uniform1f(u.fog, st.fog || 0); gl.uniform1f(u.al, al); gl.uniform1f(u.em, st.em == null ? 1 : st.em);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.v); [['p', 3, 0], ['n', 3, 12], ['c', 3, 24], ['k', 4, 36]].forEach(([n, z, o]) => { gl.enableVertexAttribArray(a[n]); gl.vertexAttribPointer(a[n], z, gl.FLOAT, false, 52, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.x); gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
  };
  const nodeOf = (m, q, st) => { const n = m.nodes.find(x => x[0] === q); return M.mul(M.t(...n[1]), M.ry(-(st.tilt || 0) * PI / 2)); };
  /* st: { acc: colour (0…1 each), ang: how far the rotors have turned (lift: those that only lift), spin: 0…1 or (rotor, i) => 0…1, park: 1 = the lift rotors rest along their booms, tilt: 0…1, fog, em, ring } */
  A.draw = (name, W, st) => {
    if (!gl) return; const m = A.build(name); st = st || {}; use1(); gl.disable(gl.CULL_FACE); gl.enable(gl.CULL_FACE); mesh(m.body, W, st, 1); m.nodes.forEach(n => mesh(m.node, M.mul(W, nodeOf(m, n[0], st)), st, 1));
    m.rot.forEach((r, i) => { const sp = typeof st.spin === 'function' ? st.spin(r, i) : st.spin == null ? 1 : st.spin, pk = r.lift ? st.park || 0 : 0, an = ((r.lift && st.lift != null ? st.lift : (st.ang || 0) * (r.fast ? 1.35 : 1)) * r.d + i * .9) * (1 - pk) + pk * PI / 2; let R = M.mul(W, r.node ? nodeOf(m, r.node, st) : M.id()); R = M.all(R, M.t(...r.p), r.m || M.id()); later.push([R, r, sp, an, st, m]); });
  };
  A.end = () => {
    if (!gl) return; use1(); later.forEach(([R, r, sp, an, st]) => { const k = 1 - Math.min(1, Math.max(0, (sp - .18) / .4)); if (k > .02) { gl.disable(gl.CULL_FACE); mesh(blade(r.n, r.heli), M.all(R, M.rz(an), M.s(r.r)), st, k); gl.enable(gl.CULL_FACE); } });
    const a = P2.a, u = P2.u; gl.useProgram(P2.p); gl.uniformMatrix4fv(u.Q, false, Q); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER, disc); gl.enableVertexAttribArray(a.p); gl.vertexAttribPointer(a.p, 2, gl.FLOAT, false, 0, 0);
    later.map(l => [A.at([l[0][12], l[0][13], l[0][14]])[2], l]).sort((x, y) => y[0] - x[0]).forEach(([, [R, r, sp, an, st]]) => {
      if (sp < .05) return; const S = M.mul(R, M.s(r.r)), L0 = light.L[0], lx = dot(L0, [R[0], R[1], R[2]]), ly = dot(L0, [R[4], R[5], R[6]]), f = st.fog || 0; gl.uniformMatrix4fv(u.W, false, S); gl.uniform1f(u.nb, r.n); gl.uniform1f(u.ph, an); gl.uniform1f(u.sp, Math.min(1, sp * 1.1)); gl.uniform1f(u.al, 1 - f * .8); gl.uniform1f(u.la, Math.atan2(ly, lx)); gl.uniform1f(u.lk, .9); gl.uniform1f(u.rg, st.ring == null ? .55 : st.ring); gl.uniform3fv(u.tint, st.tint || [.5, .56, .66]); gl.uniform3fv(u.tip, st.tip || st.acc || [.4, .8, 1]); gl.drawArrays(gl.TRIANGLE_FAN, 0, 74);
    });
    gl.depthMask(true); gl.enable(gl.CULL_FACE);
  };
  /* the lights of a machine, in the world: [point, colour, kind] */
  A.lights = (name, W, st) => A.build(name).led.map(l => [M.pt(l.node ? M.mul(W, nodeOf(A.build(name), l.node, st || {})) : W, l.p), l.c, l.k]);
  A.tips = (name, W) => A.build(name).tips.map(p => M.pt(W, p));
})();
