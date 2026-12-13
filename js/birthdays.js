/* E-Diary — 1.26.15: special days — birthdays, anniversaries, festivals (Hindu, Sikh, Christian, Islamic, Jain, Buddhist),
   national days and your own events — with a decorated diary on the day.
   Settings → Special days: add each day with its kind, how its date is found and a look:
     · same date every year (birthday, anniversary, Christmas, Republic Day…; the year may be left out),
     · only once (a date you type — e.g. Eid, whose date follows the moon sighting),
     · a Hindu festival found by the diary's own Panchang (Diwali, Holi, Navratri, Guru Nanak Jayanti, Lohri, Baisakhi…),
     · a tithi every year (month, paksha, tithi — e.g. Guru Gobind Singh Jayanti, Mahavir Jayanti, a family puja),
     · Easter-based (Good Friday, Easter Sunday).
   Ready-made festivals can be added one by one or as a set. On the day the Daily page (or every page) carries a banner,
   a garland, side decorations, falling confetti / snow / petals / colours and gentle movement, as chosen.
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
     garland: bunting | marigold | stars | lights | tricolour | hearts | leaves
     side: balloons | cake | flowers | diyas | stars | glyphs (with g: [...] emoji / letters)
     fall: confetti | snow | petals | colours | stars */
  B.THEMES = [
    { id: 'balloons', label: '🎈 Balloons & bunting', emo: '🎈', garland: 'bunting', side: 'balloons', fall: 'confetti', color: '#e8538f' },
    { id: 'cake', label: '🎂 Cake & candles', emo: '🎂', garland: 'bunting', side: 'cake', fall: 'confetti', color: '#3b82f6' },
    { id: 'flowers', label: '🌼 Flowers & marigold', emo: '🌼', garland: 'marigold', side: 'flowers', fall: 'petals', color: '#f97316' },
    { id: 'stars', label: '✨ Stars & sparkle', emo: '✨', garland: 'stars', side: 'stars', fall: 'stars', color: '#8b5cf6' },
    { id: 'anniv', label: '💞 Hearts & roses (anniversary)', emo: '💞', garland: 'hearts', side: 'glyphs', g: ['🌹', '❤️', '💍', '🥂', '💐'], fall: 'roses', color: '#e11d48' },
    { id: 'diyas', label: '🪔 Diyas & rangoli', emo: '🪔', garland: 'marigold', side: 'diyas', fall: 'diyas', color: '#f59e0b' },
    { id: 'diwali', label: '🪔 Diwali — lights, diyas, fireworks', emo: '🪔', garland: 'lights', side: 'diyas', fall: 'fireworks', color: '#f59e0b' },
    { id: 'holi', label: '🎨 Holi — colours', emo: '🎨', garland: 'bunting', side: 'glyphs', g: ['🎨', '💦', '🌸', '🥳', '🫧'], fall: 'colours', color: '#ec4899' },
    { id: 'navratri', label: '🔱 Navratri / Durga Puja', emo: '🔱', garland: 'marigold', side: 'mata', g: ['🪔', '🔱', '🌺', '🥁', '🌼'], fall: 'mata', color: '#dc2626' },
    { id: 'dussehra', label: '🏹 Dussehra', emo: '🏹', garland: 'marigold', side: 'glyphs', g: ['🏹', '🔥', '🌼', '🪔', '🎆'], fall: 'fireworks', color: '#ea580c' },
    { id: 'krishna', label: '🦚 Janmashtami — Krishna', emo: '🦚', garland: 'marigold', side: 'glyphs', g: ['🦚', '🪈', '🧈', '🌸', '🪔'], fall: 'rain', color: '#2563eb' },
    { id: 'ganesh', label: '🌺 Ganesh Chaturthi', emo: '🌺', garland: 'marigold', side: 'glyphs', g: ['ॐ', '🌺', '🪔', '🍬', '🔔'], fall: 'ganesh', color: '#f97316' },
    { id: 'shiva', label: '🔱 Shivaratri — Shiva', emo: '🔱', garland: 'leaves', side: 'glyphs', g: ['🔱', 'ॐ', '🌙', '🪔', '🌿'], fall: 'belpatra', color: '#3b82f6' },
    { id: 'ram', label: '🏹 Ram Navami / Hanuman Jayanti', emo: '🚩', garland: 'marigold', side: 'glyphs', g: ['🚩', '🏹', 'ॐ', '🪔', '🌼'], fall: 'ramleaf', color: '#f97316' },
    { id: 'rakhi', label: '🧵 Raksha Bandhan / Bhai Dooj', emo: '🧵', garland: 'bunting', side: 'glyphs', g: ['🧵', '🎁', '🍬', '🪔', '💛'], fall: 'rakhi', color: '#e11d48' },
    { id: 'teej', label: '🌙 Karva Chauth / Teej', emo: '🌙', garland: 'lights', side: 'glyphs', g: ['🌙', '🪔', '💍', '🌺', '✨'], fall: 'diyas', color: '#be123c' },
    { id: 'basant', label: '🪁 Basant Panchami — Maa Saraswati, kites & books', emo: '🪁', garland: 'marigold', side: 'glyphs', g: ['🪁', '📚', '🪷', '🌼', '🪁'], fall: 'basant', color: '#eab308' },
    { id: 'chhath', label: '🌅 Chhath / Sankranti — sun', emo: '🌅', garland: 'marigold', side: 'glyphs', g: ['🌅', '☀️', '🪔', '🌾', '🌼'], fall: 'sun', color: '#f59e0b' },
    { id: 'lohri', label: '🔥 Lohri / Baisakhi / harvest', emo: '🔥', garland: 'bunting', side: 'glyphs', g: ['🔥', '🌾', '🪁', '🥁', '🍿'], fall: 'lohri', color: '#ea580c' },
    { id: 'gurpurab', label: 'ੴ Gurpurab — Sikh festivals', emo: 'ੴ', garland: 'marigold', side: 'glyphs', g: ['ੴ', '🪔', '🌼', '🙏', '✨'], fall: 'flowers', color: '#f97316' },
    { id: 'christmas', label: '🎄 Christmas', emo: '🎄', garland: 'lights', side: 'glyphs', g: ['🎄', '⭐', '🎁', '🔔', '⛄'], fall: 'snow', color: '#16a34a' },
    { id: 'easter', label: '🐣 Easter / Good Friday', emo: '✝️', garland: 'bunting', side: 'glyphs', g: ['✝️', '🐣', '🌷', '🥚', '🕊️'], fall: 'flowers', color: '#a855f7' },
    { id: 'eid', label: '🌙 Eid — moon & lanterns', emo: '🌙', garland: 'lights', side: 'glyphs', g: ['🌙', '⭐', '🏮', '🕌', '✨'], fall: 'stars', color: '#0d9488' },
    { id: 'buddha', label: '🪷 Buddha / Mahavir Jayanti — lotus', emo: '🪷', garland: 'leaves', side: 'glyphs', g: ['🪷', '☸️', '🪔', '🕊️', '🌸'], fall: 'lotus', color: '#d97706' },
    { id: 'newyear', label: '🎆 New Year — fireworks', emo: '🎆', garland: 'stars', side: 'glyphs', g: ['🎆', '🎇', '🥂', '🎉', '✨'], fall: 'heavysnow', color: '#6366f1' },
    { id: 'tricolour', label: '🇮🇳 National days — tricolour', emo: '🕊️', garland: 'tricolour', side: 'flag', fall: 'tricolour', color: '#f97316' },
    { id: 'shradh', label: '🙏 Shraddh / Pitru Paksha — remembrance', emo: '🙏', garland: 'leaves', side: 'diyas', fall: 'shradh', color: '#78716c' },
    { id: 'lakshmi', label: '🪙 Dhanteras / Lakshmi — coins & lotus', emo: '🪷', garland: 'lights', side: 'diyas', fall: 'coins', color: '#d4a017' },
    { id: 'tulsi', label: '🌿 Tulsi Vivah / Ekadashi — tulsi', emo: '🌿', garland: 'leaves', side: 'glyphs', g: ['🌿', '🪔', '🪷', '🌼', '🙏'], fall: 'tulsi', color: '#15803d' },
    { id: 'ganga', label: '🌊 Ganga / Kartik Purnima / Dev Deepawali', emo: '🌊', garland: 'lights', side: 'diyas', fall: 'ganga', color: '#0284c7' },
    { id: 'purnima', label: '🌕 Purnima — full moon', emo: '🌕', garland: 'stars', side: 'glyphs', g: ['🌕', '⭐', '🪔', '🥛', '✨'], fall: 'moon', color: '#6366f1' },
    { id: 'karva', label: '🌙 Karva Chauth — moon & sindoor', emo: '🌙', garland: 'lights', side: 'glyphs', g: ['🌙', '🪔', '💍', '🌺', '✨'], fall: 'sindoor', color: '#be123c' },
    { id: 'harvest', label: '🌾 Baisakhi / Pongal / Bihu — harvest', emo: '🌾', garland: 'bunting', side: 'glyphs', g: ['🌾', '🥁', '🪁', '☀️', '🌼'], fall: 'harvest', color: '#ca8a04' },
    { id: 'onam', label: '🌼 Onam — pookalam', emo: '🌼', garland: 'marigold', side: 'glyphs', g: ['🌼', '🛶', '🍌', '🪔', '🏵️'], fall: 'onam', color: '#ca8a04' },
    { id: 'puja', label: '🏺 Puja — kalash, akshat & shubh-labh', emo: '🏺', garland: 'marigold', side: 'diyas', fall: 'kalash', color: '#ea580c' },
    { id: 'party', label: '🎉 Celebration — any event', emo: '🎉', garland: 'bunting', side: 'glyphs', g: ['🎉', '🎊', '🥳', '🎁', '🎈'], fall: 'confetti', color: '#8b5cf6' },
  ];
  const TH = id => B.THEMES.find(t => t.id === id) || B.THEMES[0];
  // what falls when you celebrate (each look has its own; Settings can choose another for any day)
  B.FALLS = [['confetti', '🎊 Confetti'], ['fireworks', '🎆 Fireworks / firecrackers'], ['colours', '🎨 Holi colours (gulal)'], ['belpatra', '🌿 Bel patra and bhasma (Shiva)'],
    ['ramleaf', '🍃 Sacred leaves with “राम”'], ['mata', '🌺 Mata: flowers, leaves with symbols, diya'], ['rain', '⛈️ Rain with lightning'], ['ganesh', '🌺 Hibiscus, durva and modak (Ganesh)'],
    ['flowers', '🌸 Flowers'], ['petals', '🌼 Marigold petals'], ['roses', '🌹 Rose petals & hearts'], ['lotus', '🪷 Lotus petals'], ['diyas', '🪔 Floating lit diyas'],
    ['kalash', '🏺 Kalash, mango leaves with शुभ-लाभ and akshat'], ['basant', '🪁 Basant: flying kites, Saraswati\'s flowers and books'], ['kites', '🪁 Flying kites'], ['snow', '❄️ Snow'], ['heavysnow', '🌨️ Heavy snowfall'], ['stars', '⭐ Stars'], ['hearts', '❤️ Hearts'],
    ['balloons', '🎈 Balloons rising'], ['tricolour', '🇮🇳 Tricolour confetti'],
    ['shradh', '🙏 Shraddh: kusha, til, tulsi and water for tarpan'], ['tulsi', '🌿 Tulsi leaves and manjari'], ['peacock', '🦚 Peacock feathers, flute and makhan (Krishna)'],
    ['modak', '🍡 Modaks and durva (Ganesh)'], ['coins', '🪙 Gold coins and lotus (Lakshmi, Dhanteras)'], ['akshat', '🍚 Akshat, kumkum and haldi'], ['sindoor', '🔴 Sindoor and red flowers (Teej, Karva Chauth)'],
    ['moon', '🌕 Moonlight and stars (Purnima, Karva Chauth, Eid)'], ['sun', '☀️ Sun and arghya water (Chhath, Sankranti)'], ['lohri', '🔥 Bonfire sparks, rewri, peanuts and popcorn (Lohri)'],
    ['harvest', '🌾 Wheat and sugarcane (Baisakhi, Pongal)'], ['ganga', '🌊 Ganga: water and floating diyas'], ['lanterns', '🏮 Sky lanterns rising'], ['sweets', '🍬 Sweets: ladoo, jalebi'],
    ['rakhi', '🧵 Rakhis and sweets'], ['onam', '🌼 Pookalam flower petals (Onam)'], ['rangoli', '🎨 Rangoli colours'], ['gold', '✨ Golden glitter'], ['gifts', '🎁 Gifts'],
    ['butterflies', '🦋 Butterflies'], ['bubbles', '🫧 Bubbles'], ['leaves', '🍂 Autumn leaves'], ['doves', '🕊️ Doves (peace)'], ['music', '🎵 Music notes and dhol']];
  const FALLID = f => f === 'om' ? 'kalash' : f;                       // the old “Om and swastik” choice (1.26.17.2: ॐ never falls)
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

  /* ---------------- the decorations (drawn, no pictures to download) ---------------- */
  const shade = (hex, f) => { const n = parseInt(String(hex).replace('#', ''), 16); if (isNaN(n)) return hex; const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  const pal = c => [c, shade(c, 0.45), '#f5c542', shade(c, -0.25), '#ffffff'];
  const W = 600, N = 15, yAt = x => { const t = x / W; return (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 52 + t * t * 6; };
  const garland = (kind, c) => {
    const p = pal(c);
    const wire = '<path d="M0 6 Q' + W / 2 + ' 52 ' + W + ' 6" fill="none" stroke="' + (kind === 'lights' ? '#2f3b2f' : shade(c, -0.35)) + '" stroke-width="1.6"/>';
    let out = '';
    for (let i = 0; i < N; i++) {
      const x = (i + 0.5) * W / N, y = yAt(x), col = p[i % 4], X = x.toFixed(1), Y = y.toFixed(1);
      if (kind === 'marigold') out += '<g transform="translate(' + X + ' ' + Y + ')"><path d="M-7 2 q7 22 14 0" fill="#3f8f3a" opacity=".85"/>' + [0, 1, 2].map(j => '<circle cy="' + (8 + j * 9) + '" r="' + (6 - j * .6) + '" fill="' + (j % 2 ? '#f59e0b' : '#f97316') + '"/><circle cy="' + (8 + j * 9) + '" r="2" fill="#b45309"/>').join('') + '</g>';
      else if (kind === 'stars') out += '<g transform="translate(' + X + ' ' + (y + 12).toFixed(1) + ') scale(' + (i % 2 ? .55 : .75) + ')"><line y1="-14" y2="-4" stroke="' + shade(c, -0.35) + '"/><path d="M0-10l3 6.5 7 .8-5.2 4.8 1.4 7L0 15.6l-6.2 3.5 1.4-7L-10-2.7l7-.8z" fill="' + (i % 2 ? '#f5c542' : p[0]) + '"/></g>';
      else if (kind === 'lights') { const bc = ['#ef4444', '#f5c542', '#22c55e', '#3b82f6', '#f97316'][i % 5]; out += '<g transform="translate(' + X + ' ' + Y + ')"><rect x="-2.5" y="0" width="5" height="5" fill="#2f3b2f"/><ellipse class="bd-twinkle" style="animation-delay:' + (i % 5) * .25 + 's" cy="11" rx="4.5" ry="7" fill="' + bc + '"/><circle cy="11" r="9" fill="' + bc + '" opacity=".18"/></g>'; }
      else if (kind === 'hearts') out += '<path transform="translate(' + X + ' ' + (y + 4).toFixed(1) + ') scale(' + (i % 2 ? .8 : 1) + ')" d="M0 16 C-14 6 -12 -4 -5 -4 C-2 -4 0 -1 0 1 C0 -1 2 -4 5 -4 C12 -4 14 6 0 16z" fill="' + (i % 2 ? '#fda4af' : c) + '"/>';
      else if (kind === 'leaves') out += '<g transform="translate(' + X + ' ' + Y + ')">' + [-30, 0, 30].map(a => '<ellipse rx="4.5" ry="11" cy="11" fill="' + (a ? '#4d7c0f' : '#65a30d') + '" transform="rotate(' + a + ')"/>').join('') + '</g>';
      else { const fc = kind === 'tricolour' ? ['#ff9933', '#ffffff', '#138808'][i % 3] : col; out += '<path d="M' + (x - 14).toFixed(1) + ' ' + yAt(x - 14).toFixed(1) + ' L' + (x + 14).toFixed(1) + ' ' + yAt(x + 14).toFixed(1) + ' L' + X + ' ' + (y + 30).toFixed(1) + 'z" fill="' + fc + '" stroke="rgba(0,0,0,.15)"/>'; }
    }
    return '<svg class="bd-garland" viewBox="0 0 ' + W + ' 70" preserveAspectRatio="none" aria-hidden="true">' + wire + out + '</svg>';
  };
  const balloon = (x, y, col, s, d) => '<g class="bd-float" style="animation-delay:' + d + 's" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 46 q-6 20 4 40 q8 14 -2 30" fill="none" stroke="#777" stroke-width="1"/><ellipse cx="0" cy="20" rx="17" ry="22" fill="' + col + '"/><path d="M-3 41 l3 5 3-5z" fill="' + col + '"/><ellipse cx="-6" cy="11" rx="4" ry="7" fill="#fff" opacity=".35"/></g>';
  const diya = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')"><ellipse cx="0" cy="-14" rx="16" ry="20" fill="#fde68a" opacity=".35" class="bd-twinkle"/><path d="M-18 0 q18 18 36 0z" fill="#b45309"/><path d="M-18 0 h36" stroke="#78350f" stroke-width="2"/><path class="bd-flame" d="M0 -18 q7 9 0 16 q-7 -7 0 -16" fill="#f59e0b"/><path class="bd-flame" d="M0 -12 q3 5 0 9 q-3 -4 0 -9" fill="#fff7ae"/></g>';
  // right: the right-hand side; drawings are mirrored there, but letters and emoji (ॐ, ੴ, 🔱, the flag…) never are — only their places
  const side = (t, c, right, k) => {
    const p = pal(c), kind = t.side; let g, txt = false;
    const X = x => right ? 120 - x : x;
    if (kind === 'balloons') g = balloon(40, 10, p[0], 1.15, 0) + balloon(78, 34, p[2], .95, .8) + balloon(14, 52, p[1], .9, 1.6);
    else if (kind === 'cake') g = balloon(92, 0, p[1], .7, .4) +
      '<g transform="translate(10 70)"><rect x="0" y="40" width="84" height="34" rx="5" fill="' + p[1] + '"/><rect x="8" y="14" width="68" height="30" rx="5" fill="' + p[0] + '"/><path d="M8 22 q8 8 17 0 q8 8 17 0 q8 8 17 0 q8 8 17 0" fill="none" stroke="#fff" stroke-width="3"/><path d="M0 50 q10 9 21 0 q10 9 21 0 q10 9 21 0 q10 9 21 0" fill="none" stroke="#fff" stroke-width="3"/><rect x="-6" y="72" width="96" height="5" rx="2.5" fill="#cbd5e1"/>' +
      [22, 42, 62].map((x, i) => '<rect x="' + (x - 2) + '" y="-2" width="4" height="16" fill="' + (i % 2 ? '#93c5fd' : '#fca5a5') + '"/><path class="bd-flame" d="M' + x + ' -14 q5 7 0 11 q-5 -4 0 -11" fill="#f59e0b"/>').join('') + '</g>';
    else if (kind === 'flowers') g = [[30, 30, 1], [70, 64, .8], [24, 100, .9], [78, 128, .7]].map(([x, y, s], i) => '<g class="bd-float" style="animation-delay:' + i * .5 + 's" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + [0, 60, 120, 180, 240, 300].map(a => '<ellipse rx="7" ry="15" cy="-12" fill="' + (i % 2 ? '#f59e0b' : p[0]) + '" transform="rotate(' + a + ')"/>').join('') + '<circle r="7" fill="#b45309"/></g>').join('');
    else if (kind === 'diyas') g = '<g transform="translate(55 95)"><circle r="44" fill="none" stroke="' + p[0] + '" stroke-width="3" stroke-dasharray="4 7" opacity=".55"/><circle r="36" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="4 7" opacity=".55"/>' +
      [0, 60, 120, 180, 240, 300].map(a => '<ellipse rx="8" ry="20" cy="-20" fill="' + p[1] + '" opacity=".8" transform="rotate(' + a + ')"/>').join('') + '<circle r="9" fill="#f59e0b"/></g>' +
      [[22, 150], [60, 160], [98, 150]].map(([x, y]) => '<g transform="translate(' + x + ' ' + y + ')"><path d="M-16 0 q16 16 32 0z" fill="#b45309"/><path class="bd-flame" d="M0 -16 q6 8 0 14 q-6 -6 0 -14" fill="#f59e0b"/></g>').join('');
    else if (kind === 'flag') { txt = true; g = '<g class="bd-float" transform="translate(' + (right ? 10 : 22) + ' 20)"><rect x="0" y="0" width="4" height="160" rx="2" fill="#78716c"/><rect x="4" y="4" width="84" height="18" fill="#ff9933"/><rect x="4" y="22" width="84" height="18" fill="#fff" stroke="#e5e7eb"/><rect x="4" y="40" width="84" height="18" fill="#138808"/>' +
      '<circle cx="46" cy="31" r="7" fill="none" stroke="#000080" stroke-width="1.4"/>' + Array.from({ length: 12 }, (_, i) => '<line x1="46" y1="31" x2="' + (46 + 7 * Math.cos(i * Math.PI / 6)).toFixed(2) + '" y2="' + (31 + 7 * Math.sin(i * Math.PI / 6)).toFixed(2) + '" stroke="#000080" stroke-width=".7"/>').join('') + '</g>'; }
    else if (kind === 'mata') {             // the day's form of the Devi: her symbol, flowers, and a lit diya
      txt = true; const nd = k ? navDay(k) : 0, sym = nd ? B.NAVDURGA[nd - 1][1] : '🔱';
      g = '<text class="bd-float" x="' + X(44) + '" y="48" text-anchor="middle" style="font-size:40px">' + e(sym) + '</text>' +
        (nd ? '<text x="' + X(44) + '" y="70" text-anchor="middle" style="font-size:10px;font-weight:700" fill="' + p[3] + '">' + e('Maa ' + B.NAVDURGA[nd - 1][0]) + '</text>' : '') +
        '<text class="bd-float" style="animation-delay:.7s;font-size:26px" x="' + X(94) + '" y="96" text-anchor="middle">🌺</text><text class="bd-float" style="animation-delay:1.3s;font-size:22px" x="' + X(22) + '" y="118" text-anchor="middle">🌼</text>' +
        '<text class="bd-float" style="animation-delay:.4s;font-size:24px" x="' + X(88) + '" y="136" text-anchor="middle">🔱</text>' + diya(X(52), 176, 1.15);
    }
    else if (kind === 'glyphs') { txt = true; const gl = t.g || ['🎉']; g = [[34, 40, 40], [86, 82, 30], [30, 124, 34], [84, 160, 26], [44, 178, 20]].map(([x, y, s], i) => '<text class="bd-float" style="animation-delay:' + i * .6 + 's;font-size:' + s + 'px" x="' + X(x) + '" y="' + y + '" text-anchor="middle" fill="' + (i % 2 ? p[3] : c) + '">' + e(gl[i % gl.length]) + '</text>').join(''); }
    else g = [[30, 26, 1.1], [80, 60, .7], [44, 104, .9], [90, 140, .6], [18, 160, .5]].map(([x, y, s], i) => '<path class="bd-twinkle" style="animation-delay:' + i * .4 + 's" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0-18 C2-4 4-2 18 0 C4 2 2 4 0 18 C-2 4-4 2-18 0 C-4-2-2-4 0-18z" fill="' + (i % 2 ? '#f5c542' : p[0]) + '"/>').join('');
    if (right && !txt) g = '<g transform="translate(120 0) scale(-1 1)">' + g + '</g>';   // drawings only
    return '<svg class="bd-side' + (right ? ' r' : '') + '" viewBox="0 0 120 190" aria-hidden="true">' + g + '</svg>';
  };

  /* ---------------- painting the pages ---------------- */
  B.preview = null;                                                    // Settings → Preview: show one special day now
  B.today = viewId => {
    const o = OPT(); if (!B.preview && !o.on) return null;
    const k = viewId === 'daily' && U.isKey(ED.state.date) ? ED.state.date : U.today();
    if (B.preview) { const x = RD().list.find(p => p.id === B.preview); return x ? { k, who: [x], preview: true } : null; }
    if (viewId !== 'daily' && o.where !== 'all') return null;
    const who = B.on(k); return who.length ? { k, who } : null;
  };
  const colorOf = x => /^#[0-9a-f]{6}$/i.test(x.color || '') ? x.color : TH(x.theme).color;
  const bannerHtml = (t, o) => {
    const first = t.who[0], c = colorOf(first), isToday = t.k === U.today();
    const heads = t.who.map(B.heading), msg = t.who.map(x => x.msg).filter(Boolean).join(' · ');
    const wish = heads.join(' ') + ' 🎉' + (msg ? ' ' + msg : '');
    return '<div class="bd-banner" style="--bd:' + e(c) + '" role="note">' +
      '<div class="bd-b-emo" aria-hidden="true">' + e(TH(first.theme).emo) + '</div>' +
      '<div class="bd-b-txt">' + heads.map((h, i) => '<div class="bd-b-h' + (i ? ' more' : '') + '">' + e(h) + '</div>').join('') +
      '<div class="bd-b-sub">' + (t.preview ? 'Preview of the decorations · ' : isToday ? 'Today · ' : e(U.fmtShort(t.k)) + ' · ') + t.who.map(x => (t.who.length > 1 ? e(x.name) + ': ' : '') + e(subLine(x, t.k))).join(' · ') + '</div>' +
      (msg ? '<div class="bd-b-msg">' + e(msg) + '</div>' : '') + '</div>' +
      '<div class="bd-b-acts"><button type="button" class="btn small" data-act="bd-burst">🎉 Celebrate</button>' +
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
    const first = t.who[0], c = colorOf(first), th = TH(first.theme);
    spread.style.setProperty('--bd', c);
    const key = t.k + '|' + t.who.map(x => x.id + x.updatedAt).join(',') + '|' + JSON.stringify(o) + '|' + !!t.preview;
    ['.page-left', '.page-right'].forEach((sel, i) => {
      const pg = spread.querySelector(':scope > ' + sel); if (!pg) return;
      let lay = pg.querySelector(':scope > .pg-bd');
      if (!lay) { lay = document.createElement('div'); lay.className = 'pg-bd'; const wm = pg.querySelector(':scope > .pg-wm'); pg.insertBefore(lay, wm ? wm.nextSibling : pg.firstChild); }
      if (lay.dataset.key === key) return;
      lay.dataset.key = key;
      lay.innerHTML = '<div class="bd-wash"></div>' + (o.garland ? garland(th.garland, c) : '') + (o.sides ? side(th, c, i === 1, t.k) : '');
    });
    if (o.banner || t.preview) {
      const L = document.getElementById('pg-left');
      if (L && !L.querySelector(':scope > .bd-banner')) L.insertAdjacentHTML('afterbegin', bannerHtml(t, o));
    }
    B.loop(!!o.loop);
    if (o.confetti && !o.loop) {                                       // once a day on this device (and once per preview)
      const mark = 'ed-bd-burst', want = t.preview ? 'p:' + first.id + ':' + B.previewAt : t.k + ':' + t.who.map(x => x.id).join(',');
      let seen = ''; try { seen = localStorage.getItem(mark) || ''; } catch (err) { /* ignore */ }
      if (seen !== want) { try { localStorage.setItem(mark, want); } catch (err) { /* ignore */ } setTimeout(() => B.burst(c, fallOf(first), t.k), 350); }
    }
  };
  /* ---------------- celebrate: what falls (or bursts, or rains) for the day ---------------- */
  const LEAF = (fill, txt, tc) => '<svg viewBox="0 0 40 56" width="100%" height="100%"><path d="M20 54 C20 46 20 40 20 34" stroke="#5b4a1f" stroke-width="1.6" fill="none"/><path d="M20 2 C34 10 40 26 30 38 C26 43 22 44 20 46 C18 44 14 43 10 38 C0 26 6 10 20 2z" fill="' + fill + '"/><path d="M20 6 V44" stroke="rgba(0,0,0,.25)" stroke-width="1"/>' +
    (txt ? '<text x="20" y="31" text-anchor="middle" font-size="' + (txt.length > 1 ? 12 : 15) + '" font-weight="700" fill="' + (tc || '#b91c1c') + '" font-family="Nirmala UI,Mangal,Noto Sans Devanagari,sans-serif">' + txt + '</text>' : '') + '</svg>';
  const BEL = '<svg viewBox="0 0 60 56" width="100%" height="100%"><path d="M30 54 V34" stroke="#4d5b1f" stroke-width="2"/>' +
    [[-55, '#4d7c0f'], [0, '#65a30d'], [55, '#4d7c0f']].map(([r, f]) => '<g transform="rotate(' + r + ' 30 34)"><path d="M30 34 C40 26 40 10 30 2 C20 10 20 26 30 34z" fill="' + f + '"/><path d="M30 32 V6" stroke="rgba(0,0,0,.25)"/></g>').join('') + '</svg>';
  const DIYA = '<svg viewBox="0 0 40 40" width="100%" height="100%"><ellipse cx="20" cy="16" rx="10" ry="13" fill="#fde68a" opacity=".45"/><path d="M4 26 q16 16 32 0z" fill="#b45309"/><path class="bd-flame" d="M20 8 q6 8 0 15 q-6 -7 0 -15" fill="#f59e0b"/><path d="M20 13 q2.5 4 0 8 q-2.5 -4 0 -8" fill="#fff7ae"/></svg>';
  const KITE = (c1, c2) => '<svg viewBox="0 0 60 110" width="100%" height="100%"><path d="M30 2 L56 32 L30 70 L4 32z" fill="' + c1 + '"/><path d="M30 2 L30 70 M4 32 L56 32" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/><path d="M30 2 L56 32 L30 32z" fill="' + c2 + '"/>' +
    '<path d="M30 70 q-10 10 0 18 q10 8 0 18" fill="none" stroke="#7c5c2c" stroke-width="1.2"/><path d="M24 80 l6 -4 l6 4 l-6 4z M24 96 l6 -4 l6 4 l-6 4z" fill="' + c2 + '"/></svg>';
  const MODAK = '<svg viewBox="0 0 40 44" width="100%" height="100%"><path d="M20 2 C25 12 36 21 36 31 C36 40 28 42 20 42 C12 42 4 40 4 31 C4 21 15 12 20 2z" fill="#fef3c7" stroke="#d6a756" stroke-width="1.4"/><path d="M20 5 V41 M13 16 Q9 30 12 41 M27 16 Q31 30 28 41" stroke="#d6a756" stroke-width="1.2" fill="none"/></svg>';
  const COIN = '<svg viewBox="0 0 40 40" width="100%" height="100%"><circle cx="20" cy="20" r="18" fill="#eab308" stroke="#a16207" stroke-width="2"/><circle cx="20" cy="20" r="13" fill="none" stroke="#fde047" stroke-width="1.5"/><text x="20" y="26" text-anchor="middle" font-size="14" font-weight="700" fill="#854d0e" font-family="Nirmala UI,Mangal,Noto Sans Devanagari,sans-serif">श्री</text></svg>';
  const LADOO = '<svg viewBox="0 0 40 40" width="100%" height="100%"><circle cx="20" cy="20" r="17" fill="#f59e0b"/>' + [[12, 13], [24, 10], [28, 22], [16, 26], [21, 18], [10, 22], [24, 29]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="2" fill="#fbbf24"/>').join('') + '</svg>';
  const JALEBI = '<svg viewBox="0 0 40 40" width="100%" height="100%"><path d="M20 20 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -9 -1 a8 8 0 1 1 15 4 a12 12 0 1 1 -21 -8" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/></svg>';
  const RAKHI = c => '<svg viewBox="0 0 80 30" width="100%" height="100%"><path d="M0 15 H80" stroke="#dc2626" stroke-width="2.5"/><circle cx="40" cy="15" r="13" fill="' + c + '"/><circle cx="40" cy="15" r="8" fill="#fde047"/><circle cx="40" cy="15" r="3.5" fill="#dc2626"/>' + [0, 60, 120, 180, 240, 300].map(a => '<circle cx="' + (40 + Math.cos(a * Math.PI / 180) * 10.5).toFixed(1) + '" cy="' + (15 + Math.sin(a * Math.PI / 180) * 10.5).toFixed(1) + '" r="2" fill="#fff"/>').join('') + '</svg>';
  const LANTERN = '<svg viewBox="0 0 40 52" width="100%" height="100%"><ellipse cx="20" cy="26" rx="19" ry="24" fill="#fdba74" opacity=".35"/><path d="M8 8 Q20 2 32 8 L29 42 Q20 46 11 42z" fill="#f97316"/><path d="M11 42 Q20 46 29 42" stroke="#9a3412" stroke-width="2" fill="none"/><ellipse class="bd-flame" cx="20" cy="40" rx="3" ry="4" fill="#fde047"/></svg>';
  const R = (a, b) => a + Math.random() * (b - a);
  const pick = l => l[Math.floor(Math.random() * l.length)];
  B.burst = (c, fall, k) => {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    fall = FALLID(fall || 'confetti');
    const host = document.createElement('div'); host.className = 'bd-confetti bd-f-' + fall; host.setAttribute('aria-hidden', 'true');
    const P0 = pal(c || '#e8538f');
    let h = '';
    // one falling piece: content, size (px), how long (s), and how it moves
    const piece = (inner, sz, du, o) => {
      o = o || {};
      return '<i class="' + (o.cls || '') + '" style="left:' + R(0, 100).toFixed(1) + '%;width:' + sz + 'px;height:' + (o.h || sz) + 'px;font-size:' + sz + 'px;' + (o.bg ? 'background:' + o.bg + ';' : '') +
        'animation-delay:' + R(0, o.spread || 1.2).toFixed(2) + 's;animation-duration:' + du.toFixed(2) + 's;--r:' + (o.rot != null ? o.rot : R(-360, 360)).toFixed(0) + 'deg;--dx:' + R(-(o.dx || 60), o.dx || 60).toFixed(0) + 'px">' + (inner || '') + '</i>';
    };
    const glyphs = (list, n, a, b, du) => { for (let i = 0; i < n; i++) h += piece(e(pick(list)), Math.round(R(a, b)), du + R(0, 1.8), { cls: 'g' }); };
    if (fall === 'fireworks') {                                          // firecrackers bursting all over, with sparks falling
      const cols = ['#f59e0b', '#ef4444', '#22c55e', '#3b82f6', '#e879f9', '#fde047', '#ffffff'];
      for (let bI = 0; bI < 9; bI++) {
        const col = pick(cols), col2 = pick(cols), n = 22;
        h += '<b class="bd-fw" style="left:' + R(10, 90).toFixed(1) + '%;top:' + R(12, 55).toFixed(1) + '%;animation-delay:' + (bI * .45 + R(0, .3)).toFixed(2) + 's">' +
          Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, d = R(70, 130); return '<i style="--tx:' + (Math.cos(a) * d).toFixed(0) + 'px;--ty:' + (Math.sin(a) * d).toFixed(0) + 'px;background:' + (i % 3 ? col : col2) + '"></i>'; }).join('') + '</b>';
      }
      for (let i = 0; i < 40; i++) h += piece('', 4, R(2.5, 4), { bg: pick(['#fde047', '#f59e0b', '#fff']), cls: 'spark', spread: 4 });
    } else if (fall === 'rain') {                                        // Janmashtami night: rain with lightning
      h += '<b class="bd-cloudy"></b>'; for (let i = 0; i < 200; i++) h += '<i class="drop" style="left:' + R(-10, 105).toFixed(1) + '%;animation-delay:' + R(0, 4).toFixed(2) + 's;animation-duration:' + R(.55, .9).toFixed(2) + 's"></i>';
      h += '<b class="bd-flash" style="animation-delay:.6s"></b><b class="bd-flash" style="animation-delay:3.1s"></b><svg class="bd-bolt" style="left:' + R(15, 75).toFixed(0) + '%" viewBox="0 0 60 200"><path d="M34 0 L12 92 L30 92 L18 200 L52 70 L32 70 L46 0z" fill="#fff9c4"/></svg>';
      glyphs(['🦚', '🪈'], 4, 26, 34, 4.5);
    } else if (fall === 'colours') {                                     // Holi: gulal clouds and splashes
      const cols = ['#ec4899', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ef4444', '#facc15'];
      for (let i = 0; i < 26; i++) { const sz = Math.round(R(40, 110)); h += piece('', sz, R(2.6, 4.2), { bg: 'radial-gradient(circle, ' + pick(cols) + ' 0 40%, transparent 70%)', cls: 'cloud', rot: 0, spread: 2 }); }
      for (let i = 0; i < 70; i++) h += piece('', Math.round(R(6, 14)), R(2.2, 3.6), { bg: pick(cols), cls: 'dot' });
      glyphs(['💦', '🎨'], 6, 22, 30, 3.5);
    } else if (fall === 'belpatra') {                                    // Shiva: bel patra and bhasma (vibhuti) — what is dear to Mahadev; no symbols fall
      for (let i = 0; i < 34; i++) h += piece(BEL, Math.round(R(28, 46)), R(3.6, 5.6), { cls: 'svg', dx: 90 });
      for (let i = 0; i < 110; i++) h += piece('', Math.round(R(3, 7)), R(4.5, 7.5), { bg: pick(['#d6d3d1', '#a8a29e', '#9ca3af', '#e7e5e4', '#78716c']), cls: 'ash', rot: 0, dx: 50, spread: 3.5 });
      for (let i = 0; i < 10; i++) { const sz = Math.round(R(60, 130)); h += piece('', sz, R(4, 6.5), { bg: 'radial-gradient(circle, rgba(231,229,228,.75) 0 30%, transparent 70%)', cls: 'cloud', rot: 0, spread: 3 }); }
    } else if (fall === 'ramleaf') {                                     // Ram Navami / Hanuman Jayanti: sacred leaves with राम
      for (let i = 0; i < 36; i++) h += piece(LEAF(pick(['#65a30d', '#4d7c0f', '#84cc16']), 'राम', pick(['#b91c1c', '#c2410c'])), Math.round(R(30, 46)), R(3.6, 5.6), { cls: 'svg', dx: 90, h: Math.round(R(42, 64)) });
      glyphs(['🚩', '🌼'], 6, 20, 26, 4.6);
    } else if (fall === 'mata') {                                        // Mata: hibiscus, marigold, leaves with 卐 / श्री / जय, and a lit diya (no ॐ falls)
      for (let i = 0; i < 22; i++) h += piece(LEAF(pick(['#65a30d', '#4d7c0f']), pick(['卐', 'श्री', 'जय']), '#b91c1c'), Math.round(R(28, 40)), R(3.6, 5.4), { cls: 'svg', dx: 80, h: Math.round(R(40, 56)) });
      glyphs(['🌺', '🌺', '🌼', '🌸', '🔱'], 30, 18, 30, 4.2);
      const nd = k ? navDay(k) : 0;
      h += '<b class="bd-deepak">' + DIYA + (nd ? '<span>' + e(B.NAVDURGA[nd - 1][1] + ' Maa ' + B.NAVDURGA[nd - 1][0]) + '</span>' : '') + '</b>';
    } else if (fall === 'ganesh' || fall === 'modak') {               // Ganesh: hibiscus, durva and modaks (no ॐ falls)
      for (let i = 0; i < (fall === 'modak' ? 30 : 14); i++) h += piece(MODAK, Math.round(R(22, 34)), R(3.6, 5.4), { cls: 'svg', dx: 70 });
      glyphs(fall === 'modak' ? ['🌿', '🌺', '🌿'] : ['🌺', '🌺', '🌿', '🌼'], fall === 'modak' ? 16 : 36, 16, 28, 4.2);
    } else if (fall === 'shradh') {                                      // Pitru Paksha: kusha grass, black and white til, tulsi, water for tarpan, one steady diya — quiet
      for (let i = 0; i < 34; i++) h += piece('', 3, R(4.5, 7), { bg: pick(['#65a30d', '#4d7c0f', '#a3a635']), cls: 'kusha', h: Math.round(R(26, 46)), dx: 40, spread: 3 });
      for (let i = 0; i < 90; i++) h += piece('', Math.round(R(3, 5)), R(4.5, 7.5), { bg: pick(['#1c1917', '#292524', '#44403c', '#f5f5f4', '#e7e5e4']), cls: 'dot', h: 7, dx: 40, spread: 3.5 });
      for (let i = 0; i < 14; i++) h += piece(LEAF(pick(['#3f6212', '#4d7c0f'])), Math.round(R(12, 18)), R(4.5, 6.5), { cls: 'svg', dx: 60, h: Math.round(R(17, 25)), spread: 3 });
      for (let i = 0; i < 40; i++) h += piece('', Math.round(R(4, 7)), R(3.5, 5.5), { bg: 'radial-gradient(circle at 35% 35%, #e0f2fe, #38bdf8)', cls: 'dot', rot: 0, dx: 20, spread: 3 });
      h += '<b class="bd-deepak">' + DIYA + '<span>पितृ देवो भव 🙏</span></b>';
    } else if (fall === 'tulsi') {                                       // tulsi leaves and purple manjari
      for (let i = 0; i < 40; i++) h += piece(LEAF(pick(['#15803d', '#166534', '#22c55e'])), Math.round(R(14, 22)), R(3.8, 5.8), { cls: 'svg', dx: 70, h: Math.round(R(20, 30)) });
      for (let i = 0; i < 40; i++) h += piece('', Math.round(R(4, 7)), R(3.8, 5.8), { bg: pick(['#7e22ce', '#a855f7', '#6b21a8']), cls: 'dot', h: 9 });
      glyphs(['🪔', '🌼'], 6, 18, 24, 4.6);
    } else if (fall === 'peacock') { glyphs(['🦚', '🪶', '🪶', '🪈', '🧈', '🌸'], 44, 18, 32, 4.6); }
    else if (fall === 'coins') {                                         // Lakshmi: gold coins, lotus, a shower of gold
      for (let i = 0; i < 36; i++) h += piece(COIN, Math.round(R(18, 30)), R(2.8, 4.4), { cls: 'svg coin', dx: 40 });
      glyphs(['🪷', '🪷', '🌸'], 12, 20, 28, 4.4);
      for (let i = 0; i < 50; i++) h += piece('', Math.round(R(3, 6)), R(2.6, 4.2), { bg: pick(['#fde047', '#facc15', '#fff7ae']), cls: 'spark', spread: 3 });
    } else if (fall === 'kalash' || fall === 'akshat') {               // puja: akshat (rice), kumkum and haldi; with kalash, mango leaves with शुभ / लाभ
      for (let i = 0; i < 120; i++) h += piece('', Math.round(R(3, 5)), R(3.4, 5.4), { bg: pick(['#fffbeb', '#fef3c7', '#ffffff', '#fffbeb', '#dc2626', '#facc15']), cls: 'dot', h: 8, spread: 2.5 });
      if (fall === 'kalash') {
        for (let i = 0; i < 20; i++) h += piece(LEAF(pick(['#15803d', '#166534']), pick(['शुभ', 'लाभ', '卐']), '#b91c1c'), Math.round(R(26, 38)), R(3.8, 5.6), { cls: 'svg', dx: 80, h: Math.round(R(38, 52)) });
        glyphs(['🏺', '🥥', '🌼', '🌺'], 12, 20, 30, 4.6);
      } else glyphs(['🌼', '🌺'], 10, 16, 24, 4.4);
    } else if (fall === 'sindoor') {                                     // sindoor and kumkum clouds with red flowers
      for (let i = 0; i < 18; i++) { const sz = Math.round(R(50, 110)); h += piece('', sz, R(3, 4.6), { bg: 'radial-gradient(circle, ' + pick(['#dc2626', '#e11d48', '#ea580c']) + ' 0 35%, transparent 70%)', cls: 'cloud', rot: 0, spread: 2.5 }); }
      for (let i = 0; i < 60; i++) h += piece('', Math.round(R(5, 10)), R(2.6, 4), { bg: pick(['#b91c1c', '#dc2626', '#be123c']), cls: 'dot' });
      glyphs(['🌺', '🌹', '🌙', '💍'], 16, 18, 28, 4.4);
    } else if (fall === 'moon') {                                        // moonlight: a few full moons, stars and soft light
      glyphs(['🌕', '🌙'], 6, 34, 50, 6);
      for (let i = 0; i < 60; i++) h += piece('★', Math.round(R(10, 20)), R(3, 5), { cls: 'g star', bg: 'none' }).replace('font-size', 'color:' + pick(['#fde047', '#fff', '#e0e7ff']) + ';font-size');
      for (let i = 0; i < 12; i++) { const sz = Math.round(R(60, 120)); h += piece('', sz, R(4, 6), { bg: 'radial-gradient(circle, rgba(255,255,240,.7) 0 25%, transparent 70%)', cls: 'cloud', rot: 0, spread: 3 }); }
    } else if (fall === 'sun') {                                         // Chhath / Sankranti: suns, arghya water, wheat and marigold
      glyphs(['☀️', '☀️', '🌅', '🌾', '🌼'], 30, 20, 34, 4.6);
      for (let i = 0; i < 60; i++) h += piece('', Math.round(R(4, 7)), R(3, 5), { bg: 'radial-gradient(circle at 35% 35%, #e0f2fe, #38bdf8)', cls: 'dot', rot: 0, dx: 20 });
      for (let i = 0; i < 30; i++) h += piece('', 12, R(3, 4.6), { bg: pick(['#f97316', '#f59e0b', '#fbbf24']), cls: 'petal', h: 16 });
    } else if (fall === 'lohri') {                                       // bonfire sparks rising; rewri, peanuts and popcorn falling
      for (let i = 0; i < 70; i++) h += piece('', Math.round(R(3, 7)), R(2.5, 4.5), { bg: pick(['#f97316', '#fbbf24', '#ef4444', '#fde047']), cls: 'dot rise ember', rot: 0, dx: 50, spread: 3 });
      glyphs(['🥜', '🍿', '🍬', '🔥', '🌾'], 36, 16, 26, 4.4);
    } else if (fall === 'harvest') { glyphs(['🌾', '🌾', '🌾', '🎋', '🌽', '🥜', '🌼'], 46, 20, 34, 4.6); }
    else if (fall === 'ganga') {                                         // Ganga: water drops and diyas floating up
      for (let i = 0; i < 14; i++) h += piece(DIYA, Math.round(R(26, 40)), R(5, 7.5), { cls: 'svg rise', rot: 0, dx: 40, spread: 3 });
      for (let i = 0; i < 80; i++) h += piece('', Math.round(R(4, 8)), R(3, 5), { bg: 'radial-gradient(circle at 35% 35%, #e0f2fe, #0ea5e9)', cls: 'dot', rot: 0, dx: 30, h: 10 });
      glyphs(['🪷', '🌼', '🌸'], 14, 18, 26, 4.6);
    } else if (fall === 'lanterns') { for (let i = 0; i < 20; i++) h += piece(LANTERN, Math.round(R(26, 44)), R(6, 9), { cls: 'svg rise', rot: 0, dx: 60, spread: 3.5, h: Math.round(R(34, 58)) }); }
    else if (fall === 'sweets') {
      for (let i = 0; i < 22; i++) h += piece(LADOO, Math.round(R(20, 30)), R(3.2, 5), { cls: 'svg' });
      for (let i = 0; i < 16; i++) h += piece(JALEBI, Math.round(R(22, 32)), R(3.2, 5), { cls: 'svg' });
      glyphs(['🍬', '🍮', '🥛'], 12, 18, 26, 4.4);
    } else if (fall === 'rakhi') {
      for (let i = 0; i < 22; i++) h += piece(RAKHI(pick(['#e11d48', '#f97316', '#7c3aed', '#0ea5e9', '#16a34a'])), Math.round(R(50, 74)), R(3.8, 5.6), { cls: 'svg', dx: 70, h: 24 });
      glyphs(['🍬', '🎁', '💛', '🌼'], 18, 18, 26, 4.4);
    } else if (fall === 'onam' || fall === 'rangoli') {               // pookalam petals / rangoli powder: many small colours
      const cols = fall === 'onam' ? ['#f97316', '#facc15', '#ffffff', '#dc2626', '#a855f7', '#fbbf24', '#16a34a'] : ['#ec4899', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ef4444', '#ffffff', '#facc15'];
      for (let i = 0; i < 140; i++) h += piece('', Math.round(R(6, 12)), R(2.8, 4.6), { bg: cols[i % cols.length], cls: fall === 'onam' ? 'petal' : 'dot', h: fall === 'onam' ? 14 : undefined });
      glyphs(fall === 'onam' ? ['🌼', '🏵️', '🛶'] : ['🌸', '✨'], 12, 20, 30, 4.6);
    } else if (fall === 'gold') {
      for (let i = 0; i < 150; i++) h += piece('', Math.round(R(3, 7)), R(2.6, 4.6), { bg: pick(['#fde047', '#facc15', '#eab308', '#fff7ae', '#d4a017']), cls: i % 4 ? 'spark' : '', spread: 3 });
      glyphs(['✨', '🌟'], 20, 16, 26, 4.2);
    } else if (fall === 'gifts') { glyphs(['🎁', '🎁', '🎀', '🎉'], 30, 22, 36, 4.6); }
    else if (fall === 'butterflies') { for (let i = 0; i < 26; i++) h += piece(e('🦋'), Math.round(R(18, 32)), R(5, 8), { cls: 'g', dx: 220, rot: R(-40, 40) }); }
    else if (fall === 'bubbles') { for (let i = 0; i < 50; i++) h += piece('', Math.round(R(14, 40)), R(4.5, 7.5), { cls: 'bubble rise', rot: 0, dx: 60, spread: 3 }); }
    else if (fall === 'leaves') { glyphs(['🍂', '🍁', '🍃', '🍂'], 46, 18, 30, 5); }
    else if (fall === 'doves') { glyphs(['🕊️', '🕊️', '🤍'], 18, 26, 40, 6); for (let i = 0; i < 40; i++) h += piece('', 12, R(3, 5), { bg: '#ffffff', cls: 'petal', h: 16 }); }
    else if (fall === 'music') { glyphs(['🎵', '🎶', '🎼', '🥁', '🪘', '🎷'], 40, 18, 30, 4.4); }
    else if (fall === 'flowers') { glyphs(['🌸', '🌼', '🌺', '🌷', '💮'], 50, 16, 28, 4); }
    else if (fall === 'roses') { glyphs(['🌹', '❤️', '💕'], 24, 18, 28, 4.4); for (let i = 0; i < 50; i++) h += piece('', Math.round(R(10, 16)), R(3.2, 5), { bg: pick(['#e11d48', '#be123c', '#fb7185']), cls: 'petal' }); }
    else if (fall === 'lotus') { glyphs(['🪷', '🪷', '🌸'], 22, 20, 30, 4.6); for (let i = 0; i < 40; i++) h += piece('', Math.round(R(10, 16)), R(3.2, 5), { bg: pick(['#f9a8d4', '#fbcfe8', '#fde68a']), cls: 'petal' }); }
    else if (fall === 'diyas') { for (let i = 0; i < 18; i++) h += piece(DIYA, Math.round(R(28, 44)), R(5, 7.5), { cls: 'svg rise', rot: 0, dx: 40, spread: 3 }); }
    else if (fall === 'kites' || fall === 'basant') {                  // many kites flying up and across the sky
      const kc = fall === 'basant' ? ['#facc15', '#f59e0b', '#fde047', '#ef4444', '#22c55e', '#3b82f6', '#ec4899'] : ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899'];
      for (let i = 0; i < (fall === 'basant' ? 16 : 22); i++) { const sz = Math.round(R(30, 54)); h += '<i class="svg kite" style="left:' + R(-5, 85).toFixed(1) + '%;width:' + sz + 'px;height:' + Math.round(sz * 1.8) + 'px;animation-delay:' + R(0, 2.5).toFixed(2) + 's;animation-duration:' + R(5.5, 8).toFixed(2) + 's;--dx:' + R(80, 260).toFixed(0) + 'px;--r:' + R(-25, 25).toFixed(0) + 'deg">' + KITE(pick(kc), pick(kc)) + '</i>'; }
      if (fall === 'basant') {                                         // Maa Saraswati's sadhana: yellow and white flowers, lotus, books
        glyphs(['🌼', '🌼', '🏵️', '🪷', '🤍', '💮', '🌸'], 34, 16, 28, 4.4);
        glyphs(['📚', '📖', '📘', '📙', '✍️'], 14, 22, 32, 4.8);
        for (let i = 0; i < 30; i++) h += piece('', Math.round(R(10, 15)), R(3.2, 5), { bg: pick(['#facc15', '#fde047', '#ffffff', '#fbbf24']), cls: 'petal' });
      } else glyphs(['🔥', '🌾', '🪁'], 8, 22, 30, 5);
    }
    else if (fall === 'hearts') { glyphs(['❤️', '💖', '💕', '💗'], 46, 16, 30, 4); }
    else if (fall === 'balloons') { glyphs(['🎈', '🎈', '🎈', '🎉'], 26, 28, 44, 6); }
    else if (fall === 'stars') { for (let i = 0; i < 70; i++) h += piece('★', Math.round(R(12, 24)), R(2.6, 4.2), { cls: 'g star', bg: 'none' }).replace('font-size', 'color:' + pick(['#fde047', '#f59e0b', '#fff', P0[0]]) + ';font-size'); }
    else if (fall === 'snow' || fall === 'heavysnow') {
      const n = fall === 'heavysnow' ? 260 : 80;
      for (let i = 0; i < n; i++) h += piece('', Math.round(R(fall === 'heavysnow' ? 4 : 5, fall === 'heavysnow' ? 14 : 10)), R(4.5, 8), { bg: pick(['#ffffff', '#e0f2fe', '#f8fafc']), cls: 'flake', rot: 0, dx: 90, spread: fall === 'heavysnow' ? 5 : 3 });
      if (fall === 'heavysnow') { h += '<b class="bd-mist"></b>'; glyphs(['❄️', '❄️', '🎆'], 16, 18, 30, 6); }
    } else {                                                             // confetti, petals, tricolour
      const cols = fall === 'tricolour' ? ['#ff9933', '#ffffff', '#138808', '#000080'] : fall === 'petals' ? ['#f97316', '#f59e0b', '#fbbf24', '#dc2626', '#fb7185'] : P0.concat(['#22c55e', '#38bdf8']);
      for (let i = 0; i < 90; i++) h += piece('', fall === 'petals' ? 12 : 9, R(2.4, 4.2), { bg: cols[i % cols.length], cls: fall === 'petals' ? 'petal' : (i % 3 ? '' : 'round'), h: fall === 'petals' ? 16 : 13 });
    }
    host.innerHTML = h; document.body.appendChild(host);
    setTimeout(() => host.remove(), 10000);
  };
  const fallOf = x => FALLID(x.fall || TH(x.theme).fall);
  const celebrateNow = () => { const t = B.today(ED.state.tab); if (t) B.burst(colorOf(t.who[0]), fallOf(t.who[0]), t.k); else B.burst(); };
  ED.actions['bd-burst'] = () => celebrateNow();
  // keep celebrating: again every few seconds while a decorated page is open and on the screen
  let loop = null;
  const loopTick = () => {
    if (!document.querySelector('.bd-banner')) { clearInterval(loop); loop = null; return; }
    if (document.visibilityState === 'visible' && !document.querySelector('.bd-confetti')) celebrateNow();
  };
  B.loop = on => { if (on && !loop) { loop = setInterval(loopTick, 1500); } if (!on && loop) { clearInterval(loop); loop = null; } };
  ED.actions['bd-loop'] = () => {
    const b = BD(); b.opt = Object.assign({}, OPT(), { loop: !OPT().loop, updatedAt: Date.now() }); ED.store.commit({ silent: true });
    B.loop(b.opt.loop); if (b.opt.loop) celebrateNow();
    U.$$('[data-act="bd-loop"]').forEach(x => { x.classList.toggle('on', !!b.opt.loop); x.textContent = b.opt.loop ? '⏸ Stop celebrating' : '🔁 Keep celebrating'; });
  };
  ED.actions['bd-stop'] = () => { B.preview = null; ED.app.render(); };

  /* ---------------- Settings → Special days ---------------- */
  let editId = null, draft = null;
  const sw = (k, on, label) => '<label class="switch bd-sw"><input type="checkbox" data-bdo="' + k + '"' + (on ? ' checked' : '') + '><span class="track"></span><span>' + e(label) + '</span></label>';
  const nextLine = x => { const n = B.next(x), d = n ? U.diffDays(U.today(), n) : null; const a = n ? B.age(x, n) : null; return n ? (d === 0 ? '<b>Today!</b>' : 'in ' + U.plural(d, 'day')) + ' · ' + e(U.fmtShort(n)) + (a ? (kindOf(x) === 'anniversary' ? ' · ' + ord(a) : ' · turns ' + a) : '') : (ruleOf(x) === 'once' ? 'passed' : 'not in the next year'); };
  const opt = (v, l, s) => '<option value="' + e(v) + '"' + (s ? ' selected' : '') + '>' + e(l) + '</option>';
  B.settingsHtml = () => {
    const o = OPT(), list = RD().list.slice().sort((a, b) => (B.next(a) || '9').localeCompare(B.next(b) || '9'));
    const x = draft || (editId ? RD().list.find(p => p.id === editId) || {} : {});
    const kd = kindOf(x), r = ruleOf(x);
    const noYear = x.date ? !/^\d{4}-/.test(x.date) : false;
    const dVal = x.date ? (noYear ? '2000' + x.date.slice(1) : x.date) : '';
    const dob = D().dreams && D().dreams.dob, hasSelf = RD().list.some(p => p.rel === 'Self' && kindOf(p) === 'birthday');
    const months = P() ? P().MONTHS : ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartik', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
    const ti = +x.tithi || 1, pk = ti > 15 ? 1 : 0, tn = (ti - 1) % 15 + 1;
    const have = new Set(RD().list.map(p => p.name.toLowerCase()));
    return '<h3 class="set-h">Decorate the diary on special days</h3>' +
      '<div class="bd-opts">' + sw('on', o.on, 'Decorate the diary on the special days below') +
      '<div class="set-row bd-where"><span>Where</span><label><input type="radio" name="bd-where" value="daily"' + (o.where !== 'all' ? ' checked' : '') + '> Daily page (the day shown)</label><label><input type="radio" name="bd-where" value="all"' + (o.where === 'all' ? ' checked' : '') + '> Every page on the day</label></div>' +
      sw('banner', o.banner, 'Banner with the name, age or greeting') + sw('garland', o.garland, 'Garland across the top of the pages') + sw('sides', o.sides, 'Decorations at the sides') +
      sw('confetti', o.confetti, 'Confetti, snow, petals or colours when the page opens (once a day)') + sw('motion', o.motion, 'Gentle movement (floating, twinkling lights, flickering candles)') + sw('loop', o.loop, 'Keep celebrating — again and again while the page is open (also the 🔁 button on the banner)') + '</div>' +
      '<h3 class="set-h">Festivals — add with one click</h3>' +
      '<div class="bd-presets">' + B.PRESETS.map(([grp, items], gi) => '<details class="bd-pgrp"><summary>' + e(grp) + ' <span class="hint">(' + items.filter(it => have.has(it[0].toLowerCase())).length + ' of ' + items.length + ' added)</span></summary><div class="bd-pchips">' +
        items.map((it, ii) => '<button type="button" class="chip bd-pchip' + (have.has(it[0].toLowerCase()) ? ' on' : '') + '" data-bdx="preset" data-g="' + gi + '" data-i="' + ii + '"' + (have.has(it[0].toLowerCase()) ? ' disabled' : '') + '>' + e(TH(it[4]).emo + ' ' + it[0]) + '</button>').join('') +
        '<button type="button" class="btn small ghost" data-bdx="preset-all" data-g="' + gi + '">Add all of these</button></div></details>').join('') + '</div>' +
      '<h3 class="set-h">Your special days</h3>' +
      (list.length ? '<ul class="bd-list">' + list.map(p => '<li style="--bd:' + e(colorOf(p)) + '"><span class="bd-dot">' + e(TH(p.theme).emo) + '</span><div><b>' + e(p.name) + '</b> <span class="hint">' + e((B.KINDS.find(z => z[0] === kindOf(p)) || [0, ''])[1].replace(/^\S+\s/, '')) + (p.rel ? ' · ' + e(p.rel) : '') + '</span>' +
        '<div class="hint">' + e(whenText(p)) + ' · ' + nextLine(p) + '</div></div>' +
        '<div class="bd-li-acts"><button type="button" class="btn small ghost" data-bdx="preview" data-id="' + e(p.id) + '">Preview</button><button type="button" class="btn small ghost" data-bdx="edit" data-id="' + e(p.id) + '">Edit</button><button type="button" class="icon-btn" data-bdx="del" data-id="' + e(p.id) + '" aria-label="Delete ' + e(p.name) + '">' + ED.icon('trash') + '</button></div></li>').join('') + '</ul>'
        : '<p class="hint">Nothing yet. Add birthdays and anniversaries below, or festivals above.</p>') +
      (dob && !hasSelf ? '<p><button type="button" class="btn small ghost" data-bdx="self">Add my own birthday (' + e(U.fmtShort(dob)) + ', from Dreams)</button></p>' : '') +
      '<h3 class="set-h" id="bd-form-h">' + (editId ? 'Change ' + e(x.name || '') : 'Add a special day') + '</h3>' +
      '<div class="bd-form" data-rule="' + e(r) + '" data-kind="' + e(kd) + '">' +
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
      '<label>Look<select class="field" id="bd-theme">' + B.THEMES.map(t => opt(t.id, t.label, (x.theme || 'balloons') === t.id)).join('') + '</select></label>' +
      '<label>What falls when you celebrate<select class="field" id="bd-fall">' + opt('', 'As the look (' + ((B.FALLS.find(f => f[0] === TH(x.theme).fall) || [0, ''])[1]) + ')', !x.fall) + B.FALLS.map(f => opt(f[0], f[1], FALLID(x.fall) === f[0])).join('') + '</select></label>' +
      '<div class="bd-colors"><span>Colour</span><button type="button" class="bd-col bd-col-auto' + (!x.color ? ' on' : '') + '" data-col="" title="The look\'s own colour" aria-label="The look\'s own colour">A</button>' + B.COLORS.map(cl => '<button type="button" class="bd-col' + (x.color === cl[0] ? ' on' : '') + '" data-col="' + cl[0] + '" style="background:' + cl[0] + '" aria-label="' + cl[1] + '" title="' + cl[1] + '"></button>').join('') +
      '<input type="color" id="bd-color" value="' + e(x.color || TH(x.theme).color) + '" aria-label="Any colour"><input type="hidden" id="bd-colv" value="' + e(x.color || '') + '"></div>' +
      '<label class="bd-wide">Banner heading (optional — leave empty for “' + e(B.heading({ name: x.name || 'Name', kind: kd })) + '”)<input class="field" id="bd-title" maxlength="90" value="' + e(x.title || '') + '" placeholder="e.g. शुभ दीपावली! · Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh · Merry Christmas!"></label>' +
      '<label class="bd-wide">Message on the banner (optional)<input class="field" id="bd-msg" maxlength="160" value="' + e(x.msg || '') + '" placeholder="e.g. Many happy returns of the day!"></label>' +
      '<div class="bd-wide"><button type="button" class="btn primary small" data-bdx="save">' + (editId ? 'Save changes' : 'Add') + '</button>' + (editId || draft ? ' <button type="button" class="btn small ghost" data-bdx="cancel">Cancel</button>' : '') + '</div></div>' +
      '<p class="hint">Hindu festivals and tithis follow the diary\'s own Panchang (for your city in Settings → Weather); your local almanac may differ by a day when a tithi changes near sunrise. Eid and other moon-sighted days: choose “Only once” and type this year\'s date. <b>Preview</b> shows a day\'s decorations now. Everything syncs to your other devices.</p>';
  };
  const presetRec = it => {
    const [name, kind, rule, val, theme, title] = it, rec = { name, kind, rule, theme, color: '', msg: '', title: title || '' };
    if (rule === 'yearly') rec.date = '--' + val; else if (rule === 'hindu') rec.fest = val; else if (rule === 'tithi') { rec.am = val[0]; rec.tithi = val[1]; } else if (rule === 'easter') rec.off = val; else rec.date = '';
    return rec;
  };
  B.bindSettings = body => {
    if (body.dataset.bdBound) return; body.dataset.bdBound = '1';      // the settings body stays while tabs change: listen once (delegated)
    const redo = () => { if (ED.settings && ED.settings.refresh) ED.settings.refresh(); ED.app.render(); };
    const q = s => body.querySelector(s);
    body.addEventListener('change', ev => {
      const t = ev.target;
      if (t.dataset && t.dataset.bdo) { const b = BD(); b.opt = Object.assign({}, OPT(), { [t.dataset.bdo]: t.checked, updatedAt: Date.now() }); ED.store.commit(); ED.app.render(); }
      if (t.name === 'bd-where') { const b = BD(); b.opt = Object.assign({}, OPT(), { where: t.value, updatedAt: Date.now() }); ED.store.commit(); ED.app.render(); }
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
      if (k === 'cancel') { editId = null; draft = null; redo(); }
      if (k === 'preview') { B.preview = id; B.previewAt = Date.now(); nextCache.clear(); if (ED.settings.api) ED.settings.api.close(); if (ED.go && ED.go.tab) ED.go.tab('daily'); else ED.app.render(); }
      if (k === 'del') {
        const p = RD().list.find(x => x.id === id); if (!p) return;
        ED.store.checkpoint('Delete special day'); BD().list = BD().list.filter(x => x.id !== id); if (editId === id) editId = null;
        ED.store.commit(); redo(); ED.ui.undoToast(p.name + ' deleted');
      }
      if (k === 'preset' || k === 'preset-all') {
        const grp = B.PRESETS[+b.dataset.g]; if (!grp) return;
        const items = k === 'preset' ? [grp[1][+b.dataset.i]] : grp[1];
        const have = new Set(RD().list.map(p => p.name.toLowerCase())), add = items.filter(it => it && !have.has(it[0].toLowerCase()));
        const needDate = add.filter(it => it[2] === 'once');
        if (k === 'preset' && needDate.length) { editId = null; draft = presetRec(add[0]); redo(); ED.ui.toast('Type this year\'s date for ' + add[0][0] + ', then Add'); const f = q('#bd-date'); if (f) f.focus(); return; }
        const fixed = add.filter(it => it[2] !== 'once');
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
          color: /^#[0-9a-f]{6}$/i.test(v('#bd-colv')) ? v('#bd-colv') : '', fall: v('#bd-fall'), title: v('#bd-title').trim().slice(0, 90), msg: v('#bd-msg').trim().slice(0, 160), updatedAt: Date.now(),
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
