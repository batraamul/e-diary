/* E-Diary — pages that are fetched only when they are first opened (1.26.17.43), so that the diary starts as fast as before:
     apps    Interview & Exams → Applications      js/appspage.js    ED.pages.apps
     papers  Study → My Papers                     js/paperspage.js  ED.pages.papers
     review  Planner → Review                      js/reviewpage.js  ED.pages.review
     family  Passwords → Family Sheet              js/familypage.js  ED.pages.family
   A page file sets ED.pages.<id> = { left(), right(), mount(L, R), open(item id) }. ED.lazyOpen(id, sel) opens the page at an item.
   Also here: ED.printDoc and ED.wordDoc, used by these pages. */
(function () {
  'use strict';
  const ED = window.ED, U = ED.util, e = U.esc, P = (ED.pages = ED.pages || {}), job = {}, bad = {}, want = {};
  const DEF = [['apps', 'Applications', 'appspage', 'Service record and bio-data'], ['papers', 'My Papers', 'paperspage', 'The paper'], ['review', 'Review', 'reviewpage', 'The year'], ['family', 'Family Sheet', 'familypage', 'The sheet'], ['board', 'Family Board', 'boardpage', 'With the family']];
  const load = d => job[d[0]] || (job[d[0]] = new Promise(done => { const x = document.createElement('script'), end = ok => { x.remove(); bad[d[0]] = !ok; if (!ok) job[d[0]] = null; if (ok && want[d[0]] && P[d[0]].open) P[d[0]].open(want[d[0]]); want[d[0]] = null; if (ED.state.tab === d[0]) ED.app.render(); done(ok); }; x.src = 'js/' + d[2] + '.js'; x.onload = () => end(!!P[d[0]]); x.onerror = () => end(false); document.head.appendChild(x); }));
  const wait = (d, t) => '<div class="xp"><div class="pg-head st-head"><h2 class="pg-title">' + e(t) + '</h2></div><p class="hint">' + (bad[d[0]] ? 'This page could not be fetched. Connect to the internet once and <button type="button" class="link-btn" data-act="lz-load" data-id="' + d[0] + '">try again</button>; after that it works offline.' : 'Opening…') + '</p></div>';
  ED.views = ED.views || {};
  DEF.forEach(d => { ED.views[d[0]] = { id: d[0], label: d[1], left: () => P[d[0]] ? P[d[0]].left() : wait(d, d[1]), right: () => P[d[0]] ? P[d[0]].right() : wait(d, d[3]), mount(L, R) { if (!P[d[0]]) { if (!bad[d[0]]) load(d); } else if (P[d[0]].mount) P[d[0]].mount(L, R); } }; });
  ED.lazyLoad = id => { const d = DEF.find(x => x[0] === id); return P[id] ? Promise.resolve(true) : load(d); };
  ED.lazyOpen = (id, sel) => { if (P[id]) { if (P[id].open) P[id].open(sel); } else want[id] = sel; ED.go.tab(id); };
  (ED.actions = ED.actions || {})['lz-load'] = el => { bad[el.dataset.id] = false; ED.app.render(); };

  const CSS = '@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:11pt/1.4 Calibri,system-ui,"Segoe UI",Roboto,"Noto Sans Devanagari",sans-serif;color:#1c1917;margin:0}h1{font-size:17pt;margin:0 0 6px}h2{font-size:13pt;margin:16px 0 5px;break-after:avoid}h3{font-size:11.5pt;margin:12px 0 3px;break-after:avoid}p{margin:4px 0}ul,ol{margin:4px 0;padding-left:20px}li{margin:2px 0}table{border-collapse:collapse;width:100%;margin:5px 0}th,td{border:1px solid #57534e;padding:4px 6px;text-align:left;vertical-align:top;font-size:10.5pt}th{background:#f1efec;font-weight:600}tr{break-inside:avoid}.c{text-align:center}.r{text-align:right}.s{color:#57534e;font-size:10pt}';
  const doc = (title, body, css) => '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + e(title) + '</title><style>' + CSS + (css || '') + '</style></head><body>' + body + '</body></html>';
  ED.printDoc = (title, body, css) => {
    const html = doc(title, body, css), f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden'; document.body.appendChild(f); const w = f.contentWindow; w.document.open(); w.document.write(html); w.document.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch (_) { const o = window.open('', '_blank'); if (o) { o.document.write(html); o.document.close(); o.print(); } } setTimeout(() => f.remove(), 60000); }, 350); return html;
  };
  /* a Word file; js/docx.js is fetched the first time */
  ED.wordDoc = async (name, body) => { if (!ED.docx) await new Promise(done => { const x = document.createElement('script'); x.src = 'js/docx.js'; x.onload = x.onerror = () => { x.remove(); done(); }; document.head.appendChild(x); }); if (!ED.docx) { ED.ui.toast('Connect to the internet once and try again', { kind: 'err' }); return; } return U.download(name.replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim() + '.docx', ED.docx(body)); };
})();
