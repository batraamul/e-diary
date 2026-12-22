/* E-Diary — Basant Panchami (1.26.17.17): a scene for js/celebrate.js, with the pictures of icons/basant.webp.
     1  the Basant mela at Gurdwara Nirmal Takht Baba Budha Sahib Ji, Dakoha, Jalandhar: Nishan Sahib, sangat in yellow, mustard
        in flower, the big wheel, stalls, and kites whose thread runs down to the hand that flies them
     2  a yellow curtain closes and Maa Saraswati's puja follows, step by step: the lamps are lit, incense, yellow flowers are
        offered, the first letters are written (vidyarambh), and the aarti with its bell
   Yellow flowers fall all through. The painting is Raja Ravi Varma's Saraswati (1896, public domain). */
(function () {
  'use strict';
  const C = window.ED.celebrate, K = C.kit, { TAU, R, pick, clamp, ease, spr, at, GOLD, WARM, WHITE, puff, spark, halo, haze, shower, day, clouds, whole, add, diyaAt, kitesOf, cv, DEVA } = K;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.random, min = Math.min, max = Math.max;
  const GURU = '"Nirmala UI","Noto Sans Gurmukhi","Noto Serif Gurmukhi","Gurmukhi MN",Raavi,sans-serif';
  const wide = (n, h) => { const s = at(n).a.s[n]; return h * s[2] / s[3]; }, pt = (n, k) => at(n).a.m[n][k];
  /* a picture h high standing with its foot at x, y */
  const stand = (x, n, h, X, Y, o) => { x.save(); x.translate(X, Y); if (o && o.sh) { x.save(); x.globalAlpha *= .3; x.fillStyle = '#20180a'; x.beginPath(); x.ellipse(h * .1, 0, wide(n, h) * o.sh, h * .035, 0, 0, TAU); x.fill(); x.restore(); } if (o && o.rot) x.rotate(o.rot); if (o && o.flip) x.scale(-1, 1); if (o && o.skew) x.transform(1, 0, o.skew, 1, 0, 0); x.translate(0, -h / 2); spr(x, n, h); x.restore(); };
  const KH = new Path2D('M336 0Q316 0 301 16Q286 31 286 54Q286 78 299 103Q312 128 312 154Q312 175 289 195Q278 184 266 168Q254 153 246 138Q237 122 237 111L238 106Q245 94 245 82Q245 69 236 58Q227 47 209 47Q192 47 184 58Q176 68 176 84Q176 106 202 142Q227 177 264 207Q243 215 223 215Q185 215 161 190Q137 166 135 128Q92 190 72 260Q51 331 51 409Q51 457 66 501Q81 545 106 579Q131 613 161 631Q138 591 128 550Q119 510 119 459Q119 401 143 354Q167 307 210 278Q254 249 312 245V299Q273 305 255 313Q260 321 264 327Q267 333 269 338Q225 358 198 400Q171 441 171 492Q171 549 206 594Q240 638 292 653Q288 673 281 681Q274 689 258 689V708Q279 708 299 725Q319 742 333 742Q347 742 370 725Q393 708 414 708V689Q398 689 391 681Q384 673 380 653Q433 638 467 594Q501 549 501 492Q501 441 474 400Q447 359 403 338L417 313Q401 305 360 299V245Q418 249 461 278Q504 307 528 354Q553 401 553 459Q553 510 544 550Q534 591 511 631Q541 612 566 578Q591 544 606 500Q621 457 621 409Q621 331 601 260Q581 190 537 128Q535 166 511 190Q487 215 449 215Q429 215 408 207Q445 178 470 142Q496 107 496 84Q496 68 488 58Q480 47 463 47Q445 47 436 58Q427 69 427 82Q427 93 431 101Q435 106 435 111Q435 122 426 138Q418 153 406 168Q394 184 383 195Q360 177 360 154Q360 128 373 103Q386 78 386 54Q386 32 372 16Q357 0 336 0ZM286 378Q306 436 306 511Q306 565 300 610Q261 598 238 566Q214 533 214 492Q214 455 233 424Q252 394 286 378ZM386 378Q420 393 439 424Q458 455 458 492Q458 533 434 566Q411 598 372 610Q366 570 366 511Q366 433 386 378Z');      // the Khanda (Noto Sans Symbols, OFL)
  const words = (x, t, X, Y, px, font, c, blur) => { x.save(); x.font = '700 ' + px.toFixed(1) + 'px ' + font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = 'rgba(40,16,0,.85)'; x.shadowBlur = blur || 7; x.fillStyle = c; x.fillText(t, X, Y); x.shadowBlur = 0; x.fillText(t, X, Y); x.restore(); };
  /* the saffron flag of the Nishan Sahib, from the pole at X, Y */
  const flag = (x, X, Y, h, t) => {
    const l = h * 1.75, n = 26, wv = u => sin(u * 6.5 - t * 4.2) * h * .11 * u + u * u * h * .16, half = u => h * .5 * (1 - u);
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1.25) / n, m = h * .5; x.fillStyle = 'hsl(' + (27 + 3 * cos(a * 6.5 - t * 4.2)) + ',96%,' + (51 + 7 * cos(a * 6.5 - t * 4.2) * min(1, a * 3)) + '%)'; x.beginPath(); x.moveTo(X + a * l, Y + m - half(a) + wv(a)); x.lineTo(X + min(1, b) * l, Y + m - half(min(1, b)) + wv(b)); x.lineTo(X + min(1, b) * l, Y + m + half(min(1, b)) + wv(b)); x.lineTo(X + a * l, Y + m + half(a) + wv(a)); x.fill(); }
    const u = .2, k = h * .5 / 742; x.save(); x.translate(X + u * l, Y + h * .5 + wv(u)); x.transform(1, (wv(u + .06) - wv(u - .06)) / (.12 * l), 0, 1, 0, 0); x.scale(k, -k); x.translate(-336, -371); x.fillStyle = '#17326e'; x.fill(KH); x.restore();
  };

  C.scenes.basant = s => {
    const W = s.w, H = s.h, small = W < 620, P = 41, CL = 15, o = s.o; s.dur = P; s.floor = H - 4; s.wind = R(8, 18);
    const T = t => o.loop ? t % P : t, shut = t => { const v = T(t); return ease(clamp((v - CL) / 1.7, 0, 1)) * (o.loop ? 1 - ease(clamp((v - P + 1.6) / 1.6, 0, 1)) : 1); };
    day(s, .94); clouds(s, 7, .02, .36, '255,255,255', .85);

    /* ---------- 1 · the mela ---------- */
    const GH = min(H * .52, W * (small ? .84 : .46) * at('gurdwara').a.s.gurdwara[3] / at('gurdwara').a.s.gurdwara[2]), GW = wide('gurdwara', GH), gx = W * (small ? .5 : .42), yb = H * (small ? .7 : .735), g0 = yb - GH * .115;
    const man = y => (y - g0) * 1.12;                                                    // how tall someone is who stands at y
    const land = (() => {                                                               // all that stands still, drawn once
      const c = cv(W * s.d, H * s.d), x = c.getContext('2d'); x.setTransform(s.d, 0, 0, s.d, 0, 0);
      const row = (y, h, from, to, gap, n) => { for (let X = from; X < to; X += gap * R(.7, 1.3)) stand(x, n || 'sarson', h * R(.85, 1.2), X, y + R(-2, 2)); };
      haze(x, '255,240,190', W * .5, g0, W * .5, .5);
      x.globalAlpha = .8; for (let X = -20; X < W + 40; X += GH * R(.1, .2)) stand(x, 'tree1', GH * R(.17, .3), X, g0 + 6); x.globalAlpha = .34; haze(x, '214,232,240', W / 2, g0 - 10, W * .62, .5); x.globalAlpha = 1;
      let g = x.createLinearGradient(0, g0, 0, H); g.addColorStop(0, '#d9c435'); g.addColorStop(.08, '#a9b13a'); g.addColorStop(.3, '#74993a'); g.addColorStop(1, '#3f6b22'); x.fillStyle = g; x.fillRect(0, g0, W, H - g0);
      for (let i = 0; i < 7; i++) { const y = g0 + 3 + i * i * GH * .0032, h = 10 + i * 4.5; row(y + h * .3, h, -20, W + 20, h * 1.15); }
      x.fillStyle = 'rgba(96,140,56,.95)'; x.beginPath(); x.moveTo(gx - GW * .62, yb - 2); x.lineTo(gx + GW * .62, yb - 2); x.lineTo(gx + GW * 1.5, H); x.lineTo(gx - GW * 1.5, H); x.fill();
      [-1, 1].forEach(q => { stand(x, 'tree1', GH * .62, gx + q * GW * .6, yb - GH * .02); stand(x, 'tree1', GH * .5, gx + q * GW * .84, yb - GH * .03); });
      stand(x, 'gurdwara', GH, gx, yb);
      const pw = u => GW * (.115 + .5 * u), Y = u => yb - 3 + u * (H - yb + 3); g = x.createLinearGradient(0, yb, 0, H); g.addColorStop(0, '#d8b79a'); g.addColorStop(1, '#b57a58'); x.fillStyle = g; x.beginPath(); x.moveTo(gx - pw(0), Y(0)); x.lineTo(gx + pw(0), Y(0)); x.lineTo(gx + pw(1), H); x.lineTo(gx - pw(1), H); x.fill();
      x.strokeStyle = 'rgba(110,60,36,.32)'; x.lineWidth = 1; for (let i = 1; i < 19; i++) { const u = Math.pow(i / 19, 1.8); x.beginPath(); x.moveTo(gx - pw(u), Y(u)); x.lineTo(gx + pw(u), Y(u)); x.stroke(); } for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(gx + pw(0) * i / 3.5, Y(0)); x.lineTo(gx + pw(1) * i / 3.5, H); x.stroke(); }
      for (let i = 0; i < 7; i++) { const u = Math.pow((i + .6) / 7, 1.7), h = GH * (.045 + .2 * u); [-1, 1].forEach(q => stand(x, 'hedge', h, gx + q * (pw(u) + h * 1.3), Y(u) + h * .4)); }
      return c;
    })();
    /* the big wheel */
    const wh = { r: GH * (small ? .23 : .37), X: W * (small ? .87 : .845) }; wh.g = small ? yb - GH * .03 : yb + GH * .05; wh.Y = wh.g - wh.r * 1.45;
    const wheel = (x, t) => { const a = t * .34, r = wh.r; stand(x, 'fw_stand', r * 1.5, wh.X, wh.g, { sh: .5 }); x.save(); x.translate(wh.X, wh.Y); x.rotate(a); spr(x, 'fw_rim', r * 2.05); x.restore(); for (let i = 0; i < 8; i++) { const q = a + i * PI / 4 + PI / 8 * 0, h = r * .46, n = 'fw_car' + (1 + i % 3), cx = wh.X + cos(q) * r, cy = wh.Y + sin(q) * r; x.save(); x.translate(cx, cy); x.rotate(.09 * sin(t * 1.5 + i * 1.3)); x.translate(0, h * (.5 - pt(n, 'pin')[1])); spr(x, n, h); x.restore(); } };
    /* the sangat, the stalls and those who fly the kites: [picture, x, y, height?] */
    const near = GH * .3, L = [], man2 = (n, X, y, more) => L.push(Object.assign({ n, X, y, h: man(y), p: R(0, 9) }, more));
    const G = q => yb + GH * q;
    [['p2', -.05, .05], ['p1', .06, .045], ['p7', -.09, .1], ['p3', .1, .11], ['p4', .02, .15], ['p1', -.14, .17]].forEach((q, i) => man2(q[0], gx + q[1] * GW, G(q[2]), { walk: 5 + i * .8 }));
    if (!small) { L.push({ n: 'stall1', X: W * .69, y: G(.1), h: man(G(.1)) * 1.28 }, { n: 'stall2', X: W * .955, y: G(.135), h: man(G(.135)) * 1.28 }); [['p4', .665, .13], ['p3', .705, .135], ['p2', .735, .15], ['p7', .925, .175], ['p1', .965, .18], ['p2', .8, .1], ['p1', .82, .105], ['p4', .2, .06], ['p1', .17, .065], ['p7', .145, .07]].forEach(q => man2(q[0], q[1] * W, G(q[2]))); }
    else { L.push({ n: 'stall1', X: W * .1, y: G(.08), h: man(G(.08)) * 1.25 }); [['p4', .07, .12], ['p1', .16, .125], ['p2', .84, .07], ['p3', .9, .075]].forEach(q => man2(q[0], q[1] * W, G(q[2]))); }
    const FL = (small ? [['p5', .17, .24], ['p8', .85, .25]] : [['p8', .07, .23], ['p6', .235, .2], ['p5', .775, .25]]).map(q => { const y = G(q[2]), f = { n: q[0], X: q[1] * W, y, h: man(y), p: R(0, 9), fly: 1 }; L.push(f); return f; });
    const hand = (f, t) => { const m = pt(f.n, 'hand'); return [f.X + (m[0] - .5) * wide(f.n, f.h) + sin(t * 1.7 + f.p) * f.h * .02, f.y - f.h * (1 - m[1]) - Math.max(0, sin(t * 2.3 + f.p)) * f.h * .012]; };
    for (let r = 0; r < 3; r++) { const h = GH * (.24 + r * .1), y = H + h * (.34 - .26 * (2 - r)), w = wide('sarson', h); for (let X = -w * .2 + r * 13; X < W + w * .5; X += w * .62) if (Math.abs(X - gx) > GW * (.36 + r * .06) + w * .3) L.push({ n: 'sarson', X, y, h: h * R(.9, 1.15), sway: 1, p: X * .012 + r }); }
    L.sort((a, b) => a.y - b.y); let now = 0;
    const kite = kitesOf(s, small ? 9 : 10, { hands: () => FL.map(f => hand(f, now)), near: FL.map(f => f.X / W), top: .06, low: small ? .34 : .4, cut: 8, z: small ? .85 : 1 });
    const NH = GH * 1.06, nx = gx - GW * (small ? .44 : .66), ny = yb + GH * .04;
    const caption = (x, a, b, al, y) => { if (al <= 0) return; x.save(); x.globalAlpha = al; const p = clamp(W / 46, 15, 25); words(x, a[0], W / 2, y - p * 1.5, p, a[1], '#fff4cf'); words(x, b[0], W / 2, y - p * .25, p * .66, b[1], '#ffe28a'); x.restore(); };

    s.back.push((x, gl, dt, t) => {
      now = t; const c = shut(t); s.lit = c > .97; if (c >= 1) return; const v = T(t), up = (1 - ease(clamp(t / 1.3, 0, 1))) * (H - g0 + GH);
      x.save(); x.translate(0, up * .25); x.globalAlpha = s.skyA; x.drawImage(land, 0, 0, W, H);
      wheel(x, t); stand(x, 'nishan', NH, nx, ny, { sh: 1.2 }); flag(x, nx + 1, ny - NH * .885, GH * .15, t); x.globalAlpha = 1; x.restore();
      kite(x, gl, dt, t);
      x.save(); x.translate(0, up * .25); x.globalAlpha = s.skyA;
      L.forEach(q => { let y = q.y, X = q.X, h = q.h; if (q.walk) { const u = min(1, v / 22); y = q.y - (q.y - yb - GH * .015) * u; X = gx + (q.X - gx) * (y - g0) / (q.y - g0); h = man(y); y -= Math.abs(sin(t * q.walk)) * h * .018; } else if (!q.sway && q.n[0] === 'p') y -= Math.abs(sin(t * (q.fly ? 2 : 1.4) + q.p)) * h * .008; stand(x, q.n, h, X, y, q.sway ? { skew: .045 * sin(t * 1.5 + q.p) + .02 * sin(t * 3.7 + q.p * 2) } : { sh: q.n[0] === 'p' ? .5 : .46, rot: q.walk ? sin(t * q.walk) * .018 : 0 }); });
      x.restore();
    });

    /* ---------- 2 · Maa Saraswati's puja ---------- */
    const fh = min(H * (H < 560 ? .39 : .46), W * .68), fw = wide('frame', fh), cw = min(W * .97, fh * 1.95), ch = cw * at('chowki').a.s.chowki[3] / at('chowki').a.s.chowki[2], X = W / 2, floor = H - clamp(H * .085, 62, 80) - (small ? H * .1 : 0), top = floor - ch, roomy = W > cw * 1.42;
    const half = (() => {                                                               // one half of the curtain, with its strings of marigold
      const w = W / 2 + 1, c = cv(w * s.d, H * s.d), x = c.getContext('2d'); x.setTransform(s.d, 0, 0, s.d, 0, 0); const n = Math.round(w / 46);
      for (let i = 0; i < w; i += 2) { const u = i / w * n, f = .5 + .5 * sin(u * TAU + .7 * sin(u * 2.1)), l = 25 + 25 * Math.pow(f, 1.3); x.fillStyle = 'hsl(' + (36 + 8 * f) + ',' + (86 - 6 * f) + '%,' + l + '%)'; x.fillRect(i, 0, 2.6, H); }
      let g = x.createRadialGradient(w, H * .48, H * .12, w, H * .5, max(W * .62, H * .75)); g.addColorStop(0, 'rgba(255,214,110,.34)'); g.addColorStop(.35, 'rgba(120,52,0,.12)'); g.addColorStop(1, 'rgba(40,12,0,.74)'); x.fillStyle = g; x.fillRect(0, 0, w, H);
      g = x.createLinearGradient(0, floor - ch * .3, 0, H); g.addColorStop(0, 'rgba(70,22,8,0)'); g.addColorStop(.25, '#5a1d10'); g.addColorStop(1, '#30100a'); x.fillStyle = g; x.fillRect(0, floor - ch * .3, w, H);
      const m = clamp(W / 46, 15, 27), str = (X, y1, y2) => { for (let y = y1, i = 0; y < y2; y += m * .72, i++) { x.save(); x.translate(X, y); x.rotate(i * 1.3); spr(x, i % 5 === 4 ? 'mari_o' : 'mari_y', m); x.restore(); } };
      for (let X = m * .8, i = 0; X < w; X += m * 3.4, i++) { const e = X / w; if (X < w - fw * .62) str(X, H * .06, H * (.52 - .34 * e) - (i % 2 ? m * 3 : 0)); }
      const sw = w / Math.max(2, Math.round(w / 190)); for (let k = 0; k * sw < w; k++) { x.fillStyle = 'rgba(122,18,20,.95)'; x.beginPath(); x.moveTo(k * sw, 0); x.lineTo(k * sw + sw, 0); x.lineTo(k * sw + sw, H * .035); x.quadraticCurveTo(k * sw + sw / 2, H * .035 + sw * .44, k * sw, H * .035); x.fill(); for (let i = 0; i <= 26; i++) { const u = i / 26; x.save(); x.translate(k * sw + u * sw, H * .035 + sw * .88 * u * (1 - u)); x.rotate(i); spr(x, i % 2 ? 'mari_o' : 'mari_y', m * .82); x.restore(); } }
      return c;
    })();
    const q = cw / 100, pile = [], STEP = [[1.1, 'दीप प्रज्वलन', 'The lamps are lit'], [4.4, 'धूप', 'Incense'], [7.8, 'पुष्पांजलि', 'Yellow flowers are offered'], [12.4, 'विद्यारम्भ', 'The first letters, before Maa Saraswati'], [16.8, 'आरती', 'Aarti']], V0 = CL + 1.9;      // nothing of the puja is seen before the curtain is closed
   
    /* on the chowki: [picture, x, how high (parts of its width / 100), how far forward 0…1, turn, flip] */
    const set = [['veena', -35, 19, .1, -.42], ['kalash', 30.5, 21, .15], ['incense', -46.5, 14, .55], ['incense', 46.5, 14, .55], ['slate', -31.5, 12.5, .72], ['book', -17.5, 8.6, .75], ['ink', -8.6, 8.6, .9], ['book_open', 1.5, 7.4, .95], ['halwa', 13.6, 7, .85], ['fruit', 25.6, 8.4, .95], ['shankh', 37.5, 5, 1.05]];
    if (!roomy) set.unshift(['swan', 42.5, 10, .12, 0, 1]);
    const lamps = [[-41.3, .95, 5.4, .9], [41.3, .75, 5.4, 1.2], [-24.4, 1.05, 4.6, 1.6], [19.6, 1.12, 4.6, 2.2]].concat(roomy ? [[-54.5, 5.2, 7, 2.9, 1], [54.5, 5.2, 7, 3.4, 1]] : []);
    const yOf = f => top + (.6 + 7 * f) * q;                                             // the foot of a thing on the cloth
    const beam = (() => { const r = fh * .96, c = cv(r * 2, r * 2), x = c.getContext('2d'); x.translate(r, r); for (let i = 0; i < 36; i++) { const b = i / 36 * TAU, l = i % 2 ? r * .86 : r, g = x.createRadialGradient(0, 0, fh * .3, 0, 0, l); g.addColorStop(0, 'rgba(255,226,130,.4)'); g.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(cos(b - .055) * l, sin(b - .055) * l); x.lineTo(cos(b + .055) * l, sin(b + .055) * l); x.fill(); } return c; })();
    const rays = (x, cy, t, a) => { x.save(); x.globalAlpha = a; x.translate(X, cy); x.rotate(t * .05); x.drawImage(beam, -beam.width / 2, -beam.height / 2); x.restore(); haze(x, '255,222,130', X, cy, fh * .82, .5 * a); };
    /* the garland on the painting: flowers at even steps along its curve, [x, y] from the middle of the top of the frame */
    const gar = (() => { const f = b => [b * fw * .475, fh * (.15 + .83 * (1 - Math.pow(Math.abs(b), 7)))], out = [], st = q * 2.15; let p = f(-1), d = 0; out.push(p); for (let i = 1; i <= 3000; i++) { const n = f(-1 + i / 1500); d += Math.hypot(n[0] - p[0], n[1] - p[1]); p = n; if (d >= st) { out.push(n); d = 0; } } return out; })();
    let smoke = 0, give = 0;
    s.back.push((x, gl, dt, t) => {
      const c = shut(t); if (c <= 0) { if (pile.length) pile.length = 0; return; } const w = W / 2 + 1, v = T(t) - V0, a = ease(clamp((v + .15) / 1.3, 0, 1)) * (o.loop ? 1 - ease(clamp((v - (P - V0) + 2.6) / 1, 0, 1)) : 1), dy = (1 - a) * (H - top + fh * .5);
      x.drawImage(half, -w * (1 - c), 0, w, H); x.save(); x.translate(W + w * (1 - c), 0); x.scale(-1, 1); x.drawImage(half, 0, 0, w, H); x.restore(); if (a <= 0) return;
      const on = k => clamp((v - k) * 1.6, 0, 1), fy = yOf(.05), f0 = fy - fh; rays(x, f0 + fh * .48, t, a * (.35 + .65 * on(1.2))); x.save(); x.translate(0, dy);
      if (roomy) [-1, 1].forEach(d => stand(x, 'swan', q * 21, X + d * q * 70, floor + q * .5 + sin(t * 1.1 + d) * 1, { flip: d > 0, sh: .4 }));
      stand(x, 'chowki', ch, X, floor, { sh: .48 }); x.save(); x.globalAlpha = .3; x.fillStyle = '#5a2a00'; x.beginPath(); x.ellipse(X, fy, fw * .54, q * 1.2, 0, 0, TAU); x.fill(); x.restore();
      const back = set.filter(i => i[3] < .2), fore = set.filter(i => i[3] >= .2), one = i => { x.save(); x.globalAlpha = .28; x.fillStyle = '#5a2a00'; const pw = wide(i[0], i[2] * q); x.beginPath(); x.ellipse(X + i[1] * q, yOf(i[3]) - q * .3, pw * (i[0] === 'incense' ? .4 : .44), q * .8, 0, 0, TAU); x.fill(); x.restore(); stand(x, i[0], i[2] * q, X + i[1] * q, yOf(i[3]) + (i[0] === 'veena' ? q * 1.6 : 0), { rot: i[4], flip: i[5] }); };
      back.forEach(one); stand(x, 'frame', fh, X, fy);
      gar.forEach((g, i) => { x.save(); x.translate(X + g[0] + sin(t * 1.1) * q * .22 * (1 - Math.abs(g[0]) / fw * 2), f0 + g[1]); x.rotate(i * 2.1); spr(x, i % 6 === 3 ? 'mari_o' : 'mari_y', q * 3.1); x.restore(); });      // the garland on the painting
      fore.forEach(one);
      // the first letters on the slate
      { const i = set.find(k => k[0] === 'slate'), h = i[2] * q, ww = wide('slate', h), A = pt('slate', 'a'), B = pt('slate', 'b'), x0 = X + i[1] * q - ww / 2 + ww * A[0], x1 = X + i[1] * q - ww / 2 + ww * B[0], y0 = yOf(i[3]) - h + h * A[1], y1 = yOf(i[3]) - h + h * B[1], u = clamp((v - STEP[3][0] - .3) / 3, 0, 1); if (u > 0) { x.save(); x.beginPath(); x.rect(x0, y0, (x1 - x0) * u, y1 - y0); x.clip(); x.fillStyle = 'rgba(248,246,236,.94)'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 ' + ((x1 - x0) * .3).toFixed(1) + 'px ' + DEVA; x.fillText('अ आ', (x0 + x1) / 2, (y0 + y1) / 2 - h * .16); x.fillText('इ ई', (x0 + x1) / 2, (y0 + y1) / 2 + h * .2); x.restore(); if (u < 1) halo(gl, WHITE, x0 + (x1 - x0) * u, (y0 + y1) / 2 + sin(t * 17) * h * .2 + dy, q * 1.3, .8); } }
      pile.forEach(p => { x.save(); x.translate(X + p.x, top + p.y); x.rotate(p.r); x.scale(1, .72); spr(x, p.n, p.h); x.restore(); });
      x.restore();
      lamps.forEach((l, i) => diyaAt(s, x, gl, X + l[0] * q, (l[4] ? floor - q * 1.6 : yOf(l[1]) - l[2] * q * .42) + dy, l[2] * q, t, i * 2.3, ease(on(l[3])), .7));
      // incense: a thin thread of smoke from each stick, once lit
      const inc = set.filter(i => i[0] === 'incense'); if (v > STEP[1][0] - .2 && a > .9) { smoke += 13 * dt * s.q; inc.forEach(i => ['t0', 't1', 't2'].forEach(k => { const h = i[2] * q, p = pt('incense', k); halo(gl, '255,90,30', X + i[1] * q + (p[0] - .5) * wide('incense', h), yOf(i[3]) - h * (1 - p[1]), q * .9, .7 + .3 * sin(t * 5 + p[0] * 9)); })); while (smoke >= 1) { smoke--; const i = pick(inc), h = i[2] * q, p = pt('incense', pick(['t0', 't1', 't2'])); puff(s, X + i[1] * q + (p[0] - .5) * wide('incense', h) + sin(t * 2.2) * 2, yOf(i[3]) - h * (1 - p[1]), { r: q * .5, vr: q * 1.5, vy: -q * R(6, 8), vx: sin(t * 1.9 + i[1]) * q * 1.3, drag: .12, life: R(3, 4.6), a: .34, c: '240,232,220' }); } }
      // yellow flowers offered at her feet
      const z2 = STEP[2][0]; if (v > z2 && v < z2 + 4.4) { give += 8 * dt * (small ? .8 : 1); while (give >= 1) { give--; const d = rnd() < .5 ? -1 : 1, D = R(1, 1.35), g = 900, x0 = X + d * min(W * .5, cw * .62), y0 = H * R(.86, .98), tx = R(-.4, .4) * cw * (rnd() < .6 ? .5 : 1), ty = q * R(1.5, 9), n = pick(['mari_y', 'mari_y', 'sarson_f', 'sarson_f', 'p_yel', 'plumeria']), b = add(s, n, { x: x0, y: y0, z: 1, h: q * (n === 'p_yel' ? 1.9 : R(2.5, 3.5)), kind: 'heavy' }); if (!b) continue; b.vx = (X + tx - x0) / D; b.vy = (top + ty - y0 - .5 * g * D * D) / D; b.move = (e, dd) => { e.vy += g * dd; e.x += e.vx * dd; e.y += e.vy * dd; e.rot += e.vr * dd; if (e.t >= D) { if (pile.length < 90) pile.push({ n, x: tx, y: ty, h: e.h, r: e.rot }); return false; } }; } pile.sort((e, f) => e.y - f.y); }
      // the aarti: the thali with five flames goes round, clockwise as the one who offers it sees it, and the bell rings
      const z4 = STEP[4][0], ar = v - z4; if (ar > 0 && ar < 7.4) { const inn = ease(clamp(ar / 1.1, 0, 1)), out = o.loop ? ease(clamp((ar - 5.6) / 1, 0, 1)) : 0, g = max(0, ar - .7) * 2.5 + PI / 2, h = q * 9, ww = wide('aarti', h), px = X + cos(g) * fw * .4 * inn, py = (f0 + fh * .56 + sin(g) * fh * .3) * inn + (1 - inn) * (H + h) + out * H; x.save(); x.translate(px, py); x.rotate(.05 * cos(g)); spr(x, 'aarti', h); x.restore(); for (let i = 0; i < 5; i++) { const p = pt('aarti', 'f' + i), fx = px + (p[0] - .5) * ww, fy2 = py + (p[1] - .5) * h; K.flame(gl, fx, fy2, h * .34, t, i * 1.7); } haze(gl, WARM, px, py - h * .2, h * 2.1, .16); if (rnd() < dt * 9) spark(s, px + R(-.3, .3) * ww, py - h * .3, R(-12, 12), -R(20, 60), { c: GOLD, life: R(.4, 1), g: -12, w: 1, halo: 3 });
        const bh = q * 11, bx = X + fw * .5 + bh * .95, by = f0 + fh * .34 + (1 - inn) * -H * .6 - out * H * .6, r = sin(t * 13) * .34; x.save(); x.translate(bx, by); x.rotate(r); x.translate(0, bh * .4); spr(x, 'bell2', bh); x.restore(); x.save(); x.strokeStyle = '#ffe9a8'; x.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const e = (t * 1.6 + i / 3) % 1; x.globalAlpha = .5 * (1 - e) * inn * (1 - out); [-1, 1].forEach(d => { x.beginPath(); x.arc(bx, by + bh * .62, bh * (.45 + e * .75), d > 0 ? -.55 : PI - .55, d > 0 ? .55 : PI + .55); x.stroke(); }); } x.restore(); }
      // her mantra above, and the step of the puja below
      x.save(); x.globalAlpha = a * ease(clamp(v / 1.2, 0, 1)); const mp = clamp(W / 26, 23, 46); words(x, 'ॐ ऐं सरस्वत्यै नमः', X, max(mp * 1.3, f0 - mp * .85) + dy * .2, mp, DEVA, '#fff1b8', 12); x.restore();
    });
    /* what is shown, in words, over the fallen flowers */
    s.front.push((x, gl, dt, t) => {
      const c = shut(t), v = T(t), u = v - V0; caption(x, ['ਬਸੰਤ ਪੰਚਮੀ · ਗੁਰਦੁਆਰਾ ਬਾਬਾ ਬੁੱਢਾ ਸਾਹਿਬ ਜੀ', GURU], ['Gurdwara Baba Budha Sahib Ji, Dakoha, Jalandhar', 'Georgia,serif'], ease(clamp(v - 1.4, 0, 1)) * (1 - c), H - 46);
      STEP.forEach((k, i) => { const e = i < 4 ? STEP[i + 1][0] : 99; caption(x, [k[1], DEVA], [k[2], 'Georgia,serif'], c * clamp((u - k[0]) * 2.5, 0, 1) * clamp((e - u) * 2.5, 0, 1), small ? H * .9 : H - 46); });
    });
    /* yellow flowers, all through */
    shower(s, [['sarson_f', 15, 25, () => ({ vf: R(.8, 2.2), am: 40, vt: R(90, 130) })], ['sarson_f', 15, 25, () => ({ vf: R(.8, 2.2), am: 40, vt: R(90, 130) })], ['p_yel', 12, 18], ['p_yel', 12, 18], whole('mari_y', 22, 34)], small ? 17 : 14);
  };
})();
