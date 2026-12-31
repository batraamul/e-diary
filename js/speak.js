/* E-Diary — speak an entry, in Hindi or English (1.26.17.42): the microphone beside "Add Task" and More → Speak an entry on the phone.
   The browser's own speech service writes down what is said (Chrome, Edge, Safari); SK.read() finds the kind of entry, the day, the time and
   the amount; everything can be corrected before it is saved. Without that service the box takes typing or the keyboard's microphone.
   Nothing is sent or kept by the diary itself: only the entry that you save. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc, SK = (ED.speak = {}), D = () => ED.store.data;
  const LK = 'e-diary-speak-lang', Rec = () => window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------------- understanding ---------------- */
  const HN = { 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6, 'छे': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'पन्द्रह': 15, 'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20, 'पच्चीस': 25, 'तीस': 30, 'पैंतीस': 35, 'चालीस': 40, 'पैंतालीस': 45, 'पचास': 50, 'साठ': 60, 'सत्तर': 70, 'पचहत्तर': 75, 'अस्सी': 80, 'नब्बे': 90, 'डेढ़': 1.5, 'ढाई': 2.5 }, HM = { 'सौ': 100, 'हज़ार': 1000, 'हजार': 1000, 'लाख': 100000 };
  const EM = { hundred: 100, thousand: 1000, lakh: 100000, lakhs: 100000 };
  /* digits for Devanagari digits and for number words: "पाँच सौ पचास" → 550, "2 thousand" → 2000 */
  SK.digits = s => {
    s = s.replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).replace(/(\d),(?=\d)/g, '$1'); const w = s.split(/(\s+)/), out = []; let cur = null, tot = 0;
    const flush = () => { if (cur != null || tot) { out.push(String(+(tot + (cur || 0)).toFixed(2)), ' '); cur = null; tot = 0; } };
    w.forEach(x => { if (!x.trim()) { if (cur == null && !tot) out.push(x); return; } const low = x.toLowerCase(), n = x in HN ? HN[x] : /^\d+(\.\d+)?$/.test(x) ? +x : null, m = HM[x] || EM[low]; if (m) { const v = (cur == null ? 1 : cur) * m; tot += v; cur = null; return; } if (n != null) { if (cur != null) flush(); cur = n; return; } flush(); out.push(x); }); flush(); return out.join('').replace(/\s+/g, ' ').trim();
  };
  const DAY = [['sunday', 'रविवार', 'इतवार'], ['monday', 'सोमवार'], ['tuesday', 'मंगलवार'], ['wednesday', 'बुधवार'], ['thursday', 'गुरुवार', 'गुरूवार', 'वीरवार', 'बृहस्पतिवार'], ['friday', 'शुक्रवार'], ['saturday', 'शनिवार']];
  const MON = [['january', 'jan', 'जनवरी'], ['february', 'feb', 'फरवरी', 'फ़रवरी'], ['march', 'mar', 'मार्च'], ['april', 'apr', 'अप्रैल'], ['may', 'मई'], ['june', 'jun', 'जून'], ['july', 'jul', 'जुलाई'], ['august', 'aug', 'अगस्त'], ['september', 'sep', 'sept', 'सितंबर', 'सितम्बर'], ['october', 'oct', 'अक्टूबर', 'अक्तूबर'], ['november', 'nov', 'नवंबर', 'नवम्बर'], ['december', 'dec', 'दिसंबर', 'दिसम्बर']];
  const B = '(?<![\\p{L}\\p{M}\\p{N}])', Z = '(?![\\p{L}\\p{M}\\p{N}])', rx = (p, f) => new RegExp(B + '(?:' + p + ')' + Z, 'iu' + (f || ''));
  SK.read = (said, now) => {
    now = now || U.today(); let s = SK.digits(String(said || '').trim().replace(/[।.!?]+$/, '')), kind = 'task', date = null, time = null, amount = null, past = false; const cut = r => { const m = s.match(r); if (m) s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); return m; };
    let m = cut(new RegExp('(?:₹|' + B + '(?:rs\\.?|rupees?|inr))\\s*(\\d+(?:\\.\\d+)?)', 'iu')) || cut(new RegExp('(\\d+(?:\\.\\d+)?)\\s*(?:₹|(?:rs\\.?|rupees?|rupaye|rupay|रुपये|रुपए|रूपये|रुपया|रुपयों|रु\\.?)' + Z + ')(?:\\s*(?:का|की|के|में)' + Z + ')?', 'iu')); if (m) amount = +m[1];
    const inc = rx('received|got|credited|salary|refund|मिला|मिले|मिली|आया|आये|आए|प्राप्त|वेतन').test(s), spent = rx('spent|spend|paid|pay|bought|kharch|खर्च|खर्चा|दिया|दिये|दिए|भरा|खरीदा|खरीदी|खरीदे|ख़र्च').test(s);
    if (amount != null && (inc || spent || !rx('remind|call|meet|याद|मिलना').test(s))) { kind = inc && !spent ? 'income' : 'expense'; past = true; }
    else if (cut(/^(?:dear diary|diary|डायरी में लिखो|डायरी|प्रिय डायरी)[\s,:]+/iu)) kind = 'diary';
    else if (cut(/^(?:grocery|groceries|shopping list|किराना|राशन)[\s,:]+(?:list[\s,:]+)?/iu)) kind = 'groc';
    else if (cut(/^(?:note|नोट|नोट करो)[\s,:]+/iu)) kind = 'note';
    if (kind === 'task') cut(/^(?:please\s+)?(?:remind me to|remind me|remember to|add (?:a )?task|task|याद दिलाना कि|याद दिलाओ|मुझे याद दिलाना)[\s,:]+/iu);
    if (kind !== 'diary' && kind !== 'note' && kind !== 'groc') {
      if (cut(rx('day after tomorrow|परसों'))) date = U.addDays(now, past ? -2 : 2); else if (cut(rx('today|aaj|आज'))) date = now; else if (cut(rx('yesterday'))) date = U.addDays(now, -1); else if (cut(rx('tomorrow'))) date = U.addDays(now, 1); else if (cut(rx('kal|कल'))) date = U.addDays(now, past ? -1 : 1);
      else if ((m = cut(new RegExp(B + '(?:in\\s+|after\\s+)?(\\d{1,3})\\s*(?:days?|दिन|दिनों)(?:\\s*(?:later|बाद|में))?' + Z, 'iu')))) date = U.addDays(now, past ? -+m[1] : +m[1]);
      else {
        for (let i = 0; i < 12 && !date; i++) { const mo = MON[i].join('|'); m = cut(new RegExp(B + '(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:' + mo + ')' + Z + '(?:\\s*(20\\d\\d))?(?:\\s*(?:को|तक))?', 'iu')) || (i === 4 ? null : cut(new RegExp(B + '(?:on\\s+)?(?:' + mo + ')\\s+(\\d{1,2})(?:st|nd|rd|th)?' + Z + '(?:\\s*(20\\d\\d))?', 'iu'))); if (m) { let y = +(m[2] || now.slice(0, 4)), k = y + '-' + U.pad(i + 1) + '-' + U.pad(+m[1]); if (!U.isKey(k)) break; if (!m[2] && !past && k < now) k = (y + 1) + k.slice(4); if (!m[2] && past && k > now) k = (y - 1) + k.slice(4); date = k; } }
        for (let i = 0; i < 7 && !date; i++) if (cut(rx('(?:(?:on|next|this|last|अगले|इस|पिछले)\\s+)?(?:' + DAY[i].join('|') + ')(?:\\s+को)?'))) { const d = (i - U.dow(now) + 7) % 7; date = past ? U.addDays(now, d ? d - 7 : 0) : U.addDays(now, d || 7); }
      }
      let half = 0, h = null, mi = 0, ap = ''; const part = { 'सुबह': 'am', 'सवेरे': 'am', 'दोपहर': 'pm', 'शाम': 'pm', 'रात': 'pm', morning: 'am', afternoon: 'pm', evening: 'pm', night: 'pm' };
      m = cut(new RegExp(B + '(?:(सुबह|सवेरे|दोपहर|शाम|रात)\\s*(?:को\\s*)?)?(साढ़े\\s*|सवा\\s*|पौने\\s*)?(\\d{1,2}(?:\\.5)?)(?::(\\d{2}))?\\s*(?:बजे|बजकर|baje)' + Z + '(?:\\s*(?:तक|पर))?', 'iu')); if (m) { h = +m[3]; if (h % 1) { h = Math.floor(h); half = 30; } mi = +(m[4] || half); if (m[2]) { const q = m[2].trim(); if (q === 'साढ़े') mi = 30; else if (q === 'सवा') mi = 15; else { h -= 1; mi = 45; } } ap = m[1] ? part[m[1]] : ''; if (m[1] === 'दोपहर' && h > 10) ap = h === 12 ? 'pm' : 'am'; }
      else if ((m = cut(new RegExp(B + '(?:at\\s+|by\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?\\s*(a\\.?m\\.?|p\\.?m\\.?)(?![\\p{L}\\p{M}\\p{N}])', 'iu')) || cut(new RegExp(B + 'at\\s+(\\d{1,2})(?:[:.](\\d{2}))?(?:\\s*o.?clock)?' + Z, 'iu')) || cut(new RegExp(B + '(\\d{1,2}):(\\d{2})' + Z, 'iu')))) { h = +m[1]; mi = +(m[2] || 0); ap = (m[3] || '').toLowerCase().replace(/\./g, ''); }
      if (h != null) { const pt = !ap && cut(rx('(?:in the\\s+)?(morning|afternoon|evening|night)')); if (pt) ap = part[pt[0].toLowerCase().replace('in the ', '').trim()]; if (!ap && h >= 1 && h <= 6) ap = 'pm'; if (ap === 'pm' && h < 12) h += 12; if (ap === 'am' && h === 12) h = 0; if (h < 24 && mi < 60) time = U.pad(h) + ':' + U.pad(mi); }
      if (kind !== 'task') { cut(/^(?:i\s+)?(?:have\s+)?(?:spent|spend|paid|received|got|bought|मैंने|मैने)\s*/iu); cut(rx('खर्च|ख़र्च|खर्चा|दिया|दिये|दिए|किया|किये|किए|मिला|मिले|मिली|आया')); cut(rx('किया|किये|किए|हुआ|हुए')); cut(rx('spent|paid|received')); cut(/^(?:on|for|from|to|of|पर|में|का|के|की)\s+/iu); cut(/\s+(?:पर|में|का|के|की|on|for)$/iu); }
    }
    s = s.replace(/\s+([,.])/g, '$1').replace(/^[\s,.:-]+|[\s,:-]+$/g, '').replace(/\s+(?:को|at|on|by)$/iu, '').trim(); if (/^[a-z]/.test(s)) s = s.charAt(0).toUpperCase() + s.slice(1);
    return { kind, text: s, date, time, amount };
  };

  /* ---------------- saving ---------------- */
  const KINDS = [['task', 'Task'], ['expense', 'Money spent'], ['income', 'Money received'], ['groc', 'Grocery'], ['diary', 'Diary page'], ['note', 'Note']];
  SK.save = v => {
    const d = D(), M = ED.model, k = v.date || U.today(), now = Date.now(); ED.store.checkpoint('Spoken entry');
    if (v.kind === 'task') { const t = M.addTask({ title: v.text, date: k, time: v.time || null, prio: d.settings.defaultPrio }); ED.store.commit(); return 'Task ' + M.code(t) + ' on ' + U.fmtDM(k) + (v.time ? ', ' + ED.fx.time(v.time) : ''); }
    if (v.kind === 'expense' || v.kind === 'income') { ED.finance.addRecord({ date: k, type: v.kind, amount: v.amount, desc: v.text, categoryId: v.cat, accountId: (d.finance.accounts[0] || {}).id || null }); ED.store.commit(); return ED.finance.money(v.amount) + ' in Money, ' + U.fmtDM(k); }
    if (v.kind === 'groc') { const l = d.lists.groc, items = v.text.split(/\s*(?:,|\band\b|और|\n)\s*/iu).map(x => x.trim()).filter(Boolean); let g = l.filter(x => !x.boughtOn && (!x.date || x.date >= U.addDays(U.today(), -7))).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0]; if (!g) { g = { id: U.uid('gl'), items: [], notes: '', createdAt: now, name: 'Groceries, ' + U.fmtShort(U.today()), date: U.today(), budget: 0 }; l.push(g); } items.forEach(x => g.items.push({ id: U.uid('gi'), text: x, qty: '', unit: '', cat: 'Other', price: 0, done: false })); g.updatedAt = now; ED.store.commit(); return U.plural(items.length, 'item') + ' in “' + g.name + '”'; }
    if (v.kind === 'diary') { const h = d.dayNotes[k] || ''; d.dayNotes[k] = h + '<p>' + e(v.text) + '</p>'; ED.store.commit(); return 'Diary page of ' + U.fmtDM(k); }
    d.notes.push({ id: U.uid('n'), title: v.text.split(/\s+/).slice(0, 7).join(' '), html: '<p>' + e(v.text) + '</p>', notebookId: (d.notebooks[0] || {}).id || null, createdAt: now, updatedAt: now }); ED.store.commit(); return 'Note saved';
  };

  /* ---------------- the window ---------------- */
  SK.open = () => {
    let rec = null, on = false, base = '', lang = U.lsGet(LK, '') || (/^hi/i.test(navigator.language || '') ? 'hi-IN' : 'en-IN'), touched = {}, v = SK.read(''); const has = !!Rec();
    ED.ui.modal({ title: 'Speak an entry', cls: 'st-modal sk-modal', body: '<div class="sk-top"><button type="button" class="sk-mic" data-sk="mic" aria-pressed="false">' + ED.icon('mic') + '</button><div><b class="sk-st" role="status">' + (has ? 'Press the microphone and speak' : 'Type here, or use the microphone of your keyboard') + '</b><div class="seg" role="group" aria-label="Language">' + [['en-IN', 'English'], ['hi-IN', 'हिन्दी']].map(l => '<button type="button" data-sk="lang" data-k="' + l[0] + '" aria-pressed="' + (l[0] === lang) + '">' + l[1] + '</button>').join('') + '</div></div></div>' +
      '<textarea id="sk-said" class="field" rows="2" aria-label="What you said" placeholder="Pay the electricity bill tomorrow at 5 pm · 250 rupees on vegetables · कल सुबह 9 बजे बैंक जाना है"></textarea><div class="seg sk-kinds" role="group" aria-label="Save as">' + KINDS.map(k => '<button type="button" data-sk="kind" data-k="' + k[0] + '">' + k[1] + '</button>').join('') + '</div><div class="spk-f st-grid"></div>' + (has ? '<p class="hint">Your browser’s speech service turns the voice into text. The diary keeps only what you save.</p>' : ''),
      footer: '<span class="grow"></span><button type="button" class="btn" data-mclose>Close</button><button type="button" class="btn primary" data-sk="save">Save</button>', onClose() { on = false; if (rec) { try { rec.abort(); } catch (err) { /* ended */ } } },
      onMount(el, api) {
        const said = el.querySelector('#sk-said'), box = el.querySelector('.spk-f'), stt = el.querySelector('.sk-st'), mic = el.querySelector('.sk-mic'); if (!has) mic.disabled = true;
        const money = () => v.kind === 'expense' || v.kind === 'income';
        const paint = () => {
          U.$$('[data-sk=kind]', el).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === v.kind))); const F = ED.finance;
          box.innerHTML = '<label class="lbl" for="sk-t">' + ({ groc: 'Items', diary: 'Words', note: 'Words' }[v.kind] || (money() ? 'For' : 'Task')) + '</label><input id="sk-t" class="field" value="' + e(v.text) + '">' + (money() ? '<label class="lbl" for="sk-a">Amount</label><input id="sk-a" class="field num" type="number" min="0" step="any" value="' + (v.amount == null ? '' : v.amount) + '"><label class="lbl" for="sk-c">Category</label><select id="sk-c" class="field">' + F.catsOf(v.kind).map(c => ED.fx.opt(c.id, (c.icon ? c.icon + ' ' : '') + c.name, c.id === v.cat)).join('') + '</select>' : '') +
            (v.kind === 'groc' || v.kind === 'note' ? '' : '<label class="lbl" for="sk-d">Day</label><input id="sk-d" class="field" type="date" value="' + (v.date || U.today()) + '">') + (v.kind === 'task' ? '<label class="lbl" for="sk-h">Time</label><input id="sk-h" class="field" type="time" value="' + (v.time || '') + '">' : '');
        };
        const read = () => { const n = SK.read(said.value); if (touched.kind) n.kind = v.kind; v = n; if (money()) v.cat = ED.finance.guess(v.text, v.kind) || (v.kind === 'income' ? (ED.finance.catsOf('income')[0] || {}).id : 'fc-other'); paint(); };
        const pull = () => { const g = id => el.querySelector('#sk-' + id); v.text = g('t').value.trim(); if (g('a')) v.amount = g('a').value === '' ? null : +g('a').value; if (g('c')) v.cat = g('c').value; if (g('d')) v.date = U.isKey(g('d').value) ? g('d').value : null; if (g('h')) v.time = g('h').value || null; };
        const state = t => { mic.classList.toggle('on', on); mic.setAttribute('aria-pressed', String(on)); mic.setAttribute('aria-label', on ? 'Stop listening' : 'Start listening'); if (t) stt.textContent = t; };
        const start = () => {
          if (!has || on) return; const R = Rec(); rec = new R(); rec.lang = lang; rec.continuous = true; rec.interimResults = true; base = said.value.trim();
          rec.onresult = ev => { let t = ''; for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript + ' '; said.value = (base ? base + ' ' : '') + t.replace(/\s+/g, ' ').trim(); read(); };
          rec.onerror = ev => { on = false; state({ 'not-allowed': 'The microphone is not allowed for this address. Allow it in the browser’s site settings.', 'service-not-allowed': 'The microphone is not allowed for this address.', network: 'The speech service needs the internet. Type instead.', 'no-speech': 'Nothing was heard. Press the microphone and try again.', 'audio-capture': 'No microphone was found.' }[ev.error] || 'Listening stopped. Press the microphone to go on.'); };
          rec.onend = () => { if (on) { on = false; state(said.value.trim() ? 'Check it and press Save' : 'Press the microphone and speak'); } };
          try { rec.start(); on = true; state('Listening…'); } catch (err) { state('The microphone could not be started.'); }
        };
        const stop = () => { if (rec && on) { on = false; try { rec.stop(); } catch (err) { /* ended */ } state('Check it and press Save'); } };
        said.addEventListener('input', () => read());
        el.addEventListener('click', ev => {
          const b = ev.target.closest('[data-sk]'); if (!b) return; const k = b.dataset.sk;
          if (k === 'mic') { if (on) stop(); else start(); }
          if (k === 'lang') { lang = b.dataset.k; U.lsSet(LK, lang); U.$$('[data-sk=lang]', el).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.k === lang))); if (on) { stop(); setTimeout(start, 350); } }
          if (k === 'kind') { pull(); touched.kind = 1; v.kind = b.dataset.k; if (money()) v.cat = ED.finance.guess(v.text, v.kind) || (ED.finance.catsOf(v.kind)[0] || {}).id; paint(); }
          if (k === 'save') { stop(); pull(); if (!v.text) { ED.ui.toast('Say or type something first'); return; } if (money() && !(v.amount > 0)) { ED.ui.toast('Enter the amount'); return; } const m = SK.save(v); api.close(); ED.ui.undoToast('Saved: ' + m); }
        });
        read(); state(); if (has) start(); else said.focus();
      } });
  };
  (ED.actions = ED.actions || {}).speak = () => SK.open();
})();
