/* E-Diary — how the diary looks (added in 1.14): cover colour and texture, the paper, the accent colour, the rings and
   the lettering, and ready-made looks that set them all at once. Light / dark stays where it was (the theme button).
   settings.look = { preset, cover, texture, paper, accent, rings, foil, font }
   The chosen look is written as one small stylesheet (<style id="ed-look">) that only overrides colour variables and
   background patterns, so every page follows it. The "Classic" look writes nothing: the diary looks exactly as before.
   The stylesheet is also kept in this browser, so the closed cover shows in your colours before the diary has opened. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const LK = (ED.look = {});
  const KEY = 'e-diary-look-css';

  /* ---------------- choices ---------------- */
  const DEF = { preset: 'classic', cover: '#5c2618', texture: 'leather', paper: 'plain', accent: '#1f6fe0', rings: 'silver', foil: 'gold', font: 'sans' };
  const PRESETS = [
    ['classic', 'Classic leather', { cover: '#5c2618', texture: 'leather', paper: 'plain', accent: '#1f6fe0', rings: 'silver', foil: 'gold' }],
    ['executive', 'Executive black', { cover: '#1d1d20', texture: 'pebble', paper: 'white', accent: '#8a6512', rings: 'gold', foil: 'gold' }],
    ['navy', 'Navy officer', { cover: '#1b2a4a', texture: 'linen', paper: 'cream', accent: '#1f5fc7', rings: 'silver', foil: 'gold' }],
    ['oxblood', 'Oxblood', { cover: '#4a0e1a', texture: 'leather', paper: 'cream', accent: '#ad1457', rings: 'gold', foil: 'gold' }],
    ['forest', 'Forest green', { cover: '#1e3b2a', texture: 'canvas', paper: 'cream', accent: '#2e7d32', rings: 'gold', foil: 'gold' }],
    ['royal', 'Royal purple', { cover: '#36204f', texture: 'suede', paper: 'plain', accent: '#6a3fb0', rings: 'silver', foil: 'silver' }],
    ['denim', 'Denim', { cover: '#2a4a63', texture: 'denim', paper: 'dotted', accent: '#00796b', rings: 'silver', foil: 'silver' }],
    ['sky', 'Sky blue', { cover: '#2f6db5', texture: 'linen', paper: 'white', accent: '#1f6fe0', rings: 'silver', foil: 'silver' }],
    ['teal', 'Deep teal', { cover: '#0f4f54', texture: 'pebble', paper: 'plain', accent: '#00796b', rings: 'silver', foil: 'gold' }],
    ['rose', 'Dusty rose', { cover: '#9a5562', texture: 'suede', paper: 'cream', accent: '#ad1457', rings: 'rose', foil: 'gold' }],
    ['walnut', 'Walnut wood', { cover: '#5a3a22', texture: 'wood', paper: 'cream', accent: '#8a6512', rings: 'gold', foil: 'gold' }],
    ['kraft', 'Kraft paper', { cover: '#9c7650', texture: 'kraft', paper: 'aged', accent: '#8a6512', rings: 'black', foil: 'gold' }],
    ['carbon', 'Carbon', { cover: '#25282c', texture: 'carbon', paper: 'grid', accent: '#c25100', rings: 'black', foil: 'silver' }],
    ['ivory', 'Ivory', { cover: '#e6dfd0', texture: 'smooth', paper: 'white', accent: '#3949ab', rings: 'silver', foil: 'gold' }],
    // service and profession looks (colours and patterns only — no emblems or insignia)
    ['army', 'Indian Army', { cover: '#4b5320', texture: 'camo', paper: 'cream', accent: '#556b2f', rings: 'black', foil: 'gold' }],
    ['airforce', 'Indian Air Force', { cover: '#2c4f7c', texture: 'sky', paper: 'white', accent: '#1f5fa8', rings: 'silver', foil: 'silver' }],
    ['navy-in', 'Indian Navy', { cover: '#0b1f3a', texture: 'waves', paper: 'white', accent: '#1f4e8c', rings: 'gold', foil: 'gold' }],
    ['intel', 'Intelligence', { cover: '#1a1d21', texture: 'contour', paper: 'grid', accent: '#9b1c1c', rings: 'black', foil: 'silver' }],
    ['cyber', 'Cyber Security', { cover: '#06222e', texture: 'circuit', paper: 'grid', accent: '#00838f', rings: 'silver', foil: 'silver' }],
    ['hacker', 'Hacking', { cover: '#0a120c', texture: 'matrix', paper: 'grid', accent: '#1b7f3a', rings: 'black', foil: 'silver' }],
    ['aviation', 'Aviation', { cover: '#3a4652', texture: 'aero', paper: 'white', accent: '#c25100', rings: 'silver', foil: 'silver' }],
    // 1.26.17.20: armed forces and defence research, science and engineering, festive (again no emblems or insignia)
    ['hangar', 'Aircraft hangar', { cover: '#3d4852', texture: 'hangar', paper: 'engineer', accent: '#c25100', rings: 'black', foil: 'silver' }],
    ['range', 'Missile range', { cover: '#4a3524', texture: 'ballistic', paper: 'engineer', accent: '#a8430c', rings: 'black', foil: 'gold' }],
    ['radarroom', 'Radar room', { cover: '#0b2620', texture: 'radar', paper: 'grid', accent: '#0f766e', rings: 'black', foil: 'silver' }],
    ['parareg', 'Airborne maroon', { cover: '#5b1022', texture: 'canvas', paper: 'cream', accent: '#9f1239', rings: 'silver', foil: 'silver' }],
    ['desert', 'Desert camouflage', { cover: '#cdb88f', texture: 'desertcamo', paper: 'field', accent: '#8a5a12', rings: 'black', foil: 'gold' }],
    ['glacier', 'Snow camouflage', { cover: '#d3dadf', texture: 'snowcamo', paper: 'white', accent: '#2f6690', rings: 'silver', foil: 'silver' }],
    ['digital', 'Digital camouflage', { cover: '#4a5338', texture: 'digital', paper: 'field', accent: '#556b2f', rings: 'black', foil: 'gold' }],
    ['deck', 'Naval deck', { cover: '#34424f', texture: 'deck', paper: 'log', accent: '#1f4e8c', rings: 'silver', foil: 'gold' }],
    ['stealth', 'Stealth', { cover: '#15181c', texture: 'stealth', paper: 'grid', accent: '#455a64', rings: 'black', foil: 'silver' }],
    ['armour', 'Armour plate', { cover: '#3b4230', texture: 'armour', paper: 'log', accent: '#6b5b1e', rings: 'black', foil: 'gold' }],
    ['defrd', 'Defence R&D', { cover: '#17324d', texture: 'blueprint', paper: 'draft', accent: '#1f5fa8', rings: 'silver', foil: 'gold' }],
    ['mission', 'Space mission', { cover: '#0d1026', texture: 'space', paper: 'white', accent: '#4338ca', rings: 'silver', foil: 'silver' }],
    ['labnote', 'Laboratory notebook', { cover: '#0b4a5c', texture: 'molecule', paper: 'engineer', accent: '#0e7490', rings: 'silver', foil: 'silver' }],
    ['tunnel', 'Wind tunnel', { cover: '#24455e', texture: 'airflow', paper: 'draft', accent: '#0369a1', rings: 'silver', foil: 'silver' }],
    ['signal', 'Signals & electronics', { cover: '#1d2b2a', texture: 'signal', paper: 'grid', accent: '#00796b', rings: 'black', foil: 'silver' }],
    ['qcomputer', 'Quantum computer', { cover: '#241a4d', texture: 'gates', paper: 'iso', accent: '#6d28d9', rings: 'gold', foil: 'gold' }],
    ['datacentre', 'AI data centre', { cover: '#132235', texture: 'racks', paper: 'grid', accent: '#0369a1', rings: 'black', foil: 'silver' }],
    ['aimodel', 'AI model', { cover: '#1f1440', texture: 'neural', paper: 'white', accent: '#7c3aed', rings: 'silver', foil: 'silver' }],
    ['collider', 'Particle collider', { cover: '#1b1d33', texture: 'tracks', paper: 'engineer', accent: '#b91c1c', rings: 'silver', foil: 'silver' }],
    ['fusion', 'Fusion reactor', { cover: '#3a1238', texture: 'plasma', paper: 'white', accent: '#be185d', rings: 'silver', foil: 'silver' }],
    ['opscentre', 'Operations centre', { cover: '#0c2a30', texture: 'globe', paper: 'draft', accent: '#0f766e', rings: 'black', foil: 'silver' }],
    ['deepsea', 'Submarine patrol', { cover: '#0a2342', texture: 'sonar', paper: 'log', accent: '#1e40af', rings: 'silver', foil: 'gold' }],
    ['quantum', 'Quantum', { cover: '#2a1a4a', texture: 'atom', paper: 'hex', accent: '#6d28d9', rings: 'silver', foil: 'silver' }],
    ['blackboard', 'Blackboard', { cover: '#1f4032', texture: 'chalk', paper: 'ruled', accent: '#2f6b4f', rings: 'gold', foil: 'silver' }],
    ['library', 'Old library', { cover: '#4a2a16', texture: 'spines', paper: 'cream', accent: '#92591c', rings: 'gold', foil: 'gold' }],
    ['examprep', 'Exam preparation', { cover: '#5b1838', texture: 'omr', paper: 'log', accent: '#b3245c', rings: 'silver', foil: 'silver' }],
    ['interviewer', 'Interview suit', { cover: '#1c2536', texture: 'pinstripe', paper: 'white', accent: '#1e4d8c', rings: 'silver', foil: 'silver' }],
    ['deepresearch', 'Deep research', { cover: '#10233f', texture: 'citations', paper: 'dotted', accent: '#4338ca', rings: 'silver', foil: 'gold' }],
    ['laurel', 'Success', { cover: '#3b2a10', texture: 'laurels', paper: 'cream', accent: '#a16207', rings: 'gold', foil: 'gold' }],
    ['newoffice', 'New office', { cover: '#2a3646', texture: 'skyline', paper: 'white', accent: '#c2410c', rings: 'gold', foil: 'gold' }],
    ['kailasa', 'Kailash vigil', { cover: '#132a52', texture: 'kailasa', paper: 'cream', accent: '#1e4fa3', rings: 'silver', foil: 'gold' }],
    ['tripundra', 'Trinetra', { cover: '#4a1410', texture: 'tripundra', paper: 'cream', accent: '#c2410c', rings: 'gold', foil: 'gold' }],
    ['damrusutra', 'Damru cipher', { cover: '#2a1550', texture: 'sutra', paper: 'dotted', accent: '#6d28d9', rings: 'gold', foil: 'gold' }],
    ['rudraksha', 'Rudraksha', { cover: '#4a2413', texture: 'rudraksha', paper: 'cream', accent: '#92400e', rings: 'gold', foil: 'gold' }],
    ['neelshield', 'Neelkanth shield', { cover: '#0c2a78', texture: 'neelring', paper: 'white', accent: '#1d4ed8', rings: 'silver', foil: 'silver' }],
    ['trishulguard', 'Trishul guard', { cover: '#3c4427', texture: 'trishuls', paper: 'log', accent: '#a16207', rings: 'gold', foil: 'gold' }],
    ['chandrama', 'Crescent and ash', { cover: '#1b1e2e', texture: 'chandrama', paper: 'cream', accent: '#475569', rings: 'silver', foil: 'silver' }],
    ['brocade', 'Banarasi brocade', { cover: '#7a1230', texture: 'brocade', paper: 'cream', accent: '#ad1457', rings: 'gold', foil: 'gold' }],
    ['mandala', 'Mandala', { cover: '#8a3b12', texture: 'mandala', paper: 'cream', accent: '#b4460c', rings: 'gold', foil: 'gold' }],
    ['jaali', 'Marble jaali', { cover: '#e2dccf', texture: 'jaali', paper: 'white', accent: '#00796b', rings: 'gold', foil: 'gold' }],
    ['midnight', 'Festival night', { cover: '#23103f', texture: 'bokeh', paper: 'cream', accent: '#8a6512', rings: 'gold', foil: 'gold' }],
  ];
  const PGROUPS = [['Classic', 'classic executive navy oxblood forest royal denim sky teal rose walnut kraft carbon ivory'], ['Armed forces & defence', 'army airforce navy-in aviation intel hangar range radarroom parareg desert glacier digital deck deepsea opscentre stealth armour'], ['Advanced AI, science & defence research', 'defrd qcomputer datacentre aimodel quantum collider fusion mission labnote tunnel signal cyber hacker'], ['Mahadev’s grace — Defence & Intelligence', 'kailasa tripundra damrusutra rudraksha neelshield trishulguard chandrama'], ['Study, exams & career', 'blackboard library examprep interviewer deepresearch laurel newoffice'], ['Festive', 'brocade mandala jaali midnight']].map(g => [g[0], g[1].split(' ').map(id => PRESETS.find(p => p[0] === id))]);
  const COVERS = [['#5c2618', 'Brown leather'], ['#7a4a2a', 'Tan'], ['#4a0e1a', 'Oxblood'], ['#8f1d35', 'Maroon'], ['#9a5562', 'Dusty rose'], ['#9c7650', 'Kraft'],
    ['#1e3b2a', 'Forest green'], ['#0f4f54', 'Teal'], ['#2a4a63', 'Denim blue'], ['#2f6db5', 'Sky blue'], ['#1b2a4a', 'Navy'], ['#36204f', 'Purple'],
    ['#1d1d20', 'Black'], ['#25282c', 'Graphite'], ['#5f6670', 'Slate grey'], ['#e6dfd0', 'Ivory'], ['#4b5320', 'Army olive'], ['#2c4f7c', 'Air force blue'], ['#0b1f3a', 'Naval blue'],
    ['#5b1022', 'Airborne maroon'], ['#cdb88f', 'Desert sand'], ['#d3dadf', 'Snow grey'], ['#3d4852', 'Hangar grey'], ['#17324d', 'Blueprint blue'], ['#0d1026', 'Space'], ['#7a1230', 'Festive red'], ['#8a3b12', 'Terracotta']];
  const TEXTURES = [['leather', 'Leather'], ['pebble', 'Pebbled leather'], ['suede', 'Suede'], ['linen', 'Linen cloth'], ['canvas', 'Canvas'], ['denim', 'Denim'],
    ['wood', 'Wood'], ['kraft', 'Kraft paper'], ['carbon', 'Carbon fibre'], ['smooth', 'Smooth matte'],
    ['camo', 'Camouflage'], ['sky', 'Sky & clouds'], ['waves', 'Sea waves'], ['contour', 'Map contours'], ['circuit', 'Circuit board'], ['matrix', 'Code (0 1)'], ['aero', 'Aircraft'],
    ['digital', 'Digital camouflage'], ['desertcamo', 'Desert camouflage'], ['snowcamo', 'Snow camouflage'], ['hangar', 'Hangar metal'], ['armour', 'Armour plate'], ['deck', 'Naval deck'], ['stealth', 'Stealth facets'], ['radar', 'Radar scope'], ['ballistic', 'Trajectories'], ['blueprint', 'Blueprint'],
    ['space', 'Stars & orbits'], ['molecule', 'Molecules'], ['airflow', 'Airflow'], ['signal', 'Signals'], ['gates', 'Quantum circuit'], ['racks', 'Server racks'], ['neural', 'Neural network'], ['tracks', 'Particle tracks'], ['plasma', 'Plasma'], ['globe', 'Globe & links'], ['sonar', 'Sonar'], ['atom', 'Atoms'], ['chalk', 'Chalk board'], ['spines', 'Book spines'], ['omr', 'Answer sheet'], ['pinstripe', 'Pinstripe'], ['citations', 'Paper network'], ['laurels', 'Laurels'], ['skyline', 'City skyline'], ['kailasa', 'Kailash lines'], ['tripundra', 'Ash lines and flame'], ['sutra', 'Damru sutras'], ['rudraksha', 'Rudraksha strings'], ['neelring', 'Blue ring shield'], ['trishuls', 'Trishul and damru'], ['chandrama', 'Crescents and stars'], ['brocade', 'Brocade'], ['mandala', 'Mandala'], ['jaali', 'Jaali'], ['bokeh', 'Festival lights']];
  const PAPERS = [['plain', 'Plain'], ['white', 'Bright white'], ['cream', 'Cream'], ['ruled', 'Ruled lines'], ['dotted', 'Dotted'], ['grid', 'Squared'], ['aged', 'Vintage'],
    ['engineer', 'Engineering pad'], ['draft', 'Drafting sheet'], ['iso', 'Isometric'], ['hex', 'Hexagons'], ['log', 'Log book'], ['field', 'Field note']];
  const ACCENTS = [['#1f6fe0', 'Blue'], ['#3949ab', 'Indigo'], ['#6a3fb0', 'Purple'], ['#ad1457', 'Rose'], ['#c62828', 'Red'], ['#c25100', 'Orange'],
    ['#8a6512', 'Gold'], ['#2e7d32', 'Green'], ['#556b2f', 'Olive'], ['#00796b', 'Teal'], ['#455a64', 'Graphite']];
  const RINGS = [['silver', 'Silver'], ['gold', 'Gold'], ['rose', 'Rose gold'], ['black', 'Black']];
  const FOILS = [['gold', 'Gold'], ['silver', 'Silver']];
  const FONTS = [['sans', 'Modern'], ['serif', 'Classic (book type)']];
  LK.PRESETS = PRESETS; LK.GROUPS = PGROUPS; LK.TEXTURES = TEXTURES; LK.PAPERS = PAPERS;

  /* ---------------- colour arithmetic ---------------- */
  const hex2rgb = h => {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255];
  };
  const rgb2hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const okHex = (h, fb) => hex2rgb(h) ? '#' + String(h).trim().replace('#', '').toLowerCase().replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3') : fb;
  const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
  const rgba = (h, a) => 'rgba(' + hex2rgb(h).join(', ') + ', ' + a + ')';
  const lum = h => { const c = hex2rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const toHsl = h => {
    const [r, g, b] = hex2rgb(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l * 100];
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    const hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [hh * 60, s * 100, l * 100];
  };
  const fromHsl = (h, s, l) => {
    s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return rgb2hex([f(0) * 255, f(8) * 255, f(4) * 255]);
  };
  const shade = (hex, ds, lf, la) => { const [h, s, l] = toHsl(hex); return fromHsl(h, s * ds, l * lf + (la || 0)); };
  LK.contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  /* ---------------- patterns (transparent layers over the colour) ---------------- */
  const svg = s => 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' " + s + '</svg>') + '")';
  const noise = (freq, oct, alpha, w, h, seed, light, kind) => svg("width='" + w + "' height='" + (h || w) + "'><filter id='n'><feTurbulence type='" + (kind || 'fractalNoise') + "' baseFrequency='" + freq + "' numOctaves='" + oct + "' seed='" + (seed || 2) + "' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 " + (light ? 1 : 0) + ' 0 0 0 0 ' + (light ? 1 : 0) + ' 0 0 0 0 ' + (light ? 1 : 0) + ' 0 0 0 ' + alpha + " 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/>");
  const PEBBLE = svg("width='180' height='180'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='.16' numOctaves='2' seed='5' stitchTiles='stitch'/><feDiffuseLighting lighting-color='#fff' surfaceScale='2.6' diffuseConstant='1'><feDistantLight azimuth='225' elevation='48'/></feDiffuseLighting><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#p)' opacity='.55'/>");
  const CARBON = svg("width='12' height='12'><path d='M0 0h6v6H0zM6 6h6v6H6z' fill='rgba(0,0,0,.28)'/><path d='M0 0h6L0 6zM6 6h6L6 12z' fill='rgba(255,255,255,.06)'/><path d='M6 0h6v6H6zM0 6h6v6H0z' fill='rgba(255,255,255,.025)'/>");
  const blob = (seed, rgb, a) => "<filter id='b" + seed + "'><feTurbulence type='fractalNoise' baseFrequency='.016' numOctaves='2' seed='" + seed + "' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 " + rgb[0] + ' 0 0 0 0 ' + rgb[1] + ' 0 0 0 0 ' + rgb[2] + " 0 0 0 1 0'/><feComponentTransfer><feFuncA type='discrete' tableValues='0 0 0 " + a + ' ' + a + "'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#b" + seed + ")'/>";
  const CAMO = svg("width='260' height='260'>" + blob(3, [0.55, 0.5, 0.31], 0.85) + blob(8, [0.25, 0.19, 0.12], 0.8) + blob(13, [0.07, 0.09, 0.05], 0.75));
  const WAVES = svg("width='64' height='22'><path d='M0 11 Q16 2 32 11 T64 11' fill='none' stroke='rgba(255,255,255,.11)' stroke-width='1.4'/><path d='M0 20 Q16 13 32 20 T64 20' fill='none' stroke='rgba(0,0,0,.18)' stroke-width='1.2'/>");
  const CONTOUR = svg("width='320' height='320'><filter id='c'><feTurbulence type='fractalNoise' baseFrequency='.007' numOctaves='2' seed='9' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0'/><feComponentTransfer><feFuncA type='table' tableValues='0 .13 0 .13 0 .13 0 .13 0 .13 0 .13 0 .13 0'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#c)'/>");
  const CIRCUIT = svg("width='96' height='96'><g fill='none' stroke='rgba(90,220,255,.17)' stroke-width='1.3'><path d='M0 22h28l10 10v22h58M44 0v16l9 9h43M12 96V70l10-10h18M66 96V76l-9-9H40M80 40v14'/></g><g fill='rgba(90,220,255,.28)'><circle cx='28' cy='22' r='2.4'/><circle cx='53' cy='25' r='2.4'/><circle cx='40' cy='60' r='2.4'/><circle cx='57' cy='67' r='2.4'/><circle cx='80' cy='40' r='2.4'/></g>");
  const MATRIX = svg("width='132' height='132'><g font-family='monospace' font-size='10' fill='rgba(70,255,130,.15)'>" + ['1 0 1 1 0 0 1 0 1 1 0', '0 1 1 0 1 0 0 1 1 0 1', '1 1 0 0 1 1 0 1 0 0 1', '0 0 1 0 1 1 1 0 0 1 0', '1 0 0 1 0 1 0 1 1 1 0', '0 1 0 1 1 0 1 0 0 1 1', '1 1 1 0 0 1 0 0 1 0 1', '0 1 0 0 1 0 1 1 0 1 0', '1 0 1 1 1 0 0 1 0 0 1', '0 0 1 1 0 1 1 0 1 0 0', '1 1 0 1 0 0 1 1 0 1 1'].map((t, i) => "<text x='2' y='" + (11 + i * 12) + "'>" + t + '</text>').join('') + '</g>');
  const AERO = svg("width='110' height='110'><g fill='rgba(255,255,255,.085)' transform='rotate(-35 55 55)'><path d='M55 26l3 15 17 9v5l-17-5-1 12 5 4v4l-7-2-7 2v-4l5-4-1-12-17 5v-5l17-9z'/></g><path d='M0 100h110' stroke='rgba(255,255,255,.05)' stroke-dasharray='6 6'/>");
  /* 1.26.17.20 — all drawn as small SVG tiles: nothing to fetch */
  const W = a => 'rgba(255,255,255,' + a + ')', B = a => 'rgba(0,0,0,' + a + ')', dot = (x, y, r, c) => "<circle cx='" + x + "' cy='" + y + "' r='" + r + "' fill='" + c + "'/>";
  const TRI = (x, y, z, c) => { const p = (a, b) => (x + a * z).toFixed(1) + ' ' + (y + b * z).toFixed(1); return lines('M' + p(0, 34) + 'V' + (y - 24 * z).toFixed(1) + 'M' + p(-15, -14) + 'Q' + p(-20, 6) + ' ' + p(0, 10) + 'Q' + p(20, 6) + ' ' + p(15, -14) + 'M' + p(-7, 14) + 'H' + (x + 7 * z).toFixed(1), c, (2.4 * z).toFixed(2), "stroke-linecap='round'") + "<path d='M" + p(0, -40) + 'Q' + p(5.5, -26) + ' ' + p(0, -18) + 'Q' + p(-5.5, -26) + ' ' + p(0, -40) + 'ZM' + p(-14, -28) + 'Q' + p(-10.5, -19) + ' ' + p(-15, -12) + 'Q' + p(-19.5, -19) + ' ' + p(-14, -28) + 'ZM' + p(14, -28) + 'Q' + p(10.5, -19) + ' ' + p(15, -12) + 'Q' + p(19.5, -19) + ' ' + p(14, -28) + "Z' fill='" + c + "'/>"; };      // a small trishul
  const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
  const camo3 = (a, b, c) => svg("width='260' height='260'>" + blob(3, a, 0.8) + blob(8, b, 0.75) + blob(13, c, 0.7));
  const lines = (d, c, w, x) => "<path d='" + d + "' fill='none' stroke='" + c + "' stroke-width='" + (w || 1) + "' " + (x || '') + '/>';
  const N1 = {
    digital: () => { const r = seeded(7), n = 24, z = 8, C = ['rgba(28,34,18,.62)', 'rgba(150,146,104,.5)', 'rgba(86,72,44,.5)'], G = {}; let h = ''; C.forEach((c, k) => { for (let i = 0; i < 9; i++) { let x = r() * n | 0, y = r() * n | 0; for (let j = 0; j < 17; j++) { G[((x + n) % n) + ',' + ((y + n) % n)] = k; if (r() < .62) x += r() < .5 ? -1 : 1; else y += r() < .5 ? -1 : 1; } } }); Object.keys(G).forEach(k => { const p = k.split(','); h += "<rect x='" + p[0] * z + "' y='" + p[1] * z + "' width='" + z + "' height='" + z + "' fill='" + C[G[k]] + "'/>"; }); return svg("width='" + n * z + "' height='" + n * z + "' shape-rendering='crispEdges'>" + h); },
    hangar: () => { let h = ''; for (let i = 0; i < 8; i++) h += "<rect x='" + i * 20 + "' width='10' height='160' fill='" + B(.13) + "'/>" + lines('M' + (i * 20 + 11) + ' 0v160', W(.09)); return svg("width='160' height='160'>" + h + "<rect y='74' width='160' height='12' fill='" + B(.16) + "'/>" + lines('M0 74.5h160', W(.14)) + [10, 30, 50, 70, 90, 110, 130, 150].map(x => dot(x, 80, 2.1, W(.2)) + dot(x + .5, 80.6, 1.2, B(.3))).join('')); },
    armour: () => svg("width='220' height='150'>" + lines('M0 75H220M70 0V75M160 75V150', B(.38), 2.4) + lines('M0 77H220M72 0V75M162 77V150', W(.1)) + [[10, 10], [60, 10], [10, 65], [60, 65], [82, 10], [210, 10], [82, 65], [210, 65], [10, 88], [150, 88], [10, 140], [150, 140], [172, 88], [210, 88], [172, 140], [210, 140]].map(p => dot(p[0], p[1], 3.2, B(.34)) + dot(p[0] - .6, p[1] - .7, 2.3, W(.17))).join('')),
    deck: () => svg("width='240' height='120'>" + [0, 24, 48, 72, 96].map((y, i) => lines('M0 ' + (y + .5) + 'H240', B(.3), 1.6) + lines('M0 ' + (y + 2) + 'H240', W(.07)) + lines('M' + (40 + i * 47) + ' ' + y + 'v24', B(.24), 1.4)).join('') + lines('M0 60H240', 'rgba(255,214,92,.13)', 5, "stroke-dasharray='34 26'")),
    stealth: () => { const r = seeded(11), n = 5, z = 56, P = {}, pt = (i, j) => { const k = i % n + ',' + j % n; P[k] = P[k] || [(r() - .5) * 30, (r() - .5) * 30]; return [i * z + P[k][0], j * z + P[k][1]].map(v => v.toFixed(1)).join(' '); }; let h = ''; for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) { const a = pt(i + n, j + n), b = pt(i + 1 + n, j + n), c = pt(i + 1 + n, j + 1 + n), d = pt(i + n, j + 1 + n), s0 = ((i + n) % n) * 7 + ((j + n) % n) * 13, f = q => { const v = ((s0 * 9301 + q * 4973) % 233) / 233; return v > .5 ? W((v - .5) * .17) : B((.5 - v) * .6); }; h += "<path d='M" + a + 'L' + b + 'L' + c + "Z' fill='" + f(1) + "' stroke='" + W(.05) + "'/><path d='M" + a + 'L' + c + 'L' + d + "Z' fill='" + f(2) + "' stroke='" + W(.05) + "'/>"; } return svg("width='" + n * z + "' height='" + n * z + "' viewBox='" + [n * z, n * z, n * z, n * z].join(' ') + "'>" + h); },
    radar: () => { const c = 'rgba(110,255,190,.15)'; let t = ''; for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, r0 = i % 3 ? 112 : 106; t += 'M' + (130 + Math.cos(a) * r0).toFixed(1) + ' ' + (130 + Math.sin(a) * r0).toFixed(1) + 'L' + (130 + Math.cos(a) * 118).toFixed(1) + ' ' + (130 + Math.sin(a) * 118).toFixed(1); } return svg("width='260' height='260'><g fill='none' stroke='" + c + "'>" + [30, 60, 90, 118].map(r => "<circle cx='130' cy='130' r='" + r + "'/>").join('') + "<path d='M12 130H248M130 12V248M47 47L213 213M213 47L47 213' stroke-opacity='.6'/><path d='" + t + "'/></g><path d='M130 130L130 12A118 118 0 0 1 213 47Z' fill='rgba(110,255,190,.09)'/>" + [[168, 74], [88, 160], [192, 150], [104, 92]].map(p => dot(p[0], p[1], 2.6, 'rgba(150,255,205,.5)')).join('')); },
    ballistic: () => svg("width='300' height='190'>" + lines('M10 170Q110 -60 230 170M10 170Q150 -110 290 170M10 170Q70 40 140 170', W(.14), 1.3, "stroke-dasharray='7 5'") + lines('M0 170H300', W(.16)) + lines([20, 50, 80, 110, 140, 170, 200, 230, 260, 290].map(x => 'M' + x + ' 170v6').join(''), W(.16)) + "<g fill='" + W(.24) + "'><path transform='translate(88 58) rotate(38)' d='M0 -13Q4 -7 4 0V11L8 17H-8L-4 11V0Q-4 -7 0 -13Z'/></g>" + [[230, 170], [290, 170], [140, 170]].map(p => "<g fill='none' stroke='" + W(.2) + "'><circle cx='" + p[0] + "' cy='" + p[1] + "' r='5'/></g>").join('')),
    blueprint: () => svg("width='240' height='240'>" + lines([0, 24, 48, 72, 96, 120, 144, 168, 192, 216].map(v => 'M' + v + ' 0V240M0 ' + v + 'H240').join(''), 'rgba(170,215,255,.09)') + lines('M0 0H240M0 120H240M0 0V240M120 0V240', 'rgba(170,215,255,.17)') + "<g fill='none' stroke='rgba(205,232,255,.3)' stroke-width='1.2'><path d='M120 38L127 66L131 96L188 142V152L131 138L128 170L148 188V195L120 188L92 195V188L112 170L109 138L52 152V142L109 96L113 66Z'/><path d='M52 208H188M52 203v10M188 203v10M206 38V195M201 38h10M201 195h10' stroke-opacity='.75'/><path d='M120 24V212' stroke-dasharray='12 4 2 4' stroke-opacity='.6'/></g>"),
    space: () => { const r = seeded(5); let h = ''; for (let i = 0; i < 90; i++) h += dot((r() * 280).toFixed(1), (r() * 280).toFixed(1), (.4 + r() * r() * 1.5).toFixed(2), W((.25 + r() * .6).toFixed(2))); return svg("width='280' height='280'>" + h + "<g fill='none' stroke='" + W(.11) + "'><ellipse cx='150' cy='150' rx='112' ry='42' transform='rotate(-22 150 150)'/><ellipse cx='150' cy='150' rx='74' ry='26' transform='rotate(-22 150 150)'/></g><circle cx='150' cy='150' r='15' fill='" + W(.1) + "'/>" + dot(247, 98, 4, W(.3)) + dot(88, 160, 2.8, W(.34))); },
    molecule: () => { const hx = (x, y, r) => { let d = ''; for (let i = 0; i < 6; i++) d += (i ? 'L' : 'M') + (x + r * Math.sin(i * Math.PI / 3)).toFixed(1) + ' ' + (y - r * Math.cos(i * Math.PI / 3)).toFixed(1); return d + 'Z'; }; return svg("width='208' height='180'>" + lines(hx(52, 60, 30) + hx(104, 60, 30) + hx(78, 105, 30) + 'M52 30V8M130 45L156 30M104 150V135M156 30L182 45', W(.19), 1.5) + lines(hx(52, 60, 23) + hx(78, 105, 23), W(.1)) + [[52, 8], [156, 30], [182, 45], [78, 157]].map(p => dot(p[0], p[1], 4.4, W(.24))).join('') + lines('M78 135V157', W(.19), 1.5)); },
    airflow: () => { let h = ''; for (let i = 0; i < 9; i++) { const y = 8 + i * 18, d = (y - 80) / 80, k = y < 80 ? -14 * Math.exp(-Math.abs(d) * 1.6) : 9 * Math.exp(-Math.abs(d) * 1.8); h += lines('M0 ' + y + 'C60 ' + y + ' 70 ' + (y + k * 1.7).toFixed(1) + ' 130 ' + (y + k).toFixed(1) + 'S200 ' + y + ' 260 ' + y, W(.15), 1.2); } return svg("width='260' height='160'>" + h + "<path d='M72 84Q80 68 120 72Q160 76 192 90Q130 94 88 92Q72 91 72 84Z' fill='" + W(.22) + "'/>"); },
    signal: () => { const p = (y, a, f, c) => { let d = 'M0 ' + y; for (let x = 0; x <= 240; x += 4) d += 'L' + x + ' ' + (y + a * Math.sin(x / 240 * 2 * Math.PI * f) * Math.sin(x / 240 * Math.PI)).toFixed(1); return lines(d, c, 1.4); }; return svg("width='240' height='150'>" + lines([0, 30, 60, 90, 120].map(v => 'M0 ' + v + 'H240').join('') + [0, 40, 80, 120, 160, 200].map(v => 'M' + v + ' 0V150').join(''), W(.05)) + p(40, 24, 9, 'rgba(120,255,205,.26)') + p(82, 14, 3, 'rgba(255,214,120,.24)') + lines('M0 132H22V112H44V132H60V112H104V132H128V112H140V132H176V112H214V132H240', 'rgba(140,205,255,.25)', 1.4)); },
    gates: () => { let h = ''; const c = 'rgba(196,176,255,', q = [24, 64, 104, 144]; q.forEach(y => { h += lines('M0 ' + y + 'H240', c + '.2)', 1.2); }); const bx = (x, y, t) => "<rect x='" + (x - 12) + "' y='" + (y - 12) + "' width='24' height='24' fill='rgba(20,12,52,.75)' stroke='" + c + ".45)'/><text x='" + x + "' y='" + (y + 4.5) + "' text-anchor='middle' font-family='sans-serif' font-size='12' fill='" + c + ".6)'>" + t + '</text>'; h += bx(28, 24, 'H') + bx(28, 104, 'H') + bx(118, 64, 'X') + bx(168, 144, 'Z') + bx(212, 24, 'T') + bx(212, 104, 'M'); h += lines('M72 24V64M72 57V71M140 104V144', c + '.4)', 1.3) + dot(72, 24, 4, c + '.6)') + "<circle cx='72' cy='64' r='7' fill='none' stroke='" + c + ".5)'/>" + dot(140, 104, 4, c + '.6)') + dot(140, 144, 4, c + '.6)'); return svg("width='240' height='168'>" + h); },
    racks: () => { const r = seeded(17); let h = ''; for (let k = 0; k < 3; k++) { h += "<rect x='" + (k * 80 + 4) + "' width='72' height='192' fill='" + B(.2) + "'/>"; for (let u = 0; u < 12; u++) { const y = u * 16 + 2; h += "<rect x='" + (k * 80 + 9) + "' y='" + y + "' width='62' height='12' fill='" + W(.05) + "' stroke='" + B(.35) + "'/>" + lines('M' + (k * 80 + 40) + ' ' + (y + 4) + 'h26M' + (k * 80 + 40) + ' ' + (y + 8) + 'h26', B(.3)); for (let i = 0; i < 4; i++) if (r() < .75) h += dot(k * 80 + 15 + i * 5.5, y + 6, 1.4, r() < .7 ? 'rgba(90,255,170,.75)' : 'rgba(95,190,255,.8)'); } } return svg("width='240' height='192'>" + h); },
    neural: () => { const L = [3, 5, 5, 2], X = [24, 88, 152, 216], P = L.map((n, j) => Array.from({ length: n }, (_, i) => [X[j], 90 + (i - (n - 1) / 2) * 33])); let d = ''; for (let j = 0; j < 3; j++) P[j].forEach(a => P[j + 1].forEach(b => { d += 'M' + a + 'L' + b; })); return svg("width='240' height='180'>" + lines(d, 'rgba(190,170,255,.13)') + P.map((l, j) => l.map(p => dot(p[0], p[1], 6.4, ['rgba(120,230,220,.42)', 'rgba(170,140,255,.45)', 'rgba(170,140,255,.45)', 'rgba(255,196,110,.48)'][j])).join('')).join('')); },
    tracks: () => { const r = seeded(9), C = ['255,214,120', '120,215,255', '255,130,130', '170,255,180']; let h = ''; [30, 58, 88, 118].forEach(q => { h += "<circle cx='130' cy='130' r='" + q + "' fill='none' stroke='" + W(.1) + "'/>"; }); for (let i = 0; i < 26; i++) { const a = r() * 6.283, k = (r() - .5) * 2.4, m = 60 + r() * 62; let d = 'M130 130'; for (let j = 1; j < 9; j++) { const u = m * j / 8, t = a + k * u / 118; d += 'L' + (130 + Math.cos(t) * u).toFixed(1) + ' ' + (130 + Math.sin(t) * u).toFixed(1); } h += lines(d, 'rgba(' + C[i % 4] + ',.32)', 1.1); } return svg("width='260' height='260'>" + h + dot(130, 130, 3, W(.6))); },
    plasma: () => { let h = ''; for (let i = 0; i < 14; i++) { const y = 10 + i * 14, a = 11 * Math.sin(i * .9); h += lines('M0 ' + y + 'C70 ' + (y - 22 + a) + ' 100 ' + (y + 24 + a) + ' 150 ' + (y + 2) + 'S250 ' + (y - 14) + ' 300 ' + y, 'rgba(' + ['255,140,220', '200,140,255', '255,190,150'][i % 3] + ',' + (.12 + .1 * (i % 2)) + ')', 1 + i % 3); } return svg("width='300' height='206'>" + h); },
    globe: () => { let h = ''; const g = 'rgba(130,240,215,', c = 130; [0, 34, 66, 92].forEach(r => { h += "<ellipse cx='130' cy='130' rx='" + Math.max(1, r) + "' ry='100' fill='none' stroke='" + g + ".15)'/>"; }); [-66, -34, 0, 34, 66].forEach(y => { const w = Math.sqrt(1e4 - y * y); h += lines('M' + (c - w).toFixed(1) + ' ' + (c + y) + 'H' + (c + w).toFixed(1), g + '.13)'); }); h += "<circle cx='130' cy='130' r='100' fill='none' stroke='" + g + ".25)'/>"; const p = [[96, 88], [152, 104], [128, 150], [176, 158], [84, 146]]; [[0, 1], [1, 3], [0, 2], [2, 3], [4, 2], [4, 0]].forEach(q => { const a = p[q[0]], b = p[q[1]]; h += lines('M' + a + 'Q' + (a[0] + b[0]) / 2 + ' ' + ((a[1] + b[1]) / 2 - 26) + ' ' + b, g + '.36)', 1.2); }); return svg("width='260' height='260'>" + h + p.map(q => dot(q[0], q[1], 3.2, g + '.6)')).join('')); },
    sonar: () => svg("width='300' height='190'>" + [26, 52, 78, 104].map((r, i) => lines('M' + (150 + r * .72) + ' ' + (92 - r * .5) + 'A' + r + ' ' + r + ' 0 0 1 ' + (150 + r * .72) + ' ' + (92 + r * .5), 'rgba(140,225,255,' + (.34 - i * .06) + ')', 1.6)).join('') + "<path d='M42 92Q46 80 70 79H92L96 66H112L114 79H134Q150 82 152 92Q150 103 134 105H70Q48 104 42 92ZM42 92L28 80V104Z' fill='rgba(190,225,245,.24)'/>" + lines('M0 176Q40 158 80 170T160 164T240 172T300 176', 'rgba(140,200,230,.22)', 1.4) + [[220, 40], [232, 58], [210, 24], [18, 30], [250, 132]].map(q => dot(q[0], q[1], 2.2, W(.17))).join('')),
    atom: () => svg("width='190' height='190'><g fill='none' stroke='" + W(.18) + "' stroke-width='1.3'>" + [0, 60, 120].map(a => "<ellipse cx='95' cy='95' rx='68' ry='24' transform='rotate(" + a + " 95 95)'/>").join('') + '</g>' + dot(95, 95, 7, W(.26)) + dot(163, 95, 3.4, W(.4)) + dot(61, 36, 3.4, W(.4)) + dot(61, 154, 3.4, W(.4)) + lines('M0 0h9M0 0v9M190 190h-9M190 190v-9', W(.16))),
    chalk: () => { const c = 'rgba(240,246,236,', L = (d, w) => lines(d, c + '.26)', w || 1.5, "stroke-linecap='round' stroke-linejoin='round'"), Tx = (x, y, z, t) => "<text x='" + x + "' y='" + y + "' font-family='Segoe Print,Comic Sans MS,cursive' font-size='" + z + "' fill='" + c + ".3)'>" + t + '</text>'; return svg("width='280' height='230'>" + L('M24 78H74V36Z') + L('M66 78V70H74') + Tx(20, 106, 14, 'a² + b² = c²') + L('M130 52H258M136 18V88M136 52C150 10 166 10 180 52S210 94 224 52S246 20 254 34') + "<g fill='none' stroke='" + c + ".26)' stroke-width='1.4'><ellipse cx='60' cy='168' rx='34' ry='12'/><ellipse cx='60' cy='168' rx='34' ry='12' transform='rotate(60 60 168)'/><ellipse cx='60' cy='168' rx='34' ry='12' transform='rotate(120 60 168)'/></g>" + dot(60, 168, 4, c + '.4)') + Tx(118, 132, 17, 'E = mc²') + L('M150 160L172 148L194 160V184L172 196L150 184ZM194 160L214 150M172 196V212') + L('M157 164L172 156M187 164V180M157 180L172 189', 1.2) + Tx(226, 200, 20, 'π')); },
    spines: () => { const r = seeded(31), C = ['122,36,48', '31,74,115', '47,93,58', '138,106,42', '74,53,99', '168,82,42', '43,47,58', '107,122,134']; let h = ''; for (let row = 0; row < 2; row++) { const y0 = row * 116; let x = 0; while (x < 300) { let w = 11 + r() * 15; if (300 - x - w < 11) w = 300 - x; const z = 74 + r() * 30, y = y0 + 108 - z, c = C[r() * 8 | 0]; h += "<rect x='" + x.toFixed(1) + "' y='" + y.toFixed(1) + "' width='" + (w - .8).toFixed(1) + "' height='" + z.toFixed(1) + "' fill='rgba(" + c + ",.8)'/><rect x='" + x.toFixed(1) + "' y='" + y.toFixed(1) + "' width='2' height='" + z.toFixed(1) + "' fill='" + W(.14) + "'/>"; [12, 18, z - 14].forEach((q, i) => { if (r() < .8) h += lines('M' + (x + 2).toFixed(1) + ' ' + (y + q).toFixed(1) + 'h' + (w - 5).toFixed(1), 'rgba(236,200,120,.5)', i ? 1 : 1.8); }); x += w; } h += "<rect y='" + (y0 + 108) + "' width='300' height='8' fill='rgba(30,14,5,.85)'/>" + lines('M0 ' + (y0 + 108.5) + 'h300', 'rgba(255,214,150,.24)'); } return svg("width='300' height='232'>" + h); },
    omr: () => { const r = seeded(13); let h = ''; for (let y = 0; y < 8; y++) { const k = r() * 4 | 0; h += "<text x='22' y='" + (y * 24 + 20) + "' text-anchor='end' font-family='sans-serif' font-size='10' fill='" + W(.22) + "'>" + (y + 1) + '</text>'; for (let x = 0; x < 4; x++) h += "<circle cx='" + (42 + x * 24) + "' cy='" + (y * 24 + 16) + "' r='7.5' fill='" + (x === k ? W(.24) : 'none') + "' stroke='" + W(.22) + "'/>"; } return svg("width='140' height='192'>" + h + lines('M139.5 0V192', W(.08))); },
    pinstripe: () => svg("width='28' height='56'>" + lines('M7.5 0V56M21.5 0V56', W(.13), 1, "stroke-dasharray='2 1'") + lines('M0 0L28 28M0 28L28 56', B(.1), 1)),
    citations: () => { const r = seeded(23), P = []; for (let i = 0; i < 26; i++) P.push([12 + r() * 256, 12 + r() * 216, 1.6 + Math.pow(r(), 4) * 6]); let d = ''; P.forEach((a, i) => { const q = P.map((b, j) => [Math.hypot(a[0] - b[0], a[1] - b[1]), j]).filter(z => z[1] !== i).sort((m, n) => m[0] - n[0]); q.slice(0, 2).forEach(z => { d += 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + P[z[1]][0].toFixed(1) + ' ' + P[z[1]][1].toFixed(1); }); }); const C = ['120,190,255', '255,200,110', '160,240,200', '190,170,255']; return svg("width='280' height='240'>" + lines(d, W(.13)) + P.map((p, i) => dot(p[0].toFixed(1), p[1].toFixed(1), p[2].toFixed(1), 'rgba(' + C[i % 4] + ',.5)')).join('')); },
    laurels: () => { const g = 'rgba(255,214,120,', w = (cx, cy, k) => { let h = ''; [-1, 1].forEach(q => { for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + q * (.25 + i * .27), x = cx + Math.cos(a) * 34 * k, y = cy + Math.sin(a) * 34 * k, t = a * 180 / Math.PI + (q > 0 ? 65 : -65) + 90; h += "<path transform='translate(" + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + t.toFixed(0) + ") scale(" + k + ")' d='M0 -11Q6 -3 0 9Q-6 -3 0 -11Z' fill='" + g + ".22)' stroke='" + g + ".4)' stroke-width='.8'/>"; } }); let s = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 5.5 : 13) * k; s += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1); } return h + "<path d='" + s + "Z' fill='" + g + ".32)'/>"; }; return svg("width='180' height='180'>" + w(48, 48, 1) + w(138, 138, 1) + dot(138, 48, 2.4, g + '.35)') + dot(48, 138, 2.4, g + '.35)')); },
    skyline: () => { const r = seeded(41); let h = ''; [[.05, 150, 60], [.09, 170, 40]].forEach((L, k) => { let x = 0; while (x < 320) { let w = 20 + r() * 26; if (320 - x - w < 18) w = 320 - x; const z = 40 + r() * (90 - k * 26); h += "<rect x='" + x.toFixed(0) + "' y='" + (200 - z).toFixed(0) + "' width='" + (w - 1).toFixed(0) + "' height='" + z.toFixed(0) + "' fill='" + W(L[0]) + "'/>"; if (k) for (let a = x + 4; a < x + w - 5; a += 7) for (let b = 206 - z; b < 192; b += 9) if (r() < .34) h += "<rect x='" + a.toFixed(0) + "' y='" + b.toFixed(0) + "' width='3' height='4' fill='rgba(255,206,120,.5)'/>"; x += w; } }); return svg("width='320' height='200'>" + h); },
    kailasa: () => { const M = (cx, by, z, a) => { let d = ''; for (let j = 0; j < 12; j++) { const t = j / 12, y = by - t * 118 * z, w = (86 * Math.pow(1 - t, .74) + 3) * z, k = (j % 3 - 1) * 3 * z; d += 'M' + (cx - w).toFixed(1) + ' ' + (y + 2).toFixed(1) + 'C' + (cx - w * .55).toFixed(1) + ' ' + (y - 5 * z + k).toFixed(1) + ' ' + (cx - w * .2).toFixed(1) + ' ' + (y - 2 * z).toFixed(1) + ' ' + cx + ' ' + (y + 4 * z).toFixed(1) + 'S' + (cx + w * .6).toFixed(1) + ' ' + (y - 4 * z - k).toFixed(1) + ' ' + (cx + w).toFixed(1) + ' ' + (y + 2).toFixed(1); } return lines(d, W(a), 1.2) + TRI(cx, by - 142 * z, .62 * z, 'rgba(255,214,130,' + (a * 2.1).toFixed(2) + ')'); }; return svg("width='300' height='300'>" + M(82, 146, .92, .17) + M(228, 296, .92, .17) + dot(222, 60, 1.4, W(.4)) + dot(262, 96, 1, W(.3)) + dot(188, 30, 1, W(.35)) + dot(60, 214, 1.2, W(.35)) + dot(120, 246, 1, W(.3)) + dot(26, 268, 1.4, W(.35))); },
    tripundra: () => { const T = (x, y, z) => { const c = 'rgba(248,240,224,.20)', g = 'rgba(255,196,96,.40)'; return [-9, 0, 9].map(k => lines('M' + (x - 34 * z) + ' ' + (y + k * z + 2) + 'Q' + (x - 20 * z) + ' ' + (y + k * z - 1) + ' ' + (x - 11 * z) + ' ' + (y + k * z) + 'M' + (x + 11 * z) + ' ' + (y + k * z) + 'Q' + (x + 20 * z) + ' ' + (y + k * z - 1) + ' ' + (x + 34 * z) + ' ' + (y + k * z + 2), c, 3.2 * z, "stroke-linecap='round'")).join('') + lines('M' + x + ' ' + (y - 24 * z) + 'Q' + (x + 13 * z) + ' ' + y + ' ' + x + ' ' + (y + 24 * z) + 'Q' + (x - 13 * z) + ' ' + y + ' ' + x + ' ' + (y - 24 * z) + 'Z', g, 1.5) + "<path d='M" + x + ' ' + (y - 14 * z) + 'Q' + (x + 8 * z) + ' ' + (y + 5 * z) + ' ' + x + ' ' + (y + 12 * z) + 'Q' + (x - 8 * z) + ' ' + (y + 5 * z) + ' ' + x + ' ' + (y - 14 * z) + "Z' fill='rgba(255,120,50,.42)'/>"; }; return svg("width='200' height='170'>" + T(52, 44, .92) + T(152, 128, .92) + lines('M100 44H118L128 54V74M4 128H-10M100 128H86L76 118V96M200 128H190M0 44H8', 'rgba(255,196,96,.18)', 1.1) + dot(128, 76, 2, 'rgba(255,196,96,.4)') + dot(76, 94, 2, 'rgba(255,196,96,.4)')); },
    sutra: () => { const S = ['अइउण्', 'ऋऌक्', 'एओङ्', 'ऐऔच्', 'हयवरट्', 'लण्', 'ञमङणनम्', 'झभञ्', 'घढधष्', 'जबगडदश्', 'खफछठथचटतव्', 'कपय्', 'शषसर्', 'हल्'], g = a => 'rgba(255,208,120,' + a + ')', w = (cx, cy) => [104, 78, 50].map(q => "<circle cx='" + cx + "' cy='" + cy + "' r='" + q + "' fill='none' stroke='" + g(.26) + "'/>").join('') + S.map((t, i) => "<text transform='translate(" + cx + ' ' + cy + ') rotate(' + (i * 360 / 14).toFixed(1) + ") translate(0 -86)' text-anchor='middle' font-family='Nirmala UI,Kohinoor Devanagari,Noto Sans Devanagari,Mangal,sans-serif' font-size='" + (t.length > 9 ? 7 : t.length > 6 ? 8.5 : 10.5) + "' fill='" + g(.36) + "'>" + t + '</text>').join('') + Array.from('0123456789ABCDEF').map((t, i) => "<text transform='translate(" + cx + ' ' + cy + ') rotate(' + i * 22.5 + ") translate(0 -60)' text-anchor='middle' font-family='monospace' font-size='9' fill='rgba(160,220,255,.26)'>" + t + '</text>').join('') + "<g transform='translate(" + cx + ' ' + cy + ") rotate(-24)' fill='" + g(.30) + "' stroke='" + g(.5) + "'><path d='M-26 -17V17L0 4L26 17V-17L0 -4Z'/></g>"; return svg("width='300' height='300'>" + w(110, 112) + dot(262, 40, 2, g(.4)) + dot(244, 262, 2, g(.4)) + dot(40, 270, 2, g(.4)) + "<g transform='translate(250 250) rotate(20) scale(.7)' fill='none' stroke='" + g(.4) + "' stroke-width='1.6'><path d='M-26 -17V17L0 4L26 17V-17L0 -4Z'/></g>"); },
    rudraksha: () => { const b = (x, y, q) => "<circle cx='" + x.toFixed(1) + "' cy='" + y.toFixed(1) + "' r='9.4' fill='rgba(150,74,38,.58)' stroke='rgba(40,14,6,.55)'/>" + lines([0, 1, 2].map(k => { const a = q + k * 1.05, c = Math.cos(a) * 8.6, s = Math.sin(a) * 8.6; return 'M' + (x - c).toFixed(1) + ' ' + (y - s).toFixed(1) + 'Q' + (x + s * .3).toFixed(1) + ' ' + (y - c * .3).toFixed(1) + ' ' + (x + c).toFixed(1) + ' ' + (y + s).toFixed(1); }).join(''), 'rgba(50,18,8,.5)', 1.1) + dot((x - 3).toFixed(1), (y - 3.4).toFixed(1), 2.2, 'rgba(255,214,170,.32)'); let h = ''; for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const x = i * 20 + 10, y = r * 60 + 24 + 11 * Math.sin((x / 240 + r / 3) * 6.2832); h += b(x, y, i * 1.3 + r); } return svg("width='240' height='180'>" + h); },
    neelring: () => { const H = (x, y, a) => lines([0, 1, 2, 3, 4, 5].map(i => (i ? 'L' : 'M') + (x + 26 * Math.cos(i * Math.PI / 3)).toFixed(1) + ' ' + (y + 26 * Math.sin(i * Math.PI / 3)).toFixed(1)).join('') + 'Z', 'rgba(140,190,255,' + a + ')', 1.1), h = 22.52 * 2, R_ = (x, y) => "<circle cx='" + x + "' cy='" + y + "' r='17' fill='none' stroke='rgba(90,150,255,.42)' stroke-width='5'/><circle cx='" + x + "' cy='" + y + "' r='17' fill='none' stroke='rgba(210,230,255,.42)' stroke-width='1'/>" + TRI(x, y - 4, .34, 'rgba(255,222,150,.55)'); let s = ''; for (let i = 0; i < 4; i++) for (let j = -1; j < 5; j++) s += H(i * 39, j * h + (i % 2 ? h / 2 : 0), .17); return svg("width='156' height='" + (h * 4).toFixed(2) + "'>" + s + R_(39, h * 1.5) + R_(117, h * 3.5) + dot(78, h, 2.2, 'rgba(120,240,215,.6)') + dot(0, h * 3, 2.2, 'rgba(120,240,215,.6)') + dot(156, h * 3, 2.2, 'rgba(120,240,215,.6)')); },
    trishuls: () => { const g = 'rgba(255,214,130,', T = (x, y) => TRI(x, y, 1, g + '.26)') + lines('M' + x + ' ' + (y + 34) + 'V' + (y + 66), g + '.20)', 2.2) + "<g transform='translate(" + x + ' ' + (y + 38) + ") rotate(62)' fill='" + g + ".22)'><path d='M-13 -8V8L0 2L13 8V-8L0 -2Z'/></g>"; return svg("width='150' height='190'>" + T(38, 44) + T(113, 139) + dot(75, 20, 1.6, g + '.35)') + dot(0, 116, 1.6, g + '.35)') + dot(150, 116, 1.6, g + '.35)') + dot(75, 172, 1.6, g + '.35)') + lines('M66 95H84M75 86V104', g + '.16)')); },
    chandrama: () => { const r = seeded(29), m = (x, y, z, a) => "<path transform='translate(" + x + ' ' + y + ') rotate(' + a + ") scale(" + z + ")' d='M-20 0A20 20 0 1 0 20 0A21 21 0 0 1 -20 0Z' fill='rgba(236,240,250,.34)'/>"; let h = ''; for (let i = 0; i < 70; i++) h += dot((r() * 260).toFixed(1), (r() * 240).toFixed(1), (.5 + r() * 1.1).toFixed(1), 'rgba(232,236,246,' + (.14 + r() * .4).toFixed(2) + ')'); for (let i = 0; i < 9; i++) { const x = r() * 240, y = r() * 230; h += lines('M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'q' + (20 + r() * 30).toFixed(0) + ' ' + (r() * 12 - 6).toFixed(0) + ' ' + (44 + r() * 40).toFixed(0) + ' 0', 'rgba(226,228,236,.06)', 5, "stroke-linecap='round'"); } return svg("width='260' height='240'>" + h + m(66, 62, 1.15, -14) + m(196, 178, .85, 10)); },
    brocade: () => { const g = 'rgba(255,214,120,', bt = (x, y, k) => "<g transform='translate(" + x + ' ' + y + ') scale(' + k + ")'><path d='M0 -26Q15 -8 9 7Q4 16 0 18Q-4 16 -9 7Q-15 -8 0 -26Z' fill='" + g + ".2)' stroke='" + g + ".42)'/><path d='M0 -15Q6 -4 0 8Q-6 -4 0 -15Z' fill='" + g + ".36)'/><path d='M0 18V28M0 24Q-10 22 -13 13M0 24Q10 22 13 13' fill='none' stroke='" + g + ".38)' stroke-width='1.4'/></g>"; return svg("width='96' height='116'>" + bt(24, 32, .82) + bt(72, 90, .82) + dot(72, 30, 2.2, g + '.34)') + dot(24, 88, 2.2, g + '.34)') + lines('M48 0L96 58L48 116L0 58Z', g + '.13)', 1.1)); },
    mandala: () => { const g = 'rgba(255,220,150,'; let h = ''; [[24, 12, 20, 7], [54, 12, 28, 11], [90, 24, 26, 9]].forEach((q, k) => { for (let i = 0; i < q[1]; i++) h += "<path transform='rotate(" + (i * 360 / q[1] + (k % 2 ? 15 : 0)) + ' 130 130) translate(130 ' + (130 - q[0]) + ")' d='M0 0Q" + q[3] + ' ' + -q[2] * .5 + ' 0 ' + -q[2] + 'Q' + -q[3] + ' ' + -q[2] * .5 + " 0 0Z'/>"; }); return svg("width='260' height='260'><g fill='" + g + ".07)' stroke='" + g + ".25)'>" + h + "<circle cx='130' cy='130' r='22'/><circle cx='130' cy='130' r='52'/><circle cx='130' cy='130' r='86'/><circle cx='130' cy='130' r='120'/></g>" + dot(130, 130, 6, g + '.3)')); },
    jaali: () => svg("width='72' height='72'><g fill='" + B(.09) + "' stroke='" + B(.15) + "'><path d='M36 6L43 21L58 14L51 29L66 36L51 43L58 58L43 51L36 66L29 51L14 58L21 43L6 36L21 29L14 14L29 21Z'/><path d='M0 -12L5 0L0 12L-5 0Z M72 -12L77 0L72 12L67 0Z M0 60L5 72L0 84L-5 72Z M72 60L77 72L72 84L67 72Z'/></g>"),
    bokeh: () => { const r = seeded(21), C = ['255,196,92', '255,140,80', '255,226,160', '236,120,190']; let h = ''; for (let i = 0; i < 26; i++) { const z = 4 + r() * r() * 24, c = C[i % 4], a = .06 + r() * .1; h += "<circle cx='" + (30 + r() * 240).toFixed(1) + "' cy='" + (30 + r() * 240).toFixed(1) + "' r='" + z.toFixed(1) + "' fill='rgba(" + c + ',' + a.toFixed(3) + ")' stroke='rgba(" + c + ',' + (a + .08).toFixed(3) + ")'/>"; } return svg("width='300' height='300'>" + h); },
    desertcamo: () => camo3([0.7, 0.57, 0.39], [0.92, 0.85, 0.7], [0.62, 0.56, 0.4]), snowcamo: () => camo3([0.97, 0.98, 1], [0.62, 0.67, 0.72], [0.74, 0.79, 0.83]),
  };
  const n1 = {}, one = k => n1[k] || (n1[k] = N1[k]());              // each is drawn once, when it is first shown
  const TEX = {
    camo: () => [CAMO],
    sky: () => [noise('.011', 4, 0.3, 300, 300, 6, true), 'linear-gradient(180deg, rgba(255,255,255,.08), rgba(0,0,0,.08))'],
    waves: () => [WAVES, noise('.9', 1, 0.06, 200)],
    contour: () => [CONTOUR, noise('.9', 1, 0.06, 200)],
    circuit: () => [CIRCUIT],
    matrix: () => [MATRIX],
    aero: () => [AERO, noise('.9', 1, 0.05, 200)],
    leather: () => [noise('.85', 3, 0.23, 240)],
    pebble: () => [PEBBLE, noise('.9', 2, 0.12, 200)],
    suede: () => [noise('1.5', 2, 0.2, 200), noise('1.5', 1, 0.05, 200, 200, 7, true)],
    linen: () => ['repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 3px)', 'repeating-linear-gradient(90deg, rgba(0,0,0,.1) 0 1px, transparent 1px 3px)', noise('.9', 2, 0.12, 200)],
    canvas: () => [noise('.9 .06', 2, 0.24, 180), noise('.06 .9', 2, 0.18, 180, 180, 4), noise('.8', 1, 0.05, 160, 160, 9, true)],
    denim: () => ['repeating-linear-gradient(45deg, rgba(255,255,255,.07) 0 1.5px, transparent 1.5px 5px)', 'repeating-linear-gradient(-45deg, rgba(0,0,0,.13) 0 1px, transparent 1px 4px)', noise('1.1', 2, 0.16, 200)],
    wood: () => [noise('.005 .13', 4, 0.32, 420, 210, 11), noise('.9', 1, 0.07, 200)],
    kraft: () => [noise('.75', 4, 0.26, 220), noise('.6', 2, 0.1, 220, 220, 9, true)],
    carbon: () => [CARBON],
    smooth: () => [noise('.9', 1, 0.05, 200)],
  };
  Object.keys(N1).forEach(k => { TEX[k] = () => /camo|digital/.test(k) ? [one(k)] : [one(k), noise('.9', 1, 0.05, 200)]; });
  const PAPER_NOISE = noise('1.2', 2, 0.09, 180);
  const PAGE = {
    plain: () => [], white: () => [], cream: () => [],
    ruled: () => ['repeating-linear-gradient(180deg, transparent 0 31px, var(--look-line) 31px 32px)'],
    dotted: () => ['radial-gradient(circle at 1.5px 1.5px, var(--look-dot) 1.2px, transparent 1.6px)'],
    grid: () => ['linear-gradient(var(--look-line) 1px, transparent 1px)', 'linear-gradient(90deg, var(--look-line) 1px, transparent 1px)'],
    aged: () => ['radial-gradient(140% 110% at 50% 45%, transparent 55%, rgba(120, 78, 20, .17) 100%)', noise('.55', 3, 0.07, 260, 260, 5)],
    engineer: () => ['linear-gradient(rgba(46,120,72,.2) 1px, transparent 1px)', 'linear-gradient(90deg, rgba(46,120,72,.2) 1px, transparent 1px)', 'linear-gradient(rgba(46,120,72,.08) 1px, transparent 1px)', 'linear-gradient(90deg, rgba(46,120,72,.08) 1px, transparent 1px)'],
    draft: () => ['linear-gradient(rgba(40,100,180,.2) 1px, transparent 1px)', 'linear-gradient(90deg, rgba(40,100,180,.2) 1px, transparent 1px)', 'linear-gradient(rgba(40,100,180,.08) 1px, transparent 1px)', 'linear-gradient(90deg, rgba(40,100,180,.08) 1px, transparent 1px)'],
    iso: () => [svg("width='28' height='48'><path d='M0 0L28 16.17M0 16L28 32.17M0 32L28 48.17M28 0L0 16.17M28 16L0 32.17M28 32L0 48.17M0 0V48M14 0V48' fill='none' stroke='rgba(60,120,170,.15)'/>")],
    hex: () => [svg("width='42' height='24.25'><path d='M0 12.12H7L14 0H28L35 12.12H42M7 12.12L14 24.25H28L35 12.12' fill='none' stroke='rgba(96,80,170,.17)'/>")],
    log: () => ['linear-gradient(90deg, transparent 33px, rgba(200,50,50,.3) 33px 34px, transparent 34px 36px, rgba(200,50,50,.3) 36px 37px, transparent 37px)', 'repeating-linear-gradient(180deg, transparent 0 31px, var(--look-line) 31px 32px)'],
    field: () => ['repeating-linear-gradient(180deg, transparent 0 31px, rgba(80,96,40,.2) 31px 32px)'],
  };
  const PAGE_SIZE = { dotted: '18px 18px', grid: '22px 22px', engineer: ['80px 80px', '80px 80px', '16px 16px', '16px 16px'], draft: ['100px 100px', '100px 100px', '20px 20px', '20px 20px'] };
  const pageSize = (k, i) => { const z = PAGE_SIZE[k]; return Array.isArray(z) ? z[i] : z || 'auto'; };
  const RING = { silver: null, gold: ['#fff4cf', '#c9a24a', '#6b4f14'], rose: ['#ffe4dc', '#c98b7a', '#6e3a2e'], black: ['#7c8188', '#2c2f34', '#0c0d0f'] };
  const FOIL = { gold: ['#e8c58c', '#ffd98f', '#3b1d10', '#7a5518'], silver: ['#dfe4ea', '#f4f7fa', '#1d2229', '#454e5c'] };
  LK.textureCss = (k, color) => { const l = (TEX[k] || TEX.leather)(); return 'background-color:' + color + ';background-image:' + l.join(',') + ';'; };

  // the small pictures in the lists: the new patterns reduced, so the whole motif is seen
  const thumb = (k, color, w) => LK.textureCss(k, color) + (N1[k] ? 'background-size:' + w + 'px auto,auto;' : '');

  /* ---------------- the look ---------------- */
  LK.get = () => {
    const s = ED.store && ED.store.data && ED.store.data.settings;
    const L = Object.assign({}, DEF, (s && s.look) || {});
    L.cover = okHex(L.cover, DEF.cover); L.accent = okHex(L.accent, DEF.accent);
    if (L.texture === 'windbarb') { L.texture = 'gates'; if (L.preset === 'metoffice') Object.assign(L, PRESETS.find(p => p[0] === 'qcomputer')[2], { preset: 'qcomputer' }); }      // the weather look of 1.26.17.20
    if (!TEX[L.texture]) L.texture = DEF.texture; if (!PAGE[L.paper]) L.paper = DEF.paper;
    if (!(L.rings in RING)) L.rings = DEF.rings; if (!FOIL[L.foil]) L.foil = DEF.foil;
    return L;
  };
  const isClassic = L => ['cover', 'texture', 'paper', 'accent', 'rings', 'foil', 'font'].every(k => String(L[k]).toLowerCase() === String(DEF[k]).toLowerCase());

  LK.css = L => {
    if (isClassic(L)) return '';
    const c = L.cover, light = lum(c) > 0.33;
    const [h, sat, l] = toHsl(c);
    const v = {};   // light mode
    const dk = {};  // dark mode
    // cover
    v['--leather'] = c; v['--leather-2'] = shade(c, 0.92, 1, light ? -6 : 8); v['--leather-3'] = shade(c, 1.08, light ? 0.78 : 0.5);
    dk['--leather'] = shade(c, 0.9, light ? 0.3 : 0.45); dk['--leather-2'] = shade(c, 0.88, light ? 0.42 : 0.68); dk['--leather-3'] = shade(c, 1.05, 0.18);
    const thread = light ? 'rgba(0, 0, 0, .22)' : rgba(mix(fromHsl(h, Math.min(sat, 60), 85), '#ffe6c8', 0.5), 0.34);
    v['--stitch'] = thread; dk['--stitch'] = light ? 'rgba(255, 255, 255, .14)' : rgba(mix(fromHsl(h, Math.min(sat, 60), 80), '#ffe6c8', 0.5), 0.2);
    const ink = light ? '#2a2622' : mix(fromHsl(h, Math.min(sat, 30), 92), '#ffffff', 0.4);
    v['--topbar-ink'] = ink; v['--topbar-ink-2'] = light ? 'rgba(42, 38, 34, .7)' : rgba(ink, 0.74); v['--topbar-hover'] = light ? 'rgba(0, 0, 0, .07)' : 'rgba(255, 255, 255, .12)';
    const dInk = mix(fromHsl(h, Math.min(sat, 30), 88), '#ffffff', 0.3);
    dk['--topbar-ink'] = dInk; dk['--topbar-ink-2'] = rgba(dInk, 0.68); dk['--topbar-hover'] = 'rgba(255, 255, 255, .1)';
    const F = FOIL[L.foil] || FOIL.gold;
    v['--look-foil'] = light ? F[3] : F[0]; v['--look-foil-hi'] = light ? F[3] : F[1]; v['--look-foil-ink'] = light ? '#ffffff' : F[2];
    dk['--look-foil'] = F[0]; dk['--look-foil-hi'] = F[1]; dk['--look-foil-ink'] = F[2];
    // accent
    const a = L.accent;
    v['--accent'] = a; v['--accent-2'] = mix(a, '#ffffff', 0.45); v['--accent-ink'] = LK.contrast(a, '#ffffff') >= 3 ? '#ffffff' : '#111111';
    v['--accent-soft'] = rgba(a, 0.12); v['--focus'] = a; v['--selected'] = mix(a, '#000000', 0.08); v['--today-cell'] = mix(a, '#ffffff', 0.86);
    v['--chart-track'] = mix(a, '#ffffff', 0.78); v['--banner-1'] = mix(a, '#ffffff', 0.45); v['--banner-2'] = a;
    v['--info-bg'] = mix(a, '#ffffff', 0.9); v['--info-ink'] = mix(a, '#000000', 0.55); v['--info-bd'] = mix(a, '#ffffff', 0.7);
    let dl = 0.32; while (dl < 0.8 && LK.contrast(mix(a, '#ffffff', dl), '#322e27') < 5) dl += 0.02;   // 1.26.17.54: a dark accent is lightened until it can be read on the dark paper
    const da = mix(a, '#ffffff', dl);
    dk['--accent'] = da; dk['--accent-2'] = mix(a, '#ffffff', Math.max(0.55, dl + 0.12)); dk['--accent-ink'] = '#0b1220'; dk['--accent-soft'] = rgba(da, 0.18);
    dk['--focus'] = mix(a, '#ffffff', Math.max(0.5, dl)); dk['--selected'] = mix(a, '#000000', 0.1); dk['--today-cell'] = mix(a, '#1f2226', 0.74); dk['--chart-track'] = mix(da, '#1f2226', 0.7);
    dk['--banner-1'] = mix(a, '#000000', 0.25); dk['--banner-2'] = mix(a, '#000000', 0.62);
    dk['--info-bg'] = mix(a, '#1f2226', 0.78); dk['--info-ink'] = mix(a, '#ffffff', 0.78); dk['--info-bd'] = mix(a, '#1f2226', 0.55);
    // paper
    const P = L.paper;
    if (P === 'white') Object.assign(v, { '--paper': '#fdfdfb', '--paper-2': '#ececea', '--paper-3': '#ffffff', '--paper-edge': '#d4d4cf', '--hours-shade': '#ececea' });
    if (P === 'cream' || P === 'aged') {
      Object.assign(v, { '--paper': P === 'aged' ? '#f1e6cc' : '#f6efdf', '--paper-2': P === 'aged' ? '#e4d5b2' : '#e9dfc8', '--paper-3': '#fcf8ee', '--paper-edge': '#d3c4a3',
        '--rule': '#dccdae', '--rule-strong': '#c6b48f', '--hours-shade': '#ebe0c6', '--card-bg': 'rgba(255, 252, 242, .6)', '--card-border': '#d6c8a8' });
      Object.assign(dk, { '--paper': '#25221d', '--paper-2': '#2e2a23', '--paper-3': '#322e27', '--rule': '#4a4439', '--rule-strong': '#5b5446', '--hours-shade': '#2b2721' });
    }
    const TINT = { engineer: ['#f1f5ec', '#e0e8d9', '#fafcf7', '#c3d0ba', '#cfdac7', '#b2c2a8'], draft: ['#edf3f9', '#dbe5f0', '#f9fbfe', '#bccbdd', '#c9d6e5', '#abbdd2'], field: ['#eeeddc', '#dfddc5', '#f9f8ee', '#c6c3a2', '#d2cfb3', '#b7b391'] }[P];
    if (TINT) Object.assign(v, { '--paper': TINT[0], '--paper-2': TINT[1], '--paper-3': TINT[2], '--paper-edge': TINT[3], '--rule': TINT[4], '--rule-strong': TINT[5], '--hours-shade': TINT[1] });
    v['--look-line'] = 'rgba(66, 104, 160, .16)'; v['--look-dot'] = 'rgba(40, 50, 70, .26)';
    dk['--look-line'] = 'rgba(150, 175, 220, .1)'; dk['--look-dot'] = 'rgba(200, 210, 230, .2)';
    // rings
    const R = RING[L.rings];
    if (R) { v['--ring-metal-1'] = R[0]; v['--ring-metal-2'] = R[1]; v['--ring-metal-3'] = R[2]; dk['--ring-metal-1'] = mix(R[0], '#000000', 0.15); dk['--ring-metal-2'] = mix(R[1], '#000000', 0.18); dk['--ring-metal-3'] = mix(R[2], '#000000', 0.2); }
    if (L.font === 'serif') v['--font-ui'] = 'var(--font-serif)';

    const block = o => Object.keys(o).map(k => k + ':' + o[k] + ';').join('');
    const tex = (TEX[L.texture] || TEX.leather)();
    const body = tex.concat(['radial-gradient(120% 90% at 20% 0%, var(--leather-2) 0%, transparent 60%)', 'radial-gradient(120% 120% at 100% 100%, var(--leather-3) 0%, transparent 55%)']);
    const pg = [PAPER_NOISE].concat((PAGE[P] || PAGE.plain)());
    const pgSize = ['auto'].concat((PAGE[P] || PAGE.plain)().map((_, i) => pageSize(P, i)));
    return ':root{' + block(v) + '}' +
      '@media (prefers-color-scheme: dark){:root:not([data-theme="light"]):not([data-ed-theme="light"]){' + block(dk) + '}}' +
      ':root[data-theme="dark"]:not([data-ed-theme="light"]),:root[data-ed-theme="dark"]{' + block(dk) + '}' +
      'body{background-image:' + body.join(',') + ';}' +
      '.binder{background-image:' + tex.concat(['linear-gradient(180deg, rgba(255,255,255,.05), rgba(0,0,0,.12))']).join(',') + ';background-color:var(--leather-2);}' +
      '.modal-frame,.mframe{background-color:var(--leather-2);}' +
      '.page{background-image:' + pg.join(',') + ';background-size:' + pgSize.join(',') + ';}' +
      '.brand-title,.bc-emboss{color:var(--look-foil);}' +
      '.bc-rule{border-top-color:var(--look-foil);}' +
      '.tool.on,.toast > .ic{color:var(--look-foil-hi);}' +
      '.subnav .sub.on{background:var(--look-foil);color:var(--look-foil-ink);}' +
      (light ? '.subnav .sub{background:rgba(0,0,0,.07);}.brand-title{text-shadow:none;}.bc-emboss{text-shadow:0 1px 0 rgba(255,255,255,.4);}' : '') +
      '.bc-face{background-color:' + c + ';background-image:' + tex.concat(['radial-gradient(120% 90% at 30% 10%, ' + shade(c, 0.92, 1, light ? -4 : 9) + ' 0%, transparent 60%)', 'radial-gradient(120% 120% at 100% 100%, ' + shade(c, 1.08, light ? 0.75 : 0.5) + ' 0%, transparent 55%)', 'linear-gradient(90deg, rgba(0,0,0,.35) 0, rgba(0,0,0,.1) 5%, rgba(255,255,255,.06) 6.5%, transparent 9%)']).join(',') + ';}' +
      '.bc-stitch{border-color:' + (light ? 'rgba(0,0,0,.25)' : thread) + ';}' +
      '.book-back{background:' + shade(c, 1, light ? 0.6 : 0.45) + ';}';
  };

  let styleEl = null;
  const inject = css => {
    if (!styleEl) { styleEl = document.getElementById('ed-look'); }
    if (!css) { if (styleEl) { styleEl.remove(); styleEl = null; } return; }
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'ed-look'; }
    styleEl.textContent = css;
    if (styleEl.parentNode !== document.head || document.head.lastElementChild !== styleEl) document.head.appendChild(styleEl);   // last, so it wins
  };
  LK.apply = () => {
    if (!ED.store || !ED.store.data) return;
    const css = LK.css(LK.get());
    inject(css);
    try { if (css) localStorage.setItem(KEY, css); else localStorage.removeItem(KEY); } catch (err) { /* private window */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--leather').trim() || '#5c2618');
  };
  // before the diary opens: the look last used in this browser (so the closed cover is already in its colours)
  try { const c = localStorage.getItem(KEY); if (c) inject(c); } catch (err) { /* ignore */ }

  LK.set = patch => {
    const s = ED.store.data.settings;
    s.look = Object.assign({}, LK.get(), patch);
    if (!('preset' in patch)) s.look.preset = 'custom';
    ED.store.commit({ reason: 'look' });
    LK.apply();
  };
  LK.preset = id => {
    const p = PRESETS.find(x => x[0] === id); if (!p) return;
    const s = ED.store.data.settings;
    s.look = Object.assign({}, DEF, p[2], { preset: id, font: LK.get().font });
    ED.store.commit({ reason: 'look' });
    LK.apply();
  };

  /* ---------------- choosing ---------------- */
  const swatch = (k, val, name, cur) => '<label class="sw lk-sw" title="' + e(name) + '"><input type="radio" name="lk-' + k + '" data-lk="' + k + '" value="' + e(val) + '"' + (String(cur).toLowerCase() === String(val).toLowerCase() ? ' checked' : '') + ' aria-label="' + e(name) + '"><span style="--sw:' + e(val) + '"></span></label>';
  const custom = (k, cur, list) => {
    const known = list.some(x => x[0].toLowerCase() === String(cur).toLowerCase());
    return '<label class="sw sw-custom lk-sw" title="Any colour"><input type="radio" name="lk-' + k + '" data-lk-custom="' + k + '"' + (known ? '' : ' checked') + ' aria-label="Choose any colour"><span style="--sw:' + e(cur) + '"></span><input type="color" class="sw-color" data-lk-color="' + k + '" value="' + e(cur) + '" aria-label="Any colour"></label>';
  };
  const tile = (k, val, name, cur, style) => '<button type="button" class="lk-tile' + (cur === val ? ' on' : '') + '" data-lk-tile="' + k + '" data-v="' + e(val) + '" aria-pressed="' + (cur === val) + '"><i class="lk-prev" style="' + e(style) + '"></i><span>' + e(name) + '</span></button>';
  const paperStyle = (k, dark) => {
    const base = k === 'white' ? '#fdfdfb' : k === 'cream' ? '#f6efdf' : k === 'aged' ? '#f1e6cc' : k === 'engineer' ? '#f1f5ec' : k === 'draft' ? '#edf3f9' : k === 'field' ? '#eeeddc' : '#f2f2ef';
    const layers = (PAGE[k] || PAGE.plain)().map(x => x.replace(/var\(--look-line\)/g, 'rgba(66,104,160,.22)').replace(/var\(--look-dot\)/g, 'rgba(40,50,70,.35)'));
    return 'background-color:' + base + ';' + (layers.length ? 'background-image:' + layers.join(',') + ';background-size:' + layers.map((_, i) => pageSize(k, i).replace(/\d+/g, n => Math.round(n * 0.6))).join(',') + ';' : '');
  };
  LK.picker = () => {
    const L = LK.get();
    const preset = p => {
      const x = Object.assign({}, DEF, p[2]);
      return '<button type="button" class="lk-preset' + (L.preset === p[0] ? ' on' : '') + '" data-lk-preset="' + p[0] + '" aria-pressed="' + (L.preset === p[0]) + '">' +
        '<i class="lk-book" style="' + e(thumb(x.texture, x.cover, 58)) + '"><i class="lk-paper" style="' + e(paperStyle(x.paper)) + '"></i><i class="lk-dot" style="background:' + e(x.accent) + '"></i></i><span>' + e(p[1]) + '</span></button>';
    };
    return '<div class="lk">' +
      '<h3 class="set-h">Ready-made looks</h3>' + PGROUPS.map(g => '<h4 class="lk-gh">' + e(g[0]) + '</h4><div class="lk-presets">' + g[1].map(preset).join('') + '</div>').join('') +
      '<h3 class="set-h">Cover colour</h3><div class="swatches lk-row">' + COVERS.map(x => swatch('cover', x[0], x[1], L.cover)).join('') + custom('cover', L.cover, COVERS) + '</div>' +
      '<h3 class="set-h">Cover texture</h3><div class="lk-tiles">' + TEXTURES.map(x => tile('texture', x[0], x[1], L.texture, thumb(x[0], L.cover, 74))).join('') + '</div>' +
      '<h3 class="set-h">Pages</h3><div class="lk-tiles">' + PAPERS.map(x => tile('paper', x[0], x[1], L.paper, paperStyle(x[0]))).join('') + '</div>' +
      '<h3 class="set-h">Accent colour <span class="hint">buttons, links, today, the weather banner</span></h3><div class="swatches lk-row">' + ACCENTS.map(x => swatch('accent', x[0], x[1], L.accent)).join('') + custom('accent', L.accent, ACCENTS) + '</div>' +
      '<div class="lk-split"><div><h3 class="set-h">Rings</h3><div class="seg lk-seg" role="group" aria-label="Rings">' + RINGS.map(x => '<button type="button" data-lk-tile="rings" data-v="' + x[0] + '" aria-pressed="' + (L.rings === x[0]) + '">' + e(x[1]) + '</button>').join('') + '</div></div>' +
      '<div><h3 class="set-h">Lettering</h3><div class="seg lk-seg" role="group" aria-label="Lettering">' + FOILS.map(x => '<button type="button" data-lk-tile="foil" data-v="' + x[0] + '" aria-pressed="' + (L.foil === x[0]) + '">' + e(x[1]) + '</button>').join('') + '</div></div>' +
      '<div><h3 class="set-h">Text</h3><div class="seg lk-seg" role="group" aria-label="Text">' + FONTS.map(x => '<button type="button" data-lk-tile="font" data-v="' + x[0] + '" aria-pressed="' + (L.font === x[0]) + '">' + e(x[1]) + '</button>').join('') + '</div></div>' +
      '<div><h3 class="set-h">Light or dark</h3><div class="seg lk-seg" role="group" aria-label="Light or dark">' + [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(x => '<button type="button" data-lk-theme="' + x[0] + '" aria-pressed="' + ((ED.store.data.settings.theme || 'auto') === x[0]) + '">' + x[1] + '</button>').join('') + '</div></div></div>' +
      '<div class="btn-row lk-foot"><button type="button" class="btn" data-lk-preset="classic">' + ED.icon('undo') + 'Back to Classic leather</button></div>' +
      '<p class="hint">The look is saved with the diary, so it is the same on every device you sync. Light or dark follows each device (Auto) unless you choose one.</p></div>';
  };
  LK.bind = (root, after) => {
    const redo = () => { if (after) after(); };
    root.addEventListener('click', ev => {
      const p = ev.target.closest('[data-lk-preset]'); if (p) { LK.preset(p.dataset.lkPreset); redo(); return; }
      const t = ev.target.closest('[data-lk-tile]'); if (t) { LK.set({ [t.dataset.lkTile]: t.dataset.v }); redo(); return; }
      const th = ev.target.closest('[data-lk-theme]'); if (th) { ED.store.data.settings.theme = th.dataset.lkTheme; ED.app.applyTheme(); ED.store.commit(); redo(); }
    });
    root.addEventListener('change', ev => {
      const r = ev.target.closest('[data-lk]'); if (r && r.checked) { LK.set({ [r.dataset.lk]: r.value }); redo(); return; }
      const c = ev.target.closest('[data-lk-color]'); if (c) { LK.set({ [c.dataset.lkColor]: c.value }); redo(); }
    });
    root.addEventListener('input', ev => {   // live while dragging in the colour picker
      const c = ev.target.closest('[data-lk-color]'); if (!c) return;
      const s = ED.store.data.settings; s.look = Object.assign({}, LK.get(), { [c.dataset.lkColor]: c.value, preset: 'custom' }); inject(LK.css(LK.get()));
      const sp = c.parentNode.querySelector('span'); if (sp) sp.style.setProperty('--sw', c.value);
    });
  };

  /* Settings → Appearance (js/settings.js lists the tab) */
  if (ED.settings) {
    ED.settings.tab_look = () => LK.picker();
    ED.settings.bind_look = b => LK.bind(b, () => ED.settings.refresh());
  }
  /* the palette button in the top bar: quick looks */
  (ED.actions = ED.actions || {}).look = el => {
    const L = LK.get();
    ED.ui.popover(el, '<div class="lk-pop"><b class="lk-pop-h">Diary look</b>' + PGROUPS.map(g => '<span class="lk-pg">' + e(g[0]) + '</span><div class="lk-mini">' + g[1].map(p => { const x = Object.assign({}, DEF, p[2]); return '<button type="button" class="lk-m' + (L.preset === p[0] ? ' on' : '') + '" data-lk-preset="' + p[0] + '" title="' + e(p[1]) + '" aria-label="' + e(p[1]) + '"><i style="' + e(thumb(x.texture, x.cover, 40)) + '"><b style="background:' + e(x.accent) + '"></b></i></button>'; }).join('') + '</div>').join('') +
      '<button type="button" class="btn small" data-lk-more>' + ED.icon('palette') + 'Colours, textures and pages…</button></div>', {
      onMount(box, pop) {
        box.addEventListener('click', ev => {
          const p = ev.target.closest('[data-lk-preset]');
          if (p) { LK.preset(p.dataset.lkPreset); U.$$('.lk-m', box).forEach(b => b.classList.toggle('on', b === p)); ED.ui.toast('Look: ' + (PRESETS.find(x => x[0] === p.dataset.lkPreset) || [, ''])[1]); return; }
          if (ev.target.closest('[data-lk-more]')) { pop.close(true); ED.settings.open('look'); }
        });
      },
    });
  };
})();
