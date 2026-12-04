/* E-Diary — 1.23: Pooja & Vrat → Aartis & Mantras.
   Write your aartis, mantras, chalisas, stotras and bhajans — in Hindi (Devanagari), in English letters
   (transliteration) and their meaning — and read them in a large, calm reading view that suits a phone held in the
   hand during pooja as well as a computer screen:
     • Hindi, English, Both (verse by verse — side by side on a wide screen, one under the other on a phone) or Meaning;
     • text size A− / A+ and the theme (light, sepia, dark) remembered on each device;
     • the screen kept awake while reading (where the browser allows it);
     • for a mantra, a jaap counter (tap, or press Space) with malas of 108. The count stays as it is (across days and devices)
       until you press Reset count; each day's jaap is also logged.
   A few well-known texts can be added to start with (edit them to match your own book — versions differ a little).
   Data: ED.store.data.pooja.texts = [ { id, title, titleHi, kind, deity, hi, en, meaning, notes, link, when, fav,
          updatedAt } ];  pooja.japa = { 'YYYY-MM-DD': { <textId>: count } } (daily log);
          pooja.japaNow = { <textId>: { n, updatedAt } } (1.26.12 — the running count, kept until reset) */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const A = (ED.actions = ED.actions || {}), CH = (ED.changes = ED.changes || {});
  const FX = () => ED.fx;
  const AR = (ED.aarti = {});
  const KINDS = [['aarti', 'Aarti', '🪔'], ['mantra', 'Mantra', '🕉️'], ['chalisa', 'Chalisa', '📿'], ['stotra', 'Stotra / Stuti', '🙏'], ['bhajan', 'Bhajan', '🎵'], ['shloka', 'Shloka', '📜'], ['other', 'Other', '✨']];
  const DEITIES = ['Ganesh', 'Shiv', 'Vishnu', 'Krishna', 'Ram', 'Hanuman', 'Durga', 'Lakshmi', 'Saraswati', 'Surya', 'Shani', 'Guru', 'Sai Baba', 'General'];
  AR.KINDS = KINDS;
  const kind = id => KINDS.find(k => k[0] === id) || KINDS[KINDS.length - 1];
  const PD = () => { const d = ED.store.data; if (!d.pooja || typeof d.pooja !== 'object') d.pooja = {}; const p = d.pooja; if (!Array.isArray(p.texts)) p.texts = []; if (!p.japa || typeof p.japa !== 'object') p.japa = {}; if (!p.japaNow || typeof p.japaNow !== 'object') p.japaNow = {}; return p; };
  /* 1.26.12: the running jaap count of a text — kept until reset. A text counted before 1.26.12 starts from its
     latest day's count, so nothing counted earlier is lost. */
  const jnow = id => {
    const p = PD(), c = p.japaNow[id]; if (c && typeof c.n === 'number') return c.n;
    const days = Object.keys(p.japa).filter(d => p.japa[d] && p.japa[d][id]).sort();
    return days.length ? p.japa[days[days.length - 1]][id] || 0 : 0;
  };
  AR.japaCount = jnow;
  const st = () => ED.state.ar || (ED.state.ar = { q: '', kind: 'all' });
  const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem('e-diary-aarti-' + k); localStorage.setItem('e-diary-aarti-' + k, String(v)); } catch (err) { /* ignore */ } return null; };
  const verses = s => String(s || '').replace(/\r/g, '').split(/\n\s*\n/).map(x => x.replace(/^\n+|\n+$/g, '')).filter(x => x.trim());
  const first = s => String(s || '').split('\n').map(x => x.trim()).find(Boolean) || '';

  /* ---------------- starter texts (well known; versions differ a little — edit to match your own) ---------------- */
  const STARTERS = [
    { title: 'Gayatri Mantra', titleHi: 'गायत्री मंत्र', kind: 'mantra', deity: 'Surya', when: 'Morning and evening · 108 times',
      hi: 'ॐ भूर्भुवः स्वः ।\nतत्सवितुर्वरेण्यं ।\nभर्गो देवस्य धीमहि ।\nधियो यो नः प्रचोदयात् ॥',
      en: 'Om Bhur Bhuvah Svah\nTat Savitur Varenyam\nBhargo Devasya Dhimahi\nDhiyo Yo Nah Prachodayat',
      meaning: 'We meditate on the glorious light of the divine Sun (Savitr), most worthy of worship. May it awaken and guide our minds.' },
    { title: 'Mahamrityunjaya Mantra', titleHi: 'महामृत्युंजय मंत्र', kind: 'mantra', deity: 'Shiv', when: 'Mondays, and for health · 108 times',
      hi: 'ॐ त्र्यम्बकं यजामहे\nसुगन्धिं पुष्टिवर्धनम् ।\nउर्वारुकमिव बन्धनान्\nमृत्योर्मुक्षीय माऽमृतात् ॥',
      en: 'Om Tryambakam Yajamahe\nSugandhim Pushtivardhanam\nUrvarukamiva Bandhanan\nMrityor Mukshiya Maamritat',
      meaning: 'We worship the three-eyed One (Shiva), fragrant, who nourishes all beings. As a ripe cucumber is freed from its vine, may He free us from death — and not from immortality.' },
    { title: 'Om Namah Shivaya', titleHi: 'ॐ नमः शिवाय', kind: 'mantra', deity: 'Shiv', when: 'Jaap · 108 times',
      hi: 'ॐ नमः शिवाय', en: 'Om Namah Shivaya', meaning: 'I bow to Shiva — the auspicious one, the inner Self.' },
    { title: 'Vakratunda Mahakaya', titleHi: 'वक्रतुण्ड महाकाय', kind: 'shloka', deity: 'Ganesh', when: 'Before starting any work',
      hi: 'वक्रतुण्ड महाकाय\nसूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव\nसर्वकार्येषु सर्वदा ॥',
      en: 'Vakratunda Mahakaya\nSuryakoti Samaprabha\nNirvighnam Kuru Me Deva\nSarvakaryeshu Sarvada',
      meaning: 'O Lord with the curved trunk and the mighty body, shining like a crore suns — remove the obstacles from all my work, always.' },
    { title: 'Guru Mantra', titleHi: 'गुरु मंत्र', kind: 'shloka', deity: 'Guru', when: 'Before study',
      hi: 'गुरुर्ब्रह्मा गुरुर्विष्णुः\nगुरुर्देवो महेश्वरः ।\nगुरुः साक्षात् परब्रह्म\nतस्मै श्री गुरवे नमः ॥',
      en: 'Gurur Brahma Gurur Vishnuh\nGurur Devo Maheshvarah\nGuruh Sakshat Parabrahma\nTasmai Shri Gurave Namah',
      meaning: 'The Guru is Brahma, the Guru is Vishnu, the Guru is Shiva; the Guru is the supreme Brahman itself. Salutations to that revered Guru.' },
    { title: 'Shanti Mantra — Sarve Bhavantu Sukhinah', titleHi: 'सर्वे भवन्तु सुखिनः', kind: 'mantra', deity: 'General', when: 'At the end of pooja',
      hi: 'ॐ सर्वे भवन्तु सुखिनः ।\nसर्वे सन्तु निरामयाः ।\nसर्वे भद्राणि पश्यन्तु ।\nमा कश्चिद् दुःखभाग्भवेत् ॥\nॐ शान्तिः शान्तिः शान्तिः ॥',
      en: 'Om Sarve Bhavantu Sukhinah\nSarve Santu Niramayah\nSarve Bhadrani Pashyantu\nMa Kashchid Duhkha Bhag Bhavet\nOm Shantih Shantih Shantih',
      meaning: 'May all be happy. May all be free from illness. May all see what is good. May no one suffer. Om peace, peace, peace.' },
    { title: 'Om Jai Jagdish Hare', titleHi: 'ॐ जय जगदीश हरे', kind: 'aarti', deity: 'Vishnu', when: 'Evening aarti',
      notes: 'Written by Pt. Shardha Ram Phillauri (19th century). Families sing it with small differences — edit the lines to match yours.',
      hi: 'ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे ।\nभक्त जनों के संकट, दास जनों के संकट,\nक्षण में दूर करे ॥ ॐ जय जगदीश हरे ॥\n\n' +
        'जो ध्यावे फल पावे, दुःख बिनसे मन का, स्वामी दुःख बिनसे मन का ।\nसुख सम्पत्ति घर आवे, सुख सम्पत्ति घर आवे,\nकष्ट मिटे तन का ॥ ॐ जय जगदीश हरे ॥\n\n' +
        'मात पिता तुम मेरे, शरण गहूँ किसकी, स्वामी शरण गहूँ मैं किसकी ।\nतुम बिन और न दूजा, तुम बिन और न दूजा,\nआस करूँ मैं जिसकी ॥ ॐ जय जगदीश हरे ॥\n\n' +
        'तुम पूरण परमात्मा, तुम अन्तर्यामी, स्वामी तुम अन्तर्यामी ।\nपारब्रह्म परमेश्वर, पारब्रह्म परमेश्वर,\nतुम सब के स्वामी ॥ ॐ जय जगदीश हरे ॥\n\n' +
        'तुम करुणा के सागर, तुम पालनकर्ता, स्वामी तुम पालनकर्ता ।\nमैं मूरख फलकामी, मैं सेवक तुम स्वामी,\nकृपा करो भर्ता ॥ ॐ जय जगदीश हरे ॥\n\n' +
        'तुम हो एक अगोचर, सबके प्राणपति, स्वामी सबके प्राणपति ।\nकिस विधि मिलूँ दयामय, किस विधि मिलूँ दयामय,\nतुमको मैं कुमति ॥ ॐ जय जगदीश हरे ॥\n\n' +
        'दीन-बन्धु दुःख-हर्ता, ठाकुर तुम मेरे, स्वामी रक्षक तुम मेरे ।\nअपने हाथ उठाओ, अपने शरण लगाओ,\nद्वार पड़ा तेरे ॥ ॐ जय जगदीश हरे ॥\n\n' +
        'विषय-विकार मिटाओ, पाप हरो देवा, स्वामी पाप हरो देवा ।\nश्रद्धा भक्ति बढ़ाओ, श्रद्धा भक्ति बढ़ाओ,\nसन्तन की सेवा ॥ ॐ जय जगदीश हरे ॥',
      en: 'Om Jai Jagdish Hare, Swami Jai Jagdish Hare\nBhakt Janon Ke Sankat, Daas Janon Ke Sankat,\nKshan Mein Door Kare. Om Jai Jagdish Hare\n\n' +
        'Jo Dhyave Phal Pave, Dukh Binse Man Ka, Swami Dukh Binse Man Ka\nSukh Sampatti Ghar Aave, Sukh Sampatti Ghar Aave,\nKasht Mite Tan Ka. Om Jai Jagdish Hare\n\n' +
        'Maat Pita Tum Mere, Sharan Gahoon Kiski, Swami Sharan Gahoon Main Kiski\nTum Bin Aur Na Dooja, Tum Bin Aur Na Dooja,\nAas Karoon Main Jiski. Om Jai Jagdish Hare\n\n' +
        'Tum Pooran Paramatma, Tum Antaryami, Swami Tum Antaryami\nParabrahm Parameshwar, Parabrahm Parameshwar,\nTum Sab Ke Swami. Om Jai Jagdish Hare\n\n' +
        'Tum Karuna Ke Sagar, Tum Palankarta, Swami Tum Palankarta\nMain Moorakh Phalkami, Main Sevak Tum Swami,\nKripa Karo Bharta. Om Jai Jagdish Hare\n\n' +
        'Tum Ho Ek Agochar, Sabke Pranpati, Swami Sabke Pranpati\nKis Vidhi Miloon Dayamay, Kis Vidhi Miloon Dayamay,\nTumko Main Kumati. Om Jai Jagdish Hare\n\n' +
        'Deen-Bandhu Dukh-Harta, Thakur Tum Mere, Swami Rakshak Tum Mere\nApne Haath Uthao, Apni Sharan Lagao,\nDwaar Pada Tere. Om Jai Jagdish Hare\n\n' +
        'Vishay-Vikaar Mitao, Paap Haro Deva, Swami Paap Haro Deva\nShraddha Bhakti Badhao, Shraddha Bhakti Badhao,\nSantan Ki Seva. Om Jai Jagdish Hare',
      meaning: 'Victory to You, Lord of the universe, who removes in a moment the troubles of Your devotees. Whoever meditates on You is rewarded: the sorrow of the mind goes, happiness and plenty come home and the body’s pain ends. You are my mother and father — whose shelter could I seek but Yours? You are the perfect Supreme Self, who knows every heart, the master of all. Ocean of compassion and protector — I am foolish and want rewards; I am Your servant, be kind to me. You are the One beyond the senses, the life of all — how may I, of little understanding, reach You? Friend of the humble, remover of sorrow, my protector — lift Your hand and take me in; I lie at Your door. Wipe away my cravings and faults, take away my sins; increase my faith and devotion and my service to the saintly.' },
  ];
  AR.STARTERS = STARTERS;

  /* ---------------- the tab on the Pooja page ---------------- */
  AR.html = () => {
    const l = PD().texts, s = st(), q = s.q.trim().toLowerCase();
    const list = l.filter(x => (s.kind === 'all' || (s.kind === 'fav' ? x.fav : x.kind === s.kind)) && (!q || [x.title, x.titleHi, x.deity, x.hi, x.en].join(' ').toLowerCase().indexOf(q) >= 0))
      .sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || String(a.deity || '').localeCompare(String(b.deity || '')) || String(a.title).localeCompare(String(b.title)));
    const used = KINDS.filter(k => l.some(x => x.kind === k[0]));
    const today = U.today(), jp = PD().japa[today] || {};
    const tools = '<div class="ar-tools"><button type="button" class="btn small primary" data-act="ar-edit">' + ED.icon('plus') + 'Write an aarti or mantra</button>' +
      (STARTERS.some(x => !l.some(y => y.title === x.title)) ? '<button type="button" class="btn small" data-act="ar-starters">' + ED.icon('sparkle') + 'Add well-known ones</button>' : '') + '</div>' +
      (l.length ? '<div class="ar-filt"><input class="field ar-q" type="search" placeholder="Search — name, deity or a word" value="' + e(s.q) + '" data-change="ar-q" aria-label="Search">' +
        '<div class="seg ar-seg" role="group" aria-label="Show">' + [['all', 'All'], ['fav', '★ Favourites']].concat(used.map(k => [k[0], k[2] + ' ' + k[1]])).map(x => '<button type="button" data-act="ar-kind" data-k="' + x[0] + '" aria-pressed="' + (s.kind === x[0]) + '">' + e(x[1]) + '</button>').join('') + '</div></div>' : '');
    const cards = list.map(x => {
      const k = kind(x.kind);
      return '<article class="ar-card k-' + e(x.kind || 'other') + '"><button type="button" class="ar-open" data-act="ar-read" data-id="' + e(x.id) + '" aria-label="Read ' + e(x.title) + '">' +
        '<span class="ar-ic" aria-hidden="true">' + k[2] + '</span><span class="ar-ct">' + (x.titleHi ? '<b class="ar-thi" lang="hi">' + e(x.titleHi) + '</b>' : '') + '<b class="ar-ten">' + e(x.title) + '</b>' +
        '<span class="hint">' + e([k[1], x.deity, x.when].filter(Boolean).join(' · ')) + (jnow(x.id) ? ' · 📿 ' + jnow(x.id) + (jp[x.id] ? ' (' + jp[x.id] + ' today)' : '') : '') + '</span>' +
        (x.hi || x.en ? '<span class="ar-peek"' + (x.hi ? ' lang="hi"' : '') + '>' + e(first(x.hi || x.en)) + '</span>' : '') + '</span></button>' +
        '<div class="ar-acts"><button type="button" class="icon-btn sm ar-fav' + (x.fav ? ' on' : '') + '" data-act="ar-fav" data-id="' + e(x.id) + '" aria-pressed="' + !!x.fav + '" aria-label="Favourite" title="Favourite">' + (x.fav ? '★' : '☆') + '</button>' +
        '<button type="button" class="icon-btn sm" data-act="ar-edit" data-id="' + e(x.id) + '" aria-label="Edit ' + e(x.title) + '" title="Edit">' + ED.icon('pencil') + '</button></div></article>';
    }).join('');
    return tools + (cards ? '<div class="ar-list">' + cards + '</div>' : l.length ? '<p class="hint">Nothing matches.</p>' :
      '<div class="ar-empty"><span aria-hidden="true">🪔</span><b>Your aartis and mantras, always at hand</b><p class="hint">Write them in Hindi and in English letters, with the meaning if you like — then open one to read it large during pooja, on the phone or the computer. Start with a few well-known ones, or write your own.</p></div>');
  };

  /* 1.26.13: line the Hindi, the English letters and the meaning up verse by verse, however each was typed.
     1) when the three are split into the same number of blank-line blocks, block i goes with block i;
     2) otherwise each is cut into couplets (lines up to a closing ॥ / . / ! / ||, a line ending in । , ; carries on),
        numbered verses (१. / 1.) are lined up by number and the rest in order; the meaning field's own copy of the
        transliteration finds its English couplet by its words, so a "Meaning: …" line lands under the right verse;
     3) otherwise null, and the reader shows the three one after the other. */
  const ALIGN_DEV = '०१२३४५६७८९';
  const aNum = s => String(s).replace(/[०-९]/g, d => ALIGN_DEV.indexOf(d));
  const aBare = l => aNum(l).replace(/[\u{1F300}-\u{1FAFF}☀-➿️‍]/gu, '').trim();
  const aWords = l => aBare(l).split(/\s+/).filter(Boolean).length;
  const isLab = l => { const s = aBare(l);
    return (/^\d{1,3}\s*[.)।:-]?(\s+\S.{0,70})?$/.test(s) && !/[,;।॥|]\s*$/.test(s) && aWords(s) <= 9)
      || (/^[॥|]+[^॥|]*[॥|]+$/.test(s) && aWords(s.replace(/[॥|]/g, '')) <= 1)
      || /^(doha|dohā|दोहा|chaupai|chaupaai|चौपाई|soratha|सोरठा|chhand|छंद|shloka|श्लोक)\s*[\d]*\s*[:.]?$/i.test(s); };
  const labNo = heads => { for (let i = heads.length - 1; i >= 0; i--) { const m = aBare(heads[i]).match(/^(\d{1,3})\s*[.)।:-]?(\s|$)/); if (m && isLab(heads[i])) return +m[1]; } return 0; };
  const closes = l => /(॥|\|\||[.!?])\s*(\d+\s*(॥|\|\|)?)?\s*$/.test(aBare(l));
  const carries = l => /[,;:।|]\s*$/.test(aBare(l));
  const MEAN = /^(meaning|अर्थ|भावार्थ|अनुवाद)\s*[:：–-]\s*/i;
  const ALONE = /^[॥|]+([^॥|]*\S[^॥|]*)[॥|]+$/;   // ॥ जय श्री राम ॥ — a one-line verse
  const couplets = (txt, mField) => {
    const out = [], notes = []; let heads = [], cur = null, inMean = false, inNotes = false;
    String(txt || '').replace(/\r/g, '').split('\n').forEach(raw => {
      const l = raw.trim();
      if (!l) { inMean = false; return; }
      const m = l.match(MEAN);
      if (m) { const u = out[out.length - 1]; if (u && mField) { u.me.push(l); inMean = true; } else notes.push(l); cur = null; return; }
      if (inMean && !isLab(l)) { out[out.length - 1].me.push(l); return; }
      inMean = false;
      const prose = mField && aWords(l) > 16;
      const alone = ALONE.test(aBare(l)) && aWords(aBare(l).replace(/[॥|]/g, '')) >= 2;
      if (!prose && !isLab(l) && (alone || ((closes(l) || carries(l)) && aWords(l) >= 2))) {
        if (!cur || alone) { cur = { heads, v: [], me: [], n: labNo(heads) }; heads = []; out.push(cur); inNotes = false; }
        cur.v.push(l); if (alone || closes(l)) cur = null; return;
      }
      cur = null;
      if (prose) { if (out.length && !heads.length && !inNotes) out[out.length - 1].after = (out[out.length - 1].after || []).concat(l); else { notes.push.apply(notes, heads.concat(l)); heads = []; inNotes = true; } return; }
      heads.push(l);
    });
    if (heads.length) notes.push.apply(notes, heads);
    return { list: out, notes };
  };
  const key = v => (v || []).join(' ').toLowerCase().replace(/[^a-zऀ-ॿ]+/g, '');
  /* pair two couplet lists: numbered verses by number, the rest in order within each stretch between numbers */
  const pairUp = (A, B) => {
    const seg = L => { const g = new Map(); let k = 0; L.forEach(c => { if (c.n) k = c.n; const s = g.get(k) || []; s.push(c); g.set(k, s); }); return g; };
    const ga = seg(A), gb = seg(B), keys = Array.from(new Set(Array.from(ga.keys()).concat(Array.from(gb.keys())))).sort((x, y) => x - y), out = [];
    keys.forEach(k => { const a = ga.get(k) || [], b = gb.get(k) || []; for (let i = 0; i < Math.max(a.length, b.length); i++) out.push([a[i] || null, b[i] || null]); });
    return out;
  };
  AR.align = x => {
    const H = verses(x.hi), E = verses(x.en), M = verses(x.meaning), hasE = E.length > 0, hasM = M.length > 0, base = H.length ? H : E;
    if (!base.length) return null;
    const asLines = s => String(s || '').split('\n').map(t => t.trim()).filter(Boolean);
    // 1) the blocks line up
    if ((!H.length || !hasE || H.length === E.length) && (!hasM || M.length === base.length || M.length === 1 || base.length === 1)) {
      const per = hasM && M.length === base.length;
      const units = base.map((_, i) => ({ hi: asLines(H[i]), en: asLines(E[i]), me: per ? asLines(M[i]) : [], heads: [], eheads: [] }));
      if (hasM && !per) units.push({ hi: [], en: [], me: asLines(x.meaning), heads: [], eheads: [], whole: 'meaning' });
      return units;
    }
    // 2) couplets
    const ch = couplets(x.hi), ce = couplets(x.en), cm = couplets(x.meaning, true);
    const A = H.length ? ch.list : ce.list; if (A.length < 2) return null;
    const pairs = H.length && hasE ? pairUp(ch.list, ce.list) : A.map(c => H.length ? [c, null] : [null, c]);
    const units = pairs.map(([h, en]) => ({ hi: h ? h.v : [], en: en ? en.v : [], me: [], heads: h ? h.heads : [], eheads: en ? en.heads : [], after: (h && h.after || []).concat(en && en.after || []) }));
    if (hasM) {
      // meaning couplets find their verse by the words of the verse they repeat, else in order
      const byKey = new Map(); units.forEach(u => { const k1 = key(u.en.length ? u.en : u.hi); if (k1 && !byKey.has(k1)) byKey.set(k1, u); });
      let next = 0; const extra = [];
      cm.list.forEach(c => {
        let u = byKey.get(key(c.v));
        if (!u && c.me.length) { while (next < units.length && units[next].me.length) next++; u = units[next]; }
        if (u) { u.me = u.me.concat(c.me); if (c.heads.length) u.mheads = c.heads; if (c.after) u.after = (u.after || []).concat(c.after); next = Math.max(next, units.indexOf(u) + 1); }
        else extra.push.apply(extra, c.heads.concat(c.v, c.me, c.after || []));
      });
      // short closing lines after the last explained verse (॥ जय श्री राम ॥ …) are kept together as one verse
      let last = -1; units.forEach((u, i) => { if (u.me.length) last = i; });
      const tail = units.slice(last + 1);
      if (tail.length > 1 && tail.every(u => u.hi.length <= 1 && u.en.length <= 1)) units.splice(last + 1, tail.length, { hi: [].concat(...tail.map(u => u.hi)), en: [].concat(...tail.map(u => u.en)), me: [], heads: [].concat(...tail.map(u => u.heads)), eheads: [].concat(...tail.map(u => u.eheads)) });
      const left = cm.notes.concat(extra);
      if (!units.some(u => u.me.length)) return null;   // nothing could be placed: show the three one after the other
      if (left.length) units.push({ hi: [], en: [], me: left, heads: [], eheads: [], whole: true });
    }
    return units;
  };

  /* ---------------- the reading view ---------------- */
  let wake = null;
  const keepAwake = async on => { try { if (on && 'wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); else if (wake) { await wake.release(); wake = null; } } catch (err) { wake = null; } };
  AR.read = id => {
    const x = PD().texts.find(t => t.id === id); if (!x) return;
    const hasHi = !!String(x.hi || '').trim(), hasEn = !!String(x.en || '').trim(), hasM = !!String(x.meaning || '').trim();
    const hasFull = hasHi && hasM;   // अर्थ सहित: each Hindi verse with its meaning (1.26.13)
    const hasBoth = (hasHi ? 1 : 0) + (hasEn ? 1 : 0) + (hasM ? 1 : 0) >= 2;   // Both: Hindi, English letters and meaning, verse by verse (1.26.13)
    let mode = pref('mode') || 'both'; if (mode === 'full' && !hasFull) mode = 'both'; if (mode === 'both' && !hasBoth) mode = hasHi ? 'hi' : 'en'; if (mode === 'hi' && !hasHi) mode = 'en'; if (mode === 'en' && !hasEn) mode = 'hi';
    let size = +pref('size') || 22, theme = pref('theme') || 'light';
    const isMantra = x.kind === 'mantra'; let keyH = null;
    const modes = [['hi', 'हिन्दी', hasHi], ['en', 'English', hasEn], ['both', 'Both', hasBoth], ['full', 'अर्थ सहित', hasFull], ['meaning', 'Meaning', hasM]].filter(m => m[2]);
    /* 1.26.13: Both = each verse in Hindi, then in English letters, then its meaning, one card per verse;
       अर्थ सहित = Hindi and meaning. When the three cannot be lined up, they follow one another whole. */
    const lng = l => /[\u0900-\u097F]/.test(l) ? 'hi' : 'en';
    const meanHtml = (lines, tag) => '<div class="ar-mean"><span class="ar-mlab">' + tag + '</span>' + lines.map(l => { const t = l.replace(MEAN, ''); return '<p lang="' + lng(t) + '">' + e(t) + '</p>'; }).join('') + '</div>';
    const mTag = lines => { const h = lines.some(l => /^(अर्थ|भावार्थ|अनुवाद)/.test(l) || lng(l) === 'hi'), en = lines.some(l => /^meaning/i.test(l) || lng(l) === 'en'); return h && en ? 'अर्थ · Meaning' : h ? 'अर्थ' : 'Meaning'; };
    const lastLab = L => { for (let i = (L || []).length - 1; i >= 0; i--) if (isLab(L[i])) return L[i]; return ''; };
    const unitHtml = (u, withEn) => {
      if (u.whole) return '<section class="ar-u"><div class="ar-vcard ar-whole"><span class="ar-mlab">' + (u.whole === 'meaning' ? 'अर्थ · Meaning' : 'More') + '</span>' +
        u.me.map(l => { const t = l.replace(MEAN, ''); return aWords(t) <= 8 && !/[.!?।॥,;:]\s*$/.test(aBare(t)) ? '<h4 lang="' + lng(t) + '">' + e(t) + '</h4>' : '<p lang="' + lng(t) + '">' + e(t) + '</p>'; }).join('') + '</div></section>';
      const secs = (u.heads || []).filter(l => !isLab(l)).map(l => '<h3 class="ar-sec" lang="' + lng(l) + '">' + e(l) + '</h3>').join('') +
        (withEn || !hasHi ? (u.eheads || []).filter(l => !isLab(l)).map(l => '<p class="ar-sec ar-sec-en" lang="en">' + e(l) + '</p>').join('') : '');
      const lab = lastLab(u.mheads) || lastLab(u.eheads) || lastLab(u.heads);
      const en = withEn || !u.hi.length ? u.en : [];
      const me = u.me.concat(u.after || []);
      if (!u.hi.length && !en.length && !me.length) return secs ? '<section class="ar-u">' + secs + '</section>' : '';
      return '<section class="ar-u">' + secs + '<div class="ar-vcard">' + (lab ? '<p class="ar-lab">' + e(lab) + '</p>' : '') +
        (u.hi.length ? '<p class="ar-hi" lang="hi">' + e(u.hi.join('\n')) + '</p>' : '') +
        (en.length ? '<p class="ar-tr' + (u.hi.length ? '' : ' solo') + '" lang="en">' + e(en.join('\n')) + '</p>' : '') +
        (me.length ? meanHtml(me, mTag(me)) : '') + '</div></section>';
    };
    const stacked = withEn => [[hasHi, 'हिन्दी', 'hi', x.hi], [withEn && hasEn, 'English', 'en', x.en], [hasM, 'अर्थ · Meaning', 'me', x.meaning]].filter(z => z[0])
      .map(z => '<section class="ar-u"><h3 class="ar-sec">' + z[1] + '</h3><div class="ar-vcard">' + (z[2] === 'me' ? '<div class="ar-mean ar-mean-all">' + verses(z[3]).map(v => '<p lang="' + lng(v) + '">' + e(v) + '</p>').join('') + '</div>'
        : verses(z[3]).map(v => '<p class="' + (z[2] === 'hi' ? 'ar-hi' : 'ar-tr solo') + '" lang="' + z[2] + '">' + e(v) + '</p>').join('')) + '</div></section>').join('');
    const trio = withEn => { let U = null; try { U = AR.align(x); } catch (err) { U = null; } return U ? U.map(u => unitHtml(u, withEn)).join('') : stacked(withEn); };
    const draw = () => {
      const H = verses(x.hi), E = verses(x.en);
      if (mode === 'full' || mode === 'both') return trio(mode === 'both');
      if (mode === 'meaning') return '<div class="ar-meaning">' + e(x.meaning).replace(/\n/g, '<br>') + '</div>';
      return (mode === 'hi' ? H : E).map(v => '<p class="ar-' + mode + '" lang="' + mode + '">' + e(v) + '</p>').join('');
    };
    const k = U.today(), T0 = () => (PD().japa[k] || {})[x.id] || 0;
    const jline = n => { const m = Math.floor(n / 108); return m + ' mala' + (m === 1 ? '' : 's') + ' · ' + n + ' counted · ' + T0() + ' today'; };
    const counter = isMantra ? '<div class="ar-japa"><button type="button" class="ar-jb" data-ar="jp" aria-label="Count one (Space)"><b class="num" id="ar-jn">' + (jnow(x.id) % 108) + '</b><small>of 108</small></button><span class="hint" id="ar-jm">' + jline(jnow(x.id)) + '</span><button type="button" class="btn small ghost" data-ar="jr" title="Start the count again from 0">Reset count</button></div>' : '';
    ED.ui.modal({
      title: x.title, cls: 'ar-modal',
      body: '<div class="ar-reader t-' + theme + '" style="--ar-fs:' + size + 'px">' +
        '<div class="ar-bar"><div class="seg ar-mode" role="group" aria-label="Language">' + modes.map(m => '<button type="button" data-m="' + m[0] + '" aria-pressed="' + (m[0] === mode) + '"' + (m[0] === 'hi' ? ' lang="hi"' : '') + '>' + m[1] + '</button>').join('') + '</div>' +
        '<div class="ar-size" role="group" aria-label="Text size"><button type="button" class="icon-btn" data-ar="-" aria-label="Smaller text">A−</button><button type="button" class="icon-btn" data-ar="+" aria-label="Larger text">A+</button></div>' +
        '<div class="seg ar-theme" role="group" aria-label="Background">' + [['light', '☀️'], ['sepia', '📜'], ['dark', '🌙']].map(t => '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (t[0] === theme) + '" title="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>' +
        '<label class="switch ar-wake"><input type="checkbox" id="ar-wake"><span class="track"></span><span>Keep the screen on</span></label></div>' +
        '<header class="ar-head">' + (x.titleHi ? '<h2 lang="hi">' + e(x.titleHi) + '</h2>' : '') + '<p>' + e([x.title !== x.titleHi ? x.title : '', x.deity, x.when].filter(Boolean).join(' · ')) + '</p></header>' +
        counter + '<div class="ar-text" id="ar-text">' + draw() + '</div>' +
        (x.notes ? '<p class="ar-notes">' + e(x.notes) + '</p>' : '') + (x.link ? '<p class="ar-notes"><a href="' + e(x.link) + '" target="_blank" rel="noopener noreferrer">' + ED.icon('external') + ' Listen / watch</a></p>' : '') + '</div>',
      onClose() { keepAwake(false); if (keyH) document.removeEventListener('keydown', keyH, true); keyH = null; if (isMantra) { try { ED.store.flushNow(); } catch (err) { /* saved on the next change */ } } },
      onMount(el) {
        const R = el.querySelector('.ar-reader'), T = el.querySelector('#ar-text');
        const redraw = () => { T.innerHTML = draw(); };
        el.addEventListener('click', ev => {
          const m = ev.target.closest('[data-m]'), t = ev.target.closest('[data-t]'), b = ev.target.closest('[data-ar]');
          if (m) { mode = m.dataset.m; pref('mode', mode); U.$$('[data-m]', el).forEach(z => z.setAttribute('aria-pressed', String(z === m))); redraw(); }
          if (t) { theme = t.dataset.t; pref('theme', theme); R.className = 'ar-reader t-' + theme; U.$$('[data-t]', el).forEach(z => z.setAttribute('aria-pressed', String(z === t))); }
          if (b && (b.dataset.ar === '+' || b.dataset.ar === '-')) { size = Math.max(14, Math.min(48, size + (b.dataset.ar === '+' ? 2 : -2))); pref('size', size); R.style.setProperty('--ar-fs', size + 'px'); }
          if (b && b.dataset.ar === 'jp') count(1);
          if (b && b.dataset.ar === 'jr') { if (!jnow(x.id)) return; ED.store.checkpoint('Reset jaap count'); PD().japaNow[x.id] = { n: 0, updatedAt: Date.now() }; ED.store.commit({ silent: true }); count(0); ED.ui.undoToast('Count reset to 0'); }
        });
        const count = d => {
          if (d) { const p = PD(), base = jnow(x.id), j = p.japa[k] = p.japa[k] || {}; j[x.id] = (j[x.id] || 0) + d; p.japaNow[x.id] = { n: base + d, updatedAt: Date.now() }; }
          const n = jnow(x.id), jn = el.querySelector('#ar-jn'), jm = el.querySelector('#ar-jm');
          if (jn) { jn.textContent = n % 108; jm.textContent = jline(n); }
          if (d && n % 108 === 0) { ED.ui.toast('📿 A mala of 108 complete'); try { if (navigator.vibrate) navigator.vibrate(120); } catch (err) { /* ignore */ } }
          if (d) ED.store.commit({ silent: true });
        };
        // Space / Enter counts wherever the focus is while the reader is open (not while typing)
        keyH = ev => { if (isMantra && (ev.key === ' ' || ev.key === 'Enter') && !(ev.target.closest && ev.target.closest('input[type=text], input[type=search], input:not([type]), textarea, select, a, [contenteditable]'))) { ev.preventDefault(); ev.stopPropagation(); count(1); } };
        document.addEventListener('keydown', keyH, true);
        if (isMantra) setTimeout(() => { const jb = el.querySelector('.ar-jb'); if (jb) jb.focus(); }, 60);
        el.querySelector('#ar-wake').addEventListener('change', ev => keepAwake(ev.target.checked));
      },
    });
  };

  /* ---------------- writing one ---------------- */
  AR.edit = id => {
    const x = id ? PD().texts.find(t => t.id === id) : null;
    FX().form({
      title: x ? 'Aarti / mantra' : 'Write an aarti or mantra', wide: true,
      intro: 'Leave a blank line between verses: the reading view then shows the Hindi and the English verse by verse. To type Hindi, switch your phone’s keyboard to हिन्दी, or use Google Input Tools / Windows Hindi keyboard on the computer.',
      data: x || { kind: 'aarti', deity: '' },
      fields: [{ k: 'title', label: 'Name (English)', req: true, ph: 'e.g. Om Jai Jagdish Hare, Hanuman Chalisa' }, { k: 'titleHi', label: 'Name (Hindi)', ph: 'ॐ जय जगदीश हरे' },
        { k: 'kind', label: 'Kind', type: 'select', options: KINDS.map(k => [k[0], k[2] + ' ' + k[1]]) }, { k: 'deity', label: 'Deity', list: DEITIES },
        { k: 'when', label: 'When', ph: 'e.g. Tuesday evening, 108 times, before study' },
        { k: 'hi', label: 'Text in Hindi (Devanagari)', type: 'textarea', rows: 9 }, { k: 'en', label: 'Text in English letters', type: 'textarea', rows: 7 },
        { k: 'meaning', label: 'Meaning', type: 'textarea', rows: 3 }, { k: 'notes', label: 'Notes', type: 'textarea', rows: 2 }, { k: 'link', label: 'Audio / video link', ph: 'YouTube or any link' }],
      mount(el) { U.$$('textarea[id$="-hi"], input[id$="-titleHi"]', el).forEach(t => { t.setAttribute('lang', 'hi'); t.classList.add('ar-in-hi'); }); },
      check: v => !String(v.hi || '').trim() && !String(v.en || '').trim() ? 'Write the text in Hindi or in English letters' : '',
      del: x ? async () => { if (!await ED.ui.confirm({ title: 'Delete', message: 'Delete “' + x.title + '”?', ok: 'Delete', danger: true })) return false; ED.store.checkpoint('Aarti'); PD().texts = PD().texts.filter(t => t !== x); ED.store.commit(); ED.ui.undoToast('Deleted: ' + x.title); } : null,
      save(v, api) {
        if (v.link && !/^https?:\/\//i.test(v.link)) v.link = 'https://' + v.link;
        ED.store.checkpoint(x ? 'Aarti' : 'New aarti');
        if (x) Object.assign(x, v, { updatedAt: Date.now() }); else PD().texts.push(Object.assign({ id: U.uid('ar'), fav: false, createdAt: Date.now(), updatedAt: Date.now() }, v));
        ED.store.commit(); api.close();
      },
    });
  };
  AR.addStarters = () => {
    const have = new Set(PD().texts.map(t => t.title)), add = STARTERS.filter(s => !have.has(s.title));
    if (!add.length) { ED.ui.toast('They are all in your list already'); return; }
    ED.store.checkpoint('Aartis');
    add.forEach(s => PD().texts.push(Object.assign({ id: U.uid('ar'), fav: false, starter: true, createdAt: Date.now(), updatedAt: Date.now() }, s)));
    ED.store.commit(); ED.ui.undoToast(U.plural(add.length, 'text') + ' added — edit any of them to match your own book');
  };
  A['ar-edit'] = el => AR.edit(el && el.dataset && el.dataset.id);
  A['ar-read'] = el => AR.read(el.dataset.id);
  A['ar-starters'] = () => AR.addStarters();
  A['ar-kind'] = el => { st().kind = el.dataset.k; ED.app.render(); };
  A['ar-fav'] = el => { const x = PD().texts.find(t => t.id === el.dataset.id); if (!x) return; x.fav = !x.fav; x.updatedAt = Date.now(); ED.store.commit(); };
  CH['ar-q'] = el => { st().q = el.value; setTimeout(() => { ED.app.render(); const i = document.querySelector('.ar-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); };
})();
