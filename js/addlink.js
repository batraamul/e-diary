/* E-Diary — add anything by its link (added in 1.26.17.12; used by js/research.js and js/scibits.js).
   Paste a link (paper, article, video, PDF, web page, code…), a DOI or an arXiv number; the diary looks up what it is,
   fills in the form, and you check it and save. Nothing is looked up until you press the button. Asked, in this order:
     • a DOI in the link (doi.org, Nature, Springer, Wiley, ACM, PLOS…)   Crossref, then DataCite; OpenAlex for the abstract
     • arXiv                                                             DataCite
     • ScienceDirect, PubMed                                             Crossref (article number) / NCBI → its DOI
     • YouTube, Vimeo                                                    their own oEmbed service
     • Wikipedia                                                         its summary service
     • anything else                                                     Jina Reader (r.jina.ai), then Microlink — free, no
                                                                         key; a paper found this way is completed from Crossref
   Links that only you can open (Google Drive / Docs, mail, OneDrive, an office network) are never sent to these
   services. When nothing can be read, the form still opens with the link and a title made from it. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const AL = (ED.addLink = {});
  const enc = encodeURIComponent;
  const RS = () => ED.research;

  AL.KINDS = [['paper', '📄 Paper'], ['web', '🌐 Web page / article'], ['video', '🎬 Video'], ['pdf', '📕 PDF / document'], ['code', '💾 Code / dataset'], ['other', '🔗 Other']];
  AL.kindLabel = k => (AL.KINDS.find(x => x[0] === k) || ['', ''])[1];

  /* ---------------- reading an address ---------------- */
  AL.unsafe = s => /^\s*(javascript|data|vbscript|blob):/i.test(String(s || ''));
  /* what was pasted → a clean http(s) address ('' when there is none in it) */
  AL.norm = s => {
    s = String(s || '').trim();
    const m = s.match(/https?:\/\/[^\s<>"]+/i), ax = s.match(/^arxiv\s*:\s*(\d{4}\.\d{4,5}(v\d+)?)$/i);
    if (m) {
      s = m[0].replace(/[.,;]+$/, '');
      while (/[)\]]$/.test(s) && (s.match(/[)\]]/g) || []).length > (s.match(/[([]/g) || []).length) s = s.slice(0, -1);
    } else if (ax) s = 'https://arxiv.org/abs/' + ax[1];
    else if (/^(doi\s*:?\s*)?10\.\d{4,9}\/\S+$/i.test(s)) s = 'https://doi.org/' + s.replace(/^doi\s*:?\s*/i, '');
    else if (/^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(:\d+)?([/?#]\S*)?$/i.test(s)) s = 'https://' + s;
    else return '';
    try {
      const u = new URL(s); if (!/^https?:$/.test(u.protocol)) return '';
      const drop = Array.from(u.searchParams.keys()).filter(k => /^(utm_\w+|fbclid|gclid|igshid|mc_cid|mc_eid)$/i.test(k));
      if (drop.length) drop.forEach(k => u.searchParams.delete(k));
      return u.href;
    } catch (err) { return ''; }
  };
  AL.isLink = s => { s = String(s || '').trim(); return !/\s/.test(s) && /^(https?:\/\/|doi:|arxiv:|10\.\d{4,9}\/)/i.test(s) && !!AL.norm(s); };
  const U_ = s => { try { return new URL(s); } catch (err) { return null; } };
  const host = u => u.hostname.toLowerCase().replace(/^(www|m|mobile)\./, '');
  AL.host = s => { const u = U_(s); return u ? host(u) : ''; };
  const dec = s => { try { return decodeURIComponent(s); } catch (err) { return s; } };
  /* the DOI inside a publisher's address */
  AL.doi = s => {
    const u = U_(s), cut = x => { const m = String(x || '').match(/10\.\d{4,9}\/[^\s"<>]+/); return m ? m[0].replace(/\/(full|pdf|epdf|pdfdirect|abstract|abs|epub|html|references|meta|summary|figures|fulltext)(\/.*)?$/i, '').replace(/\.pdf$/i, '').replace(/[.,;/]+$/, '') : ''; };
    if (!u) return cut(s);
    const h = host(u);
    let d = cut(dec(u.pathname)) || cut(u.searchParams.get('doi')) || cut(u.searchParams.get('id'));
    if (d && /(bio|med)rxiv\.org$/.test(h)) d = d.replace(/v\d+(\..*)?$/, '');
    if (!d && h === 'nature.com') { const m = u.pathname.match(/^\/articles\/([a-z]*\d[\w.-]+?)(\.pdf)?$/i); if (m) d = '10.1038/' + m[1]; }
    return d;
  };
  const arxivId = u => /(^|\.)arxiv\.org$/.test(host(u)) ? (u.pathname.match(/^\/(?:abs|pdf|html)\/(.+?)(?:v\d+)?(?:\.pdf)?\/?$/i) || [])[1] || '' : '';
  const ytId = u => { const h = host(u); return h === 'youtu.be' ? u.pathname.slice(1).split('/')[0] : /(^|\.)youtube(-nocookie)?\.com$/.test(h) ? u.searchParams.get('v') || (u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/) || [])[1] || '' : ''; };
  /* two addresses of the same thing have the same key */
  AL.key = s => {
    const u = U_(s); if (!u) return String(s || '').trim().toLowerCase();
    const y = ytId(u), a = arxivId(u); if (y) return 'yt:' + y; if (a) return 'arxiv:' + a.toLowerCase();
    const d = AL.doi(s); if (d) { const ax = d.match(/^10\.48550\/arxiv\.(.+)$/i); return ax ? 'arxiv:' + ax[1].toLowerCase() : 'doi:' + d.toLowerCase(); }
    return host(u) + dec(u.pathname).replace(/\/+$/, '') + u.search;
  };
  AL.same = (a, b) => !!a && !!b && AL.key(a) === AL.key(b);
  /* only you can open these — they are not sent anywhere */
  AL.isPrivate = s => {
    const u = U_(s); if (!u) return true; const h = u.hostname.toLowerCase();
    return !!(u.username || u.password) || !/\./.test(h) || /^\[/.test(h) || /^(\d+\.){3}\d+$/.test(h) || /\.(local|lan|internal|intranet|corp|home)$/.test(h) ||
      /^(drive|docs|mail|calendar|photos|keep|meet|sites)\.google\.com$/.test(h) || /(^|\.)(sharepoint\.com|1drv\.ms|onedrive\.live\.com|dropbox\.com|outlook\.(office|live|office365)\.com)$/.test(h);
  };
  const PAPERS = /(^|\.)(ieeexplore\.ieee\.org|sciencedirect\.com|springer\.com|springeropen\.com|wiley\.com|tandfonline\.com|dl\.acm\.org|mdpi\.com|nature\.com|science\.org|researchgate\.net|academia\.edu|semanticscholar\.org|jstor\.org|sagepub\.com|iopscience\.iop\.org|aip\.org|aps\.org|optica\.org|copernicus\.org|ametsoc\.org|cambridge\.org|academic\.oup\.com|frontiersin\.org|plos\.org|biorxiv\.org|medrxiv\.org|ssrn\.com|hindawi\.com|pubmed\.ncbi\.nlm\.nih\.gov|pmc\.ncbi\.nlm\.nih\.gov|openreview\.net|aclanthology\.org|thecvf\.com|worldscientific\.com|ias\.ac\.in)$/;
  AL.kindOf = s => {
    const u = U_(s); if (!u) return 'other'; const h = host(u);
    if (AL.doi(s) || arxivId(u)) return 'paper';
    if (/\.pdf$/i.test(u.pathname)) return 'pdf';
    if (PAPERS.test(h)) return 'paper';
    if (ytId(u) || /(^|\.)(youtube\.com|vimeo\.com|ted\.com|dailymotion\.com)$/.test(h) || /\.(mp4|webm|mov)$/i.test(u.pathname)) return 'video';
    if (/(^|\.)(github\.com|gitlab\.com|bitbucket\.org|kaggle\.com|huggingface\.co|zenodo\.org|figshare\.com|colab\.research\.google\.com)$/.test(h)) return 'code';
    if (/\.(docx?|pptx?|xlsx?|epub|txt|csv)$/i.test(u.pathname) || h === 'docs.google.com') return 'pdf';
    return 'web';
  };
  /* a readable title from the address itself */
  AL.slug = s => {
    const u = U_(s); if (!u) return '';
    const best = u.pathname.split('/').map(x => dec(x).replace(/\.[a-z0-9]{2,5}$/i, '').replace(/^\d+[_-]/, '').split(/[-_+\s]+/).filter(Boolean)).filter(w => w.filter(x => /^[a-zÀ-ɏऀ-ॿ]{2,}$/i.test(x)).length >= 2).sort((a, b) => b.length - a.length)[0];
    if (!best) return '';
    const t = best.filter((x, i) => !(i === best.length - 1 && /^[0-9a-f]{6,}$/i.test(x) && /\d/.test(x))).join(' '); return t.charAt(0).toUpperCase() + t.slice(1);
  };

  /* ---------------- looking it up ---------------- */
  const getJSON = async (url, ms, opt) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 15000);
    try { const r = await fetch(url, Object.assign({ signal: c.signal }, opt || {})); if (!r.ok) { const er = new Error('HTTP ' + r.status); er.status = r.status; throw er; } return await r.json(); }
    finally { clearTimeout(t); }
  };
  const one = v => String(Array.isArray(v) ? v[0] || '' : v == null ? '' : v).trim();
  const flat = s => one(s).replace(/\s+/g, ' ').trim();
  const people = v => { const l = (Array.isArray(v) ? v : v ? [v] : []).map(x => String(x).replace(/^by\s+/i, '').trim()).filter(x => x && !/^https?:/.test(x)).map(x => { const m = x.match(/^([^,]+),\s*([^,]+)$/); return m ? m[2] + ' ' + m[1] : x; }); return l.length > 4 ? l.slice(0, 3).join(', ') + ' et al.' : l.join(', '); };
  const day = s => { const m = one(s).match(/^(\d{4})(?:[-/](\d{1,2})(?:[-/](\d{1,2}))?)?/); return m ? m[1] + (m[2] ? '-' + U.pad(+m[2]) + (m[3] ? '-' + U.pad(+m[3]) : '') : '') : ''; };
  const http = s => { const u = U_(s); return u && /^https?:$/.test(u.protocol) ? u.href : ''; };
  const BLOCK = /^(just a moment|attention required|access (to this page has been )?denied|checking your|are you a robot|robot check|security check|verify(ing)? |please verify|error 4\d\d|4\d\d\b|5\d\d\b|page not found|not found|forbidden|sign in|log ?in\b|redirecting|before you continue)/i;
  const noSite = (t, site) => {        // "Title | BBC News" → "Title"
    const m = t.match(/^(.{8,}?)\s+[|–—·-]\s+([^|–—·]{2,40})$/); if (!m) return t;
    const a = m[2].toLowerCase().replace(/[^a-z0-9]/g, ''), b = String(site || '').toLowerCase().replace(/[^a-z0-9]/g, ''); return a && b && (b.indexOf(a) >= 0 || a.indexOf(b) >= 0 || a.indexOf(b.replace(/(com|org|in|net|couk|gov|edu)+$/, '')) === 0) ? m[1].trim() : t;
  };

  const viaJina = async url => {
    const d = (await getJSON('https://r.jina.ai/' + url, 25000, { headers: { Accept: 'application/json' } })).data || {}, m = d.metadata || {}, warn = d.warning || '';
    if (/\b40[4]\b|\b410\b/.test(warn)) { const er = new Error('gone'); er.gone = true; throw er; }
    let title = flat(m.citation_title || m['og:title'] || d.title);
    if (/captcha|error [45]\d\d/i.test(warn) || BLOCK.test(title)) throw new Error('blocked');
    const isPdf = /\.pdf$/i.test(title) || /\.pdf$/i.test(new URL(url).pathname);
    if (isPdf && /\.pdf$/i.test(title)) {     // a PDF's title is its file name: its first heading is better
      const h = String(d.content || '').split('\n').filter(l => /^#{1,3}\s+\S/.test(l)).map(l => l.replace(/^#+\s+/, '').replace(/https?:\/\/\S+/g, '').replace(/[*_]/g, '').trim()).find(l => l.length >= 12 && l.length <= 200 && !/isbn|proceedings|permission|copyright|open access|^abstract|arxiv:/i.test(l));
      title = h || '';
    }
    const site = flat(m['og:site_name'] || m['application-name']) || AL.host(url);
    if (!title) throw new Error('no title');
    const doi = AL.doi(one(m.citation_doi) || one(m['dc.identifier']) || one(m['prism.doi']) || '');
    const pub = day(m.citation_publication_date || m.citation_online_date || m['article:published_time'] || m['dc.date']) || (/^\d{4}-/.test(d.publishedTime || '') ? day(d.publishedTime) : '');
    return { title: noSite(title, site), authors: people(m.citation_author || m.author || m['article:author']), site, venue: flat(m.citation_journal_title || m.citation_conference_title) || site, date: pub, doi,
      pdf: http(one(m.citation_pdf_url)), abstract: flat(m.citation_abstract || d.description || m['og:description']), paper: !!(m.citation_title || doi), src: 'Jina Reader' };
  };
  const viaMicrolink = async url => {
    const j = await getJSON('https://api.microlink.io/?url=' + enc(url), 20000), d = j.data || {};
    if (j.status !== 'success' || !d.title || BLOCK.test(d.title)) throw new Error('no title');
    if (+j.statusCode === 404) { const er = new Error('gone'); er.gone = true; throw er; }
    if (+j.statusCode >= 400) throw new Error('blocked');
    return { title: noSite(flat(d.title), d.publisher), authors: people(d.author), site: flat(d.publisher) || AL.host(url), venue: flat(d.publisher) || AL.host(url), date: '', doi: '', pdf: '', abstract: flat(d.description), paper: false, src: 'Microlink' };
  };
  /* the reader first; the second service is asked when the first fails or is slow */
  const page = url => new Promise((ok, bad) => {
    let left = 2, done = false, gone = null, started = false, last;
    const fin = d => { if (!done) { done = true; clearTimeout(t); ok(d); } };
    const fail = er => { last = er; if (er.gone) gone = er; if (--left <= 0 && !done) { done = true; bad(gone || last); } };
    const second = () => { if (started || done) return; started = true; viaMicrolink(url).then(fin, fail); };
    const t = setTimeout(second, 9000);
    viaJina(url).then(fin, er => { fail(er); second(); });
  });

  const paper = (x, url, src) => Object.assign({ kind: 'paper', site: x.venue || AL.host(url), src }, x, { link: url || x.link });
  const none = why => ({ failed: why });
  /* everything that can be learnt about a link: { kind, title, authors, venue, site, year, date, doi, link, pdf, abstract,
     cites, src } — or { failed: 'why' } */
  AL.read = async raw => {
    const url = AL.norm(raw); if (!url) return none('That is not a web link.');
    if (AL.isPrivate(url)) return none('This is a private link, so it was not sent to any lookup service. Type its title.');
    if (navigator.onLine === false) return none('You are offline. Type the title now, or press “Get details from the link” later.');
    const u = U_(url), h = host(u), doi = AL.doi(url), ax = arxivId(u), y = ytId(u);
    if (ax) { try { const x = await RS().byDoi('10.48550/arXiv.' + ax); return paper(Object.assign(x, { pdf: 'https://arxiv.org/pdf/' + ax }), 'https://arxiv.org/abs/' + ax, 'arXiv (DataCite)'); } catch (err) { /* read the page */ } }
    if (doi) { try { return paper(await RS().byDoi(doi), url, 'Crossref / DataCite'); } catch (err) { /* read the page */ } }
    if (h === 'sciencedirect.com' || h === 'linkinghub.elsevier.com') {
      const pii = (u.pathname.match(/pii\/([A-Z0-9]+)/i) || [])[1];
      if (pii) { try { const d = await RS().byArticle(pii); if (d) return paper(d, url, 'Crossref'); } catch (err) { /* read the page */ } }
    }
    if (h === 'pubmed.ncbi.nlm.nih.gov' || h === 'pmc.ncbi.nlm.nih.gov' || h === 'ncbi.nlm.nih.gov') {
      const pm = u.pathname.match(/^\/(?:pubmed\/)?(\d+)\/?$/), pc = u.pathname.match(/PMC(\d+)/i);
      if (pm || pc) {
        try {
          const j = await getJSON('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?retmode=json&db=' + (pc ? 'pmc' : 'pubmed') + '&id=' + (pc || pm)[1]), r = j.result[j.result.uids[0]], id = (r.articleids || []).find(x => x.idtype === 'doi');
          if (id) { try { return paper(await RS().byDoi(id.value), url, 'PubMed and Crossref'); } catch (err) { /* PubMed's own record */ } }
          if (r.title) return paper({ title: flat(r.title).replace(/\.$/, ''), authors: people((r.authors || []).map(a => a.name)), venue: r.fulljournalname || r.source || '', date: '', year: +(String(r.pubdate || '').match(/\d{4}/) || [])[0] || null, doi: id ? id.value : '', pdf: '', abstract: '' }, url, 'PubMed');
        } catch (err) { /* read the page */ }
      }
    }
    if (y || h === 'vimeo.com') {
      try {
        const o = await getJSON((y ? 'https://www.youtube.com/oembed?format=json&url=' + enc('https://www.youtube.com/watch?v=' + y) : 'https://vimeo.com/api/oembed.json?url=' + enc(url)));
        if (o.title) return { kind: 'video', title: flat(o.title), authors: o.author_name || '', venue: o.provider_name || AL.host(url), site: (o.provider_name || AL.host(url)) + (o.author_name ? ' · ' + o.author_name : ''), date: '', year: null, doi: '', link: url, pdf: '', abstract: flat(o.description), src: o.provider_name || 'oEmbed' };
      } catch (err) { /* read the page */ }
    }
    const w = u.hostname.match(/^(\w[\w-]*)\.(?:m\.)?wikipedia\.org$/), wt = u.pathname.match(/^\/wiki\/(.+)$/);
    if (w && wt) {
      try { const s = await getJSON('https://' + w[1] + '.wikipedia.org/api/rest_v1/page/summary/' + enc(dec(wt[1]))); if (s.title) return { kind: 'web', title: s.title, authors: '', venue: 'Wikipedia', site: 'Wikipedia', date: '', year: null, doi: '', link: url, pdf: '', abstract: s.extract || '', src: 'Wikipedia' }; } catch (err) { /* read the page */ }
    }
    // any other page
    const scholarly = PAPERS.test(h), isPdf = /\.pdf$/i.test(u.pathname), done = (x, src) => paper(Object.assign(x, isPdf ? { pdf: url } : {}), url, src);
    let d = null, er = null;
    try { d = await page(url); } catch (err) { er = err; }
    if (d && d.doi) { try { return done(await RS().byDoi(d.doi), 'the page and Crossref'); } catch (err) { /* keep what the page says */ } }
    if (scholarly || isPdf || (d && d.paper)) {
      const t = d ? d.title : er && er.gone ? '' : AL.slug(url);
      try { const x = t && await RS().byTitle(t); if (x) return done(x, 'Crossref'); } catch (err) { /* keep what the page says */ }
    }
    if (!d) return none(er && er.gone ? 'The site says this page does not exist — check the link.' : 'This site did not let the page be read. Type or correct the title, or try again in a minute.');
    return { kind: isPdf ? 'pdf' : d.paper ? 'paper' : AL.kindOf(url), title: d.title, authors: d.authors, venue: d.venue, site: d.site, date: d.date, year: +d.date.slice(0, 4) || null, doi: d.doi, link: url, pdf: d.pdf || (isPdf ? url : ''), abstract: d.abstract, src: d.src };
  };

  /* ---------------- on the pages ---------------- */
  AL.row = to => '<form class="rs-form al-form" data-form="al-add" data-to="' + to + '"><span class="rs-sic" aria-hidden="true">' + ED.icon('link') + '</span>' +
    '<input class="field" id="al-url" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + e(ED.state.alUrl || '') + '" placeholder="Paste any link to add it — paper, article, video, PDF, web page" aria-label="Link to add">' +
    '<button type="submit" class="btn">' + ED.icon('plus') + 'Add by link</button></form>';
  document.addEventListener('input', ev => { if (ev.target && ev.target.id === 'al-url') ED.state.alUrl = ev.target.value; });   // kept when the page is drawn again
  (ED.forms = ED.forms || {})['al-add'] = f => {
    const i = f.querySelector('#al-url'), url = AL.norm(i.value);
    if (!url) { ED.ui.toast(i.value.trim() ? 'That is not a web link — it should look like https://…' : 'Paste a link first'); i.focus(); return; }
    AL.add(f.dataset.to, url);
  };
  AL.add = (to, url) => to === 'bit' ? ED.scibits.addLink(url) : ED.research.addLink(url);

  AL.BTN = '<button type="button" class="btn ghost" data-x="alread">' + ED.icon('link') + 'Get details from the link</button>';
  AL.STATUS = '<span class="al-st" role="status" aria-live="polite"></span>';
  /* fills an FX.form from its link. o: { link: field with the address, map: details → fields, auto: look up at once,
     fresh: a new item (filled fields may be replaced until you type in them), known: d → title of a saved copy, got: d => {} } */
  AL.wire = (el, o) => {
    const fld = k => el.querySelector('.fx-form [id$="-' + k + '"]'), st = el.querySelector('.al-st'), btn = el.querySelector('[data-x="alread"]');
    const typed = new Set(), mine = new Set(); let turn = 0;
    const key = t => (t.id || '').replace(/^fx[a-z0-9]+-/, '');
    ['input', 'change'].forEach(n => el.addEventListener(n, ev => { if (ev.target.id) typed.add(key(ev.target)); }));
    const say = (t, cls) => { if (st) { st.className = 'al-st' + (cls ? ' ' + cls : ''); st.textContent = t; } };
    const run = async () => {
      const url = AL.norm(fld(o.link).value) || (fld('doi') && AL.norm(fld('doi').value)) || '';
      if (!url) { say('Type or paste the link first.', 'bad'); fld(o.link).focus(); return; }
      const n = ++turn; btn.disabled = true; say('Reading the link…', 'busy');
      let d; try { d = await AL.read(url); } catch (err) { console.warn('[e-diary] add by link', err); d = none('The link could not be read. Type the title, or try again.'); }
      if (n !== turn || !el.isConnected) return;
      btn.disabled = false;
      if (d.failed) { say(d.failed, 'bad'); const t = fld('title'); if (t && !t.value && !typed.has('title')) t.focus(); return; }
      const v = o.map(d);
      Object.keys(v).forEach(k => {
        const x = fld(k); if (!x || typed.has(k)) return;
        const val = v[k] == null ? '' : String(v[k]);
        if (o.fresh ? !val && !mine.has(k) : x.value.trim() || !val) return;
        x.value = val; mine.add(k);
      });
      if (o.got) o.got(d);
      const dup = o.known && o.known(d);
      say(dup ? 'You already have this saved as “' + dup + '”.' : 'Details filled in from ' + d.src + '. Check them and save.', dup ? 'bad' : 'ok');
    };
    btn.addEventListener('click', run);
    if (o.auto) run();
  };
})();
