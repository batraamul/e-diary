/* E-Diary — 1.26.15: special days — birthdays, anniversaries, festivals (Hindu, Sikh, Christian, Islamic, Jain, Buddhist),
   national days and your own events — with a decorated diary on the day.
   Settings → Special days: add each day with its kind, how its date is found and a look:
     · same date every year (birthday, anniversary, Christmas, Republic Day…; the year may be left out),
     · only once (a date you type — e.g. Eid, whose date follows the moon sighting),
     · a Hindu festival found by the diary's own Panchang (Diwali, Holi, Navratri, Guru Nanak Jayanti, Lohri, Baisakhi…),
     · a tithi every year (month, paksha, tithi — e.g. Guru Gobind Singh Jayanti, Mahavir Jayanti, a family puja),
     · Easter-based (Good Friday, Easter Sunday).
   Ready-made festivals can be added one by one or as a set. On the day the Daily page (or every page) carries a banner,
   a garland, side decorations, a live show (js/celebrate.js) and gentle movement, as chosen.
   Nothing else in the diary changes.
   Data (key kept from the first 1.26.15 build): ED.store.data.birthdays =
     { list: [ { id, name, kind, rule, date, fest, am, tithi, off, rel, title, theme, color, msg, updatedAt } ],
       opt: { on, where: 'daily' | 'all', banner, garland, sides, confetti, motion, updatedAt } }
   kind: birthday | anniversary | festival | religious | national | other (missing = birthday)
   rule: yearly (date 'YYYY-MM-DD' or '--MM-DD') | once (date) | hindu (fest = Panchang festival name) |
         tithi (am = amanta month 0–11, tithi 1–30) | easter (off = days from Easter Sunday); missing = yearly.
   Painted by B.paint(viewId) from app.render (after the picture of the day). Synced with nested('birthdays', ['list']). */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const B = (ED.birthdays = {});
  const D = () => ED.store.data;
  const BD = () => { const d = D(); if (!d.birthdays || typeof d.birthdays !== 'object') d.birthdays = { list: [], opt: {} }; if (!Array.isArray(d.birthdays.list)) d.birthdays.list = []; if (!d.birthdays.opt) d.birthdays.opt = {}; return d.birthdays; };
  const RD = () => (D() && D().birthdays) || { list: [], opt: {} };     // reading never changes the diary
  const OPT = () => Object.assign({ on: true, where: 'daily', banner: true, garland: true, sides: true, confetti: true, motion: true }, RD().opt || {});

  /* ---------------- looks ----------------
     garland: bunting | marigold | stars | lights | xmas | tricolour | hearts | leaves | lamps | nodes   (C.garland in js/celebrate.js)
     fall: the live show when you celebrate — a scene of js/celebrate.js (B.FALLS)
     what stands at the sides goes by the look's id (SIDE in js/celebrate.js); emo: the sign in lists and menus */
  B.THEMES = [
    { id: 'balloons', label: '🎈 Balloons & bunting', emo: '🎈', garland: 'bunting', fall: 'confetti', color: '#e8538f' },
    { id: 'cake', label: '🎂 Cake & candles', emo: '🎂', garland: 'bunting', fall: 'confetti', color: '#3b82f6' },
    { id: 'flowers', label: '🌼 Flowers & marigold', emo: '🌼', garland: 'marigold', fall: 'petals', color: '#f97316' },
    { id: 'stars', label: '✨ Stars & sparkle', emo: '✨', garland: 'stars', fall: 'stars', color: '#8b5cf6' },
    { id: 'anniv', label: '💞 Hearts & roses (anniversary)', emo: '💞', garland: 'hearts', fall: 'roses', color: '#e11d48' },
    { id: 'diyas', label: '🪔 Diyas & rangoli', emo: '🪔', garland: 'marigold', fall: 'diyas', color: '#f59e0b' },
    { id: 'diwali', label: '🪔 Diwali — lights, diyas, fireworks', emo: '🪔', garland: 'lights', fall: 'diwali', color: '#f59e0b' },
    { id: 'holi', label: '🎨 Holi — colours', emo: '🎨', garland: 'bunting', fall: 'colours', color: '#ec4899' },
    { id: 'navratri', label: '🔱 Navratri / Durga Puja', emo: '🔱', garland: 'marigold', fall: 'mata', color: '#dc2626' },
    { id: 'dussehra', label: '🏹 Dussehra', emo: '🏹', garland: 'marigold', fall: 'dussehra', color: '#ea580c' },
    { id: 'krishna', label: '🦚 Janmashtami — Krishna', emo: '🦚', garland: 'marigold', fall: 'rain', color: '#2563eb' },
    { id: 'ganesh', label: '🌺 Ganesh Chaturthi', emo: '🌺', garland: 'marigold', fall: 'ganesh', color: '#f97316' },
    { id: 'shiva', label: '🔱 Shivaratri — Shiva', emo: '🔱', garland: 'leaves', fall: 'belpatra', color: '#3b82f6' },
    { id: 'ram', label: '🏹 Ram Navami / Hanuman Jayanti', emo: '🚩', garland: 'marigold', fall: 'ramleaf', color: '#f97316' },
    { id: 'rakhi', label: '🧵 Raksha Bandhan / Bhai Dooj', emo: '🧵', garland: 'bunting', fall: 'rakhi', color: '#e11d48' },
    { id: 'teej', label: '🌙 Karva Chauth / Teej', emo: '🌙', garland: 'lights', fall: 'diyas', color: '#be123c' },
    { id: 'basant', label: '🪁 Basant Panchami — Maa Saraswati, kites & books', emo: '🪁', garland: 'marigold', fall: 'basant', color: '#eab308' },
    { id: 'chhath', label: '🌅 Chhath / Sankranti — sun', emo: '🌅', garland: 'marigold', fall: 'sun', color: '#f59e0b' },
    { id: 'lohri', label: '🔥 Lohri / Baisakhi / harvest', emo: '🔥', garland: 'bunting', fall: 'lohri', color: '#ea580c' },
    { id: 'gurpurab', label: 'ੴ Gurpurab — Sikh festivals', emo: 'ੴ', garland: 'marigold', fall: 'flowers', color: '#f97316' },
    { id: 'christmas', label: '🎄 Christmas', emo: '🎄', garland: 'xmas', fall: 'snow', color: '#16a34a' },
    { id: 'easter', label: '🐣 Easter / Good Friday', emo: '✝️', garland: 'bunting', fall: 'flowers', color: '#a855f7' },
    { id: 'eid', label: '🌙 Eid — moon & lanterns', emo: '🌙', garland: 'lights', fall: 'eid', color: '#0d9488' },
    { id: 'buddha', label: '🪷 Buddha / Mahavir Jayanti — lotus', emo: '🪷', garland: 'leaves', fall: 'lotus', color: '#d97706' },
    { id: 'newyear', label: '🎆 New Year — fireworks', emo: '🎆', garland: 'stars', fall: 'heavysnow', color: '#6366f1' },
    { id: 'tricolour', label: '🇮🇳 National days — tricolour', emo: '🕊️', garland: 'tricolour', fall: 'tricolour', color: '#f97316' },
    { id: 'airforce', label: '✈️ Air Force Day — fighters, helicopters, formations', emo: '✈️', garland: 'tricolour', fall: 'airforce', color: '#0284c7' },
    { id: 'navy', label: '⚓ Navy Day — warships, aircraft carrier, submarine', emo: '⚓', garland: 'tricolour', fall: 'navy', color: '#1d4ed8' },
    { id: 'army', label: '🎖️ Army Day — tanks, guns, missiles', emo: '🎖️', garland: 'tricolour', fall: 'army', color: '#4d7c0f' },
    { id: 'shradh', label: '🙏 Shraddh / Pitru Paksha — remembrance', emo: '🙏', garland: 'leaves', fall: 'shradh', color: '#78716c' },
    { id: 'lakshmi', label: '🪙 Dhanteras / Lakshmi — coins & lotus', emo: '🪷', garland: 'lights', fall: 'coins', color: '#d4a017' },
    { id: 'tulsi', label: '🌿 Tulsi Vivah / Ekadashi — tulsi', emo: '🌿', garland: 'leaves', fall: 'tulsi', color: '#15803d' },
    { id: 'ganga', label: '🌊 Ganga / Kartik Purnima / Dev Deepawali', emo: '🌊', garland: 'lights', fall: 'ganga', color: '#0284c7' },
    { id: 'purnima', label: '🌕 Purnima — full moon', emo: '🌕', garland: 'stars', fall: 'moon', color: '#6366f1' },
    { id: 'karva', label: '🌙 Karva Chauth — moon & sindoor', emo: '🌙', garland: 'lights', fall: 'sindoor', color: '#be123c' },
    { id: 'harvest', label: '🌾 Baisakhi / Pongal / Bihu — harvest', emo: '🌾', garland: 'bunting', fall: 'harvest', color: '#ca8a04' },
    { id: 'onam', label: '🌼 Onam — pookalam', emo: '🌼', garland: 'marigold', fall: 'onam', color: '#ca8a04' },
    { id: 'puja', label: '🏺 Puja — kalash, akshat & shubh-labh', emo: '🏺', garland: 'marigold', fall: 'kalash', color: '#ea580c' },
    { id: 'drones', label: '🛸 Drone show — writes your words in the sky', emo: '🛸', garland: 'drones', fall: 'drones', color: '#1d8fe0' },
    { id: 'party', label: '🎉 Celebration — any event', emo: '🎉', garland: 'bunting', fall: 'confetti', color: '#8b5cf6' },
    // 1.26.17.20: armed forces & defence, science & research, and three more occasions (shows in js/defence.js, js/science.js, js/occasions.js)
    { id: 'hangar', label: '🛩️ Aircraft hangar — doors open, fighter rolls out at dawn', emo: '🛩️', garland: 'lamps', fall: 'hangar', color: '#475569' },
    { id: 'range', label: '🚀 Missile test range — countdown, launch, tracking', emo: '🚀', garland: 'lamps', fall: 'range', color: '#b45309' },
    { id: 'radar', label: '📡 Radar & air defence control room', emo: '📡', garland: 'nodes', fall: 'radar', color: '#0f766e' },
    { id: 'para', label: '🪂 Airborne forces — paratroopers and air drop', emo: '🪂', garland: 'tricolour', fall: 'para', color: '#9f1239' },
    { id: 'valour', label: '🎖️ Valour — memorial, flame and flypast', emo: '🎖️', garland: 'tricolour', fall: 'valour', color: '#b45309' },
    { id: 'space', label: '🌕 Space mission — launch, orbit, Moon landing', emo: '🌕', garland: 'stars', fall: 'space', color: '#4338ca' },
    { id: 'lab', label: '🔬 Research laboratory — experiments and formulas', emo: '🔬', garland: 'nodes', fall: 'lab', color: '#0e7490' },
    { id: 'aero', label: '🌬️ Wind tunnel & UAV flight test', emo: '🌬️', garland: 'lamps', fall: 'aero', color: '#0369a1' },
    { id: 'chip', label: '🧠 Electronics & AI — chip, circuits, neural network', emo: '🧠', garland: 'nodes', fall: 'chip', color: '#0d9488' },
    { id: 'cosmos', label: '🔭 Observatory — galaxy, planets, meteors', emo: '🔭', garland: 'stars', fall: 'cosmos', color: '#6d28d9' },
    // 1.26.17.22: advanced computing, AI, science and defence (shows in js/advanced.js)
    { id: 'quantum', label: '⚛️ Quantum computer — qubits, circuit, the answer', emo: '⚛️', garland: 'nodes', fall: 'quantum', color: '#6d28d9' },
    { id: 'datacentre', label: '🖥️ AI data centre — servers, network, a training run', emo: '🖥️', garland: 'nodes', fall: 'datacentre', color: '#0369a1' },
    { id: 'mind', label: '🧠 AI model — attention, layers, the next word', emo: '✨', garland: 'nodes', fall: 'mind', color: '#7c3aed' },
    { id: 'collider', label: '💥 Particle collider — tracks and a new peak', emo: '💫', garland: 'stars', fall: 'collider', color: '#b91c1c' },
    { id: 'fusion', label: '☀️ Fusion reactor — a star on Earth', emo: '☀️', garland: 'nodes', fall: 'fusion', color: '#be185d' },
    { id: 'command', label: '🛰️ Joint operations centre — satellites and stations', emo: '🛰️', garland: 'nodes', fall: 'command', color: '#0f766e' },
    // 1.26.17.23: study, exams and career (shows in js/education.js)
    // 1.26.17.24: defence, intelligence, study and career under the signs of Mahadev — signs only, no figure (js/shiv.js)
    { id: 'sankalp', label: '🔱 Sankalp film — your own wish, from Kailash to the sealed file (1½ minutes)', emo: '🔱', garland: 'rudraksh', fall: 'sankalp', color: '#b45309' },
    { id: 'kailash', label: '🏔️ Kailash vigil — the border watch, and the signs in the stars', emo: '🏔️', garland: 'rudraksh', fall: 'kailash', color: '#1e4fa3' },
    { id: 'trinetra', label: '🔥 Trinetra — the third eye of intelligence, noise becomes sight', emo: '🔥', garland: 'rudraksh', fall: 'trinetra', color: '#c2410c' },
    { id: 'damrucode', label: '🥁 Damru cipher — the fourteen sutras, the first code', emo: '🥁', garland: 'rudraksh', fall: 'damrucode', color: '#6d28d9' },
    { id: 'tapasya', label: '🪔 Tapasya — the cave of preparation, 108 beads of focus', emo: '🪔', garland: 'rudraksh', fall: 'tapasya', color: '#0f6c8f' },
    { id: 'neelkanth', label: '🛡️ Neelkanth — the cyber shield that holds the poison', emo: '🛡️', garland: 'rudraksh', fall: 'neelkanth', color: '#1d4ed8' },
    { id: 'trishakti', label: '⚜️ Trishul — will, knowledge, action on land, sky and sea', emo: '⚜️', garland: 'rudraksh', fall: 'trishakti', color: '#a16207' },
    { id: 'tandav', label: '☄️ Tandav — the ring of fire, the satellites and the five acts', emo: '☄️', garland: 'rudraksh', fall: 'tandav', color: '#b91c1c' },
    { id: 'ghanta', label: '🔔 Ghanta — the listening post, your wish rings the temple bell', emo: '🔔', garland: 'rudraksh', fall: 'ghanta', color: '#92610f' },
    // 1.26.17.25: the good days between the big ones — small steps towards success (shows in js/steps.js)
    { id: 'freshstart', label: '🌅 Fresh start — a road at first light, milestone by milestone', emo: '🌅', garland: 'marigold', fall: 'freshstart', color: '#c2700c' },
    { id: 'target', label: '🎯 Target met — three arrows, the third in the centre', emo: '🎯', garland: 'bunting', fall: 'target', color: '#c2312b' },
    { id: 'streak', label: '🔥 Streak — a diya for each day of the habit (the number in the name)', emo: '🔥', garland: 'lights', fall: 'streak', color: '#c2570c' },
    { id: 'growth', label: '🌱 Growth — a seed, a little every day, a great tree', emo: '🌱', garland: 'leaves', fall: 'growth', color: '#3f7d20' },
    { id: 'published', label: '📄 Paper / patent — submitted, reviewed, accepted, published', emo: '📄', garland: 'pencils', fall: 'published', color: '#1f5fa8' },
    { id: 'prototype', label: '🔧 Prototype works — one green light after another', emo: '🔧', garland: 'nodes', fall: 'prototype', color: '#0f7a4c' },
    { id: 'presentation', label: '🎤 Presentation — the hall, your slides, the applause', emo: '🎤', garland: 'stars', fall: 'presentation', color: '#8b2f5e' },
    { id: 'education', label: '🧑‍🏫 Education — the blackboard fills with chalk', emo: '📚', garland: 'pencils', fall: 'education', color: '#2f6b4f' },
    { id: 'study', label: '📖 Study — a desk at night, notes and the plan', emo: '📖', garland: 'pencils', fall: 'study', color: '#1f6b8f' },
    { id: 'deepstudy', label: '🕯️ Deep study — the great library, one hour of focus', emo: '🕯️', garland: 'lamps', fall: 'deepstudy', color: '#92591c' },
    { id: 'exam', label: '📝 Exam preparation — countdown, syllabus, answer sheet', emo: '📝', garland: 'pencils', fall: 'exam', color: '#b3245c' },
    { id: 'interview', label: '👔 Interview preparation — the board, three questions', emo: '👔', garland: 'nodes', fall: 'interview', color: '#1e4d8c' },
    { id: 'research', label: '🔎 Deep research — a field of papers and yours in it', emo: '🔎', garland: 'nodes', fall: 'research', color: '#4338ca' },
    { id: 'summit', label: '🏔️ Success — the climb to the summit', emo: '🏔️', garland: 'stars', fall: 'summit', color: '#b45309' },
    { id: 'newjob', label: '💼 New job — morning in the new office, your name on the desk', emo: '💼', garland: 'bunting', fall: 'newjob', color: '#c2410c' },
    { id: 'newpost', label: '⭐ New post / promotion — up the steps to the open door', emo: '⭐', garland: 'stars', fall: 'newpost', color: '#a16207' },
    { id: 'deepsea', label: '🌊 Submarine on patrol — deep sea and sonar', emo: '🌊', garland: 'tricolour', fall: 'deepsea', color: '#1e40af' },
    { id: 'deepotsav', label: '🪔 Deepotsav — a river ghat with thousands of diyas', emo: '🪔', garland: 'lights', fall: 'deepotsav', color: '#d97706' },
    { id: 'rath', label: '🛕 Rath Yatra — the three chariots', emo: '🛕', garland: 'marigold', fall: 'rath', color: '#dc2626' },
    { id: 'success', label: '🏆 Achievement — award, degree, promotion', emo: '🏆', garland: 'stars', fall: 'success', color: '#b8860b' },
  ];
  // the looks in groups, for the lists in Settings
  B.GROUPS = [['Study, exams & career — Defence & Intelligence with Mahadev’s grace', ['sankalp', 'kailash', 'trinetra', 'damrucode', 'tapasya', 'neelkanth', 'trishakti', 'tandav', 'ghanta']], ['Everyday steps towards success', ['freshstart', 'target', 'streak', 'growth', 'published', 'prototype', 'presentation']], ['Study, exams & career', ['education', 'study', 'deepstudy', 'exam', 'interview', 'research', 'success', 'summit', 'newjob', 'newpost']], ['Armed forces & defence', ['tricolour', 'airforce', 'navy', 'army', 'hangar', 'range', 'radar', 'command', 'deepsea', 'para', 'valour', 'drones']], ['Advanced AI & computing', ['quantum', 'datacentre', 'mind', 'chip']], ['Advanced science & research', ['collider', 'fusion', 'space', 'lab', 'aero', 'cosmos']], ['Grand occasions', ['deepotsav', 'rath']]];
  const TH = id => B.THEMES.find(t => t.id === (id === 'weather' ? 'quantum' : id)) || B.THEMES[0];      // “weather” was a look of 1.26.17.20 only
  /* 1.26.17.14: Air Force Day, Navy Day and Army Day saved before they had a look of their own (tricolour, with doves,
     butterflies… chosen in its place) take the new one; whatever is chosen after this version stays as chosen */
  const FORCES_AT = 1797958124133;
  const forcesOf = x => x && x.theme === 'tricolour' && (+x.updatedAt || 0) < FORCES_AT ? (/air ?force|vayu ?sena|वायु ?सेना/i.test(x.name) ? 'airforce' : /\bnavy\b|naval|nausena|नौ ?सेना/i.test(x.name) ? 'navy' : /\barmy\b|thal ?sena|थल ?सेना|सेना दिवस/i.test(x.name) ? 'army' : '') : '';
  const lookOf = x => forcesOf(x) || x.theme;
  // what falls when you celebrate (each look has its own; Settings can choose another for any day)
  B.FALLS = [['confetti', '🎊 Confetti'], ['diwali', '🎇 Diwali night: anar, phuljhari, chakri, rockets and diyas'], ['dussehra', '🏹 Dussehra: flaming arrows and fireworks'], ['eid', '🌙 Eid night: crescent, hanging lanterns and stars'], ['fireworks', '🎆 Fireworks / firecrackers'], ['colours', '🎨 Holi colours (gulal)'], ['belpatra', '🌿 Bel patra and bhasma (Shiva)'],
    ['ramleaf', '🍃 Sacred leaves with “राम”'], ['mata', '🌺 Mata: flowers, leaves with symbols, diya'], ['rain', '⛈️ Rain with lightning'], ['ganesh', '🌺 Hibiscus, durva and modak (Ganesh)'],
    ['flowers', '🌸 Flowers'], ['petals', '🌼 Marigold petals'], ['roses', '🌹 Rose petals & hearts'], ['lotus', '🪷 Lotus petals'], ['diyas', '🪔 Rows of diyas, lit one by one'],
    ['kalash', '🏺 Kalash, mango leaves with शुभ-लाभ and akshat'], ['basant', '🪁 Basant: kites and mela at Gurdwara Baba Budha Sahib, then Maa Saraswati\'s puja'], ['kites', '🪁 Flying kites'], ['snow', '❄️ Snow'], ['heavysnow', '🌨️ Heavy snowfall'], ['stars', '⭐ Stars'], ['hearts', '❤️ Hearts'],
    ['balloons', '🎈 Balloons rising'], ['tricolour', '🇮🇳 National day: fighters in formation with tricolour smoke, confetti, doves'], ['airforce', '✈️ Air Force Day: fighters, helicopters, transport aircraft'], ['navy', '⚓ Navy Day: warships, aircraft carrier, submarine'], ['army', '🎖️ Army Day: tanks, guns, missiles'],
    ['shradh', '🙏 Shraddh: kusha, til, tulsi and water for tarpan'], ['tulsi', '🌿 Tulsi leaves and manjari'], ['peacock', '🦚 Peacock feathers, flute and makhan (Krishna)'],
    ['modak', '🍡 Modaks and durva (Ganesh)'], ['coins', '🪙 Gold coins and lotus (Lakshmi, Dhanteras)'], ['akshat', '🍚 Akshat, kumkum and haldi'], ['sindoor', '🔴 Sindoor and red flowers (Teej, Karva Chauth)'],
    ['moon', '🌕 Moonlight and stars (Purnima, Karva Chauth, Eid)'], ['sun', '☀️ Sun and arghya water (Chhath, Sankranti)'], ['lohri', '🔥 Bonfire sparks, rewri, peanuts and popcorn (Lohri)'],
    ['harvest', '🌾 Wheat and sugarcane (Baisakhi, Pongal)'], ['ganga', '🌊 Ganga: water and floating diyas'], ['lanterns', '🏮 Sky lanterns rising'], ['sweets', '🍬 Sweets: ladoo, jalebi'],
    ['rakhi', '🧵 Rakhis and sweets'], ['onam', '🌼 A pookalam laid in petals (Onam)'], ['rangoli', '🎨 A rangoli laid in colours'], ['gold', '✨ Golden glitter'], ['gifts', '🎁 Gifts'],
    ['butterflies', '🦋 Butterflies'], ['bubbles', '🫧 Bubbles'], ['leaves', '🍂 Autumn leaves'], ['doves', '🕊️ Doves (peace)'], ['music', '🎵 Music notes and dhol'],
    ['drones', '🛸 Drone show: every kind of drone, and a swarm that writes your words in the sky'],
    ['hangar', '🛩️ Hangar: doors open, a fighter rolls out and takes off'], ['range', '🚀 Missile test range: countdown, launch and tracking'], ['radar', '📡 Radar and air defence control room'], ['para', '🪂 Paratroopers, air drop and helicopters'], ['valour', '🎖️ Valour: memorial, flame, flypast'],
    ['space', '🌕 Space mission: launch, orbit and Moon landing'], ['lab', '🔬 Laboratory: experiments, atoms and formulas'], ['aero', '🌬️ Wind tunnel and UAV flight test'], ['chip', '🧠 Chip, circuits and a neural network'], ['cosmos', '🔭 Observatory: galaxy, planets, meteors'],
    ['sankalp', '🔱 Sankalp: a film of your own wish in seven chapters'], ['kailash', '🏔️ Kailash: terrain scan, the signs in the stars, first light'], ['trinetra', '🔥 Trinetra: space, signals and ground become one clear picture'], ['damrucode', '🥁 Damru: fourteen beats open a cipher'], ['tapasya', '🪔 Cave of tapasya: 108 beads, five steps of learning'],
    ['neelkanth', '🛡️ Neelkanth: threats drawn into the blue ring'], ['trishakti', '⚜️ Trishul: will, knowledge, action'], ['tandav', '☄️ Ring of fire: create, protect, end, conceal, grace'], ['ghanta', '🔔 Temple bell: your wish is heard'],
    ['freshstart', '🌅 The road at first light: today, habit, skill, success'], ['target', '🎯 Three arrows: try, learn, hit'], ['streak', '🔥 A diya for each day of the streak'], ['growth', '🌱 From a seed to a great tree'],
    ['published', '📄 The paper: desk, review, stamp'], ['prototype', '🔧 Circuit board: six tests turn green'], ['presentation', '🎤 A full hall, slides and applause'],
    ['education', '🧑‍🏫 Blackboard: geometry, waves, atom, planets in chalk'], ['study', '📖 Study desk: notes, plan and a focus timer'], ['deepstudy', '🕯️ Library: one hour of deep focus'], ['exam', '📝 Exam preparation: countdown, syllabus, answer sheet'], ['interview', '👔 Interview board: three questions, four-part answers'], ['research', '🔎 Deep research: a network of papers and yours'],
    ['summit', '🏔️ Success: the climb to the summit'], ['newjob', '💼 New job: the office, the name plate, the letter'], ['newpost', '⭐ New post: up the steps, a star on each'],
    ['quantum', '⚛️ Quantum computer: qubits and Grover\'s search'], ['datacentre', '🖥️ AI data centre: servers and a training run'], ['mind', '🧠 AI model: attention and the next word'], ['collider', '💥 Particle collider: tracks and a new peak'], ['fusion', '☀️ Fusion reactor: the plasma lights'],
    ['command', '🛰️ Joint operations centre: satellites and stations'], ['deepsea', '🌊 Submarine on patrol, with sonar'],
    ['deepotsav', '🪔 Deepotsav: a river ghat with thousands of diyas'], ['rath', '🛕 Rath Yatra: the three chariots'], ['success', '🏆 Achievement: stage, trophy and caps in the air']];
  const FALLID = f => f === 'om' ? 'kalash' : f === 'weather' ? 'quantum' : f;                       // the old “Om and swastik” choice (1.26.17.2: ॐ never falls)
  // the nine forms of the Devi, one for each day of Navratri: [name, symbol]
  B.NAVDURGA = [['Shailaputri', '⛰️'], ['Brahmacharini', '📿'], ['Chandraghanta', '🔔'], ['Kushmanda', '☀️'], ['Skandamata', '🪷'], ['Katyayani', '⚔️'], ['Kalaratri', '🌑'], ['Mahagauri', '🕊️'], ['Siddhidatri', '🌺']];
  const navDay = k => { const p = ED.panchang ? ED.panchang.day(k) : null; return p && p.navratriDay ? p.navratriDay : 0; };
  B.COLORS = [['#e8538f', 'Pink'], ['#3b82f6', 'Blue'], ['#d4a017', 'Gold'], ['#16a34a', 'Green'], ['#8b5cf6', 'Purple'], ['#f97316', 'Saffron'], ['#dc2626', 'Red'], ['#0d9488', 'Teal']];
  const RELS = ['Self', 'Wife', 'Husband', 'Son', 'Daughter', 'Father', 'Mother', 'Brother', 'Sister', 'Grandfather', 'Grandmother', 'Father-in-law', 'Mother-in-law', 'Friend', 'Other'];
  B.KINDS = [['birthday', '🎂 Birthday'], ['anniversary', '💞 Anniversary'], ['festival', '🎉 Festival'], ['religious', '🙏 Religious day / puja'], ['national', '🇮🇳 National day'], ['other', '⭐ Other event']];
  B.RULES = [['yearly', 'Same date every year'], ['once', 'Only once — on one date'], ['hindu', 'Hindu festival — date from the Panchang'], ['tithi', 'Hindu tithi every year (month, paksha, tithi)'], ['easter', 'Easter-based (Good Friday, Easter)']];
  // the festival names the diary's Panchang knows (each part of its festival lines)
  B.HINDU = ['Diwali', 'Dhanteras', 'Narak Chaturdashi', 'Govardhan Puja', 'Bhai Dooj', 'Holika Dahan', 'Holi', 'Chaitra Navratri begins', 'Sharad Navratri begins', 'Durga Ashtami', 'Maha Navami',
    'Dussehra', 'Karva Chauth', 'Ahoi Ashtami', 'Raksha Bandhan', 'Krishna Janmashtami', 'Ganesh Chaturthi', 'Anant Chaturdashi', 'Maha Shivaratri', 'Ram Navami', 'Hanuman Jayanti', 'Chhath Puja',
    'Vasant Panchami', 'Akshaya Tritiya', 'Guru Purnima', 'Hariyali Teej', 'Kajari Teej', 'Hartalika Teej', 'Nag Panchami', 'Sharad Purnima', 'Kartik Purnima', 'Guru Nanak Jayanti', 'Dev Deepawali',
    'Dev Uthani Ekadashi', 'Tulsi Vivah', 'Gita Jayanti', 'Buddha Purnima', 'Vat Savitri Vrat', 'Ganga Dussehra', 'Jagannath Rath Yatra', 'Gudi Padwa', 'Ugadi', 'Makar Sankranti', 'Pongal', 'Lohri',
    'Baisakhi', 'Magha Purnima', 'Mauni Amavasya', 'Pitru Paksha begins', 'Dattatreya Jayanti', 'Kabir Jayanti',
    'Pitru Paksha', 'Sarva Pitru Amavasya', 'Cheti Chand', 'Gangaur', 'Mahavir Jayanti', 'Parshuram Jayanti', 'Ganga Saptami', 'Sita Navami', 'Narasimha Jayanti', 'Mahesh Navami', 'Vat Purnima',
    'Chaturmas begins', 'Balarama Jayanti', 'Rishi Panchami', 'Radha Ashtami', 'Durga Saptami', 'Valmiki Jayanti', 'Gopashtami', 'Amla Navami', 'Vaikuntha Chaturdashi', 'Kalabhairav Jayanti',
    'Vivah Panchami', 'Ratha Saptami', 'Bhishma Ashtami', 'Guru Ravidas Jayanti', 'Rang Panchami', 'Sheetala Ashtami', 'Onam', 'Vishwakarma Puja', 'Vishu', 'Bohag Bihu', 'Magh Bihu', 'Paush Purnima'];
  const PAK = ['Shukla', 'Krishna'];
  // ready-made special days: [name, kind, rule, value, theme, banner heading]
  B.PRESETS = [
    ['Hindu festivals', [
      ['Diwali', 'festival', 'hindu', 'Diwali', 'diwali', 'शुभ दीपावली — Happy Diwali!'], ['Dhanteras', 'festival', 'hindu', 'Dhanteras', 'lakshmi'], ['Govardhan Puja', 'religious', 'hindu', 'Govardhan Puja', 'krishna'],
      ['Bhai Dooj', 'festival', 'hindu', 'Bhai Dooj', 'rakhi'], ['Holi', 'festival', 'hindu', 'Holi', 'holi'], ['Holika Dahan', 'religious', 'hindu', 'Holika Dahan', 'lohri'],
      ['Navratri (Sharad)', 'religious', 'hindu', 'Sharad Navratri begins', 'navratri'], ['Navratri (Chaitra)', 'religious', 'hindu', 'Chaitra Navratri begins', 'navratri'],
      ['Durga Ashtami', 'religious', 'hindu', 'Durga Ashtami', 'navratri'], ['Dussehra', 'festival', 'hindu', 'Dussehra', 'dussehra'], ['Karva Chauth', 'religious', 'hindu', 'Karva Chauth', 'karva'],
      ['Raksha Bandhan', 'festival', 'hindu', 'Raksha Bandhan', 'rakhi'], ['Janmashtami', 'religious', 'hindu', 'Krishna Janmashtami', 'krishna'], ['Ganesh Chaturthi', 'religious', 'hindu', 'Ganesh Chaturthi', 'ganesh'],
      ['Maha Shivaratri', 'religious', 'hindu', 'Maha Shivaratri', 'shiva'], ['Ram Navami', 'religious', 'hindu', 'Ram Navami', 'ram'], ['Hanuman Jayanti', 'religious', 'hindu', 'Hanuman Jayanti', 'ram'],
      ['Chhath Puja', 'religious', 'hindu', 'Chhath Puja', 'chhath'], ['Basant Panchami (Saraswati Puja)', 'religious', 'hindu', 'Vasant Panchami', 'basant', 'ॐ ऐं सरस्वत्यै नमः — Happy Basant Panchami!'], ['Guru Purnima', 'religious', 'hindu', 'Guru Purnima', 'diyas'],
      ['Hariyali Teej', 'religious', 'hindu', 'Hariyali Teej', 'teej'], ['Makar Sankranti', 'festival', 'hindu', 'Makar Sankranti', 'chhath'], ['Lohri', 'festival', 'hindu', 'Lohri', 'lohri'],
      ['Akshaya Tritiya', 'religious', 'hindu', 'Akshaya Tritiya', 'lakshmi'], ['Sharad Purnima', 'religious', 'hindu', 'Sharad Purnima', 'purnima'],
      ['Narak Chaturdashi (Chhoti Diwali)', 'festival', 'hindu', 'Narak Chaturdashi', 'diwali'], ['Gudi Padwa / Hindu New Year', 'festival', 'hindu', 'Gudi Padwa', 'puja', 'नव संवत्सर की शुभकामनाएँ — Happy Hindu New Year!'],
      ['Onam', 'festival', 'hindu', 'Onam', 'onam', 'Happy Onam!'], ['Pongal', 'festival', 'hindu', 'Pongal', 'harvest'], ['Rang Panchami', 'festival', 'hindu', 'Rang Panchami', 'holi'],
      ['Kartik Purnima / Dev Deepawali', 'religious', 'hindu', 'Dev Deepawali', 'ganga'], ['Vishwakarma Puja', 'religious', 'hindu', 'Vishwakarma Puja', 'puja'],
    ]],
    ['Hindu vrats, jayantis & Shraddh', [
      ['Pitru Paksha (Shraddh) — all 16 days', 'religious', 'hindu', 'Pitru Paksha', 'shradh', 'पितृ पक्ष — श्रद्धा से स्मरण 🙏'], ['Sarva Pitru Amavasya (Mahalaya)', 'religious', 'hindu', 'Sarva Pitru Amavasya', 'shradh', 'सर्व पितृ अमावस्या — पितृ देवो भव 🙏'],
      ['Dev Uthani Ekadashi', 'religious', 'hindu', 'Dev Uthani Ekadashi', 'tulsi'], ['Tulsi Vivah', 'religious', 'hindu', 'Tulsi Vivah', 'tulsi'], ['Ganga Dussehra', 'religious', 'hindu', 'Ganga Dussehra', 'ganga'],
      ['Ahoi Ashtami', 'religious', 'hindu', 'Ahoi Ashtami', 'teej'], ['Hartalika Teej', 'religious', 'hindu', 'Hartalika Teej', 'karva'], ['Kajari Teej', 'religious', 'hindu', 'Kajari Teej', 'teej'],
      ['Gangaur', 'religious', 'hindu', 'Gangaur', 'karva'], ['Vat Savitri Vrat', 'religious', 'hindu', 'Vat Savitri Vrat', 'karva'], ['Nag Panchami', 'religious', 'hindu', 'Nag Panchami', 'puja'],
      ['Anant Chaturdashi', 'religious', 'hindu', 'Anant Chaturdashi', 'ganesh'], ['Jagannath Rath Yatra', 'festival', 'hindu', 'Jagannath Rath Yatra', 'flowers'], ['Radha Ashtami', 'religious', 'hindu', 'Radha Ashtami', 'krishna'],
      ['Gopashtami', 'religious', 'hindu', 'Gopashtami', 'krishna'], ['Sita Navami', 'religious', 'hindu', 'Sita Navami', 'ram'], ['Vivah Panchami', 'religious', 'hindu', 'Vivah Panchami', 'ram'],
      ['Valmiki Jayanti', 'religious', 'hindu', 'Valmiki Jayanti', 'ram'], ['Parshuram Jayanti', 'religious', 'hindu', 'Parshuram Jayanti', 'diyas'], ['Narasimha Jayanti', 'religious', 'hindu', 'Narasimha Jayanti', 'diyas'],
      ['Gita Jayanti', 'religious', 'hindu', 'Gita Jayanti', 'diyas'], ['Dattatreya Jayanti', 'religious', 'hindu', 'Dattatreya Jayanti', 'diyas'], ['Kalabhairav Jayanti', 'religious', 'hindu', 'Kalabhairav Jayanti', 'shiva'],
      ['Mahesh Navami', 'religious', 'hindu', 'Mahesh Navami', 'shiva'], ['Rishi Panchami', 'religious', 'hindu', 'Rishi Panchami', 'tulsi'], ['Amla Navami', 'religious', 'hindu', 'Amla Navami', 'tulsi'],
      ['Vaikuntha Chaturdashi', 'religious', 'hindu', 'Vaikuntha Chaturdashi', 'ganga'], ['Ratha Saptami', 'religious', 'hindu', 'Ratha Saptami', 'chhath'], ['Bhishma Ashtami', 'religious', 'hindu', 'Bhishma Ashtami', 'diyas'],
      ['Sheetala Ashtami (Basoda)', 'religious', 'hindu', 'Sheetala Ashtami', 'flowers'], ['Ganga Saptami', 'religious', 'hindu', 'Ganga Saptami', 'ganga'], ['Mauni Amavasya', 'religious', 'hindu', 'Mauni Amavasya', 'ganga'],
      ['Magha Purnima', 'religious', 'hindu', 'Magha Purnima', 'ganga'], ['Balarama Jayanti (Hal Shashti)', 'religious', 'hindu', 'Balarama Jayanti', 'harvest'], ['Cheti Chand (Jhulelal Jayanti)', 'festival', 'hindu', 'Cheti Chand', 'ganga'],
      ['Guru Ravidas Jayanti', 'religious', 'hindu', 'Guru Ravidas Jayanti', 'gurpurab'], ['Kabir Jayanti', 'religious', 'hindu', 'Kabir Jayanti', 'gurpurab'],
    ]],
    ['Sikh Gurpurabs', [
      ['Guru Nanak Jayanti (Prakash Purab)', 'religious', 'hindu', 'Guru Nanak Jayanti', 'gurpurab'], ['Guru Gobind Singh Jayanti', 'religious', 'tithi', [9, 7], 'gurpurab'],
      ['Baisakhi (Khalsa Sajna Diwas)', 'festival', 'hindu', 'Baisakhi', 'harvest'], ['Guru Tegh Bahadur Shaheedi Diwas', 'religious', 'yearly', '11-24', 'gurpurab'],
      ['Guru Arjan Dev Shaheedi Purab', 'religious', 'yearly', '06-16', 'gurpurab'], ['Lohri', 'festival', 'hindu', 'Lohri', 'lohri'],
    ]],
    ['Christian', [
      ['Christmas', 'festival', 'yearly', '12-25', 'christmas', 'Merry Christmas!'], ['Good Friday', 'religious', 'easter', -2, 'easter'], ['Easter', 'festival', 'easter', 0, 'easter'], ['New Year', 'festival', 'yearly', '01-01', 'newyear', 'Happy New Year!'],
    ]],
    ['Islamic (type the date each year)', [
      ['Eid al-Fitr', 'festival', 'once', '', 'eid', 'Eid Mubarak!'], ['Eid al-Adha (Bakrid)', 'festival', 'once', '', 'eid', 'Eid Mubarak!'], ['Muharram', 'religious', 'once', '', 'eid'],
    ]],
    ['Jain & Buddhist', [
      ['Mahavir Jayanti', 'religious', 'hindu', 'Mahavir Jayanti', 'buddha'], ['Buddha Purnima', 'religious', 'hindu', 'Buddha Purnima', 'buddha'],
    ]],
    ['National days', [
      ['Republic Day', 'national', 'yearly', '01-26', 'tricolour'], ['Independence Day', 'national', 'yearly', '08-15', 'tricolour'], ['Gandhi Jayanti', 'national', 'yearly', '10-02', 'tricolour'],
      ['Army Day', 'national', 'yearly', '01-15', 'army'], ['Air Force Day', 'national', 'yearly', '10-08', 'airforce'], ['Navy Day', 'national', 'yearly', '12-04', 'navy'],
    ]],
    ['Armed forces & defence', [
      ['DRDO Day', 'national', 'yearly', '01-01', 'range', 'DRDO Day — बलस्य मूलं विज्ञानम्'], ['Armed Forces Veterans\' Day', 'national', 'yearly', '01-14', 'valour', 'Armed Forces Veterans\' Day — with gratitude'], ['Beating Retreat', 'national', 'yearly', '01-29', 'tricolour'],
      ['Indian Coast Guard Day', 'national', 'yearly', '02-01', 'navy', 'Indian Coast Guard Day — वयं रक्षामः'], ['Corps of Signals Day', 'national', 'yearly', '02-15', 'radar'], ['Assam Rifles Raising Day', 'national', 'yearly', '03-24', 'army'],
      ['Army Medical Corps Day', 'national', 'yearly', '04-03', 'army'], ['Army Ordnance Corps Day', 'national', 'yearly', '04-08', 'range'], ['Siachen Day', 'national', 'yearly', '04-13', 'valour', 'Siachen Day — saluting the guardians of the glacier'],
      ['Armoured Corps Day', 'national', 'yearly', '05-01', 'army'], ['BRO Raising Day', 'national', 'yearly', '05-07', 'valour', 'Border Roads Organisation — Raising Day'], ['Kargil Vijay Diwas', 'national', 'yearly', '07-26', 'valour', 'कारगिल विजय दिवस — saluting our heroes'],
      ['Gunners\' Day', 'national', 'yearly', '09-28', 'army'], ['Military Nursing Service Day', 'national', 'yearly', '10-01', 'valour', 'Military Nursing Service Day — with gratitude'], ['Territorial Army Day', 'national', 'yearly', '10-09', 'army'], ['EME Day', 'national', 'yearly', '10-15', 'hangar'],
      ['Infantry Day', 'national', 'yearly', '10-27', 'para'], ['Army Aviation Corps Day', 'national', 'yearly', '11-01', 'hangar'], ['Corps of Engineers Day', 'national', 'yearly', '11-18', 'army'],
      ['Armed Forces Flag Day', 'national', 'yearly', '12-07', 'valour', 'Armed Forces Flag Day — with gratitude'], ['Submarine Day', 'national', 'yearly', '12-08', 'deepsea'], ['Army Service Corps Day', 'national', 'yearly', '12-08', 'army'],
      ['Vijay Diwas', 'national', 'yearly', '12-16', 'valour', 'विजय दिवस — saluting the victory of 1971'],
      ['CISF Raising Day', 'national', 'yearly', '03-10', 'command'], ['CRPF Raising Day', 'national', 'yearly', '07-27', 'valour'], ['NSG Raising Day', 'national', 'yearly', '10-16', 'command'], ['ITBP Raising Day', 'national', 'yearly', '10-24', 'valour'],
      ['BSF Raising Day', 'national', 'yearly', '12-01', 'valour', 'BSF Raising Day — जीवन पर्यन्त कर्तव्य'], ['SSB Raising Day', 'national', 'yearly', '12-20', 'command'],
      ['Flight test / field trial', 'other', 'once', '', 'aero', 'Flight test today — all the best!'], ['Project milestone / delivery', 'other', 'once', '', 'hangar', 'Milestone day — well done, team!'],
    ]],
    ['Advanced AI, science & research', [
      ['National Science Day', 'national', 'yearly', '02-28', 'lab'], ['World Quantum Day', 'other', 'yearly', '04-14', 'quantum'], ['National Maritime Day', 'national', 'yearly', '04-05', 'deepsea'], ['International Day of Light', 'other', 'yearly', '05-16', 'fusion'],
      ['National Technology Day', 'national', 'yearly', '05-11', 'chip'], ['National Space Day', 'national', 'yearly', '08-23', 'space'], ['Engineers\' Day', 'national', 'yearly', '09-15', 'aero'], ['National Mathematics Day', 'national', 'yearly', '12-22', 'cosmos'],
      ['Dr. Vikram Sarabhai Jayanti', 'other', 'yearly', '08-12', 'space', 'Remembering Dr. Vikram Sarabhai'], ['Dr. A. P. J. Abdul Kalam Jayanti', 'other', 'yearly', '10-15', 'range', 'Remembering Dr. A. P. J. Abdul Kalam'], ['Dr. Homi J. Bhabha Jayanti', 'other', 'yearly', '10-30', 'fusion', 'Remembering Dr. Homi J. Bhabha'], ['Sir C. V. Raman Jayanti', 'other', 'yearly', '11-07', 'lab', 'Remembering Sir C. V. Raman'], ['World Science Day', 'other', 'yearly', '11-10', 'collider'],
      ['AI model released', 'other', 'once', '', 'mind', 'The model is live — well done!'], ['Server / GPU cluster ready', 'other', 'once', '', 'datacentre', 'Systems up — well done, team!'],
      ['Paper accepted', 'other', 'once', '', 'success', 'Paper accepted — congratulations!'], ['Thesis submission / viva', 'other', 'once', '', 'success', 'Thesis day — all the best!'],
    ]],
    ['Study, exams & career — Defence & Intelligence with Mahadev’s grace', [
      ['Sankalp day', 'other', 'yearly', '', 'sankalp', 'ॐ नमः शिवाय — my sankalp'], ['Defence course begins', 'other', 'once', '', 'tapasya', 'The work is mine, the grace is His'], ['Cyber & coding course begins', 'other', 'once', '', 'neelkanth', 'Learn to hold what harms'], ['Cipher day', 'other', 'once', '', 'damrucode', 'From sound to code, from code to knowledge'],
      ['Defence application sent', 'other', 'once', '', 'ghanta', 'The bell is rung — हर हर महादेव'], ['Defence / Intelligence exam', 'other', 'once', '', 'tapasya', 'Calm, clear, ready — हर हर महादेव'], ['Defence / Intelligence interview', 'other', 'once', '', 'trinetra', 'See clearly, speak simply — हर हर महादेव'], ['Defence project milestone', 'other', 'once', '', 'tandav', 'Create · Protect · End · Conceal · Grace'],
      ['Selected — Defence / Intelligence', 'other', 'once', '', 'trishakti', 'Selected — जय हिन्द, हर हर महादेव'], ['Joining Defence / Intelligence', 'other', 'once', '', 'sankalp', 'राष्ट्र सेवा ही शिव सेवा'], ['Oath day', 'other', 'once', '', 'kailash', 'We stay awake, so that the nation may sleep'],
    ]],
    ['Everyday steps towards success', [
      ['Fresh start', 'other', 'once', 'today', 'freshstart', 'A fresh start — नई सुबह, नई शुरुआत'], ['New month, new plan', 'other', 'once', 'today', 'freshstart', 'New month, new plan'], ['Early morning won', 'other', 'once', 'today', 'freshstart', 'Up before the sun — well done!'],
      ['Target met', 'other', 'once', 'today', 'target', 'Target met — लक्ष्य प्राप्त'], ['Toughest task finished', 'other', 'once', 'today', 'target', 'The frog is tamed — well done!'], ['Deadline met', 'other', 'once', 'today', 'target', 'Done, and on time!'], ['Best mock-test score', 'other', 'once', 'today', 'target', 'My best score so far!'], ['Savings goal reached', 'other', 'once', 'today', 'target', 'Savings goal reached!'],
      ['7-day streak', 'other', 'once', 'today', 'streak', '7 days without a break!'], ['21-day streak', 'other', 'once', 'today', 'streak', '21 days — it is a habit now!'], ['50-day streak', 'other', 'once', 'today', 'streak', '50 days — steady and strong!'], ['100-day streak', 'other', 'once', 'today', 'streak', '100 days — अद्भुत!'],
      ['Chapter finished', 'other', 'once', 'today', 'growth', 'One more chapter done!'], ['Course completed', 'other', 'once', 'today', 'growth', 'Course completed — congratulations!'], ['New skill learnt', 'other', 'once', 'today', 'growth', 'A new skill of my own!'],
      ['Paper submitted', 'other', 'once', 'today', 'published', 'Paper submitted — well done!'], ['Journal paper accepted', 'other', 'once', 'today', 'published', 'Paper accepted — congratulations!'], ['Paper published', 'other', 'once', 'today', 'published', 'Paper published — congratulations!'], ['Patent filed', 'other', 'once', 'today', 'published', 'Patent filed — congratulations!'], ['Patent granted', 'other', 'once', 'today', 'published', 'Patent granted — congratulations!'],
      ['Prototype works', 'other', 'once', 'today', 'prototype', 'It works! — सफल परीक्षण'], ['Project milestone reached', 'other', 'once', 'today', 'prototype', 'Milestone reached — next one!'],
      ['Presentation given', 'other', 'once', 'today', 'presentation', 'Presentation given — शाबाश!'], ['Important meeting went well', 'other', 'once', 'today', 'presentation', 'It went well — well done!'],
    ]],
    ['Study, exams & career', [
      ['National Youth Day', 'national', 'yearly', '01-12', 'summit', 'Arise, awake — Happy National Youth Day!'], ['International Day of Education', 'other', 'yearly', '01-24', 'education'], ['World Book Day', 'other', 'yearly', '04-23', 'deepstudy'], ['Teachers\' Day', 'national', 'yearly', '09-05', 'education', 'Happy Teachers\' Day — गुरु ब्रह्मा गुरु विष्णु'], ['National Education Day', 'national', 'yearly', '11-11', 'education'],
      ['Study plan begins', 'other', 'once', '', 'study', 'Day one — start small, start now'], ['Deep study day', 'other', 'once', '', 'deepstudy', 'Deep study day — one thing, fully'], ['Exam month begins', 'other', 'once', '', 'exam', 'Exam preparation — one topic at a time'], ['Exam day', 'other', 'once', '', 'exam', 'Exam day — calm, clear, ready. All the best!'],
      ['Interview day', 'other', 'once', '', 'interview', 'Interview day — walk in prepared. All the best!'], ['Research milestone', 'other', 'once', '', 'research', 'Research milestone — well done!'], ['Selected / qualified', 'other', 'once', '', 'summit', 'Selected — congratulations!'],
      ['New job', 'other', 'once', '', 'newjob', 'Congratulations on the new job!'], ['First day at work', 'other', 'once', '', 'newjob', 'First day — a new beginning!'], ['New post', 'other', 'once', '', 'newpost', 'Congratulations on the new post!'], ['Work anniversary', 'other', 'yearly', '', 'newpost', 'Happy work anniversary!'],
    ]],
    ['Grand occasions & achievements', [
      ['Deepotsav (eve of Diwali)', 'festival', 'hindu', 'Narak Chaturdashi', 'deepotsav', 'दीपोत्सव की शुभकामनाएँ — Happy Deepotsav!'], ['Rath Yatra — the three chariots', 'festival', 'hindu', 'Jagannath Rath Yatra', 'rath', 'जय जगन्नाथ — Happy Rath Yatra!'],
      ['Convocation', 'other', 'once', '', 'success'], ['Promotion', 'other', 'once', '', 'success', 'Congratulations on the promotion!'], ['Award', 'other', 'once', '', 'success'], ['Exam result', 'other', 'once', '', 'success'],
    ]],
  ];

  /* ---------------- which special days fall on a day ---------------- */
  const kindOf = x => x.kind || 'birthday';
  const ruleOf = x => x.rule || 'yearly';
  const md = x => String(x.date || '').slice(-5);                       // 'MM-DD'
  const year = x => /^\d{4}-/.test(x.date || '') ? +x.date.slice(0, 4) : null;
  const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const easter = y => {                                                  // Gregorian Easter Sunday (anonymous algorithm)
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), ee = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * ee + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mo = Math.floor((h + l - 7 * m + 114) / 31), dy = ((h + l - 7 * m + 114) % 31) + 1;
    return y + '-' + U.pad(mo) + '-' + U.pad(dy);
  };
  const P = () => ED.panchang;
  const festHit = (name, k) => {
    if (!P() || !name) return false;
    const n = String(name).toLowerCase();
    return (P().day(k).festivals || []).some(f => String(f).toLowerCase().split(/\s+[·/—–-]\s+|\s*·\s*/).some(part => part.indexOf(n) === 0 && !/[a-z]/.test(part.charAt(n.length))));
  };
  B.match = (x, k) => {
    if (!x || !x.name) return false;
    const r = ruleOf(x);
    if (r === 'once') return x.date === k;
    if (r === 'yearly') { const d = md(x); if (!/^\d{2}-\d{2}$/.test(d)) return false; if (year(x) && k < x.date && kindOf(x) !== 'birthday' && kindOf(x) !== 'anniversary') return false; return d === k.slice(5) || (d === '02-29' && !leap(+k.slice(0, 4)) && k.slice(5) === '02-28'); }
    if (r === 'hindu') {
      // Navratri: all nine days (the Panchang's Navratri days of that month), so each day shows its own form of the Devi
      const nv = /^(chaitra|sharad) navratri/i.exec(x.fest || '');
      if (nv && P()) { const d0 = P().day(k), m0 = d0.tithi === 30 ? (d0.amanta + 1) % 12 : d0.amanta; return !!d0.navratriDay && !d0.adhik && m0 === (nv[1].toLowerCase() === 'chaitra' ? 0 : 6); }
      // Pitru Paksha: all its days (Purnima Shraddh to Sarva Pitru Amavasya), each with its own Shraddh tithi
      if (/^pitru paksha$/i.test(x.fest || '') && P()) return !!P().day(k).pitruPaksha;
      if (festHit(x.fest, k)) return !festHit(x.fest, U.addDays(k, -1));      // a festival seen on two days (vriddhi tithi): its first day
      return false;
    }
    if (r === 'tithi') { if (!P()) return false; const p = P().day(k); return p.amanta === +x.am && p.tithi === +x.tithi && !p.adhik; }
    if (r === 'easter') return U.addDays(easter(+k.slice(0, 4)), +x.off || 0) === k;
    return false;
  };
  const prio = x => ({ birthday: 0, anniversary: 1, religious: 2, festival: 3, national: 4, other: 5 }[kindOf(x)] || 5);
  B.on = k => RD().list.filter(x => B.match(x, k)).sort((a, b) => prio(a) - prio(b));
  /* 1.26.17.17: when special days fall together, the one that leads (its show, garland, sides and colour): chosen in Settings
     → Special days and kept in opt.lead as { 'id+id': id }, so it holds every year the same days meet; without a choice, the
     order of B.on leads as before (anniversary, religious, festival, national, then birthday and other) */
  const togetherKey = l => l.map(x => x.id).sort().join('+');
  B.leader = l => { const c = l.length > 1 && (OPT().lead || {})[togetherKey(l)]; return l.find(x => x.id === c) || l[0]; };
  /* 1.26.17.19: how they share it, kept in opt.leadHow as { 'id+id': how } — 'one': only the chosen one is shown; 'turn': one by one,
     the chosen one first; 'both': all the names in the banner with the show of the chosen one. A choice made before this version
     had no `how` and means 'one'; without any choice it is 'both', as always */
  B.how = l => { const o = OPT(), key = togetherKey(l), h = (o.leadHow || {})[key]; return /^(one|turn|both)$/.test(h) ? h : l.some(x => x.id === (o.lead || {})[key]) ? 'one' : 'both'; };
  let turn = null;                                                       // one by one: { key, i (whose turn), at, played, round }
  const share = (k, l) => {                                              // what a day shows: { k, who, all, how, i }
    const all = leadFirst(l); if (all.length < 2) return { k, who: all };
    const how = B.how(all); if (how === 'both') return { k, who: all }; if (how === 'one') return { k, who: [all[0]] };
    const key = k + '|' + all.map(x => x.id).join(','); if (!turn || turn.key !== key) turn = { key, i: 0, at: 0, played: false, round: 0 };
    return { k, who: [all[turn.i % all.length]], all, i: turn.i % all.length };
  };
  const leadFirst = l => { const a = B.leader(l); return l.length < 2 || a === l[0] ? l : [a].concat(l.filter(x => x !== a)); };
  let clashC = null;
  B.clashes = () => {                                                    // [{ key, days, who }] in the next 12 months
    const l = RD().list, from = U.today(), sig = from + '|' + l.map(x => x.id + ':' + (x.updatedAt || 0)).join(',') + '|' + JSON.stringify((D().settings || {}).weather || '');
    if (clashC && clashC.sig === sig) return clashC.out;
    const m = new Map(); if (l.length > 1) for (let i = 0; i < 365; i++) { const k = U.addDays(from, i), w = B.on(k); if (w.length < 2) continue; const key = togetherKey(w), g = m.get(key); if (g) g.days.push(k); else m.set(key, { key, days: [k], who: w }); }
    const out = Array.from(m.values()); clashC = { sig, out }; return out;
  };
  B.age = (x, k) => { const y = year(x); return ruleOf(x) === 'yearly' && y && y <= +k.slice(0, 4) ? +k.slice(0, 4) - y : null; };
  const nextCache = new Map();
  B.next = (x, from) => {                                                // the next day on or after `from`
    from = from || U.today(); const r = ruleOf(x);
    if (r === 'once') return x.date && x.date >= from ? x.date : null;
    if (r === 'yearly') { let y = +from.slice(0, 4); for (let i = 0; i < 9; i++, y++) { let d = md(x); if (!/^\d{2}-\d{2}$/.test(d)) return null; if (d === '02-29' && !leap(y)) d = '02-28'; const k = y + '-' + d; if (k >= from) return k; } return null; }
    if (r === 'easter') { for (let y = +from.slice(0, 4); y < +from.slice(0, 4) + 3; y++) { const k = U.addDays(easter(y), +x.off || 0); if (k >= from) return k; } return null; }
    const ck = from + '|' + r + '|' + (x.fest || '') + '|' + x.am + '|' + x.tithi;
    if (nextCache.has(ck)) return nextCache.get(ck);
    let hit = null; for (let i = 0; i < 400 && !hit; i++) { const k = U.addDays(from, i); if (B.match(x, k)) hit = k; }
    nextCache.set(ck, hit); return hit;
  };
  const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  B.heading = x => {
    if (x.title) return x.title;
    const kd = kindOf(x);
    return kd === 'birthday' ? 'Happy Birthday, ' + x.name + '!' : kd === 'anniversary' ? (/anniversary/i.test(x.name) ? 'Happy ' + x.name + '!' : 'Happy Anniversary — ' + x.name + '!') :
      kd === 'national' ? 'Happy ' + x.name + '! जय हिन्द' : kd === 'religious' ? x.name + ' — शुभकामनाएँ' : 'Happy ' + x.name + '!';
  };
  const subLine = (x, k) => {
    const kd = kindOf(x), a = B.age(x, k);
    if (kd === 'birthday') return (a ? 'turns ' + a + ' — ' + ord(a) + ' birthday' : 'birthday') + (x.rel && x.rel !== 'Other' ? ' · ' + x.rel : '');
    if (kd === 'anniversary') return (a ? ord(a) + ' anniversary' : 'anniversary') + (x.rel ? ' · ' + x.rel : '');
    const p = ruleOf(x) === 'hindu' || ruleOf(x) === 'tithi' ? (P() ? P().day(k) : null) : null;
    const nd = p && /navratri/i.test(x.fest || '') ? p.navratriDay : 0;
    if (p && p.pitruPaksha && /^pitru paksha$/i.test(x.fest || '')) return 'Pitru Paksha' + (p.shradh ? ' — ' + p.shradh : '') + ' · ' + p.month + ' ' + p.paksha + ' ' + p.tithiName;
    if (nd) return 'Day ' + nd + ' — Maa ' + B.NAVDURGA[nd - 1][0] + ' ' + B.NAVDURGA[nd - 1][1] + ' · ' + p.month + ' ' + p.paksha + ' ' + p.tithiName;
    return (B.KINDS.find(z => z[0] === kd) || [0, ''])[1].replace(/^\S+\s/, '') + (p ? ' · ' + p.month + ' ' + p.paksha + ' ' + p.tithiName : '');
  };
  const whenText = x => {
    const r = ruleOf(x);
    if (r === 'once') return x.date ? U.fmtShort(x.date) + ' (once)' : 'date not set';
    if (r === 'yearly') return /^\d{4}-/.test(x.date) ? U.fmtShort(x.date) : /^\d{2}-\d{2}$/.test(md(x)) ? +md(x).slice(3) + ' ' + U.MON[+md(x).slice(0, 2) - 1] + ' every year' : 'date not set';
    if (r === 'hindu') return 'Panchang: ' + (x.fest || '?');
    if (r === 'tithi') return (P() ? P().MONTHS[+x.am] : 'month ' + x.am) + ' ' + PAK[+x.tithi > 15 ? 1 : 0] + ' ' + ((+x.tithi - 1) % 15 + 1) + ' (tithi)';
    return (+x.off ? (+x.off > 0 ? x.off + ' days after ' : -x.off + ' days before ') : '') + 'Easter';
  };

  /* ---------------- the decorations ---------------- */
  // the string across the top and what stands at the sides: js/celebrate.js (pictures from icons/fx.webp)
  const side = (t, right, k) => { const nd = t.id === 'navratri' ? navDay(k) : 0; return ED.celebrate.side(t.id, right, nd ? 'Maa ' + B.NAVDURGA[nd - 1][0] : ''); };

  /* ---------------- painting the pages ---------------- */
  /* Settings → Preview: one special day now (its id), or '*' = the day in previewOn exactly as it will be. 1.26.17.19: it belongs to
     the one date it was opened on; going to another date ends it (before, it covered every date until “End preview”) */
  B.preview = null; B.previewOn = ''; let previewBack = '';
  const endPreview = () => { B.preview = null; B.previewOn = ''; previewBack = ''; };
  B.today = viewId => {
    const o = OPT(), k = viewId === 'daily' && U.isKey(ED.state.date) ? ED.state.date : U.today();
    if (turn && viewId === 'daily' && turn.key.slice(0, 10) !== k) turn = null;      // opened again later: the chosen one is first again
    if (B.preview && viewId === 'daily') { if (!B.previewOn) B.previewOn = k; else if (B.previewOn !== k) endPreview(); }
    if (B.preview && (viewId === 'daily' || (o.where === 'all' && B.preview !== '*'))) {
      if (B.preview === '*') { const l = B.on(k); if (l.length) return Object.assign(share(k, l), { preview: true }); }
      else { const x = RD().list.find(p => p.id === B.preview); if (x) return { k, who: [x], preview: true }; }
      endPreview();
    }
    if (!o.on) return null;
    if (viewId !== 'daily' && o.where !== 'all') return null;
    const l = B.on(k); return l.length ? share(k, l) : null;
  };
  const colorOf = x => /^#[0-9a-f]{6}$/i.test(x.color || '') ? x.color : TH(lookOf(x)).color;
  const bannerHtml = (t, o) => {
    const first = t.who[0], c = colorOf(first), isToday = t.k === U.today();
    const heads = t.who.map(B.heading), msg = t.who.map(x => x.msg).filter(Boolean).join(' · ');
    const wish = heads.join(' ') + ' 🎉' + (msg ? ' ' + msg : '');
    return '<div class="bd-banner" style="--bd:' + e(c) + '" role="note">' +
      '<div class="bd-b-emo" aria-hidden="true">' + (ED.celebrate.icon(TH(lookOf(first)).id) || e(TH(lookOf(first)).emo)) + '</div>' +
      '<div class="bd-b-txt">' + heads.map((h, i) => '<div class="bd-b-h' + (i ? ' more' : '') + '">' + e(h) + '</div>').join('') +
      '<div class="bd-b-sub">' + (t.all ? (t.i + 1) + ' of ' + t.all.length + ' · ' : '') + (t.preview ? 'Preview of the decorations · ' : isToday ? 'Today · ' : e(U.fmtShort(t.k)) + ' · ') + t.who.map(x => (t.who.length > 1 ? e(x.name) + ': ' : '') + e(subLine(x, t.k))).join(' · ') + '</div>' +
      (msg ? '<div class="bd-b-msg">' + e(msg) + '</div>' : '') + '</div>' +
      '<div class="bd-b-acts">' + (t.all ? '<button type="button" class="btn small ghost bd-next" data-act="bd-next" title="' + e(t.all.length + ' special days on this day, shown one by one') + '">Next: ' + e(t.all[(t.i + 1) % t.all.length].name) + ' ▸</button>' : '') + '<button type="button" class="btn small" data-act="bd-burst">🎉 Celebrate</button>' +
      '<button type="button" class="btn small ghost bd-loop' + (o.loop ? ' on' : '') + '" data-act="bd-loop" title="Celebrate again and again while this page is open">' + (o.loop ? '⏸ Stop celebrating' : '🔁 Keep celebrating') + '</button>' +
      '<a class="btn small ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(wish) + '">Send wishes</a>' +
      (t.preview ? '<button type="button" class="btn small ghost" data-act="bd-stop">End preview</button>' : '') + '</div></div>';
  };
  B.paint = viewId => {
    const spread = document.getElementById('spread'); if (!spread) return;
    const t = B.today(viewId), o = OPT();
    if (!t) U.$$('.pg-bd', spread).forEach(x => x.remove());
    spread.classList.toggle('bd-day', !!t);
    spread.classList.toggle('bd-still', !!t && !o.motion);
    if (!t) return;
    const first = t.who[0], c = colorOf(first), th = TH(lookOf(first));
    spread.style.setProperty('--bd', c);
    const key = t.k + '|' + t.who.map(x => x.id + x.updatedAt).join(',') + '|' + JSON.stringify(o) + '|' + !!t.preview;
    ['.page-left', '.page-right'].forEach((sel, i) => {
      const pg = spread.querySelector(':scope > ' + sel); if (!pg) return;
      let lay = pg.querySelector(':scope > .pg-bd');
      if (!lay) { lay = document.createElement('div'); lay.className = 'pg-bd'; const wm = pg.querySelector(':scope > .pg-wm'); pg.insertBefore(lay, wm ? wm.nextSibling : pg.firstChild); }
      if (lay.dataset.key === key) return;
      lay.dataset.key = key;
      lay.innerHTML = '<div class="bd-wash"></div>' + (o.garland ? ED.celebrate.garland(th.garland) : '') + (o.sides ? side(th, i === 1, t.k) : '');
    });
    if (o.banner || t.preview) {
      const L = document.getElementById('pg-left');
      if (L && !L.querySelector(':scope > .bd-banner')) L.insertAdjacentHTML('afterbegin', bannerHtml(t, o));
    }
    B.loop(!!o.loop);
    if ((o.confetti || t.all) && !o.loop) {                                       // once a day on this device (and once per preview)
      const mark = 'ed-bd-burst', want = t.preview ? 'p:' + (B.preview === '*' ? t.k : first.id) + ':' + B.previewAt : t.k + ':' + (t.all || t.who).map(x => x.id).join(',');
      let seen = ''; try { seen = localStorage.getItem(mark) || ''; } catch (err) { /* ignore */ }
      if (seen !== want) { try { localStorage.setItem(mark, want); } catch (err) { /* ignore */ } if (t.all) startRound(!!o.confetti); else setTimeout(() => B.burst(c, fallOf(first), t.k, first), 350); }
    }
  };
  /* ---------------- celebrate: the live show for the day (js/celebrate.js) ---------------- */
  /* the drone show (js/drones.js): what the swarm writes, and the sign of the day it draws (the picture the day would have by itself) */
  B.skyText = x => {
    if (x.write) return x.write; const kd = kindOf(x), n = String(x.name || '').replace(/\s*\(.*?\)|\s+—.*$/g, '').trim();
    if (x.title) return x.title.split(/\s+—\s+/).pop().replace(/[!,]/g, ' ');
    return kd === 'birthday' ? 'Happy Birthday ' + n : kd === 'anniversary' ? (/anniversary/i.test(n) ? 'Happy ' + n : 'Happy Anniversary ' + n) : kd === 'national' ? 'Happy ' + n + ' / जय हिन्द' : kd === 'religious' ? n : 'Happy ' + n;
  };
  B.skySign = x => {
    const n = String(x.name || '').toLowerCase(), own = [].concat(...B.PRESETS.map(g => g[1])).find(p => p[0].toLowerCase() === n || (x.fest && p[3] === x.fest)), kd = kindOf(x), id = own ? own[4] : x.theme !== 'drones' ? lookOf(x) : '';
    if (kd === 'birthday') return 'cake'; if (kd === 'anniversary') return 'heart'; if (kd === 'national' || /^(tricolour|airforce|navy|army)$/.test(id)) return 'flag';
    const p = ED.celebrate.ICON[id] || 'star3d'; return p === '*d' ? 'diya' : p === 'ekonkar' ? 'ੴ' : p === 'bal_h' ? 'heart' : p === 'd_hepta' || ED.FXE.s[p] || ED.FXF.s[p] || ED.FXG.s[p] ? 'star3d' : p;
  };
  B.burst = (c, fall, k, x) => {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nd = k ? navDay(k) : 0;
    ED.celebrate.start(FALLID(fall || 'confetti'), { color: c, k, theme: x ? lookOf(x) : '', name: x ? x.name + ' ' + (x.fest || '') : '', label: nd ? 'Maa ' + B.NAVDURGA[nd - 1][0] : '', loop: !!OPT().loop && !turns(), cycle: !!OPT().loop && turns(), text: x ? B.skyText(x) : '', sign: x ? B.skySign(x) : '', msg: x ? x.msg || '' : '' });
  };
  const fallOf = x => FALLID((!forcesOf(x) && x.fall) || TH(lookOf(x)).fall);
  /* one by one: the next of the day's special days takes over the banner, colours, garland and sides (only those; the page stays) */
  const turns = () => !!(B.today(ED.state.tab) || {}).all;
  const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const nextTurn = () => {
    const t = B.today(ED.state.tab); if (!t || !t.all) return null;
    turn.i = (t.i + 1) % t.all.length; turn.at = Date.now(); turn.played = false;
    U.$$('#pg-left > .bd-banner').forEach(x => x.remove()); B.paint(ED.state.tab); return B.today(ED.state.tab);
  };
  // when the page opens: every one of them once, each after the show of the one before, then back to the first
  let roundT = null;
  const endRound = () => { clearInterval(roundT); roundT = null; };
  const startRound = shows => {
    endRound(); const key = turn.key, n = turn.key.split(',').length, from = Date.now(); let seen = 0, on = false; turn.at = from;
    const play = () => { if (shows && turn && turn.key === key && ED.state.tab === 'daily') celebrateNow(); };
    setTimeout(play, 350);
    roundT = setInterval(() => {
      if (!turn || turn.key !== key || !document.querySelector('.bd-banner .bd-next') || OPT().loop || (ED.celebrate.stopped || 0) > from) return endRound();
      if (ED.celebrate.active) { on = true; return; }
      if (document.visibilityState !== 'visible' || Date.now() - ED.celebrate.touched < 4000 || document.querySelector('.mlayer .mframe')) return;
      if (Date.now() - turn.at < (on ? 1500 : 20000)) return;            // no show (switched off, or less motion asked for): 20 seconds each
      on = false; seen++; nextTurn(); if (seen >= n) return endRound(); play();
    }, 1000);
  };
  ED.actions['bd-next'] = () => { endRound(); if (!nextTurn()) return; if (OPT().confetti || OPT().loop) celebrateNow(); };
  const celebrateNow = () => { const t = B.today(ED.state.tab); if (t && t.all) { turn.played = true; turn.at = Date.now(); } if (t) B.burst(colorOf(t.who[0]), fallOf(t.who[0]), t.k, t.who[0]); else B.burst(); };
  ED.actions['bd-burst'] = () => celebrateNow();
  // keep celebrating: again every few seconds while a decorated page is open and on the screen
  let loop = null;
  const loopTick = () => {
    if (!document.querySelector('.bd-banner')) { clearInterval(loop); loop = null; ED.celebrate.stop(); return; }
    // it goes on, pale, while you write (js/celebrate.js); a new one starts after a few quiet seconds
    if (document.visibilityState === 'visible' && !ED.celebrate.active && Date.now() - ED.celebrate.touched > 4000 && !document.querySelector('.mlayer .mframe')) {
      if (turns() && turn.played) { if (Date.now() - turn.at < (still() ? 20000 : 6000)) return; nextTurn(); }      // one by one, round and round
      celebrateNow();
    }
  };
  B.loop = on => { if (on && !loop) { loop = setInterval(loopTick, 1500); } if (!on && loop) { clearInterval(loop); loop = null; ED.celebrate.stop(); } };
  ED.actions['bd-loop'] = () => {
    const b = BD(); b.opt = Object.assign({}, OPT(), { loop: !OPT().loop, updatedAt: Date.now() }); ED.store.commit({ silent: true });
    B.loop(b.opt.loop); if (b.opt.loop) celebrateNow();
    U.$$('[data-act="bd-loop"]').forEach(x => { x.classList.toggle('on', !!b.opt.loop); x.textContent = b.opt.loop ? '⏸ Stop celebrating' : '🔁 Keep celebrating'; });
  };
  ED.actions['bd-stop'] = () => { const b = previewBack; endPreview(); ED.celebrate.stop(); if (b && ED.state.tab === 'daily' && b !== ED.state.date) ED.go.date(b); else ED.app.render(); };

  /* ---------------- Settings → Special days ---------------- */
  let editId = null, draft = null;
  const sw = (k, on, label) => '<label class="switch bd-sw"><input type="checkbox" data-bdo="' + k + '"' + (on ? ' checked' : '') + '><span class="track"></span><span>' + e(label) + '</span></label>';
  const nextLine = x => { const n = B.next(x), d = n ? U.diffDays(U.today(), n) : null; const a = n ? B.age(x, n) : null; return n ? (d === 0 ? '<b>Today!</b>' : 'in ' + U.plural(d, 'day')) + ' · ' + e(U.fmtShort(n)) + (a ? (kindOf(x) === 'anniversary' ? ' · ' + ord(a) : ' · turns ' + a) : '') : (ruleOf(x) === 'once' ? 'passed' : 'not in the next year'); };
  const opt = (v, l, s) => '<option value="' + e(v) + '"' + (s ? ' selected' : '') + '>' + e(l) + '</option>';
  const showLabel = x => (B.FALLS.find(f => f[0] === fallOf(x)) || [0, ''])[1];
  const clashHtml = () => {                                              // whose show plays when special days fall together (1.26.17.17)
    const l = B.clashes(); if (RD().list.length < 2) return '';
    return '<h3 class="set-h" id="bd-clash-h">Two special days on the same day — what to show?</h3>' + (l.length ?
      '<p class="hint">Choose a special day, then how it is shown: only that one, one by one, or all the names together. It applies only to the dates listed here, every year these fall together; the other days keep their own decorations.</p><ul class="bd-list bd-clash">' + l.map(g => {
        const w = B.leader(g.who), n = g.days.length, d = U.diffDays(U.today(), g.days[0]);
        return '<li style="--bd:' + e(colorOf(w)) + '"><span class="bd-dot">' + e(TH(lookOf(w)).emo) + '</span><div><b>' + e(U.fmtShort(g.days[0])) + '</b> <span class="hint">' + (d ? 'in ' + U.plural(d, 'day') : 'Today!') + (n > 1 ? ' · and ' + U.plural(n - 1, 'more day') : '') + '</span><div class="hint">' + e(g.who.map(x => x.name).join(' + ')) + '</div>' +
          '<select class="field" data-bdlead="' + e(g.key) + '" aria-label="Animation on ' + e(U.fmtShort(g.days[0])) + '">' + g.who.map(x => opt(x.id, x.name + ' — ' + showLabel(x), x === w)).join('') + '</select>' +
          '<select class="field" data-bdhow="' + e(g.key) + '" aria-label="How to show ' + e(U.fmtShort(g.days[0])) + '">' + [['one', 'Only ' + w.name], ['turn', 'One by one — ' + w.name + ' first'], ['both', 'All the names, animation of ' + w.name]].map(v => opt(v[0], v[1], B.how(g.who) === v[0])).join('') + '</select></div>' +
          '<div class="bd-li-acts"><button type="button" class="btn small ghost" data-bdx="preview-day" data-k="' + e(g.days[0]) + '">Preview</button></div></li>';
      }).join('') + '</ul>' : '<p class="hint">No two of your special days fall on the same date in the next 12 months. When they do, you can choose here what is shown.</p>');
  };
  const skyOn = (look, fall) => (fall || TH(look || 'balloons').fall) === 'drones';
  /* 1.26.17.22: the weather look is gone, and with it the two weather days it came with; any other day that used it takes the quantum computer */
  B.reconcile = () => {
    const d = D(), b = d && d.birthdays; if (!b || !Array.isArray(b.list)) return false; let ch = false;
    const keep = b.list.filter(x => !(x && x.theme === 'weather' && /^(IMD Foundation Day|World Meteorological Day)$/.test(x.name))); if (keep.length !== b.list.length) { b.list = keep; ch = true; }
    b.list.forEach(x => { if (x && (x.theme === 'weather' || x.fall === 'weather')) { if (x.theme === 'weather') x.theme = 'quantum'; if (x.fall === 'weather') x.fall = ''; x.updatedAt = Date.now(); ch = true; } });
    return ch;
  };
  // the looks: the older ones as before, the others in their groups
  const lookOpts = cur => { const G = B.GROUPS, g = id => G.some(z => z[1].includes(id)), o1 = t => opt(t.id, t.label, cur === t.id); return '<optgroup label="Festivals, birthdays & other days">' + B.THEMES.filter(t => !g(t.id)).map(o1).join('') + '</optgroup>' + G.map(z => '<optgroup label="' + e(z[0]) + '">' + z[1].map(id => o1(TH(id))).join('') + '</optgroup>').join(''); };
  // the shows to look at now, each with one press; nothing is saved
  const showsHtml = () => '<h3 class="set-h">Watch the shows</h3><p class="hint">Press one to see it now (Esc or ✕ Stop ends it). To use it on a day, choose it as that day\'s <b>Look</b> below. Each is fetched only when it plays, so the diary opens as fast as before.</p>' +
    '<div class="bd-presets">' + B.GROUPS.map(z => '<details class="bd-pgrp"' + (z === B.GROUPS[0] ? ' open' : '') + '><summary>' + e(z[0]) + ' <span class="hint">(' + z[1].length + ')</span></summary><div class="bd-shows">' + z[1].map(id => { const t = TH(id); return '<button type="button" data-bdx="show" data-id="' + id + '" title="' + e(t.label.replace(/^\S+\s/, '')) + '"><span class="bd-sh-i" aria-hidden="true">' + (ED.celebrate.icon ? ED.celebrate.icon(id) || e(t.emo) : e(t.emo)) + '</span>' + e(t.label.replace(/^\S+\s/, '').split(' — ')[0]) + '</button>'; }).join('') + '</div></details>').join('') + '</div>';
  B.settingsHtml = () => {
    const o = OPT(), list = RD().list.slice().sort((a, b) => (B.next(a) || '9').localeCompare(B.next(b) || '9'));
    const x = draft || (editId ? RD().list.find(p => p.id === editId) || {} : {});
    const kd = kindOf(x), r = ruleOf(x);
    const noYear = x.date ? !/^\d{4}-/.test(x.date) : false;
    const dVal = x.date ? (noYear ? '2000' + x.date.slice(1) : x.date) : '';
    const dob = D().dreams && D().dreams.dob, hasSelf = RD().list.some(p => p.rel === 'Self' && kindOf(p) === 'birthday');
    const months = P() ? P().MONTHS : ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartik', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
    const ti = +x.tithi || 1, pk = ti > 15 ? 1 : 0, tn = (ti - 1) % 15 + 1;
    return '<h3 class="set-h">Decorate the diary on special days</h3>' +
      '<div class="bd-opts">' + sw('on', o.on, 'Decorate the diary on the special days below') +
      '<div class="set-row bd-where"><span>Where</span><label><input type="radio" name="bd-where" value="daily"' + (o.where !== 'all' ? ' checked' : '') + '> Daily page (the day shown)</label><label><input type="radio" name="bd-where" value="all"' + (o.where === 'all' ? ' checked' : '') + '> Every page on the day</label></div>' +
      sw('banner', o.banner, 'Banner with the name, age or greeting') + sw('garland', o.garland, 'Garland across the top of the pages') + sw('sides', o.sides, 'Decorations at the sides') +
      sw('confetti', o.confetti, 'Confetti, snow, petals or colours when the page opens (once a day)') + sw('motion', o.motion, 'Gentle movement (floating, twinkling lights, flickering candles)') + sw('loop', o.loop, 'Keep celebrating — again and again while the page is open (also the 🔁 button on the banner)') + '</div>' +
      clashHtml() + showsHtml() +
      '<h3 class="set-h">Festivals and special days — add with one click</h3>' +
      '<div class="bd-presets">' + B.PRESETS.map(([grp, items], gi) => '<details class="bd-pgrp"><summary>' + e(grp) + ' <span class="hint">(' + (items.every(daily) ? 'press one on the day it happens' : items.filter(it => added(it, RD().list)).length + ' of ' + items.length + ' added') + ')</span></summary><div class="bd-pchips">' +
        items.map((it, ii) => '<button type="button" class="chip bd-pchip' + (added(it, RD().list) ? ' on' : '') + '" data-bdx="preset" data-g="' + gi + '" data-i="' + ii + '"' + (added(it, RD().list) ? ' disabled' : '') + '>' + e(TH(it[4]).emo + ' ' + it[0]) + '</button>').join('') +
        (items.every(daily) ? '' : '<button type="button" class="btn small ghost" data-bdx="preset-all" data-g="' + gi + '">Add all of these</button>') + '</div></details>').join('') + '</div>' +
      '<h3 class="set-h">Your special days</h3>' +
      (list.length ? '<ul class="bd-list">' + list.map(p => '<li style="--bd:' + e(colorOf(p)) + '"><span class="bd-dot">' + e(TH(lookOf(p)).emo) + '</span><div><b>' + e(p.name) + '</b> <span class="hint">' + e((B.KINDS.find(z => z[0] === kindOf(p)) || [0, ''])[1].replace(/^\S+\s/, '')) + (p.rel ? ' · ' + e(p.rel) : '') + '</span>' +
        '<div class="hint">' + e(whenText(p)) + ' · ' + nextLine(p) + '</div></div>' +
        '<div class="bd-li-acts"><button type="button" class="btn small ghost" data-bdx="preview" data-id="' + e(p.id) + '">Preview</button><button type="button" class="btn small ghost" data-bdx="edit" data-id="' + e(p.id) + '">Edit</button><button type="button" class="icon-btn" data-bdx="del" data-id="' + e(p.id) + '" aria-label="Delete ' + e(p.name) + '">' + ED.icon('trash') + '</button></div></li>').join('') + '</ul>'
        : '<p class="hint">Nothing yet. Add birthdays and anniversaries below, or festivals above.</p>') +
      (dob && !hasSelf ? '<p><button type="button" class="btn small ghost" data-bdx="self">Add my own birthday (' + e(U.fmtShort(dob)) + ', from Dreams)</button></p>' : '') +
      '<h3 class="set-h" id="bd-form-h">' + (editId ? 'Change ' + e(x.name || '') : 'Add a special day') + '</h3>' +
      '<div class="bd-form" data-rule="' + e(r) + '" data-kind="' + e(kd) + '" data-sky="' + (skyOn(lookOf(x), x.fall) ? 1 : 0) + '">' +
      '<label>What<select class="field" id="bd-kind">' + B.KINDS.map(k => opt(k[0], k[1], kd === k[0])).join('') + '</select></label>' +
      '<label>Name<input class="field" id="bd-name" value="' + e(x.name || '') + '" placeholder="e.g. Neha, Diwali, Our wedding"></label>' +
      '<label class="bd-only-person">Relation<select class="field" id="bd-rel"><option value=""></option>' + RELS.map(rl => opt(rl, rl, (x.rel || '') === rl)).join('') + '</select></label>' +
      '<label>Date is<select class="field" id="bd-rule">' + B.RULES.map(k => opt(k[0], k[1], r === k[0])).join('') + '</select></label>' +
      '<label class="bd-r bd-r-yearly bd-r-once">Date' + '<input class="field" type="date" id="bd-date" value="' + e(dVal) + '"></label>' +
      '<label class="bd-chk bd-r bd-r-yearly"><input type="checkbox" id="bd-noyear"' + (noYear ? ' checked' : '') + '> Year not known (no age / years shown)</label>' +
      '<label class="bd-r bd-r-hindu">Festival in the Panchang<select class="field" id="bd-fest">' + B.HINDU.map(f => opt(f, f, x.fest === f)).join('') + '</select></label>' +
      '<div class="bd-r bd-r-tithi bd-tithi"><label>Month (amanta)<select class="field" id="bd-am">' + months.map((m, i) => opt(i, m, +x.am === i)).join('') + '</select></label>' +
      '<label>Paksha<select class="field" id="bd-pk">' + PAK.map((p, i) => opt(i, p, pk === i)).join('') + '</select></label>' +
      '<label>Tithi<select class="field" id="bd-tn">' + Array.from({ length: 15 }, (_, i) => opt(i + 1, (i + 1) + (i === 14 ? ' (Purnima / Amavasya)' : ''), tn === i + 1)).join('') + '</select></label></div>' +
      '<label class="bd-r bd-r-easter">Days from Easter Sunday<select class="field" id="bd-off">' + [[-2, 'Good Friday (−2)'], [-7, 'Palm Sunday (−7)'], [0, 'Easter Sunday'], [1, 'Easter Monday (+1)'], [39, 'Ascension (+39)'], [49, 'Pentecost (+49)']].map(v => opt(v[0], v[1], (+x.off || 0) === v[0])).join('') + '</select></label>' +
      '<label>Look<select class="field" id="bd-theme">' + lookOpts(lookOf(x) || 'balloons') + '</select></label>' +
      '<label>What falls when you celebrate<select class="field" id="bd-fall">' + opt('', 'As the look (' + ((B.FALLS.find(f => f[0] === TH(lookOf(x)).fall) || [0, ''])[1]) + ')', !x.fall || !!forcesOf(x)) + B.FALLS.map(f => opt(f[0], f[1], !forcesOf(x) && FALLID(x.fall) === f[0])).join('') + '</select></label>' +
      '<div class="bd-wide bd-try"><button type="button" class="btn small ghost" data-bdx="try">▶ Watch this show now</button></div>' +
      '<div class="bd-wide bd-sky"><label for="bd-write">Words the drones write in the sky (empty: the day\'s own greeting)</label><div class="bd-skyrow"><input class="field" id="bd-write" maxlength="70" value="' + e(x.write || '') + '" placeholder="e.g. Happy Birthday Amul"><button type="button" class="btn small" data-bdx="sky">▶ Try it</button></div><span class="hint">Any language. The lines break by themselves; type / where you want a new line. Best up to about 30 letters.</span></div>' +
      '<div class="bd-colors"><span>Colour</span><button type="button" class="bd-col bd-col-auto' + (!x.color ? ' on' : '') + '" data-col="" title="The look\'s own colour" aria-label="The look\'s own colour">A</button>' + B.COLORS.map(cl => '<button type="button" class="bd-col' + (x.color === cl[0] ? ' on' : '') + '" data-col="' + cl[0] + '" style="background:' + cl[0] + '" aria-label="' + cl[1] + '" title="' + cl[1] + '"></button>').join('') +
      '<input type="color" id="bd-color" value="' + e(x.color || TH(lookOf(x)).color) + '" aria-label="Any colour"><input type="hidden" id="bd-colv" value="' + e(x.color || '') + '"></div>' +
      '<label class="bd-wide">Banner heading (optional — leave empty for “' + e(B.heading({ name: x.name || 'Name', kind: kd })) + '”)<input class="field" id="bd-title" maxlength="90" value="' + e(x.title || '') + '" placeholder="e.g. शुभ दीपावली! · Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh · Merry Christmas!"></label>' +
      '<label class="bd-wide">Message on the banner (optional)<input class="field" id="bd-msg" maxlength="160" value="' + e(x.msg || '') + '" placeholder="e.g. Many happy returns of the day!"></label>' +
      '<div class="bd-wide"><button type="button" class="btn primary small" data-bdx="save">' + (editId ? 'Save changes' : 'Add') + '</button>' + (editId || draft ? ' <button type="button" class="btn small ghost" data-bdx="cancel">Cancel</button>' : '') + '</div></div>' +
      '<p class="hint">Hindu festivals and tithis follow the diary\'s own Panchang (for your city in Settings → Weather); your local almanac may differ by a day when a tithi changes near sunrise. Eid and other moon-sighted days: choose “Only once” and type this year\'s date. <b>Preview</b> shows a day\'s decorations now. Everything syncs to your other devices.</p>';
  };
  /* the good days between the big ones (value 'today'): they can come again, so one is “added” only for today */
  const daily = it => it[3] === 'today', added = (it, list) => list.some(p => String(p.name).toLowerCase() === it[0].toLowerCase() && (!daily(it) || p.date === U.today()));
  const presetRec = it => {
    const [name, kind, rule, val, theme, title] = it, rec = { name, kind, rule, theme, color: '', msg: '', title: title || '' };
    if (rule === 'yearly') rec.date = '--' + val; else if (rule === 'hindu') rec.fest = val; else if (rule === 'tithi') { rec.am = val[0]; rec.tithi = val[1]; } else if (rule === 'easter') rec.off = val; else rec.date = daily(it) ? U.today() : '';
    return rec;
  };
  B.bindSettings = body => {
    if (body.dataset.bdBound) return; body.dataset.bdBound = '1';      // the settings body stays while tabs change: listen once (delegated)
    const redo = () => { if (ED.settings && ED.settings.refresh) ED.settings.refresh(); ED.app.render(); };
    const q = s => body.querySelector(s);
    body.addEventListener('change', ev => {
      const t = ev.target;
      if (t.dataset && t.dataset.bdo) { const b = BD(); b.opt = Object.assign({}, OPT(), { [t.dataset.bdo]: t.checked, updatedAt: Date.now() }); ED.store.commit(); ED.app.render(); }
      if (t.dataset && t.dataset.bdlead) { const b = BD(), o = OPT(); b.opt = Object.assign({}, o, { lead: Object.assign({}, o.lead, { [t.dataset.bdlead]: t.value }), updatedAt: Date.now() }); ED.store.commit(); redo(); const f = q('[data-bdlead="' + t.dataset.bdlead + '"]'); if (f) f.focus(); }
      if (t.dataset && t.dataset.bdhow) {                                  // the special day shown in the list is kept with it
        const b = BD(), o = OPT(), key = t.dataset.bdhow, l = q('[data-bdlead="' + key + '"]');
        b.opt = Object.assign({}, o, { lead: Object.assign({}, o.lead, l ? { [key]: l.value } : {}), leadHow: Object.assign({}, o.leadHow, { [key]: t.value }), updatedAt: Date.now() }); turn = null; ED.store.commit(); redo(); const f = q('[data-bdhow="' + key + '"]'); if (f) f.focus();
      }
      if (t.name === 'bd-where') { const b = BD(); b.opt = Object.assign({}, OPT(), { where: t.value, updatedAt: Date.now() }); ED.store.commit(); ED.app.render(); }
      if (t.id === 'bd-theme' || t.id === 'bd-fall') q('.bd-form').dataset.sky = skyOn(q('#bd-theme').value, q('#bd-fall').value) ? 1 : 0;
      if (t.id === 'bd-rule') q('.bd-form').dataset.rule = t.value;
      if (t.id === 'bd-kind') {
        q('.bd-form').dataset.kind = t.value;
        const th = q('#bd-theme'), map = { birthday: 'balloons', anniversary: 'anniv', festival: 'party', religious: 'diyas', national: 'tricolour', other: 'party' };
        if (th && !editId) th.value = map[t.value] || 'party';
        if (t.value !== 'birthday' && t.value !== 'anniversary') { const rl = q('#bd-rel'); if (rl) rl.value = ''; }
      }
      if (t.id === 'bd-theme') { const f = q('#bd-fall'); if (f && f.options[0]) f.options[0].textContent = 'As the look (' + ((B.FALLS.find(z => z[0] === TH(t.value).fall) || [0, ''])[1]) + ')'; }
      if (t.id === 'bd-color') { U.$$('.bd-col', body).forEach(x => x.classList.remove('on')); q('#bd-colv').value = t.value; }
    });
    body.addEventListener('click', ev => {
      const col = ev.target.closest('.bd-col');
      if (col) { U.$$('.bd-col', body).forEach(x => x.classList.toggle('on', x === col)); q('#bd-colv').value = col.dataset.col; if (col.dataset.col) q('#bd-color').value = col.dataset.col; return; }
      const b = ev.target.closest('[data-bdx]'); if (!b) return;
      const k = b.dataset.bdx, id = b.dataset.id;
      if (k === 'edit') { editId = id; draft = null; redo(); const f = q('#bd-form-h'); if (f) f.scrollIntoView({ block: 'start' }); }
      if (k === 'sky') {                                                // see the words now; nothing is saved
        const v = s => (q(s) || {}).value || '', y = { name: v('#bd-name').trim() || 'Name', kind: v('#bd-kind'), title: v('#bd-title').trim(), theme: v('#bd-theme'), fest: v('#bd-rule') === 'hindu' ? v('#bd-fest') : '', write: v('#bd-write').trim() };
        ED.celebrate.start('drones', { color: v('#bd-colv') || TH(y.theme).color, text: B.skyText(y), sign: B.skySign(y), theme: 'drones' }).then(ok => { if (!ok) ED.ui.toast('The show could not start — try again when the diary has loaded fully', { kind: 'err' }); });
      }
      if (k === 'show' || k === 'try') {                                 // a show now; nothing is saved
        const v = s => (q(s) || {}).value || '', th = TH(k === 'show' ? id : v('#bd-theme')), y = { name: k === 'try' ? v('#bd-name').trim() : '', kind: k === 'try' ? v('#bd-kind') : 'other', title: k === 'try' ? v('#bd-title').trim() : '', theme: th.id, fest: '', write: k === 'try' ? v('#bd-write').trim() : '' };
        ED.celebrate.start(FALLID((k === 'try' && v('#bd-fall')) || th.fall), { color: (k === 'try' && v('#bd-colv')) || th.color, theme: th.id, name: y.name, msg: k === 'try' ? v('#bd-msg').trim() : '', text: y.name || y.write ? B.skyText(y) : 'Jai Hind / जय हिन्द', sign: y.name ? B.skySign(y) : 'flag' }).then(ok => { if (!ok) ED.ui.toast('The show could not be fetched — connect to the internet once, then try again', { kind: 'err' }); });
      }
      if (k === 'cancel') { editId = null; draft = null; redo(); }
      if (k === 'preview') { endPreview(); B.preview = id; B.previewAt = Date.now(); nextCache.clear(); if (ED.settings.api) ED.settings.api.close(); if (ED.go && ED.go.tab) ED.go.tab('daily'); else ED.app.render(); }
      if (k === 'preview-day') {                                         // that very date, as it will be; “End preview” comes back to the date before
        const back = B.previewOn && previewBack ? previewBack : ED.state.date; endPreview(); turn = null; B.preview = '*'; B.previewOn = b.dataset.k; previewBack = back; B.previewAt = Date.now();
        if (ED.settings.api) ED.settings.api.close(); ED.go.day(b.dataset.k);
      }
      if (k === 'del') {
        const p = RD().list.find(x => x.id === id); if (!p) return;
        ED.store.checkpoint('Delete special day'); BD().list = BD().list.filter(x => x.id !== id); if (editId === id) editId = null;
        ED.store.commit(); redo(); ED.ui.undoToast(p.name + ' deleted');
      }
      if (k === 'preset' || k === 'preset-all') {
        const grp = B.PRESETS[+b.dataset.g]; if (!grp) return;
        const items = k === 'preset' ? [grp[1][+b.dataset.i]] : grp[1];
        const add = items.filter(it => it && !added(it, RD().list));
        const ask = it => it[2] === 'once' || (it[2] === 'yearly' && !it[3]), needDate = add.filter(ask);
        if (k === 'preset' && needDate.length) { editId = null; draft = presetRec(add[0]); redo(); ED.ui.toast(daily(add[0]) ? add[0][0] + ' — today\'s date is filled in; press Add' : 'Type this year\'s date for ' + add[0][0] + ', then Add'); const f = q('#bd-date'); if (f) f.focus(); return; }
        const fixed = add.filter(it => !ask(it));
        if (!fixed.length) { ED.ui.toast(needDate.length ? 'These need a date each year — add them one by one' : 'All of these are already added'); return; }
        ED.store.checkpoint('Add festivals');
        fixed.forEach(it => BD().list.push(Object.assign({ id: U.uid('bd'), updatedAt: Date.now() }, presetRec(it))));
        ED.store.commit(); nextCache.clear(); redo();
        ED.ui.undoToast(fixed.length === 1 ? fixed[0][0] + ' added' : U.plural(fixed.length, 'festival') + ' added' + (needDate.length ? ' (add ' + needDate.map(x => x[0]).join(', ') + ' with this year\'s date)' : ''));
      }
      if (k === 'self') {
        const dob = D().dreams && D().dreams.dob; if (!U.isKey(dob)) return;
        BD().list.push({ id: U.uid('bd'), name: (D().settings && D().settings.ownerName) || 'Me', kind: 'birthday', rule: 'yearly', rel: 'Self', date: dob, theme: 'balloons', color: '', msg: '', updatedAt: Date.now() });
        ED.store.commit(); redo();
      }
      if (k === 'save') {
        const v = s => (q(s) || {}).value || '';
        const name = v('#bd-name').trim(), kind = v('#bd-kind') || 'birthday', rule = v('#bd-rule') || 'yearly';
        if (!name) { ED.ui.toast('Type the name first', { kind: 'err' }); return; }
        const rec = { name: name.slice(0, 60), kind, rule, rel: (kind === 'birthday' || kind === 'anniversary') ? v('#bd-rel') : '', theme: v('#bd-theme') || 'balloons',
          color: /^#[0-9a-f]{6}$/i.test(v('#bd-colv')) ? v('#bd-colv') : '', fall: v('#bd-fall'), title: v('#bd-title').trim().slice(0, 90), msg: v('#bd-msg').trim().slice(0, 160), write: skyOn(v('#bd-theme'), v('#bd-fall')) ? v('#bd-write').trim().slice(0, 70) : '', updatedAt: Date.now(),
          date: '', fest: '', am: null, tithi: null, off: null };
        if (rule === 'yearly' || rule === 'once') {
          const d = v('#bd-date'), noYear = rule === 'yearly' && q('#bd-noyear').checked;
          if (!U.isKey(d)) { ED.ui.toast('Choose the date', { kind: 'err' }); return; }
          if (rule === 'yearly' && !noYear && kind === 'birthday' && d > U.today()) { ED.ui.toast('That date of birth is in the future', { kind: 'err' }); return; }
          rec.date = noYear ? '--' + d.slice(5) : d;
        }
        if (rule === 'hindu') rec.fest = v('#bd-fest');
        if (rule === 'tithi') { rec.am = +v('#bd-am') || 0; rec.tithi = (+v('#bd-tn') || 1) + (+v('#bd-pk') ? 15 : 0); }
        if (rule === 'easter') rec.off = +v('#bd-off') || 0;
        const list = BD().list, cur = editId && list.find(x => x.id === editId);
        if (cur) Object.assign(cur, rec); else list.push(Object.assign({ id: U.uid('bd') }, rec));
        editId = null; draft = null; nextCache.clear(); ED.store.commit(); redo();
        ED.ui.toast((cur ? 'Saved — ' : 'Added — ') + name);
      }
    });
  };
})();
