/* E-Diary — the celebration on a special day (1.26.17.13; started by js/birthdays.js B.burst).
   A small physics engine on three canvases over the page:
     sky   — night, dusk or a blue sky, drawn over the page; every light (anar, rocket, diya, lightning, bonfire) cuts
             through it, so the page itself is lit up by what burns on it
     glow  — sparks, fire and light, added together, with trails that fade
     main  — solid things from icons/fx.webp (js/fxatlas.js): petals that flutter and settle, coins and sweets that
             bounce, balloons, kites on their strings, lanterns, water, smoke, gulal, rain, snow
   ED.celebrate.start(fall, { color, k, theme, label, loop }) · .stop() · .active
   It never takes a click, and it goes on while you write (1.26.17.15): as soon as you type, tap or scroll the night lifts and
   the show turns pale (s.calm), the box or window you write in stays clear of it, and it comes back in full when you pause.
   “Stop” (bottom left) or Esc ends it.
   It draws less by itself on a slow computer. Also here: the decorations of the page (C.side, C.garland, C.icon). */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, C = (ED.celebrate = { active: false, touched: 0 }), A = ED.FXA, B2 = ED.FXB, B3 = ED.FXC, B4 = ED.FXD, B5 = ED.FXE, B6 = ED.FXF, B7 = ED.FXG;       // sheets of pictures: everything · aircraft, ships and guns · Basant · drones · defence and science (all but the first are fetched only where they are used)
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.random, min = Math.min, max = Math.max;
  const R = (a, b) => a + rnd() * (b - a), pick = l => l[(rnd() * l.length) | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => t * t * (3 - 2 * t);
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, w | 0); c.height = max(1, h | 0); return c; };

  /* ---------------- pictures ---------------- */
  const dark = 'dark', soft = 'soft', SH = [A, B2, B3, B4, B5, B6, B7].map(a => ({ a, img: null, dark: null, soft: null, wait: null })), at = n => SH.find(h => h.a.s[n]) || null;
  SH.forEach((h, i) => i === 2 || document.documentElement.style.setProperty(['--fx', '--fx2', '', '--fx4', '--fx5', '--fx6', '--fx7'][i], 'url("' + new URL(h.a.src, document.baseURI).href + '")'));
  const get = q => q.wait || (q.wait = new Promise(ok => {
    const i = new Image(); i.onerror = () => { q.wait = null; ok(false); };
    i.onload = () => {
      const w = q.a.w / 2, h = q.a.h / 2, blur = () => { const c = cv(w, h), x = c.getContext('2d'); x.filter = 'blur(1.6px)'; x.drawImage(i, 0, 0, w, h); x.filter = 'none'; return c; };
      q.img = i; q.soft = blur(); q.dark = blur(); const x = q.dark.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#140a04'; x.fillRect(0, 0, w, h);
      ok(true);
    };
    i.src = q.a.src;
  }));
  C.load = more => Promise.all([get(SH[0])].concat((Array.isArray(more) ? more : more ? [more] : []).map(i => get(SH[i])))).then(l => l.every(Boolean));
  /* 1.26.17.20: what a show needs beyond this file — its scripts, sheets of pictures and large pictures — is fetched when that show is
     about to play, not when the diary opens (the offline copy, sw.js, keeps them all). fall: [scripts in order, sheets, pictures, what else must be there] */
  const FO = ['forces'], DE = ['forces', 'defence'], SI = ['forces', 'science'], AD = ['forces', 'defence', 'advanced'], ES = ['forces', 'education'], SV = ['forces', 'shivdata', 'shiv'], KN = 'icons/kailash-night.webp', KD = 'icons/kailash-dawn.webp', CAVE = 'icons/tapasya-cave.webp', HALL = 'icons/trinetra-hall.webp', EARTH = 'icons/earth.webp', OC = ['forces', 'occasions'], PART = {
    tricolour: [FO, [1]], airforce: [FO, [1]], navy: [FO, [1]], army: [FO, [1]], basant: [['basant'], [2]], drones: [['drone3d', 'swarm', 'drones'], []],
    hangar: [DE, [1, 4], { night: 'icons/hangar.webp', day: 'icons/hangar2.webp' }], range: [DE, [1, 4]], radar: [DE, [1, 4]], para: [DE, [1, 4]], valour: [DE, [1, 4], { peaks: 'icons/peaks.webp' }],
    space: [SI, [1, 4], { earth: EARTH }], lab: [SI, [1, 4]], aero: [SI, [1, 4]], chip: [SI, [1, 4]], cosmos: [SI, [1, 4]],
    // 1.26.17.23: study, exams and career (js/education.js)
    education: [ES, [5]], study: [ES, [5], { desk: 'icons/study-desk.webp' }], deepstudy: [ES, [5], { library: 'icons/library.webp' }], exam: [ES, [5]], interview: [ES, [5], { board: 'icons/boardroom.webp' }], research: [ES, [5]],
    summit: [ES, [5], { peaks: 'icons/peaks.webp' }], newjob: [ES, [5], { office: 'icons/office.webp' }], newpost: [ES, [5], { stairs: 'icons/stairs.webp' }],
    // 1.26.17.24: defence, intelligence and study under the signs of Mahadev (js/shiv.js)
    sankalp: [SV, [1, 4, 6], { kn: KN, kd: KD, cave: CAVE, hall: HALL, fileshut: 'icons/sealed-file.webp', fileopen: 'icons/open-file.webp' }], kailash: [SV, [1, 4, 6], { kn: KN, kd: KD }], trinetra: [SV, [1, 4, 6], { kd: KD, hall: HALL }],
    damrucode: [SV, [6]], tapasya: [SV, [6], { kn: KN, kd: KD, cave: CAVE }], neelkanth: [SV, [6]], trishakti: [SV, [1, 6], { kn: KN, kd: KD }], ghanta: [SV, [4, 6], { kn: KN, kd: KD }],
    tandav: [['forces', 'science', 'shivdata', 'shiv'], [4, 6], { earth: EARTH }, () => C.force && C.force.globe],
    // 1.26.17.25: small steps towards success (js/steps.js)
    freshstart: [['steps'], [2]], target: [['steps'], []], streak: [['steps'], []], growth: [['steps'], []], published: [['steps'], []], prototype: [['steps'], []], presentation: [['steps'], []],
    quantum: [AD, [1, 4]], datacentre: [AD, [1, 4], { dc: 'icons/datacentre.webp' }], mind: [AD, [1, 4]], collider: [AD, [1, 4]], fusion: [AD, [1, 4], { tok: 'icons/fusion.webp' }], command: [['forces', 'defence', 'science', 'advanced'], [1, 4], { earth: EARTH }, () => C.force && C.force.globe], deepsea: [AD, [1, 4]],
    deepotsav: [OC, [1, 4]], rath: [OC, [1, 4]], success: [OC, [1, 4]],
  };
  C.PART = PART; C.pics = {};
  const libs = {}, lib = n => libs[n] || (libs[n] = new Promise(ok => { const q = document.createElement('script'); q.src = 'js/' + n + '.js'; q.onload = () => ok(true); q.onerror = () => { libs[n] = null; q.remove(); ok(false); }; document.head.appendChild(q); }));
  const big = (k, src) => C.pics[k] ? Promise.resolve(true) : new Promise(ok => { const i = new Image(); i.onload = () => { C.pics[k] = i; ok(true); }; i.onerror = () => ok(false); i.src = src; });
  C.need = fall => {                                             // → true when all that this show needs is here
    const p = PART[fall]; if (!p) return C.load();
    return (SC[fall] && (!p[3] || p[3]()) ? Promise.resolve(true) : p[0].reduce((q, n) => q.then(y => y && lib(n)), Promise.resolve(true))).then(y => y && Promise.all([C.load(fall === 'drones' ? (C.air.ready() ? [] : [3]) : p[1])].concat(Object.keys(p[2] || {}).map(k => big(k, p[2][k])))).then(l => l.every(Boolean)));
  };
  const spr = (x, n, h, how) => { const q = at(n), s = q.a.s[n], k = how ? .5 : 1, w = h * s[2] / s[3]; x.drawImage(how ? q[how] : q.img, s[0] * k, s[1] * k, s[2] * k, s[3] * k, -w / 2, -h / 2, w, h); };
  /* soft round light in a colour, and a tinted puff of smoke or powder (made once) */
  const gc = {}, pc = {};
  const glowOf = c => gc[c] || (gc[c] = (() => { const k = cv(64, 64), x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(' + c + ',.95)'); g.addColorStop(.35, 'rgba(' + c + ',.32)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return k; })());
  const hazeOf = c => gc['h' + c] || (gc['h' + c] = (() => { const k = cv(64, 64), x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(' + c + ',1)'); g.addColorStop(.4, 'rgba(' + c + ',.42)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return k; })());
  const puffOf = c => pc[c] || (pc[c] = [0, 1, 2].map(() => {
    const k = cv(128, 128), x = k.getContext('2d');
    for (let i = 0; i < 46; i++) { const a = R(0, TAU), d = Math.pow(rnd(), .7) * 40, r = R(9, 24), X = 64 + cos(a) * d, Y = 64 + sin(a) * d, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(' + c + ',.2)'); g.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); }
    return k;
  }));
  const hex = h => { const n = parseInt(String(h).slice(1), 16); return (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); };
  const GOLD = '255,190,70', WARM = '255,150,50', WHITE = '255,244,220', RED = '255,60,50', GREEN = '70,240,110', BLUE = '90,150,255', VIO = '205,110,255', PINK = '255,105,180', CYAN = '80,230,240', AMB = '255,120,30';

  /* ---------------- the show ---------------- */
  let S = null, raf = 0;
  const mk = (cls, w, h) => { const c = cv(w, h); c.className = cls; return c; };
  C.stop = quick => { if (!S) return; off(); if (quick) { cancelAnimationFrame(raf); S.host.remove(); S = null; C.active = false; } else if (!S.over) { S.over = true; S.fade = S.fade || .7; } };
  /* writing while it plays */
  const EDIT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="range"]), textarea, select, [contenteditable=""], [contenteditable="true"]';
  const writing = () => { const a = document.activeElement; return a && a !== document.body && a.matches && (a.matches(EDIT) || a.isContentEditable) ? a : null; };
  const windowOpen = () => { const l = document.querySelectorAll('.mlayer .mframe'); return l.length ? l[l.length - 1] : null; };
  const busy = ev => {
    C.touched = Date.now(); if (!S) return;
    if (ev.type === 'keydown') { if (/^(Shift|Control|Alt|Meta|CapsLock)$/.test(ev.key)) return; if (ev.key === 'Escape') { if (!windowOpen() && !document.querySelector('.popover, .menu')) finish(); return; } }
    if (ev.target && ev.target.closest && ev.target.closest('.bd-stop, [data-act="bd-burst"], [data-act="bd-loop"], [data-act="bd-next"]')) return;      // its own buttons are not work
    S.work = performance.now();
  };
  const finish = () => { C.stopped = Date.now(); if (S && (S.o.loop || S.o.cycle) && ED.actions && ED.actions['bd-loop']) ED.actions['bd-loop'](); C.stop(); };      // “Stop” also ends Keep celebrating
  const calmDown = (s, dt) => {
    const now = performance.now(), w = writing(), on = s.work && now - s.work < (w || windowOpen() ? 12000 : 4000); s.calm = clamp(s.calm + dt * (on ? 4 : -.8), 0, 1);
    if (now - s.seen > 200 || s.calm !== s.calm0) {
      if (now - s.seen > 200) { s.seen = now; const f = windowOpen(), el = f || w; s.hole = null; if (el) { let r = el.getBoundingClientRect(), b = f ? null : el.closest('.page, .mframe'); b = b && b.getBoundingClientRect(); const x0 = max(0, r.left - 10, b ? b.left : 0), y0 = max(0, r.top - 10, b ? b.top : 0), x1 = min(s.w, r.right + 10, b ? b.right : s.w), y1 = min(s.h, r.bottom + 10, b ? b.bottom : s.h); if (x1 - x0 > 12 && y1 - y0 > 12) s.hole = [x0, y0, x1 - x0, y1 - y0].map(Math.round); } }
      s.calm0 = s.calm; const k = s.hole && s.calm > .01 ? 'linear-gradient(#000 0 0), linear-gradient(rgba(0,0,0,' + (.92 * s.calm).toFixed(2) + ') 0 0) ' + s.hole[0] + 'px ' + s.hole[1] + 'px / ' + s.hole[2] + 'px ' + s.hole[3] + 'px no-repeat' : 'none';
      if (k !== s.mask) { s.mask = k; const y = s.host.style; y.webkitMask = k; y.mask = k; if (k !== 'none') { y.webkitMaskComposite = 'xor'; y.maskComposite = 'exclude'; } }
    }
  };
  const EV = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  const off = () => { EV.forEach(n => window.removeEventListener(n, busy, true)); U.$$('.bd-stop').forEach(b => b.remove()); };
  C.start = (fall, o) => C.need(fall).then(ok => {
    if (!ok) return false;
    C.stop(true); o = o || {};
    const w = window.innerWidth, h = window.innerHeight, d = min(1.5, window.devicePixelRatio || 1), g = min(1, 1400 / w), host = document.createElement('div');
    host.className = 'bd-show'; host.setAttribute('aria-hidden', 'true');
    const sky = mk('sky', w / 4, h / 4), main = mk('main', w * d, h * d), glow = mk('glow', w * g, h * g), bloom = mk('bloom', w / 10, h / 10);
    host.append(sky, main, glow, bloom);
    document.body.appendChild(host); const stop = document.createElement('button'); stop.type = 'button'; stop.className = 'bd-stop'; stop.textContent = '✕ Stop'; stop.title = 'Stop the celebration (Esc). You can go on writing while it plays.'; stop.setAttribute('aria-label', 'Stop the celebration');
    stop.addEventListener('pointerdown', ev => ev.preventDefault()); stop.addEventListener('click', finish); document.body.appendChild(stop);      // the caret stays where you were writing
    S = { w, h, d, g, o, host, sky: sky.getContext('2d'), main: main.getContext('2d'), glow: glow.getContext('2d'), bloom: bloom.getContext('2d'), bed: null, t: 0, dt: 0, born: performance.now(), work: writing() ? performance.now() : 0, calm: 0, calm0: -1, seen: 0, hole: null, mask: 'none', q: 1, ms: 0, n: 0, dur: 14, night: null, skyA: 0, lit: false, light: [], flash: [],
      sp: [], body: [], puff: [], act: [], back: [], front: [], wind: R(-14, 14), k: clamp(w * h / 1.25e6, .42, 1.35), fadeGlow: .16, out: 1, floor: h - 6, stars: null };
    C.S = S; C.active = true; (SC[fall] || SC.confetti)(S, o);
    EV.forEach(n => window.addEventListener(n, busy, { capture: true, passive: true }));
    let last = performance.now();
    let odd = false;
    const loop = now => { if (!S) return; if (S.calm > .5 && (odd = !odd)) { raf = requestAnimationFrame(loop); return; }      // half the frames while you write, so typing stays quick
      const ms = now - last; last = now; if (!C.manual) { S.wall = min(.4, ms / 1000); pace(ms); C.tick(min(.05, ms / 1000)); } raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop); return true;
  });
  // a slow computer: fewer sparks and petals, never a stuttering page
  const coarse = s => { s.coarse = true; s.d = min(s.d, .8); s.g *= .6; s.main.canvas.width = s.w * s.d; s.main.canvas.height = s.h * s.d; s.glow.canvas.width = s.w * s.g; s.glow.canvas.height = s.h * s.g; };
  const pace = ms => { if (ms > 400) return; S.ms += ms; if (++S.n >= 16) { const a = S.ms / S.n; S.ms = S.n = 0; if (a > (S.calm > .5 ? 44 : 27)) { S.q = max(.25, S.q * .72); if (S.q < .6 && !S.coarse) coarse(S); } else if (a < (S.calm > .5 ? 35 : 18) && S.q < 1) S.q = min(1, S.q * 1.08); } };

  C.tick = dt => {
    const s = S; if (!s) return; s.dt = dt; s.t += dt;
    if (!s.o.loop && s.t > s.dur && !s.over) { s.over = true; s.fade = 2.4; }
    if (s.over) { s.out -= (s.wall || dt) / s.fade; if (s.out <= 0) { C.stop(true); return; } }
    calmDown(s, s.wall || dt); s.host.style.opacity = (ease(clamp(s.out, 0, 1)) * (1 - .58 * s.calm)).toFixed(3);
    s.skyA = min(1, s.skyA + dt / 1.1); s.light.length = 0;
    const m = s.main, gl = s.glow, w = s.w, h = s.h;
    m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, m.canvas.width, m.canvas.height); m.setTransform(s.d, 0, 0, s.d, 0, 0);
    gl.setTransform(1, 0, 0, 1, 0, 0); gl.globalCompositeOperation = 'destination-out'; gl.fillStyle = 'rgba(0,0,0,' + clamp(1 - Math.pow(1 - s.fadeGlow, dt * 60), .13, 1) + ')'; gl.fillRect(0, 0, gl.canvas.width, gl.canvas.height); gl.globalCompositeOperation = 'lighter'; gl.setTransform(s.g, 0, 0, s.g, 0, 0);
    if (!s.over || s.o.loop) for (let i = 0; i < s.act.length; i++) if (s.act[i](dt, s.t) === false) s.act.splice(i--, 1);
    run(s.back, m, gl, dt, s.t);
    puffs(s, dt, false); if (s.bed) { if (s.o.loop && s.t - (s.bedAt || 0) > .6) { s.bedAt = s.t; s.bed.globalCompositeOperation = 'destination-out'; s.bed.fillStyle = 'rgba(0,0,0,.03)'; s.bed.fillRect(0, 0, w, h); s.bed.globalCompositeOperation = 'source-over'; } m.drawImage(s.bed.canvas, 0, 0, w, h); }
    bodies(s, dt); puffs(s, dt, true); run(s.front, m, gl, dt, s.t); sparks(s, dt); paintSky(s, dt);
    const b = s.bloom; b.globalCompositeOperation = 'copy'; b.drawImage(gl.canvas, 0, 0, b.canvas.width, b.canvas.height);
  };
  const run = (l, m, gl, dt, t) => { for (let i = 0; i < l.length; i++) if (l[i](m, gl, dt, t) === false) l.splice(i--, 1); };     // a drawing that says false is finished
  const paintSky = (s, dt) => {
    const x = s.sky, W = x.canvas.width, H = x.canvas.height; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H); if (!s.night) return;
    const g = x.createLinearGradient(0, 0, 0, H); s.night.forEach(n => g.addColorStop(n[0], 'rgba(' + n[1] + ',' + (n[2] * ease(s.skyA) * (1 - .8 * s.calm)).toFixed(3) + ')')); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = s.flash.length - 1; i >= 0; i--) { const f = s.flash[i]; f.a -= dt / f.life * f.a0; if (f.a <= 0) s.flash.splice(i, 1); else s.light.push(f); }
    if (!s.lit) return;
    const k = W / s.w, put = (col, mul) => s.light.forEach(l => { const r = l.r * k, X = l.x * k, Y = l.y * k, a = clamp(l.a * mul, 0, 1); if (a < .01) return; const q = x.createRadialGradient(X, Y, 0, X, Y, r), c = col ? l.c : '0,0,0'; q.addColorStop(0, 'rgba(' + c + ',' + a + ')'); q.addColorStop(.35, 'rgba(' + c + ',' + a * .5 + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = q; x.fillRect(X - r, Y - r, r * 2, r * 2); });
    if (!s.solid) { x.globalCompositeOperation = 'destination-out'; put(false, .46); } x.globalCompositeOperation = 'source-over'; put(true, .2);      // s.solid: a scene with its own surroundings, the page does not show through
  };
  const lamp = (s, x, y, r, a, c) => { s.light.push({ x, y, r, a, c }); };
  const flash = (s, x, y, r, a, c, life) => { s.flash.push({ x, y, r, a, a0: a, c, life }); };

  /* ---- sparks: burning points with drag, gravity and a trail ---- */
  const spark = (s, x, y, vx, vy, o) => { if (s.sp.length < 3200 * s.q + 300) s.sp.push(Object.assign({ x, y, vx, vy, t: 0, life: 1, drag: 1.2, g: 160, c: GOLD, w: 1.6 }, o)); };
  const sparks = (s, dt) => {
    const x = s.glow, a = s.sp; let n = 0; x.lineCap = 'round';
    for (let i = 0; i < a.length; i++) {
      const p = a[i]; p.t += dt; const u = p.t / p.life; if (u >= 1) { if (p.end) p.end(s, p); continue; }
      const k = Math.exp(-p.drag * dt), ox = p.x, oy = p.y; p.vx = p.vx * k + s.wind * .3 * dt; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.floor && p.y > p.floor) { p.y = p.floor; p.vy *= -.35; p.vx *= .6; }
      if (p.each) p.each(s, p, dt);
      let al = u < .7 ? 1 : (1 - u) / .3, col = p.c2 && u > (p.turn || .45) ? p.c2 : p.c;
      if (p.tw) { p.ph = (p.ph || R(0, 9)) + dt * p.tw; al *= sin(p.ph * TAU) > .55 ? 1.6 : .1; }
      if (al > .02 && p.w > 0) {
        x.globalAlpha = min(1, al); x.strokeStyle = 'rgb(' + (u < .07 && !p.cold ? WHITE : col) + ')'; x.lineWidth = p.w * (1 - u * .4); x.beginPath(); x.moveTo(ox, oy); x.lineTo(p.x + .01, p.y + .01); x.stroke();
        if (p.halo) { const r = p.halo * (p.tw ? min(1.3, al) : 1 - u * .5); x.globalAlpha = min(1, al * .75); x.drawImage(glowOf(col), p.x - r, p.y - r, r * 2, r * 2); }
      }
      a[n++] = p;
    }
    a.length = n; x.globalAlpha = 1;
  };
  const halo = (x, c, X, Y, r, a) => { x.globalAlpha = clamp(a, 0, 1); x.drawImage(glowOf(c), X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; };
  const haze = (x, c, X, Y, r, a) => { x.globalAlpha = clamp(a, 0, 1); x.drawImage(hazeOf(c), X - r, Y - r, r * 2, r * 2); x.globalAlpha = 1; };

  /* ---- smoke, powder, cloud ---- */
  const puff = (s, x, y, o) => { if (s.puff.length < 260 * s.q + 60) s.puff.push(Object.assign({ x, y, vx: 0, vy: 0, r: 20, vr: 26, t: 0, life: 3, a: .5, c: '200,200,210', drag: 1, g: 0, rot: R(0, TAU), v: (rnd() * 3) | 0, top: false }, o)); };
  const puffs = (s, dt, top) => {
    const x = s.main, a = s.puff;
    for (let i = a.length - 1; i >= 0; i--) {
      const p = a[i]; if (p.top !== top) continue; p.t += dt; const u = p.t / p.life; if (u >= 1) { a.splice(i, 1); continue; }
      const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + s.wind * .5) * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.vr *= Math.exp(-.5 * dt); p.rot += dt * .12;
      x.globalAlpha = clamp(p.a * min(1, u * 9) * Math.pow(1 - u, 1.2), 0, 1); x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.drawImage(puffOf(p.c)[p.v], -p.r, -p.r, p.r * 2, p.r * 2); x.restore();
    }
    x.globalAlpha = 1;
  };

  /* ---- solid things. kinds: flat (petal, leaf: flutters, turns over, settles) · heavy (sweet, coin, gift: bounces) ---- */
  const DEVA = '"Nirmala UI","Noto Serif Devanagari","Noto Sans Devanagari","Kohinoor Devanagari",Mangal,serif';
  const add = (s, n, o) => { if (s.body.length > 420 * s.q + 40) return null; const z = o.z || R(.55, 1.25), b = Object.assign({ n, x: R(-.04, 1.04) * s.w, y: -70, z, h: 30, vx: 0, vy: 0, rot: R(0, TAU), vr: R(-1.6, 1.6), f: R(0, TAU), vf: R(1.6, 4.4), ph: R(0, TAU), sw: R(.7, 1.5), am: R(22, 60), vt: R(70, 130), kind: 'flat', e: .45, floor: s.floor - R(0, 26) * z }, o); b.h *= z; b.vt *= .5 + z * .6; s.body.push(b); return b; };
  const bedOf = s => { if (!s.bed) { const c = cv(s.w * s.d, s.h * s.d); s.bed = c.getContext('2d'); s.bed.setTransform(s.d, 0, 0, s.d, 0, 0); } return s.bed; };
  const drawBody = (x, s, b, ground) => {
    const c = b.kind === 'flat' ? cos(b.f) : 1, sy = b.kind === 'flat' ? (Math.abs(c) < .12 ? .12 : Math.abs(c)) : 1, big = b.z > 1.17 && !ground;
    if (!s.lit) { x.save(); x.globalAlpha = ground ? .26 : .17; x.translate(b.x + (ground ? 2 : 9 * b.z), b.y + (ground ? 3 : 15 * b.z)); x.rotate(b.rot); x.scale(1, sy); if (b.n) spr(x, b.n, b.h, dark); else if (b.sheet) { x.fillStyle = 'rgba(20,10,4,.8)'; x.fillRect(-b.h * .3, -b.h / 2, b.h * .6, b.h); } x.restore(); }
    x.save(); x.globalAlpha = b.al == null ? 1 : b.al; x.translate(b.x, b.y); x.rotate(b.rot); x.scale(1, sy * (c < 0 && b.kind === 'flat' ? -1 : 1));
    if (b.paint) b.paint(x, b, c); else { spr(x, b.n, b.h, big ? soft : null); if (b.kind === 'flat' && !ground && (sy < .75 || c < 0)) { x.globalAlpha = c < 0 ? .22 : (.75 - sy) * .45; spr(x, b.n, b.h, dark); } }
    if (b.txt) { x.scale(1, c < 0 && b.kind === 'flat' ? -1 : 1); if (c > 0 || b.kind !== 'flat') { x.globalAlpha = .95; x.fillStyle = b.tc || '#b3101c'; x.font = '700 ' + (b.h * (b.ts || .2)).toFixed(1) + 'px ' + DEVA; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.txt, 0, b.h * (b.ty || 0)); } }
    x.restore();
  };
  const bodies = (s, dt) => {
    const x = s.main, a = s.body; let n = 0;
    for (let i = 0; i < a.length; i++) {
      const b = a[i]; b.t = (b.t || 0) + dt;
      if (b.move) { if (b.move(b, dt, s) === false) continue; }
      else if (b.kind === 'flat') {                       // terminal speed changes with how it faces the air, so it swings and slips
        const face = Math.abs(cos(b.f)); b.f += b.vf * dt * (.5 + face); b.rot += b.vr * dt * .6; b.ph += b.sw * dt * 2;
        b.x += (s.wind + sin(b.ph) * b.am + sin(b.f) * 26) * dt; b.vy += (b.vt * (1.35 - face * .6) - b.vy) * min(1, dt * 3); b.y += b.vy * dt;
        if (b.y > b.floor && b.vy > 0) { b.y = b.floor; b.f = R(.9, 1.15) * (rnd() < .5 ? 1 : -1); if (!s.noBed) drawBody(bedOf(s), s, b, true); continue; }
      } else {
        b.vy += 1150 * dt; b.vy *= 1 - .12 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
        const fl = b.floor - b.h * .34; if (b.y > fl) { b.y = fl; if (Math.abs(b.vy) < 90) { b.vr = 0; b.vy = 0; if (b.flatEnd) b.rot = 0; drawBody(bedOf(s), s, b, true); continue; } b.vy *= -b.e; b.vx = b.vx * .7 + R(-30, 30); b.vr = b.vx / b.h * 1.4; if (b.clink) b.clink(s, b); }
      }
      if (b.y > s.h + 160 || b.y < -400 || b.x < -300 || b.x > s.w + 300) continue;
      drawBody(x, s, b, false); a[n++] = b;
    }
    a.length = n;
  };
  /* a shower: list of [picture, smallest, largest, options]; per second for a usual screen */
  const shower = (s, list, per, till) => {
    let acc = 0; s.act.push((dt, t) => { if (till && t > till && !s.o.loop) return false; if (!s.o.loop && !till && t > s.dur - 3.5) return false; acc += per * s.k * s.q * dt * min(1, .35 + t / 2); while (acc >= 1) { acc--; const p = pick(list); add(s, p[0], Object.assign({ h: R(p[1], p[2]) * (p[0][1] === '_' && p[0][0] === 'p' ? 1.35 : 1) }, typeof p[3] === 'function' ? p[3](s) : p[3])); } });
  };
  const heavy = o => () => Object.assign({ kind: 'heavy', y: R(-160, -60), vx: R(-40, 40), vr: R(-5, 5), vy: R(0, 160) }, o);
  const dust = (s, cols, per, o) => { let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3) return false; acc += per * s.k * s.q * dt; while (acc >= 1) { acc--; const r = R(o && o.min || 1, o && o.max || 2.6), c = pick(cols); add(s, null, { h: r * 2, vt: R(50, 120), am: R(10, 40), kind: 'flat', paint: (x, b) => { x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, r, r * (o && o.long || 1), 0, 0, TAU); x.fill(); } }); } }); };

  /* ---- a burning flame, on the glow canvas ---- */
  const flame = (x, X, Y, H, t, seed) => {
    const f = .86 + .1 * sin(t * 11 + seed) + .07 * sin(t * 23.7 + seed * 2.3), h = H * f, sw = H * (.1 * sin(t * 5.1 + seed) + .05 * sin(t * 13 + seed * 3)), w = H * .2;
    halo(x, WARM, X, Y - h * .45, H * 1.7, .2 * f);
    [[1, w, 'rgba(255,96,10,.5)'], [.86, w * .78, 'rgba(255,176,40,.8)'], [.62, w * .5, 'rgba(255,244,190,.95)']].forEach(l => { const q = h * l[0]; x.fillStyle = l[2]; x.beginPath(); x.moveTo(X, Y); x.bezierCurveTo(X - l[1] * 1.5, Y - q * .22, X - l[1] * .7 + sw * .4, Y - q * .62, X + sw, Y - q); x.bezierCurveTo(X + l[1] * .7 + sw * .4, Y - q * .62, X + l[1] * 1.5, Y - q * .22, X, Y); x.fill(); });
    x.fillStyle = 'rgba(70,120,255,.35)'; x.beginPath(); x.ellipse(X, Y - h * .05, w * .5, h * .08, 0, 0, TAU); x.fill();
  };
  const WICK = [.567, -.01];                                   // where the wick of the diya picture is, from its middle, as a part of its height
  const diyaAt = (s, x, gl, X, Y, H, t, seed, on, dim) => {
    x.save(); x.translate(X, Y); if (s.lit) { x.save(); x.globalAlpha = .5; x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(0, H * .5, H * .75, H * .14, 0, 0, TAU); x.fill(); x.restore(); } spr(x, 'diya', H); if (s.lit && on < 1) { x.globalAlpha = .55 * (1 - on); spr(x, 'diya', H, dark); } x.restore();
    if (on > 0) { const fx = X + H * WICK[0], fy = Y + H * WICK[1]; flame(gl, fx, fy + 1, H * .72 * on, t, seed); lamp(s, fx, fy, H * 5.2 * (dim || 1), .62 * on * (.92 + .08 * sin(t * 12 + seed)), WARM); }
  };
  const diyaRow = (s, o) => {
    o = o || {}; const n = clamp(Math.round(s.w / (o.gap || 92)), 4, 22), H = clamp(s.w / 34, 26, o.big || 42), L = [];
    for (let i = 0; i < n; i++) L.push([(i + .5) * s.w / n, s.h - H * .62 - (i % 2 ? H * .35 : 0), R(.94, 1.08), R(0, 9), (o.at || .3) + Math.abs(i - (n - 1) / 2) * .12]);
    L.sort((a, b) => a[1] - b[1]); s.floor = min(s.floor, s.h - H * .3);
    s.front.push((x, gl, dt, t) => L.forEach(d => diyaAt(s, x, gl, d[0], d[1], H * d[2], t, d[3], ease(clamp((t - d[4]) * 2.5, 0, 1)))));
  };
  const night = (s, a, top, bot) => { s.night = [[0, top || '4,7,26', a], [.6, bot || '10,14,40', a * .97], [1, bot || '16,14,34', a * .9]]; s.lit = true; };
  const stars = (s, n, low) => { const L = Array.from({ length: n * s.k | 0 }, () => [rnd() * s.w, Math.pow(rnd(), 1.4) * s.h * (low || .62), R(.5, 1.5), R(0, 9), R(.8, 3)]); s.back.push((x, gl, dt, t) => { x.fillStyle = '#eef3ff'; L.forEach(q => { x.globalAlpha = clamp((.45 + .4 * sin(t * q[4] + q[3])) * s.skyA, 0, 1); x.beginPath(); x.arc(q[0], q[1], q[2], 0, TAU); x.fill(); }); x.globalAlpha = 1; }); };
  const moon = (s, n, X, Y, H, o) => s.back.push((x, gl, dt, t) => { const y = Y + (1 - ease(clamp(t / 3, 0, 1))) * (o && o.rise || 40); lamp(s, X, y, H * 3.4, .34, '215,225,255'); haze(x, '205,218,255', X, y, H * 2.1, .3 * s.skyA); x.save(); x.globalAlpha = s.skyA; x.translate(X, y); if (o && o.rot) x.rotate(o.rot); spr(x, n, H); x.restore(); });
  const clouds = (s, n, y0, y1, c, a) => { const L = Array.from({ length: n }, () => ({ x: R(-.1, 1.1) * s.w, y: R(y0, y1) * s.h, r: R(.1, .2) * max(s.w, 700), v: R(6, 18), k: (rnd() * 3) | 0, a: R(.6, 1) * a })); s.back.push((x, gl, dt) => { L.forEach(q => { q.x += q.v * dt; if (q.x - q.r > s.w) q.x = -q.r; x.globalAlpha = q.a * s.skyA; x.drawImage(puffOf(c)[q.k], q.x - q.r, q.y - q.r * .32, q.r * 2, q.r * .64); }); x.globalAlpha = 1; }); };

  /* ---------------- fireworks ---------------- */
  const SETS = [[RED, GOLD], [GREEN, WHITE], [BLUE, WHITE], [VIO, PINK], [GOLD, RED], [PINK, CYAN], [CYAN, GOLD], [GOLD, GREEN]];
  const burst = (s, x, y, type, cols, z) => {
    z = (z || 1) * clamp(s.h / 900, .55, 1.15); const q = s.q * clamp(s.k + .25, .6, 1.2), c = cols || pick(SETS), v0 = 385 * z;
    const ball = (n, f) => { n = n * q | 0; for (let i = 0; i < n; i++) { const u = R(-1, 1), a = R(0, TAU), r = Math.sqrt(1 - u * u); f(cos(a) * r, sin(a) * r, i); } };
    if (type === 'peony') ball(120, (a, b) => { const v = v0 * R(.9, 1.05); spark(s, x, y, a * v, b * v, { c: c[0], c2: c[1], life: R(1.3, 1.9), drag: 1.7, g: 70, w: 2.1, halo: 5 }); });
    else if (type === 'chrys') ball(110, (a, b) => { const v = v0 * R(1.0, 1.18); spark(s, x, y, a * v, b * v, { c: c[0], c2: c[1], life: R(1.7, 2.5), drag: 1.45, g: 85, w: 1.9, each: (S_, p, dt) => { if (rnd() < dt * 9) spark(S_, p.x, p.y, R(-9, 9), R(-9, 9), { c: c[1], life: R(.3, .8), w: 1.1, g: 40 }); } }); });
    else if (type === 'willow') ball(85, (a, b) => { const v = v0 * R(.75, 1.05); spark(s, x, y, a * v, b * v - 40, { c: GOLD, c2: WARM, life: R(2.6, 3.8), drag: 1.25, g: 105, w: 1.7, each: (S_, p, dt) => { if (rnd() < dt * 15) spark(S_, p.x, p.y, R(-6, 6), R(-4, 10), { c: GOLD, life: R(.4, 1.1), w: 1, g: 45, tw: R(5, 9), cold: 1 }); } }); });
    else if (type === 'palm') { const n = 13; for (let i = 0; i < n; i++) { const a = i / n * TAU + R(-.1, .1), v = v0 * R(.8, 1.1); spark(s, x, y, cos(a) * v, sin(a) * v * .8 - 90, { c: GOLD, life: R(1.9, 2.5), drag: 1.1, g: 150, w: 3.4, halo: 9, each: (S_, p, dt) => { for (let j = 0; j < 2; j++) if (rnd() < dt * 50) spark(S_, p.x, p.y, R(-22, 22), R(-22, 22), { c: WARM, life: R(.3, .9), w: 1.2, g: 70 }); } }); } ball(40, (a, b) => spark(s, x, y, a * v0 * .4, b * v0 * .4, { c: c[0], life: 1.1, drag: 1.5, w: 1.8, halo: 4 })); }
    else if (type === 'ring') { const n = 60 * q | 0, tl = R(.3, .8), ro = R(0, PI); for (let i = 0; i < n; i++) { const a = i / n * TAU, X = cos(a), Y = sin(a) * tl; spark(s, x, y, (X * cos(ro) - Y * sin(ro)) * v0 * 1.1, (X * sin(ro) + Y * cos(ro)) * v0 * 1.1, { c: c[0], life: R(1.4, 1.7), drag: 1.7, g: 60, w: 2.3, halo: 6 }); } ball(60, (a, b) => spark(s, x, y, a * v0 * .5, b * v0 * .5, { c: c[1], life: R(1, 1.5), drag: 1.6, w: 1.9, halo: 4 })); }
    else if (type === 'crackle') ball(80, (a, b) => { const v = v0 * R(.7, 1); spark(s, x, y, a * v, b * v, { c: c[0], life: R(1.1, 1.8), drag: 1.7, g: 70, w: 1.6, halo: 3, end: (S_, p) => { for (let i = 0; i < 5; i++) { const g = R(0, TAU), w = R(60, 170); spark(S_, p.x, p.y, cos(g) * w, sin(g) * w, { c: WHITE, life: R(.12, .3), w: 1.4, drag: 4, halo: i ? 0 : 9 }); } } }); });
    else if (type === 'glitter') ball(150, (a, b) => { const v = v0 * R(.3, 1.2); spark(s, x, y, a * v, b * v, { c: pick([WHITE, c[0], c[0], GOLD]), life: R(2.4, 4), drag: 1.9, g: 34, w: 1.2, halo: 7, tw: R(1.6, 4), cold: 1 }); });
    else if (type === 'heart') { const n = 90 * q | 0; for (let i = 0; i < n; i++) { const a = i / n * TAU, X = 16 * Math.pow(sin(a), 3) / 17, Y = -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 17; spark(s, x, y, X * v0 * 1.1, Y * v0 * 1.1, { c: c[0], life: R(1.7, 2.1), drag: 1.6, g: 45, w: 2.3, halo: 6 }); } }
    else if (type === 'multi') { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, cc = pick(SETS); spark(s, x, y, cos(a) * v0 * .95, sin(a) * v0 * .95, { c: GOLD, life: .55, drag: 1.4, w: 2.6, halo: 6, end: (S_, p) => { for (let j = 0; j < 26 * q; j++) { const g = R(0, TAU), v = v0 * R(.25, .5); spark(S_, p.x, p.y, cos(g) * v, sin(g) * v, { c: cc[0], c2: cc[1], life: R(.8, 1.3), drag: 1.8, w: 1.8, halo: 4 }); } flash(S_, p.x, p.y, 240 * z, .4, cc[0], .4); } }); } }
    halo(s.glow, WHITE, x, y, 60 * z, 1); flash(s, x, y, 640 * z, .92, c[0], type === 'willow' || type === 'glitter' ? 1.5 : 1);
    for (let i = 0; i < 5; i++) puff(s, x + R(-40, 40), y + R(-40, 40), { r: R(40, 70) * z, vr: 26, life: R(3, 5), a: .13, c: '150,150,175', vy: 6 });
  };
  const rocket = (s, o) => {                                   // climbs on its own fire, then bursts at the top
    o = o || {}; const x = o.x == null ? R(.1, .9) * s.w : o.x, y1 = o.y == null ? R(.13, .4) * s.h : o.y, g = 270, y0 = s.h - 24, v = Math.sqrt(2 * g * (y0 - y1)), T = v / g * .93;
    spark(s, x, y0, R(-26, 26), -v, { g, drag: 0, life: T, w: 2.2, c: WARM, halo: 7, each: (S_, p, dt) => { for (let i = 0; i < 3; i++) if (rnd() < dt * 46) spark(S_, p.x, p.y, R(-16, 16), R(20, 110), { c: rnd() < .5 ? GOLD : WARM, life: R(.2, .75), w: 1.2, g: 120 }); if (rnd() < dt * 7) puff(S_, p.x, p.y, { r: 5, vr: 12, life: 1.8, a: .13, c: '170,165,170' }); lamp(S_, p.x, p.y, 110, .35, WARM); }, end: (S_, p) => burst(S_, p.x, p.y, o.type || pick(['peony', 'peony', 'chrys', 'chrys', 'willow', 'palm', 'ring', 'crackle', 'glitter', 'glitter', 'multi']), o.cols, o.z) });
    puff(s, x, y0, { r: 14, vr: 34, life: 2, a: .25, c: '180,175,175' });
  };
  const show = (s, from, gap, o) => { let nx = from; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3.6) return false; if (t >= nx) { rocket(s, o && o(t)); if (rnd() < .35) rocket(s, o && o(t)); nx = t + R(gap * .6, gap * 1.4) / max(.6, s.q); } }); };
  const anar = (s, x, at, dur, z) => {                         // flower pot: a fountain of sparks that swells, roars and dies
    const H = clamp(s.h / 17, 34, 58) * (z || 1), Y = s.h - H * .55, g = 640, vm = Math.sqrt(2 * g * s.h * .52 * (z || 1)); let acc = 0;
    s.front.push((m, gl, dt, t) => {
      if (s.o.loop && t > at + dur + 1.5) return false; m.save(); m.translate(x, Y); spr(m, 'anar', H); m.restore(); if (t < at || t > at + dur || (s.over && !s.o.loop)) return;
      const u = (t - at) / dur, p = min(1, u * 5) * min(1, (1 - u) * 4), fl = .8 + .2 * sin(t * 31) * sin(t * 17), top = Y - H * .5; acc += 330 * s.q * p * dt;
      while (acc >= 1) { acc--; const a = R(-1, 1) * R(.05, .3), v = vm * p * R(.55, 1.04) * fl, big = rnd() < .16; spark(s, x + R(-2, 2), top, sin(a) * v, -cos(a) * v, { g, drag: .35, life: R(.8, 1.7), c: rnd() < .55 ? GOLD : WHITE, c2: WARM, turn: .5, w: big ? 2.4 : 1.5, halo: big ? 6 : 0, floor: s.h - 5, end: big ? (S_, q) => { for (let i = 0; i < 6; i++) { const b = R(0, TAU), w = R(40, 150); spark(S_, q.x, q.y, cos(b) * w, sin(b) * w, { c: WHITE, life: R(.1, .28), w: 1.1, drag: 3 }); } } : null }); }
      halo(gl, GOLD, x, top - 8, 46 * p * fl, .9); lamp(s, x, top - s.h * .16 * p, s.h * .72, .9 * p * fl, GOLD); lamp(s, x, top, s.h * .3, .5 * p, WHITE);
      if (rnd() < dt * 5) puff(s, x + R(-10, 10), top - 20, { vy: -70, r: 16, vr: 44, life: R(3, 4.5), a: .16, c: '190,170,150' });
    });
  };
  const phuljhari = (s, side, at, dur) => {                    // a sparkler being waved: star-like needles of light around a white-hot tip
    const L = clamp(s.h * .2, 90, 170); let acc = 0, ph = R(0, 9);
    s.front.push((m, gl, dt, t) => {
      if (t < at) return; if (t > at + dur + .6) return false; const u = clamp((t - at) / dur, 0, 1), into = ease(clamp((t - at) * 1.6, 0, 1)) * ease(clamp((at + dur + .6 - t) * 2, 0, 1)), w = 1.5 + .7 * sin(t * .7 + ph);
      const cx = side < 0 ? s.w * .13 : s.w * .87, hx = cx + sin(t * w * 1.9 + ph) * 36 - side * 20, hy = s.h + 30 - into * (s.h * .2) + cos(t * w * 1.7) * 18, an = -PI / 2 - side * .45 + sin(t * 2.6 + ph) * .55, l = L * (1 - u * .62), tx = hx + cos(an) * l, ty = hy + sin(an) * l, ex = hx + cos(an) * L, ey = hy + sin(an) * L;
      m.lineCap = 'round'; m.strokeStyle = '#8d8f94'; m.lineWidth = 2; m.beginPath(); m.moveTo(hx - cos(an) * L * .5, hy - sin(an) * L * .5); m.lineTo(ex, ey); m.stroke(); m.strokeStyle = '#4b4a4c'; m.lineWidth = 4.5; m.beginPath(); m.moveTo(hx + cos(an) * L * .1, hy + sin(an) * L * .1); m.lineTo(tx, ty); m.stroke(); m.strokeStyle = 'rgba(255,90,20,.7)'; m.lineWidth = 2.4; m.beginPath(); m.moveTo(tx, ty); m.lineTo(tx + cos(an) * 14, ty + sin(an) * 14); m.stroke();
      if (u >= 1) return; acc += 300 * s.q * dt;
      while (acc >= 1) { acc--; const a = R(0, TAU), v = R(160, 620); spark(s, tx, ty, cos(a) * v, sin(a) * v, { c: rnd() < .7 ? WHITE : GOLD, c2: WARM, life: R(.12, .4), drag: 3.2, g: 220, w: R(.9, 1.7), end: rnd() < .3 ? (S_, q) => { for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + R(0, 1), k = R(50, 150); spark(S_, q.x, q.y, cos(b) * k, sin(b) * k, { c: WHITE, life: R(.06, .16), w: 1, drag: 4 }); } } : null }); }
      halo(gl, WHITE, tx, ty, R(26, 36), 1); lamp(s, tx, ty, s.h * .5, .8 * R(.85, 1), WHITE); if (rnd() < dt * 4) puff(s, tx, ty, { vy: -40, r: 8, vr: 26, life: 2.6, a: .14, c: '200,200,205' });
    });
  };
  const chakri = (s, x, at, dur) => {                          // ground spinner: a whirling disc of sparks
    let acc = 0, a = 0; const y = s.h - 30;
    s.front.push((m, gl, dt, t) => {
      if (s.o.loop && t > at + dur + 1.5) return false; const on = t > at && t < at + dur && !(s.over && !s.o.loop), u = (t - at) / dur, p = on ? min(1, u * 6) * min(1, (1 - u) * 4) : 0, X = x + (on ? sin(u * 14) * 26 : 0); a += dt * (4 + 34 * p) * (p ? 1 : 0);
      m.save(); m.translate(X, y); m.scale(1, .5); m.rotate(a); spr(m, 'chakri', 36); m.restore(); if (!p) return; acc += 420 * s.q * p * dt;
      while (acc >= 1) { acc--; const b = a + pick([0, PI]) + R(-.25, .25), v = R(180, 430) * p; spark(s, X + cos(b) * 15, y + sin(b) * 6, -sin(b) * v + cos(b) * 60, cos(b) * v * .34 + sin(b) * 20 - R(0, 34), { c: pick([GOLD, WHITE, GREEN, GOLD]), c2: WARM, life: R(.35, .85), g: 170, drag: 1.6, w: 1.6, floor: s.h - 4 }); }
      halo(gl, GOLD, X, y, 40 * p, .9); lamp(s, X, y, s.h * .42, .7 * p, GOLD);
    });
  };

  /* ---------------- water at the foot of the page ---------------- */
  const water = (s, top, c, deep) => {
    const y0 = s.h * top, L = Array.from({ length: 90 * s.k | 0 }, () => [rnd(), Math.pow(rnd(), 1.5), R(0, 9), R(.6, 1.6)]); s.water = y0;
    s.back.push((x, gl, dt, t) => {
      x.globalAlpha = s.skyA; const g = x.createLinearGradient(0, y0, 0, s.h); g.addColorStop(0, 'rgba(' + c + ',.72)'); g.addColorStop(1, 'rgba(' + deep + ',.94)'); x.fillStyle = g; x.fillRect(0, y0, s.w, s.h - y0);
      L.forEach(q => { const y = y0 + (s.h - y0) * (1 - q[1]), n = (y - y0) / (s.h - y0), w = (18 + 90 * n) * q[3], X = ((q[0] * 1.2 + t * .008 * (.4 + n)) % 1.2 - .1) * s.w + sin(t * .9 + q[2]) * 9; x.globalAlpha = s.skyA * (.05 + .13 * (.5 + .5 * sin(t * 1.7 + q[2]))); x.fillStyle = '#dbeafe'; x.beginPath(); x.ellipse(X, y, w, .7 + 1.3 * n, 0, 0, TAU); x.fill(); }); x.globalAlpha = 1;
      s.light.forEach(l => { if (l.y > y0 + (s.h - y0) * .96 || l.a < .12) return; const src = max(l.y, y0), n = min(26, (s.h - src) / 7); for (let i = 1; i < n; i++) { const y = max(y0, l.y) + i * 7, k = i / n; gl.globalAlpha = clamp(l.a * .34 * (1 - k), 0, 1); gl.fillStyle = 'rgb(' + l.c + ')'; const w = (5 + 15 * k + l.r * .025) * (.6 + .4 * sin(t * 3.3 + i * 1.7 + l.x)); gl.beginPath(); gl.ellipse(l.x + sin(t * 2.4 + i * .9 + l.x) * (2 + 8 * k), y, max(1, w), 1.5, 0, 0, TAU); gl.fill(); } gl.globalAlpha = 1; });
    });
  };
  const afloat = (s, n, what) => {                             // leaf boats with a diya, lotuses — drifting and bobbing
    const L = Array.from({ length: n }, (_, i) => { const d = (i + .5) / n; return { d, x: ((i * .618) % 1) * 1.2 - .1, v: R(6, 14) * (.5 + d), p: R(0, 9), w: what[i % what.length] }; });
    s.front.push((x, gl, dt, t) => L.forEach(b => { b.x += b.v * dt / s.w; if (b.x > 1.12) b.x = -.12; const y = s.water + (s.h - s.water) * (.12 + .74 * b.d) + sin(t * 1.3 + b.p) * 2.5, X = b.x * s.w, H = (20 + 38 * b.d) * clamp(s.w / 1100, .7, 1.1), ro = sin(t * 1.1 + b.p) * .05;
      const h = b.w === 'boat' ? H * .82 : b.w === 'diya' ? H * .85 : H; x.save(); x.translate(X, y); x.save(); x.globalAlpha = .3 * s.skyA; x.scale(1, -.7); x.translate(0, -h * .95); spr(x, b.w, h, dark); x.restore(); x.rotate(ro); spr(x, b.w, h); x.restore();
      if (b.w !== 'lotus') { const fx = X + (b.w === 'diya' ? h * WICK[0] : 0), fy = y - h * (b.w === 'diya' ? .01 : .3), on = ease(clamp(t * 1.2 - b.d, 0, 1)); flame(gl, fx, fy, H * .6 * on, t, b.p); lamp(s, fx, fy, H * 5, .6 * on, WARM); } }));
  };

  /* ---------------- a rangoli / pookalam that is laid before your eyes ---------------- */
  const mandala = (s, rings, o) => {
    const RR = min(s.w * .3, s.h * .42), cx = s.w / 2, cy = s.h - RR * .4 - 8, sq = .36, tg = []; s.noBed = false;
    rings.forEach((r, ri) => { const n = r[1]; for (let l = 0; l < (r[4] || 1); l++) for (let i = 0; i < n; i++) { const a = (i + (l % 2) * .5) / n * TAU + (r[5] || 0), rad = (r[0] + l * .035 + (r[3] ? r[3] * sin(a * 8) : 0)) * RR; tg.push({ x: cx + cos(a) * rad, y: cy + sin(a) * rad * sq, c: Array.isArray(r[2]) ? r[2][i % r[2].length] : r[2], at: .3 + ri * (o.step || .9) + rnd() * 1.4 + i / n * .5 }); } });
    tg.sort((a, b) => a.at - b.at); let i = 0; const nn = tg.length;
    s.act.push((dt, t) => { while (i < nn && tg[i].at < t) { const q = tg[i++]; if (s.q < .5 && i % 2) continue; const sx = q.x + R(-160, 160), T = R(1.1, 1.9), pw = o.powder;
      const b = add(s, pw ? null : q.c, { z: 1, h: pw ? R(5, 8) : R(o.a || 15, o.b || 21), x: sx, y: -30, f: R(0, 6), move: (b, d) => { const u = min(1, b.t / T); b.x = sx + (q.x - sx) * ease(u) + sin(b.t * 5 + b.ph) * 20 * (1 - u); b.y = -30 + (q.y + 30) * u * u * (.4 + .6 * u) + 0; b.f += d * 6 * (1 - u); b.rot += d * 3 * (1 - u); if (u >= 1) { const x = bedOf(s); if (pw) { for (let j = 0; j < 9; j++) { x.globalAlpha = R(.35, .9); x.fillStyle = q.c; x.beginPath(); x.arc(q.x + R(-6, 6), q.y + R(-2.6, 2.6), R(.8, 2.6), 0, TAU); x.fill(); } x.globalAlpha = 1; } else { b.f = 1.0; b.y = q.y; drawBody(x, s, b, true); } return false; } } });
      if (b && pw) b.paint = x => { x.fillStyle = q.c; for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(cos(j * 2.1) * 3, sin(j * 2.1) * 3, 1.8, 0, TAU); x.fill(); } }; } return i < nn; });
    s.dur = max(s.dur, tg[nn - 1].at + 5.5);
  };

  /* ---------------- Holi, snow, rain, fire, paper, balloons, birds ---------------- */
  const gulal = (s, cols, per, o) => { o = o || {}; let nx = .1; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3.4) return false; if (t < nx) return; nx = t + R(.5, 1.5) / per; const c = pick(cols), side = rnd(), x = side < .38 ? -20 : side < .76 ? s.w + 20 : R(.15, .85) * s.w, y = side < .76 ? R(.45, .95) * s.h : s.h + 10, tox = side < .38 ? 1 : side < .76 ? -1 : 0, n = (o.n || 15) * s.q | 0;   // a handful thrown: it leaves fast, billows and hangs
    for (let i = 0; i < n; i++) { const v = R(200, 1150), a = tox ? (tox > 0 ? 0 : PI) - tox * R(.15, .75) : -PI / 2 + R(-.35, .35); puff(s, x, y, { vx: cos(a) * v, vy: sin(a) * v, drag: 2.3, g: 16, r: R(16, 38), vr: R(50, 110), life: R(2.6, 4.6), a: R(.5, .85) * (o.a || 1), c, top: rnd() < .4 }); }
    for (let i = 0; i < n * 3; i++) { const v = R(300, 1300), a = (tox ? (tox > 0 ? 0 : PI) - tox * R(.05, .95) : -PI / 2 + R(-.6, .6)), r = R(.8, 2.4), b = add(s, null, { x, y, h: r * 2, z: 1, vt: 110, am: 14 }); if (b) { b.vx = cos(a) * v; b.vy = sin(a) * v; b.move = (q, d) => { const k = Math.exp(-2.2 * d); q.vx *= k; q.vy = q.vy * k + 120 * d; q.x += q.vx * d; q.y += q.vy * d; return q.t < 4; }; b.paint = z => { z.fillStyle = 'rgb(' + c + ')'; z.beginPath(); z.arc(0, 0, r, 0, TAU); z.fill(); }; } } }); };
  const splat = (s, x, y, c, r) => { const b = bedOf(s); b.fillStyle = 'rgb(' + c + ')'; b.globalAlpha = .55; b.beginPath(); const n = 64; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = r * (1 + .28 * sin(a * 3 + x) + .2 * sin(a * 7 + y)); b[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q); } b.fill(); for (let i = 0; i < 16; i++) { const a = R(0, TAU), d = r * R(1.2, 2.6); b.beginPath(); b.ellipse(x + cos(a) * d, y + sin(a) * d, R(1, r * .2), R(1, r * .13), a, 0, TAU); b.fill(); } b.globalAlpha = .4; b.fillRect(x - r * .3, y, r * .1, r * R(1.4, 3)); b.fillRect(x + r * .25, y, r * .08, r * R(1, 2.4)); b.globalAlpha = 1; };
  const pichkari = (s, side, at, c) => {                        // a jet of coloured water that arcs across and splashes on the page
    const x0 = side < 0 ? -10 : s.w + 10, y0 = s.h * .86; let acc = 0; s.act.push((dt, t) => { if (t < at) return; if (t > at + 1.7) return false; const u = (t - at) / 1.7, an = .75 + .35 * sin(u * 4); acc += 200 * s.q * dt; while (acc >= 1) { acc--; const v = R(.95, 1.05) * Math.sqrt(s.w * 760), r = R(1.6, 4.6), ty = R(.2, .8) * s.h, b = add(s, null, { x: x0, y: y0, z: 1, h: r * 2 }); if (!b) continue; b.vx = -side * cos(an) * v; b.vy = -sin(an) * v; b.life = R(.55, 1.5); b.move = (q, d) => { q.vy += 900 * d; q.x += q.vx * d; q.y += q.vy * d; q.rot = Math.atan2(q.vy, q.vx); if (q.t > q.life) { if (rnd() < .16 && q.x > 0 && q.x < s.w && q.y > 0) splat(s, q.x, q.y, c, R(7, 24)); return false; } }; b.paint = z => { z.fillStyle = 'rgba(' + c + ',.86)'; z.beginPath(); z.ellipse(0, 0, r * 2.2, r, 0, 0, TAU); z.fill(); z.fillStyle = 'rgba(255,255,255,.55)'; z.beginPath(); z.arc(r * .5, -r * .3, r * .32, 0, TAU); z.fill(); }; } }); };
  const snow = (s, n) => {
    const m = n * s.k | 0, F = Array.from({ length: m }, () => ({ x: rnd() * s.w, y: rnd() * -s.h, z: Math.pow(rnd(), 1.6), p: R(0, 9) })), col = new Float32Array(Math.ceil(s.w / 8) + 2);
    s.front.push((x, gl, dt, t) => {
      const gust = sin(t * .5) * 26 + s.wind, lim = m * clamp(s.q + .2, .4, 1);
      for (let i = 0; i < lim; i++) { const f = F[i], r = 1.1 + f.z * 4.6; f.y += (34 + 88 * f.z) * dt; f.x += (gust * (.4 + f.z) + sin(t * 1.4 + f.p) * 16) * dt; if (f.x < -10) f.x += s.w + 20; if (f.x > s.w + 10) f.x -= s.w + 20; const c = clamp(f.x / 8 | 0, 0, col.length - 1); if (f.y > s.h - col[c]) { if (f.z < .8 && col[c] < 44) { col[c] += 3 * r / 3; if (c) col[c - 1] += .25; col[c + 1] += .25; } f.y = R(-60, -5); f.x = rnd() * s.w; }
        x.globalAlpha = f.z > .86 ? .5 : .92; if (f.z > .86) { const q = r * 2.6; x.drawImage(hazeOf('255,255,255'), f.x - q, f.y - q, q * 2, q * 2); } else if (r > 2.4) { x.drawImage(hazeOf('255,255,255'), f.x - r * 1.5, f.y - r * 1.5, r * 3, r * 3); } else { x.fillStyle = '#fff'; x.beginPath(); x.arc(f.x, f.y, r * .62, 0, TAU); x.fill(); } }
      x.globalAlpha = 1; for (let i = 1; i < col.length - 1; i++) col[i] += ((col[i - 1] + col[i + 1]) / 2 - col[i]) * min(1, dt * 3);
      const g = x.createLinearGradient(0, s.h - 46, 0, s.h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#bcd0ea'); x.fillStyle = g; x.beginPath(); x.moveTo(0, s.h); for (let i = 0; i < col.length; i++) x.lineTo(i * 8, s.h - col[i]); x.lineTo(s.w, s.h); x.fill();
    });
  };
  const rain = (s, n) => {
    const D = Array.from({ length: n * s.k | 0 }, () => ({ x: R(-.1, 1.1) * s.w, y: rnd() * s.h, z: R(.4, 1) })), P = [];
    s.front.push((x, gl, dt, t) => { const p = clamp(t / 1.5, 0, 1), lim = D.length * p * clamp(s.q + .15, .4, 1); x.lineCap = 'round'; for (let i = 0; i < lim; i++) { const d = D[i], v = 1050 + 750 * d.z; d.y += v * dt; d.x -= v * .1 * dt; if (d.y > s.h - (1 - d.z) * 60) { if (rnd() < .55) P.push([d.x, s.h - (1 - d.z) * 60, 0, d.z]); d.y = R(-160, 0); d.x = R(-.02, 1.14) * s.w; } const l = 18 + 26 * d.z; x.strokeStyle = 'rgba(205,222,250,' + (.12 + .34 * d.z) + ')'; x.lineWidth = .6 + d.z; x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x + l * .1, d.y - l); x.stroke(); }
      x.lineWidth = 1; for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q[2] += dt * 3.6; if (q[2] >= 1) { P.splice(i, 1); continue; } x.strokeStyle = 'rgba(215,230,255,' + .6 * (1 - q[2]) + ')'; x.beginPath(); x.ellipse(q[0], q[1], 3 + 11 * q[2] * q[3], 1 + 3 * q[2] * q[3], 0, 0, TAU); x.stroke(); if (q[2] < .5) { x.fillStyle = 'rgba(225,236,255,.7)'; for (let j = -1; j < 2; j++) x.fillRect(q[0] + j * q[2] * 16, q[1] - sin(q[2] * TAU) * 9 * q[3], 1.4, 1.4); } } });
  };
  const bolt = (s, x, y, a, w, depth) => { let X = x, Y = y; const g = s.glow, len = depth ? R(5, 12) : 60; g.lineCap = 'round'; for (let i = 0; i < len && Y < s.h * .8; i++) { const nx = X + cos(a) * 12 + R(-13, 13), ny = Y + sin(a) * 12 + R(-3, 7); g.strokeStyle = 'rgba(140,165,255,.35)'; g.lineWidth = w * 4.5; g.beginPath(); g.moveTo(X, Y); g.lineTo(nx, ny); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.lineTo(nx, ny); g.stroke(); X = nx; Y = ny; if (rnd() < .1 && (depth || 0) < 2) bolt(s, X, Y, a + R(-.95, .95), w * .5, (depth || 0) + 1); } };
  const lightning = (s, at) => { let nx = at, again = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 2) return false; if (again && t > again) { again = 0; flash(s, s.bx, s.h * .1, max(s.w, s.h) * 1.1, .5, '205,216,255', .55); } if (t > nx) { s.bx = R(.15, .85) * s.w; bolt(s, s.bx, -5, PI / 2 + R(-.3, .3), 2.6, 0); flash(s, s.bx, s.h * .1, max(s.w, s.h) * 1.3, .85, '205,216,255', .4); again = t + .42; nx = t + R(3, 5); } }); };
  const bonfire = (s, X, Y, z) => {
    let a1 = 0, a2 = 0; s.front.push((m, gl, dt, t) => { m.save(); m.translate(X, Y); spr(m, 'logs', 150 * z); m.restore(); const on = ease(clamp(t / 2.4, 0, 1)); if (s.over && !s.o.loop) return; a1 += 120 * s.q * dt * on; a2 += 34 * s.q * dt * on;
      while (a1 >= 1) { a1--; const o = R(-1, 1); s.fire.push({ x: X + o * 62 * z, y: Y + 18 * z, vx: -o * R(14, 50) * z, vy: -R(150, 330) * z, t: 0, life: R(.5, 1.05) * (1.15 - Math.abs(o) * .55), r: R(20, 38) * z, p: R(0, 9) }); }
      while (a2 >= 1) { a2--; spark(s, X + R(-60, 60) * z, Y - R(0, 60), R(-50, 50), -R(140, 420), { g: -46, drag: .7, life: R(1.2, 3.4), c: AMB, w: 1.7, halo: 3, each: (S_, p, d) => { p.vx += sin(p.t * 6 + p.x) * 170 * d; } }); }
      const L = s.fire; for (let i = L.length - 1; i >= 0; i--) { const f = L[i]; f.t += dt; const u = f.t / f.life; if (u >= 1) { L.splice(i, 1); continue; } f.vx += sin(t * 7 + f.p + f.y * .02) * 190 * dt; f.x += f.vx * dt; f.y += f.vy * dt; const r = f.r * (1.1 - u * .75), c = u < .2 ? '255,226,140' : u < .5 ? '255,150,36' : '230,58,8'; gl.globalAlpha = .115 * (1 - u * .6); gl.drawImage(hazeOf(c), f.x - r, f.y - r * 1.5, r * 2, r * 3); } gl.globalAlpha = 1;
      const fl = .85 + .1 * sin(t * 9) + .08 * sin(t * 21); lamp(s, X, Y - 90 * z, s.h * .95 * fl, .95 * on, WARM); if (rnd() < dt * 5) puff(s, X + R(-20, 20), Y - 210 * z, { vy: -80, r: 26, vr: 40, life: 4, a: .12, c: '120,105,100' }); }); s.fire = [];
  };
  const paper = (s, cols, n, streamers) => {                     // confetti fired from both sides, tumbling in the light; long curling streamers
    const one = (x, y, vx, vy) => { const c = pick(cols), W = R(5, 9), H = R(9, 15), b = add(s, null, { x, y, z: R(.7, 1.15), h: H, vt: R(80, 150), am: R(10, 40), vf: R(5, 12), vr: R(-3, 3), sheet: 1 }); if (!b) return; b.vx = vx; b.vy = vy; b.move = (q, d) => { const k = Math.exp(-1.7 * d), f = Math.abs(cos(q.f)); q.vx = q.vx * k + s.wind * d; q.vy = q.vy * k + (q.vt * 1.75) * d * (1.3 - f * .5); q.f += q.vf * d; q.rot += q.vr * d; q.ph += d * 3; q.x += (q.vx + sin(q.ph) * 34) * d; q.y += q.vy * d; if (q.y > q.floor && q.vy > 0) { q.y = q.floor; q.f = 1.1; drawBody(bedOf(s), s, q, true); return false; } };
      const dk = 'rgb(' + c.split(',').map(v => v * .62 | 0) + ')'; b.paint = (z, q, cc) => { z.fillStyle = cc < 0 ? dk : 'rgb(' + c + ')'; z.fillRect(-W / 2, -H / 2, W, H); if (cc > .86) { z.fillStyle = 'rgba(255,255,255,.5)'; z.fillRect(-W / 2, -H / 2, W, H); } }; };
    const fire = side => { const x = side < 0 ? -6 : s.w + 6, y = s.h * .92; for (let i = 0; i < n * s.k * s.q; i++) { const a = R(.5, 1.45), v = R(.5, 1.25) * Math.sqrt(s.h * 2100); one(x, y, -side * cos(a) * v * 1.15, -sin(a) * v); } puff(s, x, y, { r: 30, vr: 90, vx: -side * 200, vy: -200, life: 1.2, a: .4, c: '235,235,240' });
      if (streamers) for (let i = 0; i < 5; i++) { const c = pick(cols), T = R(4, 6), P = []; let X = x, Y = y, a = R(.7, 1.35), v = Math.sqrt(s.h * 2300) * R(.7, 1.05), vx = -side * cos(a) * v, vy = -sin(a) * v, t0 = 0; s.front.push((z, g, dt, t) => { t0 += dt; if (t0 > T) return false; const k = Math.exp(-1.5 * dt); vx *= k; vy = vy * k + 190 * dt; X += vx * dt; Y += vy * dt; P.unshift([X, Y]); if (P.length > 70) P.pop(); z.lineWidth = 4; z.lineCap = 'butt'; z.globalAlpha = clamp((T - t0) * 1.5, 0, 1); for (let j = 1; j < P.length; j++) { P[j][1] += (28 + j * .3) * dt; const w = min(13, j * .8), u = j * .75 + t0 * 5; z.strokeStyle = cos(u) > 0 ? 'rgb(' + c + ')' : 'rgb(' + c.split(',').map(q => q * .66 | 0) + ')'; z.beginPath(); z.moveTo(P[j - 1][0] + sin(u - .75) * min(13, (j - 1) * .8), P[j - 1][1]); z.lineTo(P[j][0] + sin(u) * w, P[j][1]); z.stroke(); } z.globalAlpha = 1; }); } };
    let nx = .15, k = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 5) return false; if (t > nx) { fire(k++ % 2 ? 1 : -1); nx = t + (k % 2 ? .35 : R(3, 4)); } });
  };
  const balloons = (s, list, per) => { let acc = .8; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 6) return false; acc += per * s.k * dt; while (acc >= 1) { acc--; const H = R(74, 112), b = add(s, pick(list), { h: H, y: s.h + 90, x: R(.03, .97) * s.w, rot: 0, kind: 'heavy', z: R(.62, 1.1) }); if (b) { const v = R(85, 135) * b.z, p = R(0, 9); b.move = (q, d) => { q.y -= v * min(1, .5 + q.t) * d; q.x += (sin(q.t * .9 + p) * 20 + s.wind * .8) * d; q.rot = sin(q.t * 1.3 + p) * .09; const x = s.main; x.strokeStyle = 'rgba(120,110,100,.7)'; x.lineWidth = 1; x.beginPath(); const bx = q.x - sin(q.rot) * q.h * .5, by = q.y + q.h * .5; x.moveTo(bx, by); x.bezierCurveTo(bx + sin(q.t * 2 + p) * 9, by + 30, bx - sin(q.t * 2 + p) * 12, by + 62, bx + sin(q.t * 1.6 + p) * 8, by + 96); x.stroke(); }; } } }); };
  /* a kite's thread (1.26.17.17): it hangs in a curve below the straight line, straightens when it is pulled, shivers in the
     wind, and is hair-thin near the kite. a = the knot at the kite, b = the hand; slack 0…1 */
  const MANJHA = ['#c2186a', '#7a5a3a', '#c4470c', '#2f7a3c', '#8a2be2', '#a3831a'];
  const thread = (x, ax, ay, bx, by, slack, t, p, col) => {
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), sag = min(l * (.035 + .15 * slack), max(6, dy / 5.4)), amp = l * .0045 * (.3 + slack), n = 26, P = [];
    for (let i = 0; i <= n; i++) { const u = i / n, b = sin(PI * u); P.push([ax + dx * u + b * l * .03 * sin(t * .7 + p) + b * amp * cos(u * 13 - t * 6 + p), ay + dy * u + sag * 4 * u * (1 - u) * (.65 + .7 * u) + b * amp * sin(u * 17 - t * 7.3 + p)]); }
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = col;
    for (let g = 0; g < 4; g++) { const a = Math.round(g * n / 4), z = Math.round((g + 1) * n / 4); x.globalAlpha = .62 + g * .1; x.lineWidth = .65 + g * .22; x.beginPath(); x.moveTo(P[a][0], P[a][1]); for (let i = a + 1; i <= z; i++) x.lineTo(P[i][0], P[i][1]); x.stroke(); }
    const q = 3 + ((t * 5 + p * 3) % (n - 7) | 0); x.globalAlpha = .75; x.strokeStyle = '#fff'; x.lineWidth = .7; x.beginPath(); x.moveTo(P[q][0], P[q][1]); x.lineTo(P[q + 1][0], P[q + 1][1]); x.lineTo(P[q + 2][0], P[q + 2][1]); x.stroke(); x.globalAlpha = 1;      // the glass on it catches the sun
  };
  /* kites, pulled and let go from below. o.hands: () => [[x, y] …] who holds the first ones, o.near: where they stand (0…1); o.top, o.low: how high they fly; o.cut: a time when one is cut and floats away */
  const kitesOf = (s, n, o) => {
    o = o || {}; const lo = o.top || .1, hi = o.low || .54, L = Array.from({ length: max(4, n * s.k | 0) }, (_, i) => ({ i, n: 'kite' + (1 + i % 4), x: (i * .618 % 1) * .86 + .07, y: R(lo, hi), h: R(44, 92) * (o.z || 1), p: R(0, 9), q: R(.3, .62), hx: 0, at: i * .28, c: MANJHA[i % 6] })); L.forEach((k, i) => { if (o.near && i < o.near.length) k.x = clamp(o.near[i] + R(.04, .16) * (o.near[i] < .5 ? 1 : -1), .06, .94); k.hx = clamp(k.x + R(-.26, .26), -.08, 1.08); });
    const D = L.slice().sort((a, b) => a.h - b.h);
    return (x, gl, dt, t) => { const hands = o.hands ? o.hands() : []; D.forEach(k => {
      const u = ease(clamp((t - k.at) / 2.6, 0, 1)), tug = Math.pow(max(0, sin(t * k.q * 2.3 + k.p)), 6), hd = hands[k.i] || [k.hx * s.w, s.h + 10], y0 = hands[k.i] ? hd[1] / s.h : 1.08;
      let X = (k.x + .07 * sin(t * k.q + k.p) + .02 * sin(t * 1.9 + k.p)) * s.w, Y = s.h * (y0 - u * (y0 - k.y)) + sin(t * k.q * 1.7 + k.p * 2) * 26 * u - tug * 46; X = hd[0] + (X - hd[0]) * (.25 + .75 * u);
      let a = clamp((X - hd[0]) / s.w * .7, -.45, .45) + .24 * sin(t * k.q * 1.4 + k.p) + .05 * sin(t * 4 + k.p) - tug * .16;
      if (o.cut && k.i === L.length - 1) { if (!k.cut && t > o.cut) k.cut = { t, X, Y, a }; if (k.cut) { const v = t - k.cut.t; if (v > 13) { k.cut = null; o.cut = t + 9; k.at = t; return; } X = k.cut.X + v * 62 + sin(v * 1.6) * 34; Y = k.cut.Y + v * 13 - sin(v * .9) * 26; a = k.cut.a + sin(v * 1.9) * .75; } }
      const c = cos(a), z = sin(a), at2 = (px, py) => [X + px * c - py * z, Y + px * z + py * c], kn = at2(clamp((hd[0] - X) / s.w, -.3, .3) * k.h * .3, k.h * .2), b1 = at2(0, -k.h * .2), b2 = at2(0, k.h * .3);
      x.save(); x.globalAlpha = .12; x.translate(X + 14, Y + 26); x.rotate(a); spr(x, k.n, k.h, dark); x.restore(); x.save(); x.translate(X, Y); x.rotate(a); spr(x, k.n, k.h); x.restore();
      x.strokeStyle = k.c; x.globalAlpha = .8; x.lineWidth = .7; x.beginPath(); x.moveTo(b1[0], b1[1]); x.lineTo(kn[0], kn[1]); x.lineTo(b2[0], b2[1]); x.stroke();
      if (k.cut) { const l = k.h * 3.4, v = t - k.cut.t; x.beginPath(); x.moveTo(kn[0], kn[1]); for (let i = 1; i <= 16; i++) { const w = i / 16; x.lineTo(kn[0] - w * w * l * .55 + sin(w * 7 - v * 4) * 11 * w, kn[1] + w * l * .8 + cos(w * 6 - v * 3) * 6 * w); } x.stroke(); x.globalAlpha = 1; }
      else thread(x, kn[0], kn[1], hd[0], hd[1], clamp(.62 + .38 * sin(t * k.q * 1.2 + k.p * 3) - tug * 1.1, 0, 1), t, k.p, k.c);
    }); };
  };
  const kites = (s, n) => s.front.push(kitesOf(s, n, { cut: 7 }));
  const flock = (s, n) => { const L = Array.from({ length: n }, (_, i) => ({ x: -.1 - i * .09 - rnd() * .1, y: R(.1, .55), h: R(34, 72), v: R(.055, .085), p: R(0, 9), w: R(1.8, 2.6) })); s.front.push((x, gl, dt, t) => L.forEach(b => { b.x += b.v * dt; if (b.x > 1.12 && (s.o.loop || t < s.dur - 6)) b.x = -.12; const g = (t * b.w + b.p) % 1.6, f = g > 1.1 ? 1 : [0, 1, 2, 3, 2, 1][(g / 1.1 * 6) | 0], X = b.x * s.w, Y = b.y * s.h + sin(t * .8 + b.p) * 20 - b.x * 50 + (f - 1) * -3, H = b.h * (A.s['dove' + (f + 1)][3] / 100); if (!s.lit) { x.save(); x.globalAlpha = .14; x.translate(X + 12, Y + 30); spr(x, 'dove' + (f + 1), H, dark); x.restore(); } x.save(); x.translate(X, Y); x.rotate(-.08); spr(x, 'dove' + (f + 1), H); x.restore(); })); };
  const skyLamps = (s, per) => { let acc = 2.5; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 5) return false; acc += per * s.k * dt; while (acc >= 1) { acc--; const b = add(s, 'lantern', { kind: 'heavy', h: R(46, 92), z: R(.35, 1.1), x: R(.03, .97) * s.w, y: s.h + 60, rot: 0 }); if (!b) continue; const v = R(46, 80) * (.4 + b.z), p = R(0, 9); b.move = (q, d) => { q.y -= v * d; q.x += (sin(q.t * .5 + p) * 12 + s.wind * .7) * d; q.rot = sin(q.t * .8 + p) * .05; const f = .85 + .1 * sin(q.t * 9 + p); haze(s.glow, WARM, q.x, q.y + q.h * .1, q.h * 1.25, .3 * f); halo(s.glow, GOLD, q.x, q.y + q.h * .4, q.h * .32, .5 * f); lamp(s, q.x, q.y, q.h * 3.2, .5 * f, WARM); }; } }); };
  const fly = (s, n) => { const L = Array.from({ length: n * s.k | 0 }, (_, i) => ({ n: i % 2 ? 'fly1' : 'fly2', x: R(0, 1), y: R(.2, 1.1), h: R(24, 50), p: R(0, 90), a: R(0, TAU), w: R(4.5, 7) })); s.front.push((x, gl, dt, t) => L.forEach(b => { b.a += (sin(t * .9 + b.p) * 1.6 + (b.y < .1 ? 2 : b.y > .9 ? -2 : 0) * cos(b.a)) * dt; b.x += cos(b.a) * .055 * dt; b.y += (sin(b.a) * .05 + sin(t * 5 + b.p) * .03) * dt; if (b.x < -.05) b.x = 1.05; if (b.x > 1.05) b.x = -.05; const g = sin(t * b.w * TAU * .55 + b.p), w = .16 + .84 * Math.abs(g), X = b.x * s.w, Y = b.y * s.h - g * 3; x.save(); x.globalAlpha = .15; x.translate(X + 12, Y + 24); x.rotate(b.a + PI / 2); x.scale(w, 1); spr(x, b.n, b.h, dark); x.restore(); x.save(); x.translate(X, Y); x.rotate(b.a + PI / 2); x.scale(w, 1); spr(x, b.n, b.h); x.restore(); })); };
  const bubbles = (s, per) => { let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 4) return false; acc += per * s.k * dt; while (acc >= 1) { acc--; const r = R(9, 34), b = add(s, null, { h: r * 2, x: R(0, 1) * s.w, y: s.h + 40, z: 1, rot: 0, kind: 'heavy' }); if (!b) continue; const v = R(45, 100), p = R(0, 9), L = R(4, 9); b.move = (q, d) => { q.y -= v * d; q.x += (sin(q.t * 1.2 + p) * 24 + s.wind) * d; if (q.t > L) { for (let i = 0; i < 7; i++) { const a = R(0, TAU), z = add(s, null, { x: q.x + cos(a) * r, y: q.y + sin(a) * r, h: 2, z: 1 }); if (z) { z.move = (w, e) => { w.y += 130 * e * w.t * 3; w.x += cos(a) * 40 * e; return w.t < .5; }; z.paint = k => { k.fillStyle = 'rgba(120,170,220,.8)'; k.beginPath(); k.arc(0, 0, 1.3, 0, TAU); k.fill(); }; } } return false; } };
      b.paint = (x, q) => { const w = sin(q.t * 3 + p) * .04; x.scale(1 + w, 1 - w); const g = x.createRadialGradient(-r * .2, -r * .25, r * .3, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.04)'); g.addColorStop(.72, 'rgba(190,225,255,.12)'); g.addColorStop(.86, 'rgba(255,150,220,.32)'); g.addColorStop(.93, 'rgba(110,220,255,.45)'); g.addColorStop(1, 'rgba(255,240,150,.55)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.strokeStyle = 'rgba(110,150,200,.55)'; x.lineWidth = .8; x.stroke(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.ellipse(-r * .42, -r * .46, r * .2, r * .11, -.7, 0, TAU); x.fill(); x.globalAlpha *= .6; x.beginPath(); x.ellipse(r * .45, r * .5, r * .11, r * .06, -.7, 0, TAU); x.fill(); }; } }); };
  const glitter = (s, per, cols, still) => { let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 2.5) return false; acc += per * s.k * s.q * dt; while (acc >= 1) { acc--; spark(s, rnd() * s.w, R(-.05, still ? .95 : .55) * s.h, R(-10, 10), still ? R(-6, 6) : R(10, 40), { c: pick(cols), life: R(1.4, 3.6), g: still ? 3 : 22, drag: .4, w: .8, halo: R(3, 9), tw: R(1, 3.2), cold: 1 }); } }); };
  const still = (s, n, X, Y, H, o) => s.front.push((x, gl, dt, t) => { const a = ease(clamp(t / 1.2, 0, 1)); x.save(); x.globalAlpha = a; x.translate(X, Y); if (!s.lit) { x.save(); x.translate(8, 6); x.globalAlpha = .2 * a; spr(x, n, H, dark); x.restore(); } x.rotate(o && o.sway ? sin(t * 1.3 + X) * o.sway : 0); if (o && o.dy) x.translate(0, H / 2); spr(x, n, H); x.restore(); if (o && o.lamp) lamp(s, X, Y + (o.dy ? H * .5 : 0), H * o.lamp, .55, WARM); });
  const label = (s, txt) => { if (txt) s.front.push((x, gl, dt, t) => { x.save(); x.globalAlpha = ease(clamp(t - 1, 0, 1)); x.font = '700 17px ' + DEVA; x.textAlign = 'center'; x.fillStyle = s.lit ? '#ffe2ae' : '#7c2d12'; x.shadowColor = s.lit ? 'rgba(0,0,0,.8)' : 'rgba(255,255,255,.9)'; x.shadowBlur = 6; x.fillText(txt, s.w / 2, s.h - 12); x.restore(); }); };
  const bigDiya = (s, txt) => { const H = clamp(s.h * .13, 70, 112), Y = s.h - H * .5 - (txt ? 34 : 14); s.front.push((x, gl, dt, t) => diyaAt(s, x, gl, s.w / 2, Y, H, t, 2, ease(clamp(t - .4, 0, 1)), .8)); label(s, txt); };
  const day = (s, a) => { s.night = [[0, '96,160,226', a], [.5, '160,205,240', a * .8], [1, '225,240,250', a * .15]]; };
  const dusk = (s, a) => { s.night = [[0, '34,22,58', a], [.6, '74,32,40', a * .95], [1, '120,52,24', a * .85]]; s.lit = true; };

  /* ---------------- the scenes ---------------- */
  const txtLeaf = (n, a, b, l, o) => [n, a, b, () => Object.assign({ txt: pick(l), vf: R(.7, 1.8) }, o)];
  const MARI = [['p_mari', 11, 17], ['p_mari', 11, 17], ['p_yel', 11, 17]], F = (n, a, b, o) => [n, a, b, Object.assign({ vf: 0, f: 0, vr: R(-1, 1), am: 26, vt: 170 }, o)];
  const whole = (n, a, b) => [n, a, b, () => ({ vf: R(.25, .8), vt: R(140, 200), am: 24, vr: R(-1.5, 1.5) })];
  const sweet = (n, a, b, e) => [n, a, b, heavy({ e: e || .35 })];
  const CANDLES = [[.353, .069], [.409, .005], [.498, .138], [.577, .027], [.632, .096]];      // the wicks on the cake picture
  const SC = {
    diwali(s) {                                                  // Amavasya night: no moon — only what we light
      s.dur = 30; night(s, .93); stars(s, 130); diyaRow(s, { at: .2 }); const w = s.w, n = w < 620, pots = n ? [.25, .75] : [.2, .5, .8]; let round = 0, nx = .8;
      s.act.push((dt, t) => { if (t < nx) return; if (!s.o.loop && round > 1) return false; const d = round++ % 2 ? .07 : 0; nx = t + 14.2;      // a round: three anars, both phuljharis twice, two chakris
        pots.forEach((p, i) => anar(s, (p + d * (i % 2 ? 1 : -1)) * w, t + 1 + i * 1.6, 8, d ? 1.1 : 1)); phuljhari(s, -1, t, 11); phuljhari(s, 1, t + 1.6, 11); chakri(s, w * (n ? .5 : .35), t + 5.2, 7); if (!n) chakri(s, w * .65, t + 9, 5); });
      show(s, 1.2, 1.15); glitter(s, 26, [WHITE, GOLD, GOLD]);
      s.act.push((dt, t) => { if (t > 24.4 && !s.o.loop) { ['willow', 'glitter', 'chrys', 'glitter', 'willow'].forEach((y, i) => rocket(s, { x: (.14 + i * .18) * w, y: R(.14, .28) * s.h, type: y, z: 1.15 })); return false; } });
    },
    fireworks(s) { s.dur = 18; night(s, .92); stars(s, 120); show(s, .3, .8); glitter(s, 14, [WHITE, GOLD]); s.act.push((dt, t) => { if (t > 13.2 && !s.o.loop) { for (let i = 0; i < 5; i++) rocket(s, { x: (.14 + i * .18) * s.w, y: R(.14, .3) * s.h, type: pick(['willow', 'chrys', 'multi', 'glitter']), z: 1.15 }); return false; } }); },
    dussehra(s) {                                                // flaming arrows light the sky
      s.dur = 20; night(s, .9, '20,8,20', '38,14,18'); stars(s, 90); diyaRow(s); glitter(s, 10, [GOLD, WARM]); let nx = .6, d = 1;
      s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 4) return false; if (t > nx) { nx = t + R(1, 1.8); d = -d; const T = 1.5, X = d > 0 ? -20 : s.w + 20, tx = R(.3, .7) * s.w, ty = R(.14, .34) * s.h, y0 = s.h * .8, g = 420, vx = (tx - X) / T, vy = (ty - y0 - .5 * g * T * T) / T; spark(s, X, y0, vx, vy, { g, drag: 0, life: T, c: AMB, w: 0, each: (S_, p, e) => { const a = Math.atan2(p.vy, p.vx), m = S_.main; m.save(); m.translate(p.x, p.y); m.rotate(a); m.strokeStyle = '#c99a5a'; m.lineWidth = 3; m.beginPath(); m.moveTo(-64, 0); m.lineTo(0, 0); m.stroke(); m.fillStyle = '#d5dbe0'; m.beginPath(); m.moveTo(14, 0); m.lineTo(-2, -5); m.lineTo(-2, 5); m.fill(); m.fillStyle = '#d9480f'; m.fillRect(-66, -5, 14, 10); m.restore(); for (let i = 0; i < 4; i++) spark(S_, p.x, p.y, R(-30, 30), R(-30, 30), { c: rnd() < .5 ? AMB : GOLD, life: R(.2, .6), g: -60, w: 2.4, halo: 7 }); lamp(S_, p.x, p.y, 230, .7, WARM); }, end: (S_, p) => burst(S_, p.x, p.y, pick(['palm', 'willow', 'chrys', 'crackle', 'multi']), pick([[AMB, GOLD], [RED, GOLD], [GOLD, WHITE]]), 1.1) }); } });
    },
    holi(s) { SC.colours(s); },
    colours(s) { s.dur = 15; const c = ['236,40,120', '255,150,20', '30,170,80', '40,110,230', '150,60,210', '225,35,45', '250,205,20']; gulal(s, c, 3); [[-1, 1.2], [1, 2.6], [-1, 4.6], [1, 6.2], [-1, 8.2], [1, 9.4]].forEach((p, i) => pichkari(s, p[0], p[1], c[i % 7])); shower(s, [['p_rose', 14, 22], ['p_mari', 12, 18], ['p_yel', 12, 18]], 9); },
    belpatra(s) {                                                // what is dear to Mahadev: bel patra and bhasma; the crescent stays in the sky
      s.dur = 17; night(s, .84, '7,16,44', '26,42,74'); stars(s, 110); moon(s, 'crescent', s.w * .8, s.h * .17, clamp(s.h * .13, 70, 120), { rot: .5 }); clouds(s, 6, .5, .95, '190,205,225', .3); shower(s, [['l_bel', 34, 54, () => ({ vf: R(.7, 1.9), am: 46 })]], 11); dust(s, ['#e7e5e4', '#d6d3d1', '#b9b4ae'], 70, { min: .6, max: 1.7 });
      let nx = .5; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 4) return false; if (t > nx) { nx = t + R(.35, .8); puff(s, R(0, 1) * s.w, R(-.05, .3) * s.h, { r: R(40, 80), vr: 44, vy: R(30, 60), vx: R(-40, 40), drag: .2, life: R(3.5, 5.5), a: .34, c: '222,218,212', top: rnd() < .4 }); } }); s.front.push((x, gl, dt, t) => lamp(s, s.w / 2, s.h * .35, s.h * .9, .16, '170,195,255')); bigDiya(s);
    },
    ramleaf(s) { s.dur = 15; shower(s, [txtLeaf('l_peepal', 46, 66, ['राम', 'राम', 'श्री राम'], { ts: .2, ty: .1 })], 8); shower(s, MARI, 20); shower(s, [whole('mari_o', 26, 36), whole('mari_y', 26, 34)], 3); },
    mata(s) { s.dur = 16; dusk(s, .62); shower(s, [whole('hibiscus', 32, 48), whole('hibiscus', 32, 48), whole('mari_o', 24, 34), whole('mari_y', 24, 34), whole('rose', 26, 36)], 8); shower(s, [txtLeaf('l_mango', 64, 84, ['जय', 'श्री'], { ts: .17, tc: '#ffd9d9' }), ['p_rose', 14, 22], ['p_mari', 11, 17], ['p_rose', 14, 22]], 17); gulal(s, ['200,20,40', '230,60,30'], .5, { n: 7, a: .7 }); bigDiya(s, s.o.label); glitter(s, 9, [GOLD, WARM]); },
    rain(s) { s.dur = 16; night(s, .88, '10,16,36', '24,34,62'); clouds(s, 14, -.05, .16, '70,82,112', .85); rain(s, 520); lightning(s, 1); shower(s, [['feather', 74, 104, () => ({ vf: R(.5, 1.1), am: 60, vt: 90 })]], .9); s.front.push(() => lamp(s, s.w / 2, s.h * .4, s.h, .14, '170,190,235')); },
    ganesh(s) { s.dur = 15; shower(s, [whole('hibiscus', 32, 48), ['p_rose', 14, 22], ['p_rose', 14, 22], ['p_mari', 11, 17]], 15); durva(s, 6); shower(s, [sweet('modak', 32, 44, .3)], 2.6); gulal(s, ['220,30,60', '240,90,30'], .8, { n: 9, a: .75 }); },
    modak(s) { s.dur = 14; shower(s, [sweet('modak', 34, 48, .3)], 8); durva(s, 8); shower(s, [whole('hibiscus', 30, 44), ['p_mari', 11, 17]], 5); },
    flowers(s, o) { s.dur = 15; if (o.theme === 'gurpurab') { s.dur = 18; dusk(s, .6); diyaRow(s); glitter(s, 12, [GOLD, WHITE]); } shower(s, [whole('mari_o', 24, 36), whole('mari_y', 24, 36), whole('rose', 26, 38), whole('rose_p', 26, 38), whole('plumeria', 26, 38), whole('hibiscus', 30, 42)], 9); shower(s, [['p_rose', 14, 22], ['p_pink', 14, 20], ['p_mari', 11, 17], ['p_yel', 11, 17], ['p_white', 12, 17]], 18); },
    petals(s) { s.dur = 14; shower(s, MARI, 34); shower(s, [whole('mari_o', 24, 36), whole('mari_o2', 22, 32), whole('mari_y', 24, 36)], 5); },
    roses(s) { s.dur = 15; shower(s, [['p_rose', 15, 27], ['p_rose', 15, 27], ['p_pink', 14, 22]], 28); shower(s, [whole('rose', 30, 44), whole('rose_p', 30, 44)], 3.4); balloons(s, ['bal_h'], .7); },
    lotus(s) { s.dur = 17; dusk(s, .5); s.night = [[0, '60,44,90', .42], [.6, '150,84,90', .36], [1, '200,130,90', .3]]; water(s, .74, '92,120,150', '38,62,96'); afloat(s, 8, ['lotus', 'lotus', 'diya']); s.floor = s.h * 2; shower(s, [['p_pink', 15, 25], ['p_pink', 15, 25], ['p_white', 13, 18]], 19); glitter(s, 9, [GOLD, WHITE]); },
    diyas(s) {                                                   // step after step of diyas, lit one by one
      s.dur = 17; night(s, .9, '9,8,26', '26,16,24'); stars(s, 110); const rows = [[.6, 20, 15], [.67, 16, 19], [.755, 13, 25], [.86, 10, 33], [.965, 8, 44]], L = [];
      rows.forEach((r, i) => { const n = max(4, Math.round(r[1] * clamp(s.w / 1300, .35, 1.3))); for (let j = 0; j < n; j++) L.push([(j + .5 + (i % 2 ? .22 : -.22)) * s.w / n, r[0] * s.h - r[2] * .5, r[2] * clamp(s.h / 850, .75, 1.1), R(0, 9), .4 + i * .7 + j * .06]); });
      s.back.push((x, gl, dt, t) => { rows.forEach((r, i) => { const y = r[0] * s.h, y2 = i < 4 ? rows[i + 1][0] * s.h : s.h; x.globalAlpha = s.skyA; let g = x.createLinearGradient(0, y - r[2] * .7, 0, y2); g.addColorStop(0, '#5b3b28'); g.addColorStop(.3, '#472c1f'); g.addColorStop(1, '#20130f'); x.fillStyle = g; x.fillRect(0, y - r[2] * .5, s.w, y2 - y + r[2] * .5); x.fillStyle = 'rgba(255,190,110,.14)'; x.fillRect(0, y - r[2] * .5, s.w, 1.5); }); x.globalAlpha = 1; });
      s.front.push((x, gl, dt, t) => L.forEach(d => diyaAt(s, x, gl, d[0], d[1], d[2], t, d[3], ease(clamp((t - d[4]) * 3, 0, 1)), .72))); s.floor = s.h * 2; shower(s, MARI, 5); glitter(s, 12, [GOLD, WARM]);
    },
    kalash(s) { s.dur = 15; const H = clamp(s.h * .24, 120, 210); s.floor -= 4; still(s, 'kalash', s.w / 2, s.h - H * .52, H); akshat(s, 46); shower(s, [txtLeaf('l_mango', 72, 96, ['शुभ', 'लाभ'], { ts: .16, tc: '#ffe08a' }), whole('mari_o', 24, 34), whole('mari_y', 24, 34), whole('hibiscus', 28, 40)], 8); shower(s, MARI, 9); },
    akshat(s) { s.dur = 13; akshat(s, 90); shower(s, [['p_mari', 11, 17], ['p_rose', 14, 20], whole('mari_y', 22, 32)], 9); },
    kites(s) { s.dur = 17; day(s, .8); clouds(s, 8, .03, .45, '255,255,255', .85); kites(s, 14); },
    snow(s) { s.dur = 18; night(s, .7, '14,28,62', '48,72,118'); if (s.o.theme === 'christmas') { stars(s, 60, .4); const H = clamp(s.h * .5, 230, 430); still(s, 'tree', s.w * .12, s.h - H * .47, H, { lamp: 1.1 }); if (s.w > 700) still(s, 'snowman', s.w * .89, s.h - H * .27, H * .56); still(s, 'gift1', s.w * .2, s.h - 34, 66); still(s, 'gift2', s.w * .245, s.h - 28, 52); s.front.push((x, gl, dt, t) => { for (let i = 0; i < 26; i++) { const u = (i + .7) / 26, a = u * 34, X = s.w * .12 + cos(a) * H * .3 * u, Y = s.h - H * .9 + u * H * .74; halo(gl, [RED, GOLD, GREEN, BLUE, WHITE][i % 5], X, Y, 9, .35 + .5 * sin(t * 2.2 + i * 1.9)); } }); glitter(s, 7, [GOLD, WHITE]); } snow(s, 520); s.front.push(() => lamp(s, s.w * .5, s.h * .3, s.h * 1.1, .24, '200,220,255')); },
    heavysnow(s) { s.dur = 18; night(s, .86, '8,14,40', '34,50,92'); show(s, .6, 1.5); snow(s, 560); glitter(s, 9, [WHITE, GOLD]); s.front.push(() => lamp(s, s.w * .5, s.h * .3, s.h, .12, '200,220,255')); },
    stars(s) { s.dur = 14; night(s, .88); stars(s, 220, .9); glitter(s, 34, [WHITE, GOLD, '200,215,255']); let nx = .8; s.act.push((dt, t) => { if (t > nx) { nx = t + R(.9, 2.2); const d = rnd() < .5 ? 1 : -1; spark(s, (d > 0 ? R(0, .5) : R(.5, 1)) * s.w, R(0, .3) * s.h, d * R(620, 900), R(200, 330), { c: '215,228,255', life: R(.7, 1.1), g: 0, drag: .2, w: 2.4, halo: 9 }); } }); shower(s, [['star3d', 18, 32, () => ({ vf: R(1.5, 3) })]], 3); },
    eid(s) { s.dur = 18; night(s, .88, '6,14,44', '22,28,66'); stars(s, 190, .8); moon(s, 'crescent', s.w * .72, s.h * .2, clamp(s.h * .2, 100, 180), { rot: .35 }); const n = s.w < 620 ? 3 : 6; for (let i = 0; i < n; i++) { const X = (i + .5) / n * s.w; if (Math.abs(X - s.w * .72) < clamp(s.h * .15, 80, 130)) continue; const l = (.1 + .13 * ((i * 7) % 4) / 3) * s.h, H = clamp(s.h * .14, 80, 128) * (i % 2 ? .82 : 1); s.front.push((x, gl, dt, t) => { const a = sin(t * 1.2 + i) * .05, bx = X + sin(a) * -l, u = ease(clamp(t * .8 - i * .12, 0, 1)), y = -H + (l + H) * u; x.strokeStyle = '#a98238'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(X, 0); x.lineTo(bx, y); x.stroke(); x.save(); x.translate(bx, y); x.rotate(a); x.translate(0, H * .5); spr(x, 'fanous', H); x.restore(); haze(gl, WARM, bx, y + H * .55, H * .75, .24 + .03 * sin(t * 7 + i)); lamp(s, bx, y + H * .55, H * 2.5, .62, WARM); }); } glitter(s, 20, [GOLD, WHITE]); },
    hearts(s) { s.dur = 15; balloons(s, ['bal_h'], 1.9); shower(s, [['p_rose', 14, 24], ['p_pink', 14, 20]], 15); },
    balloons(s) { s.dur = 16; balloons(s, ['bal_r', 'bal_b', 'bal_y', 'bal_p', 'bal_g', 'bal_v'], 2.3); paper(s, ['236,60,130', '60,130,240', '250,190,30', '40,180,90', '160,80,220'], 26, true); },
    shradh(s) {                                                  // quiet: evening river, one steady diya, til, kusha and the water offered
      s.dur = 17; s.night = [[0, '52,52,70', .5], [.6, '104,88,86', .42], [1, '130,110,90', .35]]; s.lit = true; water(s, .77, '104,118,130', '52,64,80'); s.floor = s.h * 2; s.wind = 5; shower(s, [['l_tulsi', 18, 26, () => ({ vf: R(.6, 1.4), vt: 80 })], ['p_white', 12, 18, () => ({ vt: 80 })]], 5); dust(s, ['#1c1917', '#292524', '#3f3a36'], 26, { min: 1, max: 1.7, long: 1.8 }); kusha(s, 3.4);
      const cx = s.w / 2; let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3) return false; const pour = sin(t * .8) > -.2; acc += pour ? 90 * dt : 0; while (acc >= 1) { acc--; const b = add(s, null, { x: cx - 90 + R(-3, 3), y: s.h * .34 + R(0, 10), z: 1, h: 5 }); if (b) { b.vy = 40; b.move = (q, d) => { q.vy += 620 * d; q.y += q.vy * d; if (q.y > s.water + 26) { s.rip = s.rip || []; if (rnd() < .25) s.rip.push([q.x, s.water + 26, 0]); return false; } }; b.paint = x => { x.fillStyle = 'rgba(190,222,246,.85)'; x.beginPath(); x.ellipse(0, 0, 1.7, 5, 0, 0, TAU); x.fill(); }; b.rot = 0; } } });
      s.front.push((x, gl, dt) => { (s.rip = (s.rip || []).filter(r => (r[2] += dt * .7) < 1)).forEach(r => { x.strokeStyle = 'rgba(225,238,250,' + .5 * (1 - r[2]) + ')'; x.lineWidth = 1; x.beginPath(); x.ellipse(r[0], r[1], 70 * r[2], 13 * r[2], 0, 0, TAU); x.stroke(); }); }); const H = clamp(s.h * .1, 58, 90); s.front.push((x, gl, dt, t) => diyaAt(s, x, gl, cx, s.h * .86 + sin(t) * 1.5, H, t, 1, ease(clamp(t - .3, 0, 1)), .8)); label(s, 'पितृ देवो भव 🙏');
    },
    tulsi(s) { s.dur = 15; shower(s, [['l_tulsi', 20, 32, () => ({ vf: R(1, 2.4) })]], 24); manjari(s, 5); shower(s, [whole('mari_y', 22, 32), ['p_white', 12, 16]], 4); bigDiya(s); },
    peacock(s) { s.dur = 15; shower(s, [['feather', 78, 128, () => ({ vf: R(.5, 1.2), am: 66, vt: 88, vr: R(-.7, .7) })]], 4.6); shower(s, [['p_pink', 14, 20], ['p_yel', 11, 16], ['p_white', 12, 17], ['l_tulsi', 18, 26]], 13); const H = clamp(s.h * .2, 100, 170); still(s, 'matki', s.w * .84, s.h - H * .5, H); still(s, 'flute', s.w * .17, s.h - H * .28, H * .42); },
    coins(s) { s.dur = 16; dusk(s, .66); shower(s, [['coin', 24, 38, heavy({ e: .5, clink })], ['coin2', 22, 34, heavy({ e: .5, clink })], ['coin', 24, 38, heavy({ e: .5, clink })]], 13); shower(s, [whole('lotus_t', 34, 50), ['p_pink', 14, 21]], 5); glitter(s, 30, [GOLD, WHITE, GOLD]); diyaRow(s, { gap: 190 }); },
    sindoor(s) { s.dur = 17; night(s, .8, '26,8,30', '60,16,32'); stars(s, 110); moon(s, 'moon', s.w * .78, s.h * .2, clamp(s.h * .2, 100, 180)); gulal(s, ['205,24,38', '226,54,30'], .9, { n: 9, a: .75 }); shower(s, [['p_rose', 15, 23], ['p_rose', 15, 23], whole('hibiscus', 30, 44), whole('rose', 28, 38)], 15); diyaRow(s, { gap: 170 }); glitter(s, 9, [GOLD, WHITE]); },
    moon(s) { s.dur = 16; night(s, .8, '8,14,44', '34,44,86'); stars(s, 170, .8); moon(s, 'moon', s.w * .7, s.h * .24, clamp(s.h * .3, 150, 270), { rise: 160 }); clouds(s, 5, .14, .4, '150,165,205', .3); glitter(s, 22, ['225,234,255', WHITE], true); shower(s, [['p_white', 12, 18], whole('plumeria', 24, 34)], 7); s.front.push(() => lamp(s, s.w * .7, s.h * .4, s.h * 1.1, .26, '215,225,255')); },
    sun(s) {                                                    // sunrise over the river, arghya to the sun
      s.dur = 17; s.night = [[0, '70,70,130', .7], [.42, '240,130,70', .72], [.72, '255,196,110', .7], [1, '255,190,120', .5]]; const X = s.w / 2, top = .74; s.back.push((x, gl, dt, t) => { const u = ease(clamp(t / 7, 0, 1)), Y = s.h * (.78 - .3 * u), r = clamp(s.h * .085, 46, 84); haze(x, '255,150,50', X, Y, r * 6, .8 * s.skyA); haze(x, '255,214,130', X, Y, r * 2.6, .95 * s.skyA); x.globalAlpha = s.skyA; const g = x.createRadialGradient(X, Y - r * .3, 0, X, Y, r); g.addColorStop(0, '#fff6d8'); g.addColorStop(.6, '#ffc64a'); g.addColorStop(1, '#ff7a1f'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.globalAlpha = 1; s.light.push({ x: X, y: s.h * .72, r: r * 14, a: .95, c: '255,170,70' }); }); clouds(s, 7, .12, .5, '255,190,150', .5); water(s, top, '214,120,72', '88,60,84'); afloat(s, 6, ['boat', 'diya']); s.lit = false; s.floor = s.h * 2; shower(s, [['p_mari', 11, 17], ['p_yel', 11, 17], whole('mari_o', 22, 32)], 9); flockFar(s);
    },
    lohri(s) {                                                  // the bonfire, and what is offered to it
      s.dur = 18; night(s, .93, '6,8,28', '22,12,22'); stars(s, 130); const z = clamp(s.h / 720, .7, 1.35), X = s.w / 2, Y = s.h - 66 * z; bonfire(s, X, Y, z); let acc = 0, d = 1; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3) return false; if (t < 2) return; acc += 7 * s.q * dt; while (acc >= 1) { acc--; d = -d; const n = pick(['rewri', 'peanut', 'popcorn', 'popcorn', 'peanut']), x0 = d > 0 ? -20 : s.w + 20, y0 = R(.45, .75) * s.h, T = R(1, 1.5), hit = rnd() < .5, tx = X + (hit ? R(-60, 60) : R(-.36, .36) * s.w), ty = hit ? Y - 10 : s.floor - 8, b = add(s, n, { kind: 'heavy', x: x0, y: y0, h: R(22, 32), z: 1, vr: R(-7, 7) }); if (!b) continue; b.vx = (tx - x0) / T; b.vy = (ty - y0 - 575 * T * T) / T; if (hit) b.move = (q, e) => { q.vy += 1150 * e; q.x += q.vx * e; q.y += q.vy * e; q.rot += q.vr * e; if (q.y > Y - 10 && q.vy > 0) { for (let i = 0; i < 22; i++) spark(s, q.x, q.y, R(-130, 130), R(-380, -90), { c: rnd() < .6 ? GOLD : AMB, life: R(.5, 1.5), g: 90, w: 1.7 }); return false; } }; } }); if (s.w > 700) { still(s, 'dhol', s.w * .85, s.h - 60 * z, 118 * z); still(s, 'cane', s.w * .1, s.h - 120 * z, 240 * z); }
    },
    harvest(s) { s.dur = 15; s.night = [[0, '255,196,90', .3], [.5, '255,214,130', .2], [1, '255,190,90', .12]]; shower(s, [['wheat', 80, 124, () => ({ vf: R(.5, 1.2), vt: 130, vr: R(-1.2, 1.2) })]], 6); dust(s, ['#e2ab3c', '#cf9428', '#f0c25a'], 34, { min: 1.4, max: 2.6, long: 1.7 }); shower(s, [['p_mari', 11, 17], ['p_yel', 11, 17], whole('mari_y', 24, 34)], 8); const H = clamp(s.h * .3, 150, 250); still(s, 'dhol', s.w * .84, s.h - H * .26, H * .52); [.05, .09, .13, .95].forEach((p, i) => still(s, 'wheat', p * s.w, s.h - H * .45, H, { sway: .03 })); },
    ganga(s) { s.dur = 18; night(s, .88, '8,14,40', '30,30,66'); stars(s, 140, .6); if (/purnima|dev deepawali/i.test(s.o.name || '')) moon(s, 'moon', s.w * .76, s.h * .2, clamp(s.h * .17, 90, 150)); water(s, .68, '34,58,104', '10,20,48'); afloat(s, clamp(16 * s.k | 0, 7, 20), ['boat', 'diya', 'boat', 'lotus']); s.floor = s.h * 2; shower(s, [['p_mari', 11, 16], ['p_rose', 13, 19]], 6); glitter(s, 9, [GOLD, WHITE]); },
    lanterns(s) { s.dur = 19; night(s, .9, '7,9,34', '34,24,52'); stars(s, 150, .8); skyLamps(s, 2); },
    sweets(s) { s.dur = 14; shower(s, [sweet('ladoo', 34, 48, .3), sweet('ladoo', 34, 48, .3), sweet('jalebi', 32, 46, .3), sweet('barfi', 32, 44, .25), sweet('modak', 32, 44, .3)], 8.5); shower(s, [['p_rose', 14, 20]], 9); },
    rakhi(s) { s.dur = 15; shower(s, ['rakhi1', 'rakhi2', 'rakhi3'].map(n => [n, 30, 42, () => ({ vf: R(.4, 1), vt: 125, am: 50, vr: R(-1, 1) })]), 4.6); shower(s, [sweet('ladoo', 30, 42, .3), sweet('barfi', 30, 40, .25)], 2); akshat(s, 16); shower(s, [['p_rose', 14, 21], ['p_yel', 11, 16]], 13); },
    onam(s) { s.dur = 15; mandala(s, [[.04, 14, 'p_yel', 0, 2], [.14, 30, 'p_mari', 0, 2], [.26, 44, 'p_white', 0, 2], [.38, 56, 'p_rose', .02, 2], [.52, 70, 'p_yel', .03, 2], [.66, 80, 'p_mari', .03, 2], [.8, 88, 'p_pink', .04, 2], [.94, 90, ['p_rose', 'p_white'], .04, 1]], { step: 1 }); diyaRow(s, { gap: 240, at: 9 }); },
    rangoli(s) { s.dur = 14; mandala(s, [[.05, 14, '#ffffff', 0, 2], [.15, 34, '#e11d48', 0, 2], [.28, 54, '#f59e0b', .02, 2], [.41, 70, '#16a34a', .03, 2], [.54, 84, '#ffffff', .05, 1], [.6, 90, '#2563eb', .05, 2], [.74, 100, '#a21caf', .05, 2], [.88, 110, '#facc15', .06, 2], [.98, 110, '#ffffff', .06, 1]], { powder: true, step: .8 }); if (!s.o.loop) diyaRow(s, { gap: 260, at: 8 }); },
    gold(s) { s.dur = 14; night(s, .82, '22,14,8', '44,26,12'); glitter(s, 95, [GOLD, GOLD, WHITE, WARM]); s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 2.5) return false; if (rnd() < dt * 120 * s.q) for (let i = 0; i < 3; i++) spark(s, rnd() * s.w, -6, R(-14, 14), R(60, 130), { c: GOLD, life: R(3, 6), g: 14, drag: .2, w: 1.5, tw: R(2, 6), halo: 4, cold: 1 }); }); shower(s, [['star3d', 16, 28, () => ({ vf: R(1.5, 3) })]], 1.6); },
    gifts(s) { s.dur = 14; shower(s, [['gift1', 54, 82, heavy({ e: .32, vr: 1, flatEnd: 1 })], ['gift2', 50, 76, heavy({ e: .32, vr: -1, flatEnd: 1 })]], 2.6); paper(s, ['236,60,130', '60,130,240', '250,190,30', '40,180,90'], 30, true); },
    butterflies(s) { s.dur = 16; fly(s, 20); shower(s, [['p_pink', 14, 20], ['p_white', 12, 17], ['p_yel', 11, 16]], 7); },
    bubbles(s) { s.dur = 15; bubbles(s, 6); },
    leaves(s) { s.dur = 15; s.wind = R(20, 46) * (rnd() < .5 ? 1 : -1); shower(s, [['l_maple1', 32, 52, () => ({ vf: R(1, 3), am: 60 })], ['l_maple2', 32, 52, () => ({ vf: R(1, 3), am: 60 })]], 17); },
    doves(s) { s.dur = 17; day(s, .7); clouds(s, 6, .05, .5, '255,255,255', .8); flock(s, 10); shower(s, [['p_white', 12, 18]], 9); },
    music(s) { s.dur = 15; let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 5) return false; acc += 4 * s.k * dt; while (acc >= 1) { acc--; const L = rnd() < .5, b = add(s, pick(['note1', 'note2', 'note2']), { kind: 'heavy', x: L ? s.w * .16 : s.w * .84, y: s.h - 90, h: R(30, 50), z: 1, rot: 0 }); if (!b) continue; const v = R(70, 130), p = R(0, 9), d = L ? 1 : -1, w = R(20, 60); b.move = (q, e) => { q.y -= v * e; q.x += (d * w + cos(q.t * 2.4 + p) * 60) * e; q.rot = sin(q.t * 2.4 + p) * .28; q.al = clamp(q.t * 4, 0, 1) * clamp((q.y - 10) / 120, 0, 1); }; } }); s.front.push((x, gl, dt, t) => [[.16, 1], [.84, -1]].forEach(q => { const k = Math.pow(Math.abs(sin(t * 6)), 8), H = 104; x.save(); x.translate(q[0] * s.w, s.h - H * .5 - k * 5); x.scale(q[1] * (1 + k * .04), 1 - k * .05); spr(x, 'dhol', H); x.restore(); })); glitterDay(s); },
    confetti(s, o) { s.dur = 14; const c = hex(o.color || '#e8538f'); paper(s, [c, c, '250,190,40', '60,140,245', '40,185,100', '170,90,230', '255,95,110'], 90, true); if (/^(balloons|cake|party|stars)$/.test(o.theme || '')) balloons(s, ['bal_r', 'bal_b', 'bal_y', 'bal_p', 'bal_g', 'bal_v'], 1.3); if (o.theme === 'cake') { const H = clamp(s.h * .3, 150, 260); still(s, 'cake', s.w / 2, s.h - H * .5, H); s.front.push((x, gl, dt, t) => CANDLES.forEach((p, i) => { const f = ease(clamp(t - .6 - i * .2, 0, 1)); if (f) flame(gl, s.w / 2 + (p[0] - .5) * 1.144 * H, s.h - H * (1 - p[1]) + 2, H * .1 * f, t, i * 3); })); } },
  };
  const clink = (s, b) => { for (let i = 0; i < 3; i++) spark(s, b.x + R(-8, 8), b.y + b.h * .3, R(-90, 90), R(-150, -30), { c: GOLD, life: R(.15, .4), w: 1.2, g: 500 }); halo(s.glow, WHITE, b.x, b.y, 14, .9); };
  const akshat = (s, per) => { let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3) return false; acc += per * s.k * s.q * dt; while (acc >= 1) { acc--; if (rnd() < .24) { const c = pick(['#c8102e', '#f2b400', '#d9480f']), r = R(1, 2.2); add(s, null, { h: r * 2, z: 1, vt: R(120, 220), am: 14, paint: x => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); } }); } else add(s, 'rice', { h: R(8, 12), vt: R(170, 270), am: 8, vf: R(4, 11), vr: R(-6, 6) }); } }); };
  const blade = (x, l, w, c1, c2, bend) => { const g = x.createLinearGradient(0, -l / 2, 0, l / 2); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.beginPath(); x.moveTo(-w, l / 2); x.quadraticCurveTo(-w * .6 + bend, 0, bend * 1.6, -l / 2); x.quadraticCurveTo(w * .8 + bend, 0, w, l / 2); x.fill(); };
  const durva = (s, per) => { let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3.5) return false; acc += per * s.k * dt; while (acc >= 1) { acc--; const l = R(34, 54); add(s, null, { h: l, vf: R(.6, 1.6), vt: 95, paint: x => [-.42, 0, .42].forEach(a => { x.save(); x.translate(0, l * .32); x.rotate(a); x.translate(0, -l * .36); blade(x, l * .74, 1.8, '#8fc45a', '#3f7d22', a * 8); x.restore(); }) }); } }); };
  const kusha = (s, per) => { let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3.5) return false; acc += per * s.k * dt; while (acc >= 1) { acc--; const l = R(44, 84), b = R(-9, 9); add(s, null, { h: l, vf: R(.4, 1.1), vt: 78, paint: x => blade(x, l, 1.7, '#a9b56a', '#6b7f35', b) }); } }); };
  const manjari = (s, per) => { let acc = 0; s.act.push((dt, t) => { if (!s.o.loop && t > s.dur - 3.5) return false; acc += per * s.k * dt; while (acc >= 1) { acc--; const l = R(30, 46); add(s, null, { h: l, vf: R(.5, 1.3), vt: 95, paint: x => { x.strokeStyle = '#5c7a35'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, l / 2); x.lineTo(0, -l / 2); x.stroke(); for (let i = 0; i < 9; i++) { const y = l * (.24 - i * .08), r = 2.5 - i * .15; x.fillStyle = i % 2 ? '#8a5aa8' : '#6e3f8f'; x.beginPath(); x.arc(-r * 1.1, y, r, 0, TAU); x.arc(r * 1.1, y, r, 0, TAU); x.fill(); x.fillStyle = 'rgba(240,225,250,.7)'; x.fillRect(-r * 1.5, y - 1, 1, 1); } } }); } }); };
  const flockFar = s => { const L = Array.from({ length: 9 }, (_, i) => [R(-.4, .1), .16 + rnd() * .2, R(.018, .026), R(0, 9), R(4, 8)]); s.back.push((x, gl, dt, t) => { x.strokeStyle = 'rgba(50,35,45,.75)'; x.lineWidth = 1.6; L.forEach(b => { b[0] += b[2] * dt; const X = b[0] * s.w, Y = b[1] * s.h, f = sin(t * 7 + b[3]) * b[4] * .7; x.beginPath(); x.moveTo(X - b[4] * 1.5, Y - f); x.quadraticCurveTo(X - b[4] * .5, Y - b[4] * .4, X, Y); x.quadraticCurveTo(X + b[4] * .5, Y - b[4] * .4, X + b[4] * 1.5, Y - f); x.stroke(); }); }); };
  const glitterDay = s => shower(s, [['star3d', 12, 20, () => ({ vf: R(1.5, 3) })]], 3);
  C.scenes = SC;
  C.kit = { TAU, R, pick, clamp, ease, hex, spr, at, A, B2, GOLD, WARM, WHITE, AMB, MARI, puff, puffOf, spark, halo, haze, lamp, flash, shower, day, clouds, stars, paper, flock, flockFar, burst, whole, add, diyaAt, flame, kitesOf, cv, DEVA, night, dusk, moon, diyaRow, water, afloat, show, rocket, glitter, rain, lightning, snow, still, label, skyLamps, balloons, B5 };     // for js/forces.js and js/basant.js

  /* ---------------- the page's own decorations (behind the writing; js/birthdays.js paints them) ---------------- */
  const px = v => (Math.round(v * 10) / 10) + 'px';
  /* one picture, h pixels high, as HTML. o: { x, y (px or %), rot, cls, delay, flip } — its middle at x, y */
  C.pic = (n, h, o) => { const q = at(n); if (!q) return ''; const s = q.a.s[n]; o = o || {}; const k = h / s[3], w = s[2] * k, pos = v => typeof v === 'number' ? px(v) : v; return '<i class="bd-sp ' + (o.cls || '') + (q === SH[1] ? ' two' : q === SH[3] ? ' four' : q === SH[4] ? ' five' : q === SH[5] ? ' six' : q === SH[6] ? ' seven' : '') + '" style="width:' + px(w) + ';height:' + px(h) + ';background-size:' + px(q.a.w * k) + ' ' + px(q.a.h * k) + ';background-position:' + px(-s[0] * k) + ' ' + px(-s[1] * k) + ';' + (o.x != null ? 'left:' + pos(o.x) + ';top:' + pos(o.y) + ';margin:' + px(-h / 2) + ' 0 0 ' + px(-w / 2) + ';' : '') + (o.rot || o.flip ? 'rotate:' + (o.rot || 0) + 'deg;' + (o.flip ? 'scale:-1 1;' : '') : '') + (o.delay ? 'animation-delay:' + o.delay + 's;' : '') + '">' + (o.in || '') + '</i>'; };
  const fire = (l, t, h, d) => '<b class="bd-fire" style="left:' + l + '%;top:' + t + '%;height:' + px(h) + ';width:' + px(h * .46) + ';margin:' + px(-h) + ' 0 0 ' + px(-h * .23) + ';animation-delay:' + (d || 0) + 's"></b>';
  const dy = (h, o) => C.pic('diya', h, Object.assign({ in: fire(85.4, 51, h * .66, (o.x || 0) % 7 * -.13) }, o));
  /* what stands at each side: [picture, x, y, height, turn, floats?] in a space 124 × 190 */
  const f = 1;
  const SIDE = {
    balloons: [['bal_b', 82, 52, 70, 6, f], ['bal_p', 40, 40, 82, -5, f], ['bal_y', 62, 96, 62, 3, f], ['gift1', 36, 160, 54], ['gift2', 84, 166, 42]],
    cake: [['bal_r', 90, 34, 56, 6, f], ['bal_v', 34, 30, 50, -5, f], ['cake', 62, 134, 92]],
    flowers: [['mari_o', 34, 40, 38, 0, f], ['rose', 84, 66, 42, 20, f], ['plumeria', 32, 98, 36, -20, f], ['mari_y', 88, 122, 34, 0, f], ['hibiscus', 44, 154, 46, 12, f]],
    stars: [['star3d', 36, 34, 40, -8, f], ['star3d', 88, 66, 26, 14, f], ['star3d', 50, 108, 34, 8, f], ['star3d', 94, 142, 22, -12, f], ['star3d', 28, 158, 18, 20, f]],
    anniv: [['bal_h', 78, 46, 60, 8, f], ['bal_h', 32, 74, 42, -8, f], ['rings', 64, 116, 40], ['rose', 38, 158, 48, -10], ['rose_p', 82, 160, 44, 14]],
    diyas: [['mari_o', 30, 118, 26], ['mari_y', 62, 110, 26], ['mari_o', 94, 118, 26], ['*d', 30, 148, 32], ['*d', 90, 148, 32], ['*d', 60, 168, 40]],
    diwali: [['anar', 26, 118, 50], ['mari_y', 60, 112, 24], ['mari_o', 90, 118, 26], ['*d', 32, 156, 32], ['*d', 92, 152, 30], ['*d', 62, 170, 38]],
    holi: [['matki', 40, 150, 66], ['p_rose', 90, 40, 20, 30, f], ['p_yel', 40, 60, 18, -30, f], ['hibiscus', 92, 104, 38, 0, f], ['mari_y', 92, 158, 34], ['p_mari', 64, 24, 18, 70, f]],
    dussehra: [['bow', 62, 62, 104, 0, f], ['mari_o', 28, 146, 30], ['*d', 66, 166, 38], ['mari_y', 102, 146, 28]],
    krishna: [['feather', 84, 58, 104, 16, f], ['flute', 56, 100, 34, -8, f], ['matki', 52, 152, 70], ['lotus_t', 104, 164, 32]],
    ganesh: [['om', 60, 46, 62, 0], ['hibiscus', 30, 104, 40, 0, f], ['hibiscus', 92, 108, 34, 30, f], ['modak', 30, 158, 34], ['modak', 58, 166, 36], ['*d', 96, 160, 30]],
    shiva: [['crescent', 86, 26, 36, 28], ['trishul', 56, 96, 150, 0], ['l_bel', 96, 116, 34, 20, f], ['l_bel', 22, 74, 30, -20, f], ['*d', 90, 168, 32]],
    ram: [['dhwaj', 46, 66, 116, 0], ['bow', 86, 114, 74, 0, f], ['mari_o', 30, 160, 30], ['*d', 72, 168, 34]],
    rakhi: [['rakhi1', 62, 36, 32, -14, f], ['rakhi2', 62, 78, 30, 10, f], ['rakhi3', 62, 116, 28, -6, f], ['ladoo', 32, 162, 38], ['barfi', 68, 166, 34], ['*d', 100, 158, 28]],
    teej: [['moon', 84, 38, 52], ['hibiscus', 32, 76, 38, 0, f], ['mari_y', 92, 104, 30, 0, f], ['*d', 34, 158, 34], ['kalash', 86, 148, 74]],
    basant: [['kite4', 84, 40, 66, 14, f], ['kite1', 32, 70, 46, -12, f], ['lotus', 60, 120, 40], ['book', 62, 160, 48]],
    chhath: [['cane', 98, 84, 150, 8], ['cane', 24, 90, 140, -8], ['mari_o', 62, 98, 32, 0, f], ['kalash', 62, 146, 78]],
    lohri: [['kite3', 88, 36, 52, 14, f], ['wheat', 26, 72, 100, -8], ['popcorn', 96, 96, 22, 0, f], ['dhol', 74, 112, 50], ['logs', 62, 160, 56]],
    gurpurab: [['ekonkar', 62, 50, 50, 0], ['mari_o', 30, 102, 30, 0, f], ['mari_y', 92, 106, 30, 0, f], ['*d', 34, 160, 34], ['*d', 90, 160, 34]],
    christmas: [['tree', 50, 104, 164], ['gift1', 96, 160, 46], ['gift2', 70, 176, 28]],
    easter: [['cross', 48, 60, 100], ['tulip', 92, 104, 96, 8], ['egg1', 34, 160, 42, -10], ['egg2', 68, 164, 40, 8]],
    eid: [['crescent', 78, 42, 64, 28], ['fanous', 38, 112, 98, 0, f], ['star3d', 98, 92, 20, 0, f], ['fanous', 92, 146, 70, 0, f]],
    buddha: [['chakra', 62, 54, 74, 0], ['lotus', 40, 124, 44], ['lotus', 86, 156, 40], ['*d', 34, 172, 26]],
    newyear: [['bal_y', 88, 44, 64, 6, f], ['bal_v', 40, 36, 58, -6, f], ['star3d', 30, 108, 26, 10, f], ['star3d', 92, 116, 20, -10, f], ['gift2', 60, 158, 52]],
    flag: [['flag', 62, 82, 150], ['mari_o', 30, 168, 30], ['plumeria', 60, 174, 28], ['mari_y', 90, 168, 28]],
    airforce: [['jet_su30_b', 74, 26, 34, -14, f], ['jet_tejas_b', 48, 62, 28, -14, f], ['jet_su30_b', 82, 92, 30, -14, f], ['heli1', 62, 136, 40, 0, f], ['mari_o', 32, 172, 26], ['plumeria', 62, 176, 24], ['mari_y', 92, 172, 26]],
    navy: [['heli_n', 78, 34, 38, 0, f], ['jet_tejas_b', 44, 72, 24, -14, f], ['destroyer', 62, 112, 36], ['carrier', 62, 154, 40]],
    army: [['heli1', 76, 30, 38, 0, f], ['missile', 30, 96, 32, -90], ['gun', 82, 104, 40], ['tank', 74, 152, 54], ['mari_o', 24, 176, 24]],
    shradh: [['l_tulsi', 34, 96, 26, -20, f], ['p_white', 88, 84, 18, 20, f], ['plumeria', 90, 128, 32, 0, f], ['*d', 58, 160, 42]],
    lakshmi: [['lotus', 60, 60, 48, 0, f], ['coin', 28, 106, 26, 0, f], ['coin2', 94, 112, 24, 0, f], ['kalash', 86, 148, 74], ['coin', 24, 174, 22], ['*d', 38, 156, 32]],
    tulsi: [['l_tulsi', 32, 40, 30, -20, f], ['l_tulsi', 84, 62, 26, 30, f], ['l_tulsi', 46, 90, 24, 10, f], ['mari_y', 92, 116, 28, 0, f], ['*d', 34, 160, 34], ['*d', 86, 164, 34]],
    ganga: [['moon', 88, 34, 44], ['lotus', 38, 92, 38, 0, f], ['boat', 78, 130, 44, 0, f], ['*d', 34, 164, 34], ['*d', 88, 170, 30]],
    purnima: [['moon', 66, 48, 80], ['star3d', 26, 100, 18, 0, f], ['plumeria', 92, 112, 34, 0, f], ['*d', 56, 164, 38]],
    harvest: [['wheat', 26, 88, 150, -8], ['wheat', 48, 94, 140, 4], ['dhol', 84, 130, 56], ['mari_y', 100, 172, 26], ['mari_o', 74, 174, 26]],
    onam: [['mari_o', 32, 44, 34, 0, f], ['mari_y', 90, 62, 32, 0, f], ['hibiscus', 42, 98, 40, 0, f], ['kalash', 78, 144, 80], ['*d', 28, 168, 28]],
    puja: [['mari_o', 28, 58, 32, 0, f], ['hibiscus', 92, 50, 38, 0, f], ['kalash', 62, 126, 100], ['*d', 26, 170, 28], ['*d', 100, 170, 28]],
    drones: [['d_quad', 76, 34, 34, 8, f], ['d_wing', 34, 62, 26, -10, f], ['d_heli', 82, 88, 42, 4, f], ['d_hexa', 40, 118, 36, -4, f], ['d_vtol', 88, 142, 34, 6, f], ['d_fixed', 46, 172, 36, -6, f]],
    // 1.26.17.20: defence, science and research, three more occasions (js/defence.js, js/science.js, js/occasions.js)
    hangar: [['jet_q', 62, 34, 50, 0, f], ['tej_q', 60, 88, 48], ['jet_f', 62, 150, 66]],
    range: [['missile', 32, 96, 32, -90], ['dish', 84, 52, 84, 0, f], ['tel', 74, 152, 38]],
    radar: [['arrayr', 62, 52, 96], ['dish2', 62, 142, 84]],
    para: [['para1', 88, 46, 84, 4, f], ['para2', 36, 92, 100, -4, f], ['para1', 90, 144, 66, 3, f]],
    valour: [['memorial', 62, 108, 128], ['mari_o', 24, 178, 24], ['mari_y', 50, 180, 22], ['rose', 76, 180, 24], ['mari_o', 102, 178, 24]],
    space: [['lv', 30, 98, 172], ['sat', 84, 46, 42, 0, f], ['star3d', 92, 96, 18, 0, f], ['lander', 86, 150, 46]],
    lab: [['flask2', 36, 50, 60, 0, f], ['star3d', 92, 40, 18, 0, f], ['micro', 84, 122, 98], ['flask', 34, 148, 70]],
    aero: [['ucav', 62, 40, 70, -8, f], ['uav', 62, 104, 60, -6, f], ['jet_tejas', 62, 160, 40, -10, f]],
    chip: [['chip', 62, 52, 78, 0, f], ['scope', 62, 146, 62]],
    cosmos: [['moon', 90, 34, 40, 0, f], ['star3d', 30, 30, 20, 0, f], ['star3d', 50, 66, 14, 0, f], ['obs', 62, 134, 100]],
    sankalp: [['trishul3', 40, 88, 172, 0], ['file', 88, 132, 92], ['l_bel', 98, 58, 32, 20, f]],
    kailash: [['crescent', 84, 26, 34, 28], ['kail', 62, 92, 72], ['jawan', 34, 142, 84], ['*d', 90, 168, 30]],
    trinetra: [['eye', 62, 44, 64, 0, f], ['sat', 36, 104, 30, -8, f], ['dish2', 92, 122, 44, 0, f], ['arrayr', 50, 162, 52]],
    damrucode: [['damru', 62, 46, 56, -14, f], ['bead', 30, 104, 22, 0, f], ['bead', 62, 112, 22, 0, f], ['bead', 94, 104, 22, 0, f], ['book', 62, 158, 48]],
    tapasya: [['trishul3', 26, 88, 168, 0], ['ling', 80, 118, 76], ['*d', 56, 172, 26], ['*d', 100, 172, 26]],
    neelkanth: [['kanth', 62, 62, 92, 0, f], ['trishul', 62, 74, 136, 0], ['l_bel', 28, 158, 30, -20, f], ['l_bel', 96, 158, 30, 20, f]],
    trishakti: [['trishul3', 62, 88, 176, 0], ['jawan', 26, 140, 84], ['jawan', 100, 140, 84]],
    tandav: [['om', 62, 50, 62, 0], ['damru', 30, 116, 34, -12, f], ['bead', 62, 104, 24, 0, f], ['crescent', 96, 114, 34, 28, f], ['*d', 62, 164, 42]],
    ghanta: [['ghanta', 58, 64, 116, 0], ['l_bel', 100, 110, 30, 20, f], ['dish', 34, 160, 56], ['*d', 92, 168, 30]],
    education: [['globe', 62, 56, 88], ['books', 62, 146, 84]],
    study: [['lamp', 62, 60, 92], ['pens', 34, 148, 66], ['books', 88, 150, 64]],
    deepstudy: [['glass', 62, 56, 96], ['books', 62, 148, 80]],
    exam: [['pens', 38, 52, 84], ['glass', 92, 54, 78], ['books', 62, 146, 84]],
    interview: [['brief', 62, 62, 76], ['idcard', 62, 142, 88, 4, f]],
    research: [['micro', 62, 64, 104], ['books', 62, 156, 60]],
    summit: [['trophy', 62, 62, 100], ['star3d', 26, 128, 20, 0, f], ['star3d', 62, 142, 26, 0, f], ['star3d', 98, 128, 20, 0, f]],
    newjob: [['idcard', 62, 52, 96, 4, f], ['brief', 62, 150, 72]],
    newpost: [['star3d', 28, 34, 24, 0, f], ['star3d', 62, 24, 32, 0, f], ['star3d', 96, 34, 24, 0, f], ['medal', 62, 96, 88, 0, f], ['brief', 62, 166, 46]],
    // 1.26.17.25: small steps towards success (js/steps.js)
    freshstart: [['fly1', 92, 34, 34, 8, f], ['tulip', 44, 104, 104], ['tulip', 88, 122, 80, 8], ['mari_y', 28, 170, 30], ['mari_o', 62, 174, 28], ['mari_y', 96, 170, 30]],
    target: [['bow', 66, 74, 118, 0], ['star3d', 34, 158, 24, 0, f], ['medal', 88, 158, 50, 0, f]],
    streak: [['star3d', 62, 26, 26, 0, f], ['*d', 34, 74, 36], ['*d', 90, 88, 36], ['*d', 34, 130, 40], ['*d', 90, 146, 42]],
    growth: [['l_peepal', 84, 30, 40, 24, f], ['l_peepal', 34, 58, 58, -20, f], ['l_peepal', 78, 112, 88, 14, f], ['mari_y', 28, 170, 28], ['mari_o', 62, 174, 28], ['mari_y', 96, 170, 28]],
    published: [['scroll', 62, 34, 30, -8, f], ['pens', 34, 100, 72], ['star3d', 94, 92, 24, 0, f], ['books', 64, 158, 64]],
    prototype: [['chip', 62, 48, 74, 0, f], ['scope', 62, 142, 64]],
    presentation: [['cap', 66, 32, 38, -6, f], ['trophy', 62, 98, 72], ['brief', 62, 164, 46]],
    // 1.26.17.22: advanced computing, AI, science and defence (js/advanced.js)
    quantum: [['qfridge', 62, 98, 176]],
    datacentre: [['rack', 40, 108, 128], ['rack', 88, 116, 112]],
    mind: [['neural', 62, 50, 76, 0, f], ['chip', 62, 146, 72, 0, f]],
    collider: [['detector', 62, 62, 104, 0, f], ['star3d', 30, 142, 18, 0, f], ['star3d', 94, 156, 22, 0, f]],
    fusion: [['torus', 62, 62, 84, 0, f], ['scope', 62, 150, 58]],
    command: [['sat', 66, 40, 44, 0, f], ['dish', 62, 134, 96]],
    deepsea: [['sub', 62, 60, 30, 0, f], ['sub', 62, 128, 22, 0, f]],
    deepotsav: [['mandir', 62, 84, 118], ['*d', 28, 158, 30], ['*d', 96, 158, 30], ['*d', 62, 172, 36]],
    rath: [['rath1', 62, 96, 158], ['mari_o', 24, 178, 22], ['mari_y', 100, 178, 22]],
    success: [['cap', 66, 30, 40, -6, f], ['trophy', 62, 112, 96], ['scroll', 62, 174, 26]],
    party: [['bal_g', 86, 44, 64, 6, f], ['bal_p', 38, 38, 68, -5, f], ['bal_b', 60, 92, 54, 3, f], ['gift2', 36, 160, 52], ['gift1', 84, 162, 46]],
  };
  const ALIAS = { diyas: 'diyas', tricolour: 'flag', karva: 'teej' };
  C.side = (id, right, mata) => {
    const L = SIDE[ALIAS[id] || id]; let h = '';
    if (id === 'navratri') h = (mata ? '<span class="bd-devi">' + U.esc(mata) + '</span>' : '') + [['trishul', 60, 74, 116, 0], ['hibiscus', 26, 58, 36, 0, f], ['hibiscus', 98, 66, 34, 0, f], ['mari_y', 24, 112, 28, 0, f], ['mari_o', 100, 114, 28, 0, f], ['*d', 60, 164, 42]].map(p => one(p, right)).join('');
    else if (!L) return ''; else h = L.map(p => one(p, right)).join('');
    return '<div class="bd-side3' + (right ? ' r' : '') + '" aria-hidden="true">' + h + '</div>';
  };
  const one = (p, right) => { const o = { x: right ? 124 - p[1] : p[1], y: p[2], rot: (p[4] || 0) * (right ? -1 : 1), cls: (p[5] ? 'bd-float' : '') + (p[0] === 'crescent' ? ' bd-au' : ''), delay: p[5] ? -(p[1] % 5) : 0 }; return p[0] === '*d' ? dy(p[3], o) : C.pic(p[0], p[3], p[0] === 'cake' ? Object.assign(o, { in: CANDLES.map((q, i) => fire(q[0] * 100, q[1] * 100 + 1, 12, -i * .3)).join('') }) : o); };
  /* the string across the top: real flowers, leaves, bulbs or flags on a hanging thread */
  C.garland = (kind, wide) => {
    const n = 25, sag = t => 5 + 34 * 4 * t * (1 - t); let h = '';
    const wire = c => '<svg viewBox="0 0 100 50" preserveAspectRatio="none"><path d="M0 5 Q50 73 100 5" fill="none" stroke="' + c + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, x = (t * 100).toFixed(2) + '%', y = sag(t);
      if (kind === 'marigold') h += (i % 3 === 1 ? C.pic('l_mango', 46, { x, y: y + 22, rot: 180 + (i % 2 ? 4 : -4) }) : '') + C.pic(i % 2 ? 'mari_o' : 'mari_y', 25, { x, y, rot: i * 47 }) + C.pic(i % 2 ? 'mari_y' : 'mari_o', 21, { x: ((i + 1) / n * 100).toFixed(2) + '%', y: sag((i + 1) / n), rot: i * 31 }) + (i % 6 === 4 ? C.pic('mari_o', 20, { x, y: y + 19 }) + C.pic('mari_y', 17, { x, y: y + 35 }) : '');
      else if (kind === 'leaves') h += C.pic('l_mango', i % 2 ? 48 : 40, { x, y: y + 20, rot: 180 + (i % 3 - 1) * 7 }) + (i % 4 === 2 ? C.pic('mari_o', 23, { x, y: y + 2 }) : '');
      else if (kind === 'drones') h += '<b class="bd-led" style="left:' + x + ';top:' + px(y) + ';--b:' + ['#38c6ff', '#ffc75c', '#ff7ab8', '#7be3a8', '#a98bff'][i % 5] + ';animation-delay:' + -(i % 7) * .45 + 's"></b>' + (i % 6 === 0 ? C.pic(i % 12 ? 'd_hepta' : 'd_octa', 22, { x, y: y + 1, cls: 'bd-float', delay: -(i % 5) }) : '');
      else if (kind === 'lights' || kind === 'xmas') h += (kind === 'xmas' && i % 2 === 0 ? C.pic('fir', 30, { x, y: y + 2, rot: (t < .5 ? 1 : -1) * 6 }) : '') + '<b class="bd-bulb" style="left:' + x + ';top:' + px(y + 1) + ';--b:' + ['#ffb347', '#ff5a5a', '#ffd23c', '#59d67a', '#5aa0ff'][i % 5] + ';animation-delay:' + -(i % 5) * .7 + 's"></b>' + (kind === 'xmas' && i % 5 === 2 ? C.pic(i % 2 ? 'bauble_g' : 'bauble_r', 27, { x, y: y + 22 }) : '');
      else if (kind === 'lamps') h += i % 3 === 1 ? '<u style="left:' + x + ';top:' + px(y) + ';height:' + (10 + 5 * (i % 2)) + 'px"></u><b class="bd-lampshade" style="left:' + x + ';top:' + px(y + 10 + 5 * (i % 2)) + ';animation-delay:' + -(i % 5) * .9 + 's"></b>' : '';
      else if (kind === 'nodes') h += '<b class="bd-node" style="left:' + x + ';top:' + px(y) + ';--b:' + ['#22d3c5', '#f2b84b', '#5aa9ff'][i % 3] + ';animation-delay:' + -(i % 9) * .3 + 's"></b>';
      else if (kind === 'rudraksh') h += C.pic('bead', 13, { x, y: y + 1, rot: (i * 53) % 90 }) + C.pic('bead', 13, { x: ((i + 1) / n * 100).toFixed(2) + '%', y: sag((i + 1) / n) + 1, rot: (i * 31) % 90 }) + (i % 6 === 3 ? C.pic('l_bel', 30, { x, y: y + 20, rot: 180 + (i % 5 - 2) * 9 }) : i % 6 === 0 ? C.pic('mari_o', 22, { x, y: y + 2 }) : '');
      else if (kind === 'pencils') h += '<b class="bd-pencil" style="left:' + x + ';top:' + px(y + 3) + ';--b:' + ['#e8493a', '#f2b41f', '#2f9e5a', '#2f78d6', '#8a4fc7'][i % 5] + ';height:' + (22 + 5 * (i % 3)) + 'px;transform:rotate(' + ((i * 37) % 13 - 6) + 'deg)"></b>';
      else if (kind === 'stars') h += i % 2 ? '' : '<u style="left:' + x + ';top:' + px(y) + ';height:' + (i % 4 ? 12 : 22) + 'px"></u>' + C.pic('star3d', i % 4 ? 20 : 26, { x, y: y + (i % 4 ? 20 : 32), cls: 'bd-float', delay: -i % 5 });
      else if (kind === 'hearts') h += i % 2 ? C.pic(i % 4 === 1 ? 'rose' : 'rose_p', 25, { x, y, rot: i * 50 }) : C.pic('bal_h', 21, { x, y: y + 9 });
      else { const c = kind === 'tricolour' ? ['#ff7a1f', '#ffffff', '#0d7a3e'][i % 3] : ['var(--bd)', '#f5c542', '#3aa0e8', '#58b368', '#f2f2f2'][i % 5]; h += '<b class="bd-flag3" style="left:' + x + ';top:' + px(y - 1) + ';--b:' + c + ';rotate:' + ((.5 - t) * 34).toFixed(1) + 'deg;animation-delay:' + -(i % 4) * .8 + 's"></b>'; }
    }
    return '<div class="bd-gar3" aria-hidden="true">' + wire(kind === 'marigold' || kind === 'hearts' ? '#8a6a2a' : kind === 'lights' || kind === 'xmas' ? '#24402c' : kind === 'drones' ? '#6f86b8' : kind === 'lamps' ? '#4a5866' : kind === 'nodes' ? '#2b8f8a' : kind === 'pencils' ? '#8a6a3a' : kind === 'rudraksh' ? '#a5281f' : '#7d7466') + h + '</div>';
  };
  const ICON = { hangar: 'jet_q', range: 'missile', radar: 'arrayr', para: 'para2', valour: 'memorial', space: 'lv', lab: 'flask', aero: 'ucav', chip: 'chip', cosmos: 'obs', sankalp: 'file', kailash: 'kail', trinetra: 'eye', damrucode: 'damru', tapasya: 'ling', neelkanth: 'kanth', trishakti: 'trishul', tandav: 'om', ghanta: 'ghanta', freshstart: 'tulip', target: 'bow', streak: '*d', growth: 'l_peepal', published: 'scroll', prototype: 'chip', presentation: 'cap', education: 'globe', study: 'lamp', deepstudy: 'glass', exam: 'pens', interview: 'brief', research: 'books', summit: 'star3d', newjob: 'idcard', newpost: 'medal', quantum: 'qfridge', datacentre: 'rack', mind: 'neural', collider: 'detector', fusion: 'torus', command: 'sat', deepsea: 'sub', deepotsav: 'mandir', rath: 'rath1', success: 'trophy', balloons: 'bal_p', cake: 'cake', flowers: 'mari_o', stars: 'star3d', anniv: 'bal_h', diyas: '*d', diwali: '*d', holi: 'matki', navratri: 'trishul', dussehra: 'bow', krishna: 'feather', ganesh: 'modak', shiva: 'trishul', ram: 'dhwaj', rakhi: 'rakhi1', teej: 'moon', karva: 'moon', basant: 'kite4', chhath: 'kalash', lohri: 'logs', gurpurab: 'ekonkar', christmas: 'tree', easter: 'egg1', eid: 'crescent', buddha: 'lotus', newyear: 'bal_y', tricolour: 'flag', airforce: 'jet_su30', navy: 'carrier', army: 'tank', shradh: '*d', lakshmi: 'coin', tulsi: 'l_tulsi', ganga: 'boat', purnima: 'moon', harvest: 'wheat', onam: 'mari_y', puja: 'kalash', party: 'gift1', drones: 'd_hepta' };
  C.ICON = ICON;
  C.icon = id => { const n = ICON[id]; if (!n) return ''; if (n === '*d') return dy(40, {}); const s = at(n).a.s[n], h = Math.min(56, 62 * s[3] / s[2]); return C.pic(n, h, { cls: n === 'crescent' ? 'bd-au' : '' }); };
})();
