/* E-Diary — lectures from a link (1.26.17.27). In Study → Topics, ＋ takes a link in place of a name:
     • an NPTEL course or lecture (nptel.ac.in/courses/…)  the whole lecture list is read, you tick what you want, and each
                                                          lecture is added under the topic with its number, name and own link
     • a course on a Graphy / Spayee school (…/s/courses/<id>/take, 1.26.17.29)  that page needs your login, but the school's
                                                          public page of the same course (…/courses/x-<id>) lists every section with its
                                                          videos and notes: they are read from there. No password is asked for or kept.
     • a Simplilearn course (lms.simplilearn.com/courses/…, 1.26.17.31)  the learner page needs a login; the company's public
                                                          page of the course with the same name lists its lessons, so that one is read
     • any other link (YouTube, article, PDF…)             its title becomes the name (js/addlink.js), and the link is kept
   NPTEL does not let another site read its pages, so the public course page is fetched through Jina Reader, then Microlink
   (free, no key; only the NPTEL address is sent). If neither answers, the list can be copied from NPTEL and pasted. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc;
  const ST = ED.study, SL = (ED.studyLect = {}), AL = () => ED.addLink;
  const low = v => String(v || '').trim().toLowerCase();
  const NP = 'https://nptel.ac.in';

  /* { course, lesson } of an NPTEL address, or null */
  SL.nptel = s => { let u; try { u = new URL(s); } catch (err) { return null; } if (!/^(www\.)?nptel\.ac\.in$/i.test(u.hostname)) return null; const m = u.pathname.match(/^\/courses\/(\d+)(?:\/lesson\/([\w-]+))?/); return m ? { course: m[1], lesson: m[2] || '' } : null; };
  const clean = t => String(t || '').replace(/\s+/g, ' ').replace(/\s\d{1,2}:\d\d(:\d\d)?$/, '').replace(/[\s.…]+$/, '').trim();
  const finish = (title, list) => {            // number them through the whole course, as NPTEL does
    const seen = new Set(), out = []; list.forEach(x => { x.title = clean(x.title); if (!x.title || (x.id && seen.has(x.id))) return; if (x.id) seen.add(x.id); x.n = out.length + 1; out.push(x); });
    return { title: clean(title), list: out };
  };
  const un = v => Array.isArray(v) && v.length === 2 && (v[0] === 0 || v[0] === 1) ? (v[0] ? v[1].map(un) : un(v[1])) : v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).reduce((o, k) => { o[k] = un(v[k]); return o; }, {}) : v;
  /* the page's own data when it is there, else its links to lectures; also used for a list copied from the page */
  SL.parse = html => {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html');
    for (const el of d.querySelectorAll('astro-island[props]')) {
      try {
        const p = un(JSON.parse(el.getAttribute('props'))); if (!p.course || !Array.isArray(p.weeks)) continue;
        const l = []; p.weeks.forEach(w => (w.items || []).forEach(i => { if (/\/lesson\//.test(i.href || '')) l.push({ id: String(i.href).split('/lesson/')[1], title: i.title, url: NP + i.href, week: w.label || '' }); }));
        if (l.length) return finish(p.course.title, l);
      } catch (err) { /* read the links */ }
    }
    const l = []; let course = '';
    d.querySelectorAll('a[href*="/lesson/"]').forEach(a => {
      const m = (a.getAttribute('href') || '').match(/\/courses\/(\d+)\/lesson\/([\w-]+)/); if (!m || /#/.test(a.getAttribute('href'))) return;   // “Skip to content” is no lecture
      const sp = Array.from(a.children).filter(x => !x.children.length && x.textContent.trim()).map(x => x.textContent.trim()).sort((x, y) => y.length - x.length)[0], t = clean(sp || a.textContent);
      if (!t || /^(continue|start|next|previous|resume|open)\b.{0,12}$/i.test(t)) return;
      const w = a.closest('details'), s = w && w.querySelector('summary'), wk = s && (s.textContent.match(/(Week|Module|Unit)\s*\d+/i) || [])[0];
      course = m[1]; l.push({ id: m[2], title: t, url: NP + '/courses/' + m[1] + '/lesson/' + m[2], week: wk || '' });
    });
    const h = d.querySelector('h1'), tt = (d.title || '').split('·').map(x => x.trim()).filter(x => x && !/^nptel$/i.test(x)).pop();
    return finish((h && course && h.textContent) || tt || '', l);
  };
  /* a course on a Graphy / Spayee school: its id is in the address, signed in (/s/courses/<id>/take) or not (/courses/<name>-<id>) */
  SL.graphy = s => { let u; try { u = new URL(s); } catch (err) { return null; } const m = u.pathname.match(/^\/s\/courses\/([0-9a-f]{24})(?:\/|$)/i) || u.pathname.match(/^\/courses\/(?:[^/]*-)?([0-9a-f]{24})\/?$/i); return m ? { school: u.origin, course: m[1].toLowerCase(), lesson: '' } : null; };
  /* its outline: { title, nested, list: [{ sec, title, type: video | file…, min }] } — names made different within the course */
  SL.parseGraphy = html => {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html'), raw = []; let sec = '';
    const uniq = () => { const seen = new Map(); return n => { const k = low(n), c = (seen.get(k) || 0) + 1; seen.set(k, c); return c > 1 ? n + ' (' + c + ')' : n; }; }, us = uniq();
    d.querySelectorAll('.courseContents tr').forEach(tr => {
      const wide = tr.querySelector('td[colspan]'), ic = tr.querySelector('[data-type]'), ty = ic ? ic.dataset.type : '';
      if (wide) { const t = clean(wide.textContent); if (t) sec = us(t); return; }
      const td = Array.from(tr.querySelectorAll('td')).find(x => !x.querySelector('[data-type]') && x.textContent.trim()); if (!td) return;
      const sm = td.querySelector('small'), mn = sm && (sm.textContent.match(/\((\d+):\d\d(?::\d\d)?\)/) || [])[1]; if (sm) sm.remove();
      const t = clean(td.textContent); if (t) raw.push({ sec, title: t, type: ty, min: +mn || 0, url: '' });
    });
    const vids = new Set(raw.filter(x => x.type === 'video').map(x => low(x.title))), ui = uniq();
    raw.forEach((x, i) => { if (x.type !== 'video' && vids.has(low(x.title))) x.title += ' — notes'; x.title = ui(x.title); x.n = i + 1; x.week = x.sec; });
    const h = (d.querySelector('meta[property="og:title"]') || { content: '' }).content;
    return { title: clean(h || d.title), nested: true, list: raw };
  };
  /* Simplilearn: the public page is found from the course's name in the link, among the course pages of their site map (Dec 2026).
     null = not Simplilearn; { none: true } = no public page with that name */
  const SLP = 'advanced-certified-scrum-master-a-csm-certification-training advanced-project-management-course agentic-ai-business-strategy-adoption-course agentic-ai-course-for-leaders agentic-ai-course-training agentic-ai-engineering-certificate-course agile-and-scrum/acspo-certification-training agile-and-scrum/certified-scrum-developer-training agile-and-scrum/csm-certification-training agile-and-scrum/cspo-certification-training agile-and-scrum/pmi-acp-certification-training agile-and-scrum/safe-agilist-certification-training agile-and-scrum/safe-rte-certification-training agile-project-management-course ai-accelerator-program ai-business-strategy-course ai-cloud-computing-and-devops-course ai-cybersecurity-course ai-data-analytics-program ai-digital-marketing-course ai-engineer-course ai-for-hr-operations-course ai-for-sales-negotiation-course ai-for-talent-acquisition-course ai-in-education-course ai-in-finance-leadership-program ai-in-hr-course ai-in-manufacutring-course ai-market-intelligence-sales-prospecting-course ai-powered-data-analytics-course ai-powered-retail-operations-supply-chain-course ai-software-engineering-program ai-strategy-leadership-transformation-course ai-tool-landscape-course angular-certification-training-course ansible-certification-training applied-ai-course applied-genai-agentic-ai-specialization applied-generative-ai-course automation-testing-masters-program-certification-training-course aws-big-data-certification-training-course aws-cloud-architect-certification-training-course aws-cloud-practitioner-essentials aws-technical-essentials azure-cloud-architect-certification-training-course azure-data-engineering-certification-course azure-data-factory-incremental-data-pipeline-course azure-devops-solutions-expert-masters-program azure-log-analytics-centralized-log-monitoring-course azure-sql-database-architecture-course become-our-trainer big-data-and-analytics/data-scientist-certification-sas-r-excel-training big-data-and-analytics/machine-learning-certification-training-course big-data-and-analytics/python-for-data-science-training bootcamps/software-engineering building-high-performance-teams-mastering-team-dynamics-for-optimal-results business-analyst-certification-training-course business-analytics-course business-economics-course business-process-optimization-automation-course business-productivity-tools/microsoft-excel-2013-certification-training-online-bundle business-productivity-tools/ms-office-for-mac-iwork-2013-ibooks-certification-training-bundle certified-kubernetes-administrator-training change-management-crash-course-change-management-101 chatgpt-prompt-course cissp-row claude-ai-literacy-course cloud-computing-devops-certification cloud-computing/aws-developer-certification-training cloud-computing/aws-solution-architect-associate-training cloud-computing/aws-sysops-certification-training cloud-solutions-architect-masters-program-training comptia-security-plus-certification-training corporate-training corporate-training/skillup-plus-learning-platform course-on-hugging-face-transformers cti-course cyber-security-expert-master-program-training-course cyber-security/ceh-certification cyber-security/cisa-certification-training cyber-security/cism-certification-training cyber-security/cissp-certification-training cyber-security/cobit-certification-training data-analyst-certification-course data-science-and-artificial-intelligence-masters-program deep-learning-course-with-tensorflow-training devops-engineer-masters-program-certification-training devsecops-course digital-marketing/conversion-optimization-certification-training digital-marketing/kpi-analysis-and-techniques-training digital-marketing/pay-per-click-ppc-certification-training digital-marketing/ppc-specialist-masters-program-training digital-marketing/seo-specialist-masters-program-training digital-marketing/smac-new-age-professional-certification-training-bundle digital-marketing/social-media-certification-training digital-marketing/social-media-specialist-masters-program-training digital-marketing/social-media-viral-marketing-training digital-supply-chain-management-certification docker-certified-associate-dca-certification-training-course dot-net-programming-certification-training-course executive-program/building-ai-ready-organizations-governance-work-competencies finance-management/complete-financial-modeling-career-advancement-certification-training-bundle free-ai-project-management-course free-aiops-course free-azure-data-factory-databricks-course free-azure-runbooks-course free-azure-virtual-network-course free-claude-ai-course free-crtifical-thinking-course free-dpdp-act-course free-forward-deployed-engineer-course free-generative-ai-for-beginners-course free-gmail-workspace-course free-google-colab-course free-graphql-course free-order-management-database-design-course free-postgresql-course-minimart free-python-interview-prep-course free-rag-course-for-beginners free-reinforcement-course free-risk-and-project-management-course full-stack-developer-course-mern-certification-training full-stack-web-development-ai-course gen-ai-agentic-ai-certificate-course genai-fine-tuning-course general-management-certification-training-course generative-ai-fundamentals-course generative-ai-in-finance-course generative-ai-ml-intelligent-control-systems-course geni-ai-supply-chain-course government-training-courses how-salesforce-certification-can-change-your-career-webinar iiitb-cloud-computing-and-devops-course iim-kozhikode-ai-decision-making-executive-course iim-kozhikode-ai-product-development-certification iit-bombay-epgd-digital-governance-course iit-bombay-epgd-in-integrated-circuit-design-course iitk-professional-certificate-course-ai-machine-learning iitm-ai-data-analytics-program it-service-management/itil-foundation-training it-service-management/togaf-certification-program-training itil-specialist-certification-training itil-specialist-drive-stakeholder-value-certification-course itil-specialist-high-velocity-it-course itil-strategist-certification-training-course jenkins-certification-training-course kanban-system-design-kmp1-certification-training large-language-model-certificate-program lean-six-sigma-expert-masters-program managing-difficult-conversation-course master-in-digital-marketing mastering-workplace-empathy microsoft-applied-ai-course microsoft-azure-administrator-associate-certification-training-course microsoft-azure-architect-design-certification-training-course microsoft-azure-developer-associate-certification-training-course microsoft-azure-fundamentals-az-900-certification microsoft-azure-security-certification-az-500 microsoft-certified-devops-engineer-expert mobile-and-software-development/java-javaee-soa-development-training mobile-and-software-development/java-javase-javaee-hibernate-spring-development-training mobile-and-software-development/python-development-training natural-language-processing-training-course node-js-certification-training oxford-certification-business-analytics-and-ai-programme oxford-certification-in-organising-for-ai oxford-certification-strategic-analysis-and-ai-decision-making oxford-cyber-resilience-certification-course oxford-leadership-with-ai-programme pcp-lean-six-sigma-certification-training-course pcp-project-management-certification-training-course penetration-testing-course personal-grooming-essentials pgp-advanced-executive-program-in-cyber-security platform-engineer-course plutustestcourseupdatecheck plutustestcourseupdatecheck1 pmp-accelerated-program pmp-certification-prep-course pmp-exam-prep-training pmp-plus-bundle-masters-program pmp-renewal-pack-to-earn-pdus-masters-program power-bi-certification-training-course problem-solving-essentials product-management-certification-training-course product-management-training-course-online professional-aiml-program professional-certificate-in-ai-powered-business-analysis professional-digital-marketing-program professional-scrum-master-2-psm-ii-certification professional-scrum-master-psm-certification-training-course professional-scrum-product-owner-pspo-certification-training-course program-in-business-analytics-and-ai-for-managers project-management/cbap-preparatory-course-training project-management/ccba-certification-training project-management/pmi-rmp-training project-management/pmp-certification-training project-management/prince2-foundation-and-practitioner-certification-training puppet-certification-training pyspark-certification-training-course quality-management/lean-six-sigma-black-belt-training quality-management/lean-six-sigma-green-belt-training react-design-patterns-course react-js-certification-training-course react-state-management-course resilient-api-layer-building-course safe-product-owner-product-manager-popm-certification-training safe-scrum-master-ssm-certification-training salesforce-training senior-leadership-program-in-general-management-sp-jain-global smart-portfolio-building-course strategic-project-management-course tableau-training-and-data-visualization-course ucsb-applied-generative-ai-course ucsb-pace-professional-aiml-program ui-ux-certification-training-course ui-ux-design-training-course virginia-tech-cybersecurity-training-program vt-applied-generative-ai-specialization workplace-empathy-and-listening-skills-course';
  const words = s => new Set(low(s).replace(/\+/g, ' plus ').replace(/[^a-z0-9]+/g, ' ').split(' ').filter(w => w && !/^(courses?|trainings?|certifications?|certified|program|online|free|the|and|of|in|an?|to|for|with|\d+|[a-z]+\d+)$/.test(w)));
  SL.slPage = title => { const T = words(title); let best = '', top = 0; SLP.split(' ').forEach(s => { const S = words(s.split('/').pop()), n = Array.from(S).filter(w => T.has(w)).length, v = n / (S.size + T.size - n || 1); if (v > top) { top = v; best = s; } }); return top >= .6 ? best : ''; };
  SL.simpli = s => {
    let u; try { u = new URL(s); } catch (err) { return null; } if (!/(^|\.)simplilearn\.com$/i.test(u.hostname)) return null;
    const lms = /^lms\./i.test(u.hostname), seg = u.pathname.split('/').filter(Boolean); let title = '', slug = seg.join('/');
    if (lms) { if (seg[0] !== 'courses' || !seg[2]) return { none: true }; try { title = decodeURIComponent(seg[2]); } catch (err) { title = seg[2]; } slug = SL.slPage(title); }
    if (!slug || (!lms && SLP.split(' ').indexOf(slug) < 0)) return lms ? { none: true } : null;
    return { school: 'https://www.simplilearn.com', course: 'sl-' + slug, lesson: '', page: 'https://www.simplilearn.com/' + slug, title, lms };
  };
  SL.parseSimpli = html => {
    const d = new DOMParser().parseFromString(String(html || ''), 'text/html'), l = [], seen = new Map(), uq = n => { const k = low(n), c = (seen.get(k) || 0) + 1; seen.set(k, c); return c > 1 ? n + ' (' + c + ')' : n; };
    let sec = '', chap = null, title = ''; const add = (s, t) => l.push({ sec: s, title: uq(t), type: '', min: 0, url: '' }), end = () => { if (chap && !chap.n) add(sec, chap.t); chap = null; };   // a chapter with no lessons is a line itself
    d.querySelectorAll('#curriculum_content_child .pg-text-h3, #curriculum_content_child .pg-text-h4, #curriculum_content_child .pg-text-h5').forEach(x => {
      const t = clean(x.textContent); if (!t) return;
      if (x.classList.contains('pg-text-h3')) { end(); sec = uq(t); title = title || t; } else if (x.classList.contains('pg-text-h4')) { end(); chap = { t: uq(t), n: 0 }; } else { if (chap) chap.n++; add(chap ? chap.t : sec, t); }
    }); end();
    l.forEach((x, i) => { x.n = i + 1; x.week = x.sec; }); return { title, nested: true, list: l };
  };
  /* any other list copied with its links */
  SL.anchors = html => { const d = new DOMParser().parseFromString(String(html || ''), 'text/html'), l = []; d.querySelectorAll('a[href]').forEach(a => { const u = AL().norm(a.getAttribute('href')), t = clean(a.textContent); if (u && t.length > 3) l.push({ id: u, title: t, url: u, week: '' }); }); return finish('', l.length > 1 ? l : []); };
  /* names only, one a line (a list pasted as plain text) */
  SL.lines = t => finish('', String(t || '').split(/\r?\n/).map(x => x.trim()).filter(x => x.length > 3 && !/^(week|module|unit|assignment)\s*\d*$/i.test(x) && !/^[\d:.\s]+$/.test(x)).map(x => ({ id: '', title: x.replace(/^\d+\s*[.):-](?!\d)\s*/, ''), url: '', week: '' })));

  const get = async (url, opt) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 25000); try { const r = await fetch(url, Object.assign({ signal: c.signal }, opt)); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); } };
  const mem = {};
  SL.read = async np => {
    if (mem[np.course]) return mem[np.course];
    const gr = !!np.school, ml = 'https://api.microlink.io/?url=', tail = '&data.l.attr.t.type=text';
    const sl = np.page && np.course.indexOf('sl-') === 0, page = sl ? np.page : gr ? np.school + '/courses/x-' + np.course : NP + '/courses/' + np.course + (np.lesson ? '/lesson/' + np.lesson : '');
    const ways = [
      async () => { const j = await get('https://r.jina.ai/' + page, { headers: { Accept: 'application/json', 'X-Return-Format': 'html' } }), d = j.data || {}; return (sl ? SL.parseSimpli : gr ? SL.parseGraphy : SL.parse)(d.html || d.content || ''); },
      sl ? async () => { const j = await get(ml + encodeURIComponent(page) + '&data.l.selectorAll=' + encodeURIComponent('#curriculum_content_child div[class*="pg-text-h"]') + tail + '&data.l.attr.c.attr=class'), d = j.data || {}; return SL.parseSimpli('<div id="curriculum_content_child">' + (d.l || []).map(x => '<div class="' + e(x.c) + '">' + (x.t || '') + '</div>').join('') + '</div>'); } :
      gr ? async () => { const j = await get(ml + encodeURIComponent(page) + '&data.l.selectorAll=' + encodeURIComponent('.courseContents tr') + tail), d = j.data || {}, l = SL.parseGraphy('<table class="courseContents">' + (d.l || []).map(x => '<tr>' + (x.t || '') + '</tr>').join('') + '</table>'); l.title = clean(d.title); return l; } :
      async () => {
        // t comes as the link's inner HTML; it is only parsed (never put on the page) and read as text
        const j = await get(ml + encodeURIComponent(page) + '&data.l.selectorAll=' + encodeURIComponent('a[href*="/lesson/"]') + tail + '&data.l.attr.h.attr=href'), d = j.data || {};
        const l = SL.parse((d.l || []).map(x => '<a href="' + e(x.h) + '">' + (x.t || '') + '</a>').join('')), t = String(d.title || '').split('·').map(x => x.trim()).filter(x => x && !/^nptel$/i.test(x)).pop(); l.title = clean(t); return l;
      },
    ];
    for (const w of ways) { try { const r = await w(); if (r.list.length) { if (np.title) r.title = clean(np.title); return (mem[np.course] = r); } } catch (err) { console.warn('[e-diary] lecture list', err); } }
    return null;
  };

  /* ---------------- adding ---------------- */
  const names = tr => new Set(ST.topicsFor(tr).map(low));
  const bare = s => low(s).replace(/^\d+\s*[.):-](?!\d)\s*/, '').replace(/[\s.…]+$/, '');
  const numOf = s => +(String(s).match(/^(\d+)\s*[.):-](?!\d)/) || [])[1] || 0;
  /* the topic new lines go under; made when it is not there yet */
  const home = (tr, at, title) => {
    const p = ST.plan(); let t = at.id ? p.topics.find(x => x.id === at.id) : null; const n = at.name || title;
    if (!t && n) t = ST.topicNode(tr, n);
    if (!t && n) { t = { id: U.uid('tp'), trackId: tr, name: n, updatedAt: Date.now() }; p.topics.push(t); }
    return t;
  };
  const parentOf = (tr, at, title) => { const p = ST.plan(); return (at.id && p.topics.find(x => x.id === at.id)) || ST.topicNode(tr, at.name || title); };
  const findIn = (kids, x, all) => kids.find(k => k.url && x.url && AL().same(k.url, x.url)) || kids.find(k => bare(k.name) === low(x.title) && (numOf(k.name) ? numOf(k.name) === x.n : all.filter(y => low(y.title) === low(x.title)).length === 1));
  SL.put = (tr, at, course, picked, number) => {
    const p = ST.plan(), par = home(tr, at, course.title), have = names(tr), now = Date.now(); let add = 0, link = 0;
    picked.forEach(x => {
      const kids = p.topics.filter(k => k.trackId === tr && (par ? k.parent === par.id : !k.parent)), old = findIn(kids, x, course.list);
      if (old) { if (x.url && !old.url) { old.url = x.url; old.updatedAt = now; link++; } return; }
      const base = (number ? x.n + '. ' : '') + x.title; let nm = base; for (let i = 2; have.has(low(nm)); i++) nm = base + ' (' + i + ')'; have.add(low(nm));
      const t = Object.assign({ id: U.uid('tp'), trackId: tr, name: nm, updatedAt: now }, x.url ? { url: x.url } : {}, par ? { parent: par.id } : {});
      const nx = number && kids.find(k => numOf(k.name) > x.n), i = nx ? p.topics.indexOf(nx) : -1; if (i >= 0) p.topics.splice(i, 0, t); else p.topics.push(t); add++;
    });
    return { add, link };
  };

  /* a course with sections: topic → section → videos and notes. src remembers where each came from, so pasting the link again
     finds what is already here even after a rename or a move */
  const keyOf = (np, x) => 'gr:' + np.course + (x ? '|' + low(x.sec) + (x.title ? '|' + low(x.title) : '') : '');
  const bySrc = (tr, k) => ST.plan().topics.find(t => t.trackId === tr && t.src === k);
  SL.putNested = (tr, at, course, picked, np, url) => {
    const p = ST.plan(), have = names(tr), now = Date.now(); let add = 0;
    const free = n => { let nm = n; for (let i = 2; have.has(low(nm)); i++) nm = n + ' (' + i + ')'; have.add(low(nm)); return nm; };
    const mk = (n, parent, src) => { const t = Object.assign({ id: U.uid('tp'), trackId: tr, name: free(n), src, updatedAt: now }, parent ? { parent } : {}); p.topics.push(t); return t; };
    let par = bySrc(tr, keyOf(np)) || (at.id || at.name || ST.topicNode(tr, course.title) ? home(tr, at, course.title) : null) || mk(course.title || 'Course', null, keyOf(np));
    if (!par.src) par.src = keyOf(np); if (!par.url) par.url = url; par.updatedAt = now;
    picked.forEach(x => {
      if (bySrc(tr, keyOf(np, x))) return;
      let s = par;
      if (x.sec) { const k = keyOf(np, { sec: x.sec }); s = bySrc(tr, k) || p.topics.find(t => t.trackId === tr && t.parent === par.id && low(t.name) === low(x.sec)); if (!s) s = mk(x.sec, par.id, k); else if (!s.src) s.src = k; }
      const old = p.topics.find(t => t.trackId === tr && t.parent === s.id && low(t.name) === low(x.title));
      if (old) { old.src = keyOf(np, x); return; }
      mk(x.title, s.id, keyOf(np, x)); add++;
    });
    // in the order of the course, also when some are added later
    const ord = new Map(); course.list.forEach(x => { [keyOf(np, { sec: x.sec }), keyOf(np, x)].forEach(k => { if (!ord.has(k)) ord.set(k, ord.size); }); });
    const at_ = []; p.topics.forEach((t, i) => { if (t.trackId === tr && ord.has(t.src)) at_.push(i); });
    const l = at_.map(i => p.topics[i]).sort((a, b) => ord.get(a.src) - ord.get(b.src)); at_.forEach((i, j) => { p.topics[i] = l[j]; });
    return { add, link: 0 };
  };

  const choose = (tr, at, course, np, url) => {
    const nest = !!course.nested, anyV = nest && course.list.some(x => x.type === 'video');
    const par = (nest && bySrc(tr, keyOf(np))) || parentOf(tr, at, course.title), kids = par ? ST.topicKids(tr, par.id) : [];
    let wk = null;
    const rows = course.list.map((x, i) => {
      const old = nest ? bySrc(tr, keyOf(np, x)) : findIn(kids, x, course.list), full = old && (old.url || !x.url), on = !full && (!anyV || x.type === 'video') && (!np.lesson || !course.list.some(y => y.id === np.lesson) || x.id === np.lesson);
      const h = x.week && x.week !== wk ? '<li class="sl-wk"><b>' + e(x.week) + '</b> <button type="button" class="link-btn" data-wk="' + e(x.week) + '">tick / untick</button></li>' : ''; wk = x.week;
      return h + '<li><label><input type="checkbox" data-i="' + i + '" data-w="' + e(x.week) + '"' + (full ? ' disabled' : '') + (on ? ' checked' : '') + '><span>' + (nest ? (x.type === 'video' ? '🎬 ' : x.type ? '📄 ' : '') : x.n + '. ') + e(x.title) + (x.min ? ' <span class="hint num">· ' + x.min + ' min</span>' : '') + (old ? ' <span class="hint">· ' + (full ? 'already here' : 'already here — adds its link') + '</span>' : '') + '</span></label></li>';
    }).join('');
    ED.ui.modal({
      title: course.title || 'Lectures', cls: 'sl-modal',
      body: '<p class="hint">' + (nest ? U.plural(course.list.length, 'item') + ' in ' + U.plural(new Set(course.list.map(x => x.sec)).size, 'section') : U.plural(course.list.length, 'lecture')) + '. Tick the ones to add ' + (par || at.name || course.title ? 'under “' + e(par ? par.name : at.name || course.title) + '”' : 'as topics') + (nest ? '; each goes under its own section. The course’s link opens the site, where you sign in as usual.</p>' + (np.lms ? '<p class="hint">Read from <a href="' + e(np.page) + '" target="_blank" rel="noopener noreferrer">Simplilearn’s public page</a> of the course with this name — your own syllabus may differ a little, so have a look before you add.</p>' : '') : '; each keeps its own name' + (course.list.some(x => x.url) ? ' and link' : '') + '.</p>') +
        '<div class="row-btns"><button type="button" class="btn small" data-x="all">Tick all</button><button type="button" class="btn small ghost" data-x="none">Untick all</button>' + (nest ? (anyV ? '<button type="button" class="btn small ghost" data-x="vid">Videos only</button>' : '') : '<label class="sl-num"><input type="checkbox" data-x="num"' + (course.list.filter(x => /^\d/.test(x.title)).length * 2 > course.list.length ? '' : ' checked') + '> Number them</label>') + '</div><ul class="sl-list">' + rows + '</ul>',
      footer: '<button type="button" class="btn" data-mclose>Cancel</button><button type="button" class="btn primary" data-x="ok">Add</button>', noAutoFocus: true,
      onMount(el, api) {
        const bx = () => Array.from(el.querySelectorAll('input[data-i]:not(:disabled)')), ok = el.querySelector('[data-x="ok"]');
        const upd = () => { const n = bx().filter(b => b.checked).length; ok.textContent = n ? 'Add ' + n : 'Add'; ok.disabled = !n; }; upd();
        const f = el.querySelector('input[data-i]:checked'); if (f && np.lesson) setTimeout(() => f.scrollIntoView({ block: 'center' }), 60);
        el.addEventListener('change', upd);
        el.addEventListener('click', ev => {
          const b = ev.target.closest('[data-x],[data-wk]'); if (!b) return;
          if (b.dataset.x === 'all' || b.dataset.x === 'none') { bx().forEach(c => { c.checked = b.dataset.x === 'all'; }); upd(); }
          else if (b.dataset.x === 'vid') { bx().forEach(c => { c.checked = course.list[+c.dataset.i].type === 'video'; }); upd(); }
          else if (b.dataset.wk) { const l = bx().filter(c => c.dataset.w === b.dataset.wk), v = l.some(c => !c.checked); l.forEach(c => { c.checked = v; }); upd(); }
          else if (b.dataset.x === 'ok') {
            const pick = bx().filter(c => c.checked).map(c => course.list[+c.dataset.i]); if (!pick.length) return;
            ED.store.checkpoint('Lectures'); const r = nest ? SL.putNested(tr, at, course, pick, np, url) : SL.put(tr, at, course, pick, el.querySelector('[data-x="num"]').checked); ED.store.commit(); api.close();
            ED.ui.undoToast([r.add ? U.plural(r.add, nest ? 'item' : 'lecture') + ' added' : '', r.link ? U.plural(r.link, 'link') + ' added' : ''].filter(Boolean).join(', ') || 'Nothing new to add');
          }
        });
      },
    });
  };
  /* the list could not be read: copy it from the page and paste it, or name this one yourself */
  const byHand = (tr, at, url, np) => ED.ui.modal({
    title: 'The lecture list could not be read', cls: 'sl-modal',
    body: '<p>' + (np.other ? 'This page could not be read — it may need your login. The diary never asks for a password, but you can bring the list yourself:' : 'The course page could not be reached through the reader just now. Try again in a minute, or bring the list yourself:') + '</p><ol class="sl-how"><li><a href="' + e(url) + '" target="_blank" rel="noopener noreferrer">Open the page</a>' + (np.other || np.school ? ' and sign in' : '') + '</li><li>Select the lecture list there and copy it</li><li>Paste it here</li></ol><textarea class="field" rows="4" data-x="ta" placeholder="Paste the lecture list" aria-label="Lecture list"></textarea>' +
      '<p class="hint">The links come along when you copy from the page itself.</p><label class="lbl" for="sl-one">Or only this link, with the name</label><input id="sl-one" class="field" autocomplete="off">',
    footer: '<button type="button" class="btn" data-x="again">Try again</button><span class="grow"></span><button type="button" class="btn" data-mclose>Cancel</button><button type="button" class="btn primary" data-x="ok">Add</button>', noAutoFocus: true,
    onMount(el, api) {
      const go = c => { api.close(); choose(tr, at, c, np, url); };
      const ta = el.querySelector('[data-x="ta"]');
      ta.addEventListener('paste', ev => { const h = ev.clipboardData ? ev.clipboardData.getData('text/html') : ''; let c = np.school ? { list: [] } : SL.parse(h); if (!c.list.length) c = SL.anchors(h); if (c.list.length) { ev.preventDefault(); if (!c.list.some(x => x.url.indexOf('/' + np.course + '/') > 0)) c.title = ''; go(c); } });
      el.querySelector('[data-x="again"]').addEventListener('click', () => { api.close(); SL.fromLink(tr, at, url); });
      el.querySelector('[data-x="ok"]').addEventListener('click', () => {
        const nm = el.querySelector('#sl-one').value.trim(), c = SL.lines(ta.value);
        if (c.list.length) go(c); else if (nm) { if (one(tr, at, nm, url)) api.close(); } else ta.focus();
      });
    },
  });
  const one = (tr, at, nm, url) => {
    if (names(tr).has(low(nm))) { ED.ui.toast('That name is already in this subject’s list'); return false; }
    ED.store.checkpoint('Topic'); const par = at.id || at.name ? home(tr, at, '') : null;
    ST.plan().topics.push(Object.assign({ id: U.uid('tp'), trackId: tr, name: nm, url, updatedAt: Date.now() }, par ? { parent: par.id } : {})); ED.store.commit(); ED.ui.undoToast('Added with its link'); return true;
  };
  let busy = false;
  /* at: { id, name } of the topic to add under (empty = a topic of the subject) */
  SL.fromLink = async (tr, at, raw) => {
    if (busy) return; const url = AL().norm(raw), sm = SL.simpli(url), np = SL.nptel(url) || (sm && !sm.none ? sm : null) || (sm ? null : SL.graphy(url)); busy = true;
    if (navigator.onLine !== false) ED.ui.toast(np ? 'Reading the lecture list…' : 'Reading the link…');
    try {
      if (np) { const c = await SL.read(np); if (c) choose(tr, at, c, np, url); else byHand(tr, at, url, np); return; }
      if (sm) { byHand(tr, at, url, { course: '', lesson: '', other: true }); return; }
      let d = {}; try { d = await AL().read(url); } catch (err) { d = { failed: 'The link could not be read.' }; }
      if (d.failed && !AL().isPrivate(url) && navigator.onLine !== false) { byHand(tr, at, url, { course: '', lesson: '', other: true }); return; }   // often a page behind a login
      const nm = await ED.ui.prompt({ title: at.name ? 'New subtopic · ' + at.name : 'New topic', label: 'Name', value: d.title || '', ok: 'Add', hint: e(d.failed || 'Taken from the link — change it if you like. The link is kept with it.') });
      if (nm && nm.trim()) one(tr, at, nm.trim(), url);
    } finally { busy = false; }
  };
})();
