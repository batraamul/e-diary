# E-Diary Planner — Developer Guide

This guide is for anyone who has to **deploy, understand, change or maintain** the E-Diary code. No prior knowledge of the project is assumed. For day-to-day *use* of the diary, see `README.md`.

---

## 1. The short version

| Question | Answer |
|---|---|
| What kind of program is it? | A **static web app**: HTML + CSS + JavaScript files that run entirely inside a web browser. There is **no server-side code and no database server**. |
| Languages | **HTML5**, **CSS3**, **JavaScript (ES2019, plain — no framework)**. Helper scripts: **Batch/PowerShell** (Windows), **Bash** (Mac, Linux), **Node.js** (optional build script). |
| Libraries / frameworks | **None.** No React, no jQuery, no npm packages. Nothing to install to run it. (The optional Google Calendar link loads Google's own sign-in script, `accounts.google.com/gsi/client`, only when you click *Link Google account*.) |
| Build step | **None required.** Edit a file, reload the browser. (`tools/build.mjs` only makes the optional single-file copy.) |
| Where is data stored? | In the **user's own browser** (IndexedDB, falling back to localStorage). Optional copies: a JSON file the user picks, or an encrypted GitHub gist. See section 5. |
| Runs on | **Windows, macOS and Linux** — and phones/tablets — in Chrome, Edge, Firefox, Safari, Brave. See section 3. |
| Internet needed? | No, except for the weather, the optional GitHub sync and the optional Google Calendar link. |
| Size | About 11,000 lines of code; about 700 KB unzipped (plus the same again for the single-file copy). |

---

## 2. Deploying it

Because it is static, "deploying" just means **putting the folder somewhere a browser can open it**. Pick any one of these.

### A. On a single computer (no server)

| System | How |
|---|---|
| Windows 10/11 | Double-click `Start E-Diary (Windows).bat` (opens an Edge app window). `Create Desktop Shortcut (Windows).bat` adds Desktop + Start-menu icons. |
| macOS | Double-click `Create Mac App (Mac).command` once → `~/Applications/E-Diary.app` (drag to Dock). Or `Start E-Diary (Mac).command`. First run: right-click → Open. |
| Linux | `./"Start E-Diary (Linux).sh"` (opens a Chrome/Chromium/Edge/Brave app window, else the default browser). |
| Any | Double-click `index.html` or `E-Diary (single file).html`. |

### B. Hosting it on your own computer or an office server (LAN)

| System | How |
|---|---|
| Windows | `Host on this computer (Windows).bat` — a tiny web server written in PowerShell (`tools/windows/serve.ps1`), no install. Port 8080. |
| macOS | `Host on this computer (Mac).command` — uses the built-in Python 3 or Ruby. |
| Linux | `./"Host on this computer (Linux).sh"` — uses Python 3 (`python3 -m http.server`). |
| Existing web server (IIS, Apache, Nginx, Caddy) | Copy the folder into the web root. No configuration needed. Optional: serve `.webmanifest` as `application/manifest+json`. |

Example Nginx block for a Linux server:

```nginx
server {
    listen 80;
    server_name diary.example.org;
    root /var/www/e-diary;          # the unzipped folder
    index index.html;
    location / { try_files $uri $uri/ =404; }
    types { application/manifest+json webmanifest; }
}
```

Example with Docker (any OS):

```bash
docker run -d -p 8080:80 -v "$PWD":/usr/share/nginx/html:ro nginx:alpine
```

### C. Free public hosting (use from anywhere)

- **GitHub Pages:** new repository → upload the folder's contents → Settings → Pages → *Deploy from a branch*, `main`, `/ (root)`. Address: `https://USER.github.io/REPO/`.
- **Netlify Drop:** drag the folder onto <https://app.netlify.com/drop>.
- **Cloudflare Pages / Vercel / Firebase Hosting:** create a project with *no build command* and output directory = the folder root.

Once it is on **https** (or `http://localhost`), Chrome/Edge offer **Install app**, and the service worker (`sw.js`) makes it work offline.

> Hosting only serves the app's code. Each visitor's diary lives in their own browser; nothing is sent to the host. Do not upload backup `.json` files to a public host.

---

### D. Linking Google Calendar (optional)

**Inside Claude** nothing is needed here: the diary calls the user's **Google Calendar connector** through the artifact's `mcp` capability (`window.claude.use('mcp')` → `callTool('Google Calendar', 'create_event' | 'update_event' | 'delete_event' | 'list_calendars', …)`). The user connects the connector in claude.ai Settings → Connectors and allows calendar access on Google's permission screen; Claude asks once to allow it for the page. The Events & Meetings page also calls `list_events` (read only) to show your Google events, so the artifact's connector manifest lists `create_event`, `update_event`, `delete_event`, `list_calendars` and `list_events`. A drop on a time or on *All day events* sends that item at once through the connector even when the diary is not linked (`GC.afterDrop` → a `one: true` entry in `gcal.map` → `pushOne()`; setting `gcal.auto`). If Google refuses (for example `Insufficient scope`, when the connector was linked without the calendar boxes ticked), the entry stays waiting (`GC.waiting()`), a red notice explains the fix, and waiting items are sent on **Try again**, **Check connection** (`GC.check()`, a harmless `list_calendars`) or the next start.

**Everywhere else** Google only lets a sign-in window talk to web pages whose address you registered, so the link works when the diary is opened from `http://localhost:8080` (the *Host on this computer* launchers) or your own site (GitHub Pages, Netlify…), not from a double-clicked file.

1. <https://console.cloud.google.com/> → create a project.
2. **APIs & Services → Library → Google Calendar API → Enable**.
3. **Google Auth Platform → Branding → Get started**: app name, your e-mail, audience **External**, finish.
4. **Audience → Test users → Add users**: your Gmail address (while the app is in *Testing*, only listed test users can sign in).
5. **Clients → Create client → Web application**, and under **Authorized JavaScript origins** add every address you open the diary from, e.g. `http://localhost:8080` and `https://YOUR-NAME.github.io`. Create, and copy the **Client ID**.
6. In the diary: **Settings → Google Calendar**, paste the Client ID, click **Link Google account**, choose which items to copy.

Browser-only apps get a one-hour token from Google; when it runs out and something changed, a *Reconnect* bar appears — one click, no password — and a drag (which is a click) renews it on the spot. Items deleted or moved in the diary are updated in Google; edits made in Google are not copied back. Example entries are never copied (dragging one makes it the user's own). Without any link, a drag onto a time or the all-day strip offers **Add to Google Calendar**, which opens Google's own "new event" page filled in (`GC.templateUrl`).

---

## 3. Is it deployable on Linux, Windows and Mac?

**Yes, all three.** The app itself is operating-system independent — it only needs a modern browser. Only the convenience scripts are per-OS:

| | Windows | macOS | Linux |
|---|---|---|---|
| Open the app locally | ✅ `.bat` + PowerShell | ✅ `.command` / `.app` | ✅ `.sh` |
| Desktop icon | ✅ `.lnk` shortcut | ✅ `E-Diary.app` | Use Chrome ⋮ → *Install page as app* (creates a `.desktop` entry) |
| Host on this machine | ✅ PowerShell server | ✅ Python/Ruby | ✅ Python / Nginx / Docker |
| Host on a server | IIS or any static host | any | Nginx, Apache, Caddy, Docker |
| Install as app (PWA) | Chrome, Edge | Chrome, Edge, Safari 17+ ("Add to Dock") | Chrome, Chromium, Edge |
| Phones | Android: Chrome; iPhone/iPad: Safari → Add to Home Screen | | |

Tested: Chromium on Linux (all features), app opened from disk (`file://`), from a local server, and through the Windows PowerShell server script (run under PowerShell 7). Supported browsers: Chrome/Edge 100+, Firefox 110+, Safari 16+.

---

## 4. How the code is organised

```
E-Diary/
├── index.html              Page skeleton: loads the CSS, then the JS files in order
├── manifest.webmanifest    App name, icons, colours (makes it installable)
├── sw.js                   Service worker: caches files for offline use
├── css/
│   ├── tokens.css          All colours (light + dark theme) as CSS variables
│   ├── base.css            Reset, buttons, form fields, switches, progress bars
│   ├── binder.css          Leather cover, the two pages, rings, section tabs, top bar, mobile layout
│   ├── views.css           Each section: daily page, task rows, cards, mission, notes, graph
│   ├── calendar.css        Mini calendar, time grid, week/month calendar, drag/resize handles
│   ├── components.css      Dialogs, editors, menus, toasts, rich-text, search, settings
│   ├── study.css           Study planner pages (Yearly, Monthly, Weekly & Daily)
│   ├── finance.css         Finance pages, password log and important websites
│   ├── more.css            Interview Prep, Health and Events & Meetings pages
│   └── diary.css           The physical book: closed cover, page turns, corner guards
├── js/   (loaded in this order — later files use earlier ones)
│   ├── util.js             Date maths ('YYYY-MM-DD' keys), formatting, HTML escaping/sanitising, file helpers
│   ├── xlsx.js             Reads Excel .xlsx (unzips with the browser's DecompressionStream) and CSV files
│   ├── icons.js            All SVG icons (ED.icon('trash'))
│   ├── store.js            Saving/loading: IndexedDB → localStorage → memory; undo; daily snapshots
│   ├── lock.js             Password lock for the whole diary: AES-256-GCM + PBKDF2, the lock screen, auto-lock
│   ├── sample.js           Default settings, starter roles/categories, removable example entries
│   ├── quotes.js           Quote of the day
│   ├── weather.js          Open-Meteo weather + city search, cached 30 min
│   ├── model.js            Business logic: tasks, repeat rules, priorities, carry-forward, stats, search, .ics
│   ├── ui.js               Reusable UI: modal, confirm, prompt, toast, menu, popover, colour/emoji pickers
│   ├── charts.js           Small SVG/HTML charts: columns, paired columns, lines, meters, calendar heatmap, tooltips
│   ├── richtext.js         Small rich-text editor (notes, diary page, mission)
│   ├── tasksui.js          How a task row looks; task context menu; delete/toggle helpers
│   ├── calendar.js         Mini calendar + calendar panel (1/3/5/7 days, month), all-day strip, timeline items
│   ├── tgdrag.js           Drag to move / drag the bottom edge to resize items on the hourly timelines
│   ├── editors.js          Task, event, role, goal, value, category, notebook editors
│   ├── view-daily.js       "Daily Tasks" section
│   ├── view-plan.js        "Monthly Tasks", "Roles", "Goals" sections
│   ├── view-mission.js     "Mission" and "Career Graph" sections (notes + progress analysis)
│   ├── study.js            Study planner data: Excel/CSV import, statistics, session and plan editors
│   ├── view-study.js       "Study Year", "Study Month", "Study Week & Day" sections
│   ├── finance.js          "Finance" section: records and transfers, budget, bills, savings pots, accounts, policies
│   ├── finplan.js          "Finance Plan" section: goal-based plan, India income tax, year-by-year projection, guidance
│   ├── wealth.js           Finance Plan → "Portfolio & risk" and "Wealth report": approaches, allocation, buckets, compounding, SIP, risk, Monte Carlo
│   ├── habits.js           Habit tracker: Daily Tasks group, Monthly Tasks summary/tracker, calendar dots, habit editor
│   ├── fx.js               Shared helpers for the pages below: dialogs built from a field list, page frame, linked calendar events
│   ├── interview.js        "Interview Prep" section: interviews, question bank, practice mode, readiness, documents, mock interviews
│   ├── health.js           "Health" section: medicines and doses, treatments, appointments, readings with charts, reports, medical card
│   ├── meetings.js         "Events & Meetings" section: Google Calendar events (read only) + diary events, agenda, month, meeting plans
│   ├── matrix.js           Planner → Eisenhower Matrix: tasks sorted by urgent/important, moved by drag or menu (t.eis)
│   ├── exam.js             Interview & Exams → Exam Preparation: exams, key dates, syllabus topics, spaced revision, mock tests
│   ├── mindmap.js          Study → Mind Maps: maps of ideas (tree layout both sides), keys, drag to move, ideas → tasks
│   ├── jobs.js             Study → Govt Jobs: Level 13A/14 openings from the weekly feed (db doc jobs/feed), your status/notes
│   ├── vault.js            "Passwords" section: encrypted password log + important websites
│   ├── settings.js         Settings dialog, backup/import/export, help
│   ├── search.js           Search dialog
│   ├── sync.js             Linked diary file + GitHub gist sync, three-way merge, encryption
│   ├── gcal.js             Google Calendar link: Claude connector (mcp) or Google Identity Services + Calendar REST API
│   ├── reminders.js        Alarms / notifications while the app is open
│   ├── holidays.js         Optional India (DoPT) holiday lists
│   ├── cover.js            The closed cover (open / close the diary) and the page-turn animation
│   └── app.js              Starts everything: state, rendering, navigation, clicks, drag & drop, shortcuts
├── icons/                  App icons (SVG, PNG, Windows .ico)
├── tools/
│   ├── build.mjs           Makes "E-Diary (single file).html" (node tools/build.mjs)
│   └── windows/*.ps1       Used by the Windows .bat launchers
├── Start/Create/Host …     Launchers for Windows (.bat), Mac (.command), Linux (.sh)
└── E-Diary (single file).html   Everything above inlined into one file (generated)
```

### 4.1 The one global object: `ED`

Every JS file is a self-contained function that adds its part to a single global object, `window.ED`:

```js
(function () {
  'use strict';
  const ED = window.ED, U = ED.util;
  ED.weather = { … };          // this file's public part
})();
```

| Name | Defined in | What it is |
|---|---|---|
| `ED.util` (usually `U`) | util.js | helper functions |
| `ED.store` | store.js | `ED.store.data` is **the whole diary** (one JS object); `ED.store.commit()` saves it |
| `ED.model` (usually `M`) | model.js | functions that read/change the diary |
| `ED.state` | app.js | what is on screen *right now* (tab, date, selected task…) — not saved |
| `ED.views.daily`, `.monthly`, `.roles`, `.goals`, `.mission`, `.career`, `.studyYear`, `.studyMonth`, `.studyWeek`, `.finance`, `.vault` | view-*.js, finance.js, vault.js | one object per section |
| `ED.study`, `ED.finance`, `ED.vault`, `ED.gcal`, `ED.charts`, `ED.xlsx`, `ED.cover` | study.js, finance.js, vault.js, gcal.js, charts.js, xlsx.js, cover.js | the newer sections and helpers |
| `ED.actions` | many files | click handlers, looked up by name |
| `ED.editors`, `ED.ui`, `ED.calpanel`, `ED.minical`, `ED.tasksUI`, `ED.settings`, `ED.sync`, … | | as named |

Plain `<script>` files (not ES modules) were chosen on purpose: ES modules are blocked when a page is opened straight from disk (`file://`), and the diary must work by double-click.

### 4.2 How a screen is drawn

1. Each view has `left()` and `right()` functions that **return HTML text** for the left and right page.
2. `ED.app.render()` puts that HTML into the pages, then calls the view's `mount()` for anything that needs live JavaScript (the rich-text editors, chart tooltips).
3. **Whenever data changes, the code calls `ED.store.commit()`** → the store saves (after a short pause) and tells the app to re-render.

So the rule for any feature is:

```
change ED.store.data  →  ED.store.commit()  →  screen redraws, data is saved
```

User text is always passed through `U.esc()` (or `U.sanitize()` for rich text) before going into HTML, to prevent script injection.

### 4.3 How clicks work (event delegation)

Buttons don't get their own listeners. They carry a `data-act` attribute:

```html
<button data-act="role-edit" data-id="role-frog">…</button>
```

One listener in `app.js` catches every click, finds the nearest `[data-act]`, and runs `ED.actions['role-edit'](element, event)`. Similar: `data-change="…"` → `ED.changes`, `<form data-form="…">` → `ED.forms`. Drag & drop uses `data-drag` / `data-drop` attributes.

### 4.4 Start-up sequence

`index.html` loads the scripts (`cover.js` shows the closed cover straight away) → `app.js start()` → builds the binder shell → `ED.store.init()` loads the diary (or creates the starter + examples on first run) → applies the theme → `render()` → the cover opens → starts reminders, file/gist sync and the Google Calendar link → registers `sw.js` (only when served over http/https).

### 4.5 Drag, drop and resize on the timelines

- **Task rows, all-day chips and month-grid items** use the browser's HTML5 drag & drop (`data-drag="task|event"` on the item, `data-drop="day|allday|time|master"` on the target; handled in `bindDnD()` in `app.js`).
- **Items on the hourly timelines** (`.tg-item[data-tg]`) use pointer events instead (`tgdrag.js`), because they must also work on touch screens and need live feedback: move in 15-minute steps, drag the bottom edge (`.tg-rs`) to resize, drop on the all-day strip to make an item all-day. On touch, a press-and-hold starts the drag.
- Moving one day of a repeating task/event detaches that day (`M.detach`, `M.moveEvent`); the toast offers **Every day** to apply the change to the whole series instead.

### 4.6 Charts

`charts.js` draws everything the progress pages show: `CH.columns` (done vs planned per period; `fine: true` for small quantities such as hours), `CH.pairs` (two series side by side), `CH.groups` (up to four series side by side), `CH.lines` (running totals with a crosshair; negative values, `marks` diamonds at the baseline, a `marker` line, `dash: true` series, and a shaded `range: {lo, hi, color, name}` such as a bad-to-good band), `CH.meters` (horizontal done/planned bars) and `CH.heat` (a calendar heatmap). A chart's `tools` option puts controls (such as a range switch) above the plot. Each chart returns HTML with a legend, a **Show the numbers** table, and marks carrying `data-tip`; `CH.bind(root)` adds the hover/focus tooltips. Colours come from CSS variables (`--s1`…`--s8`, `--accent`, `--chart-track`) defined for both themes in `tokens.css`.

### 4.7 Study progress and the financial plan (the maths)

- **Study:** a ticked session records `doneOn` (ticked before its day, on it or the next day → its planned day; later → the day it was ticked; editable; `ST.doneOn` also maps any stored date before the planned day to the planned day) and optionally `spent`. `ST.studied(day)` sums time spent by `doneOn`; `ST.planned(day)` sums planned minutes by date; *Plan covered* = planned minutes of ticked sessions ÷ all planned minutes; *Pace* compares that with the planned minutes dated before today. All study graphs are rebuilt on every change, so a tick shows at once.
- **Finance totals** (`FN.totals`): Received = income; Spent = expenses in non-saving categories; Put aside = expenses in categories with `saving: true`; Saved = Received − Spent; transfers are ignored. Amounts are summed and rounded to the paisa.
- **Finance Plan** (`ED.finplan.run()`): one row per financial year (April–March), starting with the current one. Salary grows by the yearly raise until the retirement age, then a pension (in today's money) takes over; living costs and "grows with inflation" entries rise by inflation; each goal is paid in its year at `cost × (1 + its price rise)^years`, or, with a loan, a down payment in that year plus EMIs (`pmt`) for the loan's years. Income tax: `FP.tax(gross, {mode, salaried, deductions, flat, k})` — FY 2026-27 new-regime slabs with the ₹75,000 standard deduction, the section 87A rebate up to ₹12 lakh taxable with marginal relief, surcharge with marginal relief, 4% cess; old regime and a flat rate as options; `k` raises the slabs when *Assume tax slabs rise with inflation* is on. Savings grow by the expected return on the opening balance plus half the year's saving, less tax on that growth. The monthly amount per goal is a SIP (`sipFor`, optional yearly step-up) that reaches the goal's cost (minus money already set aside, grown) by the middle of its year at the after-tax return; goals due this financial year are paid from this year's money instead. With `plan.retFrom = 'portfolio'` the expected return is the chosen approach's growth (`FP.retPct()`).
- **Wealth plan** (`ED.wealth`): six asset classes, each with a median yearly growth g and a volatility σ (defaults: index growth 2005–2025 as in typical Indian wealth reports; volatility = spread of calendar-year returns) and a fixed correlation matrix `RHO`. An approach's weights w give the mean return a = Σ wᵢ(gᵢ + σᵢ²/2) and σ² = ΣΣ wᵢwⱼσᵢσⱼρᵢⱼ; its yearly growth factor is lognormal with s² = ln(1 + σ²/(1+a)²), μ = ln(1+a) − s²/2, so the expected (median) growth is e^μ − 1. The chance of at least t a year over n years is 1 − Φ((ln(1+t) − μ)·√n/s) (`WL.chance`), a bad year in 20 is e^(μ − 1.645 s) − 1. `WL.path(R, retFn)` runs the plan's yearly surplus (+ saved, − drawn for goals) through the portfolio: the emergency fund (months × costs) sits in liquid funds and is topped up with inflation, money for the next three years' draws is parked in debt, the rest grows at `retFn(i)`, tax on growth as in the plan. `WL.simulate` repeats that for 1,000 random markets (seeded PRNG, so stable) and returns P10/P50/P90 per year and the share of runs that never go below zero. Today's value = FV ÷ (1 + discount)ⁿ (default 9%). No historical backtest is included.
- **Reading & writing list** (study planner): `plan.items` holds papers, patents, news, Employment News and items of your own categories (`plan.srcCats`); each category (`ST.SRC_CATS` or your own) has its field labels and a status list; statuses such as *Published*, *Granted*, *Read* or *Applied* count as finished. `ST.sources()` includes them, so sessions can point at a paper as they do at a book. A newer copy of the workbook keeps them.
- **Events & Meetings** (`ED.meetings`): Google events are read with `ED.gcal.readEvents(calId, from, to)` — through the connector's `list_events` inside Claude, or `GET /calendars/{id}/events?singleEvents=true` with the browser sign-in (scope `calendar.events` already allows reading) — and put into one shape by `GC.normEvent` (Google's all-day end date is the day after; the connector's flat `startTime`/`endTime`/`allDay` form is read too). The range read is the month shown plus the next three weeks; results are cached in `localStorage` (`e-diary-google-events-v1`, this browser only) for five minutes and for showing at once next time. Events whose Google id is in `gcal.map` under an `e:` key are the diary's own copies and are shown once, from the diary. A repeat of such an event (Google id `<id>_<date>T…`, `recurringEventId`) is matched too. Each read has a 30-second limit. After a refusal the page does not ask again by itself for five minutes (no retry loop). Meeting plans are stored in `meetings.notes`; an action item becomes a task with `M.addTask`, and ticking it closes that task.
- **Side tabs and pages** (`ED.GROUPS` in app.js): eight side tabs; a tab with several views shows them as `.subnav` buttons in the top bar; `ED.state.groupLast` remembers the page last used in each tab. Views are still separate `ED.views[id]`.
- **Eisenhower Matrix** (`ED.matrix`): looks at open/delegated one-off tasks (overdue and up to 60 days ahead), undated master tasks, and optionally the next open day of repeating tasks. Urgent = `date <= today + settings.matrix.days`; important = prio A/B (`settings.matrix.imp`) or `goalId`; delegated → box 3. A hand placement is stored on the task as `t.eis` ('do' | 'plan' | 'delegate' | 'drop') until "Back to automatic".
- **Exam Preparation** (`ED.exam`): topic status 0–3; `nextRev(t)` = `last + [1,3,7,15,30,60][rev]` days for topics done or revised; the exam day and the last date to apply are linked diary events (`eventId`, `applyEventId`) through `FX.linkEvent`.
- **Mind Maps** (`ED.mindmap`): nodes are a flat list with `parent`; first-level nodes carry `side` ('r'/'l', chosen by balance when added). Layout runs in `mount()`: nodes are rendered, measured (`width: max-content`, max 220px), placed as a two-sided tree, and joined by SVG curves; the view keeps the central idea fixed on screen across redraws. A node's `taskId` links it to a task; done = `node.done` or the task closed.
- **Govt Jobs** (`ED.jobs`): inside Claude the page reads the shared db document `jobs/feed` ({ fetchedAt, items, sources }) that a weekly scheduled task writes, and merges it into `data.jobs.items` by `id`, keeping the user's `status`, `mine` (notes) and `eventId`. Feed text is escaped when shown; links must be http(s). The list found on 10 Oct 2026 is built in (`SEED`, added once: `jobs.seeded`).
- **My websites** (`data.jobs.sites` [{id,name,url,what}]): added on the right page; inside Claude the page also writes names and links (no ids, nothing personal) to the db document `jobs/sources` ({ sites, updatedAt }) for the Monday task to search. Mind maps can be deleted from the left page ("Delete this map", action `mm-delmap`) or the ⋯ menu.
- **Study in the Planner:** `ST.dailyGroup(k)` (today: plus `ST.overdue(k)`, unticked sessions of the last 30 days), `CP.studyList(k)` in the week calendar's day lists (untimed sessions), and a per-day "📘 done/planned" line in the month grid.
- **Interview Prep** (`ED.interview`): practice picks a question at random, weighted new 5 : needs work 4 : ready 1, times up to 3 for questions not practised lately; *Got it* marks it ready, *Needs work* marks it 1; each answer adds to `interview.log[today]`. The readiness page divides the questions not yet ready by the days left to the next interview.
- **Health** (`ED.health`): a medicine is due on a day between `start` and `end` and on its weekdays, once per time in `times`; ticking *Taken* takes `perDose` off `stock` (unticking puts it back), and days of stock left = stock ÷ (perDose × times a day × days a week / 7). Medicines with `remind` ring through `ED.reminders.check` (a hook calls `ED.health.remind`). Interviews and appointments with *Show it in my calendar* keep a diary event in step (`ED.fx.linkEvent`), so they appear on the calendars, ring a reminder and go to Google Calendar like any event.
- **Habits** (`ED.habits`): a habit is due on a day when the day is on or after `start`, before `stop`, and its weekday is in `days` (null = every day). A day's or month's score counts fully = 1 and partly = ½ over the due habits up to today; a streak counts due days in a row marked fully or partly, ending today (or yesterday while today is unmarked).

---

### Added in 1.14
| File | What it does |
|---|---|
| `js/purchases.js` | Grocery lists and Wardrobe "To buy" → Finance → Bills "Planned purchases" (computed, never stored), the grocery task `tk-groc-<list id>` (two-way: date, done, delete → `noPlan`), spending records `fr-pu-groc-<id>` / `fr-pu-ward-<id>` (`fixed` once you edit one). Runs `reconcile()` after every change. |
| `js/gdrive.js` | Google Drive sync: GIS token (scope `drive.file`, shared with Calendar), folder "E-Diary sync" (`appProperties.ediary=folder`), one copy per device (`ediary=dev`, `dev=<id>`). Each copy carries `merged: {device: stamp}`; the merge base for a peer is this device's copy the peer merged (`gd-mine:<stamp>`) combined with the peer's copy merged here last (`gd-base:<device>`). New devices adopt the newest copy. Tested with a fake Drive and randomised three-device runs. |
| `js/look.js` | Appearance: presets and choices → one `<style id="ed-look">` overriding colour variables and background patterns (SVG/CSS, no images); cached in localStorage for the closed cover. |
| `js/mobile.js`, `css/mobile.css` | Phone layout (`html.ed-mobile`): bottom bar, + button, swipe, More sheet; start-up links `?new=task`, `?go=groceries|bills|today`, share target `?title&text&url`. |
| `tools/pi/install.sh`, `update.sh` | Raspberry Pi hosting through Tailscale (`tailscale serve --bg /opt/e-diary`). |
| `js/store.js` (changed) | Saves under a Web Lock (`e-diary-save`) with a revision number in IndexedDB; a window that finds another window's newer save merges it (`mergeOtherWindow`). |

## 5. Where the data is stored

### 5.1 Main copy — inside the browser

| Storage | Name / key | Contents |
|---|---|---|
| **IndexedDB** (preferred) | database `e-diary`, store `kv`, key `db` | the whole diary object (or, when the diary is password-locked, its encrypted envelope — see 5.2a) |
| | keys `snap:YYYY-MM-DD` | automatic daily snapshots (last 7) |
| | `file-handle`, `file-base`, `gist-base` | linked-file handle and last-synced copies used for merging |
| **localStorage** (fallback) | `e-diary-db-v1` | the diary as JSON text (≈5 MB limit) |
| localStorage (small extras) | `e-diary-weather-v1`, `e-diary-fired-v1`, `e-diary-gist-v1`, `e-diary-cover` | weather cache, reminders already shown, GitHub sync settings (token stays only here, never in backups), the title shown on the closed cover |
| sessionStorage | `e-diary-gcal-token` | the one-hour Google access token (gone when the browser closes; never saved in the diary) |

Browser storage is **per browser and per address**. Chrome, Edge and Firefox each keep a separate copy; `file:///…/index.html` and `https://you.github.io/e-diary/` are also separate. Clearing "site data" deletes it — hence the backups.

On disk, the browser keeps these inside its profile folder (e.g. `%LOCALAPPDATA%\Microsoft\Edge\User Data\Default\IndexedDB` on Windows, `~/Library/Application Support/Google/Chrome/Default/IndexedDB` on Mac, `~/.config/google-chrome/Default/IndexedDB` on Linux). Don't edit them by hand; use Export/Import.

### 5.2 Optional copies

| Option | Where | Format |
|---|---|---|
| Export backup | a `.json` file the user downloads | `{ "app": "E-Diary", "format": 1, "exportedAt": …, "data": { …diary… } }` |
| Export tasks | `.csv` (opens in Excel) | one row per task |
| Linked diary file (Chrome/Edge) | a `.json` file the user chooses, e.g. in OneDrive/Google Drive | same as backup; rewritten after each change |
| GitHub gist sync | a *secret* gist in the user's GitHub account, file `e-diary.json` | AES-256-GCM encrypted (key from the user's passphrase with PBKDF2, 250,000 rounds) |
| Copy published on claude.ai | the user's private area of the Claude artifact store | same object, split into ≤60,000-character pieces |

When the diary is password-locked, every one of these (except the CSV) holds the encrypted envelope instead.

### 5.2a The password lock (`js/lock.js`)

- Key: `PBKDF2-SHA256(password, random 16-byte salt, 600,000 rounds)` → AES-256-GCM key, non-extractable, kept only in `ED.lock.key` while the diary is open. The password is never stored; a wrong password fails GCM authentication.
- Envelope: `{ __lock: { v: 1, kdf: 'PBKDF2-SHA256', iter, salt, hint, at }, tasks: { iv, ct }, events: { iv, ct }, … }` — each top-level section sealed separately with a fresh 12-byte IV. A section whose JSON has not changed reuses its last ciphertext (`ED.lock.cache`), so the Claude store only rewrites changed pieces.
- `store.init()` sees an envelope and awaits `ED.lock.startUnlock()` (the lock screen) before anything is drawn. `store.save()` writes `ED.lock.seal(data)`; snapshots, `file-base`/`gist-base` (`ED.lock.idbPut/idbGet`), the diary file and backups (`store.exportPayload()` / `store.openImport()`) and GitHub sync (`enc: 'diary-lock'`) are sealed the same way. The Events page keeps no localStorage copy of Google events while locked. The Claude adapter deletes the documents of sections no longer saved, so no plain copy remains after locking.
- `ED.lock.enable / change / disable` re-seal (or open) the stored copies; `lockNow()` saves and reloads to the lock screen; `settings.lockAfter` minutes of no input locks it automatically.

When two copies both changed (two computers), `sync.js` does a **three-way merge**: it compares each item (task, note, goal, diary day…) with the last copy both sides agreed on, keeps edits from both sides, lets the later edit win if the same item changed on both, and carries deletions across.

### 5.3 What the diary object looks like

```js
{
  meta:       { schema: 1, createdAt, updatedAt, sampleDayNotes: [], sampleMission },
  settings:   { diaryTitle, ownerName, theme, weekStart, h12, carryForward, carryDays,
                dayStart, activeFrom, activeTo, defaultPrio, weather: {name, lat, lon, unit, on},
                builtinQuotes, reminders, sound, cal: {monthly, roles, goals}, sampleBanner },
  tasks:      [ { id, title, prio:'A'|'B'|'C'|'D', num, status, date:'YYYY-MM-DD'|null, time:'HH:MM'|null,
                  dur, startDate, roleId, categoryId, goalId, parentId, eventId, showSub,
                  notes /*HTML*/, checklist:[{id,text,done}], repeat:{freq, interval, days, until}|null,
                  occ:{ 'YYYY-MM-DD': {st} } /*status per day for repeating tasks*/, exdates:[],
                  alarm, alarmBefore, delegatedTo, fwdFrom, createdAt, updatedAt } ],
  events:     [ { id, title, date, allDay, start, end, color, repeat, exdates, location, notes, reminder } ],
  categories: [ { id, name, color, icon } ],
  roles:      [ { id, name, icon, color, desc, order } ],
  goals:      [ { id, title, desc, valueId, roleId, color, startDate, due, done, doneAt } ],
  values:     [ { id, title, color, desc, order } ],
  dayNotes:   { 'YYYY-MM-DD': '<p>diary html</p>' },
  mission:    { html, size },
  notebooks:  [ { id, name, icon } ],
  notes:      [ { id, notebookId, title, html, done, pinned, createdAt, updatedAt } ],
  quotes:     [ { text, author } ],

  study: {                                   // study planner (study.js)
    plan: { id, title, subtitle, start, end, hoursPerWeek, source, importedAt,
            tracks:  [ { id, name, short, day /*0-6, -1 = every day*/, slot, color } ],
            weeks:   [ { n, start, label, phase, note, themes: { trackId: 'topic' } } ],
            notes:   [ { h, text } ], howto: [ '…' ],
            slots:   [ { no, name, time: 'HH:MM'|'', min /*usual length*/ } ],      // any number of slots a day
            books:   [ { id, kind:'book', track, trackId, title, use, access, where } ],
            lectures:[ { id, kind:'lecture', … } ],
            topics:  [ { id, trackId, name } ] } | null,                          // extra topics offered in the editor
    sessions: [ { id, week, date, slot, slotNo, kind, trackId, min /*planned*/, topic,
                  sourceId /*book or lecture*/, source /*chapter, task*/,
                  done, doneAt, doneOn /*day actually studied*/, spent /*minutes actually studied; null = as planned*/,
                  time /*own start time*/, note, own /*added in the diary*/, updatedAt } ]
  },
  finance: {                                 // finance.js — amounts are plain numbers in settings.currency
    cats:     [ { id, name, kind:'expense'|'income', saving /*true: put aside, not spent*/, icon, budget /*per month*/, order } ],
    records:  [ { id, date, type:'expense'|'income'|'transfer', amount, categoryId, accountId /*from*/, toAccountId /*transfers*/, desc, notes, billId } ],
    bills:    [ { id, name, amount, dueDay, categoryId, accountId, active, paid: { 'YYYY-MM': recordId } } ],
    goals:    [ { id, name, target, saved, due, notes } ],
    accounts: [ { id, name, type, institution, last4, opening, notes } ],
    holdings: [ { id, name, type, institution, ref, amount, value, premium, frequency, start, due, notes } ],
    plan: {                                   // finplan.js — all money in today's rupees, rates in % a year
      age, retireAge, years, income /*monthly gross*/, raise, otherIncome, pension, expenses /*monthly*/, inflation,
      retireSpend /*% of costs after retiring*/, emergencyMonths, savings, ret, retTax, stepUp,
      taxMode:'new'|'old'|'flat', flatRate, deductions, indexSlabs,
      goals:  [ { id, type, name, cost, year, inflation, saved, every /*years*/, times, loanPct, loanRate, loanYears, notes } ],
      events: [ { id, name, kind:'in'|'out', amount /*a year*/, from, years, grow:'inflation'|'none'|'custom', rate, taxable } ],
      retFrom: 'own'|'portfolio',
      wealth: { approach:'conservative'|'balanced'|'aggressive'|'custom', compare, custom: { eqL, eqM, debt, gold, arb, cash /*% weights*/ } | null,
                assets: { <assetKey>: { ret, vol } } | null /*own assumptions*/, amount /*null = savings*/, discount, sip /*null = monthly surplus*/, sipStep }
    }
  },
  habits: { list: [ { id, name, icon, days: [0-6] | null, start, stop, notes, order } ],      // habit tracker (habits.js)
            log:  { 'YYYY-MM-DD': { <habitId>: 'full' | 'part' } } },                        // no entry = not yet done
  interview: { list:  [ { id, role, org, ref, date, time, mode, venue, stage, notes, eventId } ],   // interview.js
               qs:    [ { id, cat, q, a, level: 0|1|2, last, tries, star, forId } ], cats: [ 'own category' ],
               docs:  [ { id, text, done } ], mocks: [ { id, date, with, focus, score, notes } ],
               log:   { 'YYYY-MM-DD': questions practised } },
  health: { card: { blood, allergies, conditions, contact, doctor, insurance, notes },            // health.js
            meds: [ { id, name, dose, form, times: ['HH:MM'], days, food, start, end, purpose, doctor, stock, perDose /*0 = not counted*/, remind, notes,
                      stockDay, stockUsed0 } ],   // left = stock − (units ticked Taken since stockDay − stockUsed0): worked out from the ticks, so two devices add up
            taken: { 'YYYY-MM-DD': { '<medId>@HH:MM': 'taken' | 'skipped' } },
            treats: [ { id, name, kind, doctor, place, start, end, status, next, notes } ],
            visits: [ { id, date, time, doctor, place, purpose, outcome, next, cost, eventId } ],
            vitals: [ { id, date, time, sys, dia, pulse, fbs, ppbs, rbs, weight, temp, spo2, notes } ],
            reports: [ { id, date, test, result, lab, link, notes } ] },
  meetings: { cals: ['primary', …], calInfo: { <calId>: { name, color } },                          // meetings.js
              notes: { 'g:<googleEventId>' | 'e:<eventId>' | 'e:<repeatingEventId>@YYYY-MM-DD': { title, date, agenda, attendees, notes, decisions,
                       actions: [ { id, text, who, due, done, taskId } ], updatedAt } } },
  exam: { list: [ { id, name, body, date, time, apply, admit, result, centre, link, status, target, notes, eventId, applyEventId } ],   // exam.js
          topics: [ { id, examId, subj, name, st: 0..3, rev, last, weak, notes } ], mocks: [ { id, examId, date, name, score, max, mins, notes } ],
          log: { 'YYYY-MM-DD': minutes } },
  maps: { list: [ { id, title, nodes: [ { id, parent, text, side, color, done, due, notes, collapsed, taskId } ], createdAt, updatedAt } ] },   // mindmap.js
  jobs: { items: [ { id, org, post, level, mode, area, location, lastDate, published, eligibility, vacancies, link, source, verified, notes,
                     from: 'feed'|'me', seen, fresh, status: ''|'interested'|'applied'|'no', mine, eventId } ], fetchedAt, seeded, sources },   // jobs.js
  sites: [ { id, name, url, category, notes, pinned } ],      // important websites (not secret)
  vault: { v, salt, iter, check: {iv, ct}, hint, items: [ { id, iv, ct, updatedAt } ] } | null,  // password log, encrypted
  gcal:  { map: { 't:<taskId>' | 'e:<eventId>' | 's:<sessionId>': { id /*Google event id*/, h /*hash*/, cal, s /*shape*/, one /*copied by hand*/ } } }
}
```

Tasks also have `allDay: true|false` (an all-day task has no `time`). Settings gained `cover`, `currency`, `vaultLock` (minutes) and `gcal: { on, clientId, calendarId, email, tasks, untimed, events, holidays, study, offer, auto }`.

Key ideas:
- **A task with `date: null` is a Master (undated) task.**
- **Repeating tasks are stored once.** `model.js → M.occurs()` decides if a rule falls on a day; each day's tick is kept in `occ`. Skipped days go into `exdates`.
- Status values: `open` (Normal), `progress`, `done`, `forwarded`, `delegated`, `cancelled`.
- Older diaries are upgraded on load by `store.migrate()`, which fills in any missing fields with defaults.

---

## 6. Editing the code

### 6.1 Tools you need

- **Any text editor.** Recommended: **Visual Studio Code** (free, Windows/Mac/Linux).
- **A browser** — Chrome or Edge have the best developer tools (press **F12**).
- **Optional:** Node.js (only to rebuild the single-file copy), Git (to keep versions / publish to GitHub).

### 6.2 The edit loop

1. Open the `E-Diary` folder in VS Code.
2. Open `index.html` in Chrome (or run a Host script and open `http://localhost:8080`).
3. Edit a `.css` or `.js` file, save, press **Ctrl+R** / **Cmd+R** in the browser.
4. Check the **Console** tab (F12) for errors.
5. When done:
   - run `node tools/build.mjs` if you also use the single-file copy;
   - if the app is hosted, **increase `VERSION` in `sw.js`** (e.g. `'e-diary-1.0.1'`) so installed copies download the new files;
   - if you **added a new file**, add a `<script>`/`<link>` line in `index.html` and its path to the `ASSETS` list in `sw.js` (the build script warns if you forget).

> Tip: while developing over http, tick **"Update on reload"** in DevTools → Application → Service Workers, otherwise the old cached files may be shown.

### 6.3 Common changes — where to look

| I want to… | Edit |
|---|---|
| Change colours or the dark theme | `css/tokens.css` (the variables at the top; dark values appear twice — change both) |
| Change the leather, rings or tabs | `css/binder.css` |
| Rename a section tab | `SECTIONS` at the top of `js/app.js` |
| Change starter roles / categories | `S.roles()` / `S.categories()` in `js/sample.js` (affects **new** diaries only) |
| Remove or change the example entries | `S.addDemo()` in `js/sample.js` |
| Change a default setting (week start, weather city, 24-hour clock…) | `S.settings()` in `js/sample.js` |
| Add quotes | the `Q` list in `js/quotes.js` |
| Change task statuses or priority letters | `M.STATUSES`, `M.PRIOS` in `js/model.js` (also the icons in `js/tasksui.js`) |
| Change how a task row looks | `TU.row()` in `js/tasksui.js` + `.trow` styles in `css/views.css` |
| Add a field to the task editor | `Ed.task()` in `js/editors.js`: add the input in `body`, read it in `collect()`; add a default in `M.newTask()` (`js/model.js`) |
| Change the daily page layout | `js/view-daily.js` + the DAILY part of `css/views.css` |
| Add holidays for another year | `SETS` in `js/holidays.js` |
| Change the weather provider | `js/weather.js` (`refresh()` and `searchCity()`) |
| Read a different study-plan layout from Excel | `ST.fromSheets()` in `js/study.js` (column names are matched in `findCol` lists) |
| Change finance categories for new diaries | `S.financeCats()` in `js/sample.js`; the keyword guesses are `GUESS` in `js/finance.js` |
| Change what goes to Google Calendar | `GC.desired()` in `js/gcal.js` |
| Change the cover or the page-turn | `js/cover.js` + `css/diary.css` (turn off for everyone: remove the `beginTurn` call in `app.js render()`) |
| Change the password generator or auto-lock | `V.generate()` and the auto-lock timer in `js/vault.js` |

### 6.4 Example: add a "Location" field to tasks

1. **Default value** — `js/model.js`, in `M.newTask`: add `location: '',`
2. **Input** — `js/editors.js`, in `Ed.task` where the right-hand column rows are built, add:
   ```js
   row('Location', '<input id="' + P + '-loc" class="field" value="' + e(draft.location || '') + '">') +
   ```
3. **Save it** — in `collect()` add: `f.location = val('loc').trim();`
4. **Show it** — `js/tasksui.js`, in `TU.meta()`:
   ```js
   if (t.location) bits.push('<span class="tm">📍 ' + e(t.location) + '</span>');
   ```
5. Reload. Existing tasks simply have no location until edited — no migration needed.

### 6.5 Example: add a new section tab

1. Create `js/view-yourtab.js`:
   ```js
   (function () {
     const ED = window.ED;
     ED.views.yourtab = {
       id: 'yourtab', label: 'Your Tab',
       left()  { return '<h2 class="pg-title">Your Tab</h2>'; },
       right() { return ''; },
     };
   })();
   ```
2. Add `<script src="js/view-yourtab.js"></script>` in `index.html` **before** `app.js`, and the path to `ASSETS` in `sw.js`.
3. Add `{ id: 'yourtab', label: 'Your Tab' }` to `SECTIONS` in `js/app.js`, and a tab colour in `css/binder.css`:
   ```css
   .tab[data-sec="yourtab"] { --t1: #6a1b9a; --t2: #9c4dcc; }
   ```

### 6.6 Rules to keep the code healthy

- Always change data through `ED.store.data` and finish with `ED.store.commit()`.
- Before a destructive change, call `ED.store.checkpoint('What')` and show `ED.ui.undoToast('…')` so the user can undo.
- Never put user text into HTML without `U.esc()` (plain text) or `U.sanitize()` (rich text).
- Dates are strings `'YYYY-MM-DD'` in local time. Use `U.addDays`, `U.diffDays`, `U.today()` — not raw `Date` arithmetic.
- Don't use `alert()`, `confirm()` or `prompt()`; use `ED.ui.confirm()` / `ED.ui.prompt()` (they also work inside embedded pages).
- Keep new colours in `tokens.css` so light and dark themes both work.

---

## 7. Testing a change

There is no automated test runner in the package; test by hand in the browser:

1. Add, tick, edit, forward and delete a task; add a repeating task and check it on another day.
2. Open each of the twelve tabs; switch to Dark theme (top bar) and back.
3. Drag a timed task on the Daily timeline to another hour, resize it, drop it on *All day events*, and drag it back. Without Google linked, an *Add to Google Calendar* offer appears.
4. Study Year → Plan → Import your Excel file; tick a session on Study Week & Day, type a time spent, and see *Hours studied each day* and *Progress through the plan* change. Plan settings → add a slot; Plan → Add to the schedule.
5. Finance: add a record and a transfer, tick a bill as paid, set a budget; check Saved = Received − Spent. Finance Plan: add a goal with a loan, open *Year by year*. Passwords: create the log, add a login, lock, unlock.
6. Narrow the window to phone width.
7. **Settings → Backup & Sync → Export**, then **Import** the file, to be sure data still round-trips.
8. F12 → Console shows no red errors.

---

## 8. Security and privacy notes

- No data leaves the browser unless the user turns on the file link or GitHub sync; weather requests send only the city's coordinates to Open-Meteo.
- The GitHub token and passphrase are kept only in that browser's localStorage and are never included in backups or the gist.
- Rich text is sanitised (tags and CSS properties are allow-listed) on load, paste and save.
- The PowerShell server only serves files inside the E-Diary folder (path traversal is blocked) and listens on localhost unless you allow network access.
- **Password log:** each entry is encrypted separately with AES-256-GCM; the key comes from the master password through PBKDF2-SHA-256 with 310,000 rounds and a random salt. Only ciphertext is saved, exported, synced or stored in the Claude copy. The key lives in memory while the log is unlocked and is dropped on Lock, after the idle time (default 5 minutes), when the tab is hidden that long, and when the diary is closed. A forgotten master password cannot be recovered. *Export logins* writes plain text on purpose (for moving to a password manager) and warns first.
- **Google Calendar:** sign-in happens in Google's own window (Google Identity Services); the diary only receives a one-hour access token with the `calendar.events` and `calendar.calendarlist.readonly` scopes, kept in sessionStorage. Only items the user chose (dated tasks, events, timed study sessions) are sent, directly from the browser to Google. The OAuth Client ID is public by design and is only usable from the web addresses listed in its *Authorized JavaScript origins*. Inside Claude, calls go through the user's own Google Calendar connector with the user's consent; the page never sees a token, and the artifact declares only the four calendar tools it uses.
- Finance accounts keep only the last four digits of an account or card number; full numbers belong in the encrypted password log.

---

## 9. Glossary

- **PWA (Progressive Web App):** a website that can be installed and run offline, thanks to `manifest.webmanifest` + `sw.js`.
- **Service worker:** a background script (`sw.js`) that caches the app files.
- **IndexedDB / localStorage:** storage built into every browser.
- **Occurrence:** one day of a (possibly repeating) task — `{ t: task, k: date, st: status }` in `model.js`.
- **Carry-forward:** unfinished non-repeating tasks from the last 30 days (configurable) are shown on today's page.
- **Three-way merge:** combining two edited copies using the last common copy as reference.


### Jobs folder (v1.8.2, computer copy)
`ED.jobs.dir` keeps a File System Access directory handle (IndexedDB key `jobs-dir`). `ED.jobs.dirInit()` runs at start-up (app.js, after gcal) and reads the newest `e-diary-jobs-feed*.json` (by its `fetchedAt`, else file date) through `JB.merge`; the Jobs page re-reads at most every 10 minutes. `JB.dirWriteSites()` writes `e-diary-my-websites.json` ({ sites:[{name,url,what}], updatedAt }) on link and on every website add/remove. The weekly scheduled task writes the feed into the Drive folder "E-Diary Jobs" (one dated file per run, keeps the two newest) and also into the artifact db doc `jobs/feed`. Not encrypted by the diary lock: it holds only public job notices and URLs.

### Several study plans (v1.9)
`data.study = { plan, sessions, shelf }` — `plan`/`sessions` are the plan shown (every study function still reads only these), `shelf` = [{ id (plan id), plan, sessions, savedAt, updatedAt }] holds the others. `ST.stash()` moves the shown plan to the shelf, `ST.switchTo(id)` swaps, `ST.myPlans()` is the list dialog, `ST.dropShelved(id)` deletes a saved one. Import (`choices: add | new`) and `ST.newPlan` (`keep | replace`) can keep the current plan; delete promotes the newest shelved plan. Sync merges `shelf` item by item (`nested('study', ['sessions','shelf'])`); store migration adds `shelf: []`.
`ST.setWeeks(n, copy)` changes the length at the end: fewer weeks drop those weeks' sessions; more weeks append week objects (and, with `copy`, clones of the last week's sessions marked `own`). It updates `plan.end`, `hoursPerWeek` and the "N weeks / hours" parts of the subtitle. Dialog: `ST.editWeeks()` (Plan menu → Number of weeks).

### v1.10
- **Drive file saving** (sync.js): `settings.fileAuto` (default on) gates the debounced write after each save; `settings.fileAsk` (default on) adds a `beforeunload` prompt when `file.unsaved()` (lastWrite < meta.updatedAt or busy) and starts a write; Ctrl/Cmd+S calls `file.write()`. Switches `#sf-auto` / `#sf-ask` in Settings → Backup & Sync when a file is linked.
- **Bucket list** (js/bucket.js, view `bucket`, Planner group): `data.bucket.list[{ id, title, cat, status dream|planned|doing|done, target 'YYYY'|date, cost, why, steps[{id,text,done,taskId}], notes, doneOn }]`; steps → `M.addTask`; `mount()` ticks steps whose task is closed. Sync: `nested('bucket', ['list'])`.
- **Website categories** (vault.js): `data.siteCats[{ id, name, subs[], updatedAt }]`, built from the old fixed list on first use (`WCATS()`); sites gain `sub`. Manager dialog `site-cats`; new names typed in the site form are learned (`learnCat`). Sync: mergeList on `siteCats`.
- **Medicines** (health.js): `med.every` (1 = daily, 2 = alternate days, n = once in n days from `start`), used in `active()` and in `daysLeft`.
- **Password log** (vault.js): `vault.fails` counts wrong master passwords (synced with the vault); at 3 `V.wipe()` sets `data.vault = null`, drops undo checkpoints holding a vault and clears `vault` from `snap:*` snapshots. `vault.wipeAfter = 0` turns it off (⋯ menu). sync.js now keeps a vault deleted on one side deleted (`vl === null`).

### v1.11
- **One PC at a time** (sync.js): the file payload carries `owner: { id, name, at }` (device from localStorage `e-diary-device`). `file.acquire(force)` reads the file; a fresh owner (< 6 min) on another device → `goReadOnly()` (file data applied, `roSnap` kept, any non-silent commit reverted, red `#ed-ro-bar`, `checkFree()` every minute). Otherwise the file is master: applied as is, unless `store.loadedStamp` > `e-diary-file-stamp` (unsaved edits from the last session on this PC) → `reconcile()` merge. Holder heartbeats every 2 min; `stillMine()` before each write notices a take-over; `release()` on pagehide, unlink, or Settings → Release.
- **Weekly / Yearly** (js/horizons.js; views `weekly`, `yearly`): undated tasks with `lvl: 'year'|'week'` (+ `planY` / `planW`); month tasks are ordinary master tasks with `planM`. `HZ.schedule(t, lvl, key)` adds the copy (`fromPlan`) and sets `t.schedTo = { lvl, key, id }`; `HZ.eff()` follows copies down for status; `HZ.unschedule()` removes copies; `HZ.tidy()` frees items whose copy was deleted. `M.idx()` puts year/week items and scheduled undated tasks in `plan` (not `master`); `M.goalTasks` skips scheduled items; the Eisenhower matrix skips them.
- **Wardrobe** (js/wardrobe.js, Notes & Life mode `wardrobe`): `data.wardrobe = { items, wish, plan, budget }`; sync `nested('wardrobe', ['items','wish'], { plan: 1 })`.

## 1.16 — new modules

| File | What it does | Data |
|---|---|---|
| `js/panchang.js` | Hindu calendar on the device: Sun/Moon longitudes (Meeus ch. 25/47), Lahiri ayanamsha, sunrise (NOAA), tithi/nakshatra/yoga, amanta + purnimanta month with adhik, samvat, festivals (`FEST` table: amanta month, tithi, time of day), vrat keys. `ED.panchang.day(k)`, `.next(key, from, days)`. | none (cached per day and city) |
| `js/pooja.js` | Notes & Life → Pooja & Vrat page; `ED.pooja.dailyStrip(k)` on the Daily page; `ED.lifeRole(re, name, icon, colour, store)` finds or makes a role. Tasks: `tk-pj-<id>` (repeating), `tk-vr-<key>-<date>` and `tk-fs-<date>` (with `noCarry`). | `pooja: { daily[], vrats[], fest, strip, ahead, roleId, skip{} }` |
| `js/exercise.js` | Exercise page: library `LIB`, plans `TPL`, weekly tasks `tk-exd-<0–6>`, phone backup import (`format: 'cycling-app-backup'`), Google Drive read (scope `drive.readonly`). | `exercise: { plan, log[], steps{}, ticks{}, watch{}, stepGoal }` |
| `js/welfare.js` | Welfare & Help page; follow-up tasks `tk-wf-<id>`; optional Money record `fr-wf-<id>`. | `welfare: { list[] }` |
| `js/studylink.js` | Exam/Interview → Study topics (`tp-ex-<topic>`, `tp-iv-<cat>`), “Add to my daily & study plan…” tasks `tk-xe-…`, `tk-xp-…`, `tk-xi-…`, `tk-xq-…`. | `settings.studyLink` |
| `css/life.css` | Styles for the above and the Weekly meals nutrition view. | |

- These scripts load **after `js/app.js`** (like `purchases.js`) because they wrap `ED.actions['task-open']` and `ED.model.deleteTask`.
- `model.js`: a task with `noCarry: true` does not roll forward to today.
- `purchases.js`: medicines with ≤ 5 days of stock → `health.meds[].reorder = { at, bought, boughtOn, price, skip }`, task `tk-med-<id>-<at>`, bill `med:<id>` (amount 0 unless a price is given), record `fr-pu-med-<id>`; deleting the medicine removes all of them.
- `lists.js`: foods carry `kcal`, `fat`, `carb` per serving (`NUT` table); `LI.targets()` gives the day's calorie/macro targets from `lists.weight, goalWeight, height, age, sex, act, pace, perKg`. The meal planner is drawn by `LI.mealMonthLeft`; Grocery's right page is `LI.grocRight`.
- `sync.js` merges `pooja`, `exercise` and `welfare` like the other sections.

## 1.17 — Research papers, health in the planner

| File | What it does | Data |
|---|---|---|
| `js/research.js` | Study → Year → **Research papers** tab (`ytab: 'research'`; old `'notes'` maps to it; `yearly.notes()` now sits in a `<details>` under Subjects). Topics/subtopics (`parentId`), papers, search tabs (`RS.TABS`): Crossref (`latest`, `ieee` = prefix 10.1109), DataCite `client-id=arxiv.content` (`arxiv`), OpenAlex (`cited`, `india`; optional `research.key` → `&api_key=`; retries without `select` on 400), Wikipedia (`overview`), link-outs (`RS.sites(q)`). Fetches only from click handlers (`F['rs-search']`, `rs-tab`, `rs-load`, `rs-retry`, `rs-again`); results cached in `ED.state.rs.res['<tab>|<query>']` for the session. | `research: { topics[{ id, name, parentId, q, notes }], papers[{ id, topicId, title, authors, year, date, venue, doi, link, pdf, abstract, summary, status, cites, src }], key }` |
| `js/healthplan.js` | One task a day `tk-md-<date>` (today + 6 days, `link.k = 'meddue'`, `noCarry`) synced both ways with `health.taken` (`linkSt`, `mdHold` for a hand-reopened task); appointment tasks `tk-ap-<visit>` (date/time, both-way date sync incl. the calendar event) and next-visit tasks `tk-apn-<visit>` (until a visit exists on that date). Wraps `task-open` (Health page on that day / `HL.editVisit(id)` / `HL.editVisit(null, prefill)`) and `M.deleteTask` (`health.dueOff[date]`, `visit.noTask`, `visit.noNextTask`). | `health.dueTask` (false = off), `health.dueOff{}`, `visits[].noTask`, `visits[].noNextTask` |
| `css/research.css` | Styles for both. | |

- `health.js`: `HL.editVisit(id, pre)` takes a prefill; the form has a “Put it in my daily tasks” switch; `ED.changes['hl-duetask']`.
- `sync.js`: `research` merged with `nested('research', ['topics', 'papers'])`; `health.dueOff` merged as a map.

## 1.18 — Projects, Science bits

| File | What it does | Data |
|---|---|---|
| `js/projects.js` | View `projects` (Study group). `PR.reconcile` keeps tasks in step with fixed ids: steps `tk-pjs-<p>-<s>` (`link.k projstep`), milestone deadline `tk-pjm-` (`projms`) and reminder `tk-pjr-` (`projrem`, due − `days`), purchases `tk-pjp-` (`projbuy`); both-way done/date sync via `linkSt`/`linkDate`; tasks carry `goalId`. Calendar: `PR.calSync(p, m)` → `FX.linkEvent` (on save, tick, move, drop, delete — not on every reconcile). Bills: `PR.billRows()` read by `PU.items()` (key `proj:<p>.<b>`), `PR.payBill`, `PR.hideBill`, `PR.keyAlive` (orphan `fr-pu-proj-*` records removed by purchases.js). Wraps `task-open` and `M.deleteTask`. | `projects: { list[{ id, name, …, goalId, topics[], steps[], milestones[{ inTask '', 'due', 'before', 'both', days, cal, eventId }], buys[{ status list|buy|ordered|received, paid, paidAmount, noPlan }], tools[], log[] }] }` |
| `js/scibits.js` | Study → Year tab `bits`. Google News RSS search (`SB.gnews(q, sites, span)`) through `SB.RELAYS` (allorigins raw → allorigins get → codetabs), HN Algolia and Spaceflight News direct. Click-only (`F['sb-search']`, `sb-tab`, `sb-load`, `sb-retry`, `sb-again`); session cache `ED.state.sb.res['<tab>|<span>|<q>']`. | `research.bits[{ id, title, url, source, date, q, note, savedAt }]` |
| `css/projects.css` | Styles for both. | |

- `sync.js`: `projects` merged with `nested('projects', ['list'])` (a project is one item, newest `updatedAt` wins — every edit calls `touch(p)`); `research.bits` merged as a list.

## 1.19
- `js/finlinks.js` (after projects.js): `finance.sips[]` → transfer records `fr-sip-<sip>-<YYYY-MM>` (`sipId`, `createdAt` = instalment date) up to today, `skip{ym}` on delete (`FL.recordDeleted`, called from the record delete in finance.js); `finance.commits[]` (goal `m:`/`p:`, src `a:`/`h:`, mode full|amount|pct, by, to, remind ''|task|cal|both, days, done, eventId) → tasks `tk-gc-<id>` (`link.k gcommit`) and `FX.linkEvent`. `FL.dues()` feeds `FN.dues()`. Deleting an account/holding/goal removes its SIPs and commitments.
- `finance.js`: `FN.catDetail(id)` (Budget → category); `sync.js` merges `sips`, `commits`.
- `pooja.js`: `pooja.vratEnd{key:date}`, `pooja.festEnd`, `daily[].end` → `repeat.until`.
- `exercise.js`: `XR.stride()` (phone `walkStepM` kept in `watch.stride`), `XR.oddKm`, `XR.fixKm()` in reconcile (keeps `kmWas`).
- CSS: done tasks — `.st-done .ttitle::after` DONE stamp, no line-through (views.css, calendar.css, components.css, more.css).
- `app.js` GROUPS: health = health, exercise; interview = interview, exam, projects, mindmap, jobs.

## 1.21 — Home stock, saved meal plans, events as tasks, activity insights, Ideal Day, mood card

| File | What it does | Data |
|---|---|---|
| `js/lists.js` | **Home stock** on the Grocery → List summary page (`LI.stockHtml`, `F['sk-add']`, `CH['sk-edit']`, `sk-pull`, `sk-pull-all`, `sk-more`, `sk-f`). A pulled list item carries `stockId`; `LI.stockSync()` (store `change` hook, reason `stock`) adds the bought quantity when the item is done — by the list, its task or its bill — and keeps `item.stockIn {add, by, have, on}` to undo on untick; different units only mark it bought. **Saved meal plans** (`LI.savePlan`, `LI.usePlan(id, 'week'|'day'|'all')`, `mp-*` actions) and `LI.mealInsights()` (calories / protein by day vs target, calorie split vs 10–35 / 20–30 / 45–65 %, calories by meal, top protein foods). | `lists.stock[{ id, name, kind 'groc'|'use', have, unit, by, buy, cat, notes, boughtOn }]`, `lists.mealPlans[{ id, name, kind 'week'|'day', meals{0..6} | day{b,l,s,d}, note, savedAt, usedAt }]` |
| `js/evtask.js` | `event.inTasks` → task `tk-ev-<event>` (`link.k event`, `eventId`, `linkDate`/`linkTime`/`linkTitle`), same repeat and `exdates`; moving a one-off task moves the event. Off / event deleted → open task removed, a done one is unlinked. Wraps `M.deleteTask` (switch off). `EVT.addGoogle(g)` copies a Google event once (`task.gEvent = gid`). | `events[].inTasks` |
| `js/idealday.js` | View `idealday` (Purpose group). Seasons (IMD: winter Jan–Feb, summer Mar–May, monsoon Jun–Sep, post-monsoon Oct–Dec; `ideal.months{m: season}` overrides), working day / holiday (`ID.isOff`: Sat, Sun, holiday events). Time-line (0.6 px/min), 24-hour clock, hours by kind, balance check, seasons compared, now/next, `ID.suggest(s, t)`, `ID.put()` → tasks for a date (no duplicates by title + time). | `ideal: { months{}, blocks[{ id, s, t 'work'|'off', from, to, what, cat, notes }] }` (a block whose `to` < `from` crosses midnight) |

- `editors.js` event editor: “Also” row — `#…-intask` (inTasks) and `#…-ingc` (`ED.gcal.setPick('e:<id>')`, shown when Google is set up).
- `meetings.js`: `taskBtn(x)` in the event dialog (delegated click), `.mt-task` chip in the agenda.
- `exercise.js`: `insights()` on Activity & watch — `st().ap` day|week|month|year, `st().aa` anchor; `stats(from, to)`, ring, per-day deltas vs the period before, hours strip (day), columns/groups (week, month), month-by-month + heat map (year), by activity, time of day, weekdays.
- `dayext.js`: mood card redesigned — `DX.hue(label)`, `moods[k].note` (`CH['dx-note']`), month ribbon (`dx-go`).
- `sync.js`: `lists` adds `stock`, `mealPlans`; `ideal` merged with `nested('ideal', ['blocks'], { months: 1 })`.

## 1.22 — Dreams, medical cards, watch list, Study clarity, Pages & parts

| File | What it does | Data |
|---|---|---|
| `js/pics.js` | `PI.editor(host, list, { max } | { slots: ['Front','Back'] })` → `{ get() }` (photos via `U.imageToDataURL(f, 900, 0.8)`, or an https address); `PI.view(list, i, title)`. | — |
| `js/dreams.js` | View `dreams` (Purpose). Life line, cards, filters, detail, overview; `DR.ageNow()`, `DR.dateAt(age)`; **Make it a goal** pushes a goal (due = that birthday) and sets `goalId`. | `dreams: { dob, list[{ id, title, age, area, status dream|working|done, pics[], notes, why, steps[{ id, text, done }], goalId, doneOn }] }` |
| `js/medcards.js` | `MC.html()` appended to Health → Medical cards (`health.js card()`); masked numbers (`ED.state.mc2.show`), expiry ≤ 30 days flagged. | `health.cards[{ id, kind, name, holder, number, issuer, phone, validFrom, validTo, sum, members, tpa, notes, pics[front, back] }]` |
| `js/watchlist.js` | Notes & Life mode `watch` (`WL.left(head)`, `WL.right()`); `wl-next` episode/season roll-over; `WL.reconcile` → repeating task `tk-wl-<id>` (`link.k watch`, weekly `days`) while `inPlan`; off → removed or stopped (`repeat.until`) if it has ticks; wraps `M.deleteTask` and `task-open` (link icon opens the list). | `lists.watch[{ id, title, kind, platform, status, season, seasons, ep, eps, mins, cnt, rating, by, pic, link, days, time, inPlan, doneOn }]` |
| `js/studyplus.js` | `SP.compass(which)` (inserted by `view-study.js` into the three left pages), `SP.insights()` (Year tab `insights`, now first/default), `settings.studyLarge` → `html.study-large`; wraps `settings.tab_look`. | `settings.studyLarge` |
| `js/visibility.js` | Settings tab `pages`; `ED.part(key)`; `VS.PARTS`. | `settings.hidden{ viewId: 1, 'part:<key>': 1 }` |

- `app.js`: `ED.ALLGROUPS`; `ED.GROUPS` is now a getter of the shown pages (`ED.shown(id)`, Daily always); `go.tab` and `render` move off a hidden page; group lookups by id.
- Parts checked in `view-mission.js` (life.*), `view-daily.js` (daily.study, daily.habits, daily.quote), `view-study.js` (study.*), `health.js` (health.*), `exercise.js` (exercise.insights); `mobile.js` filters the bottom bar.
- `sync.js`: `dreams` (`list`), `health.cards`, `lists.watch`.

### 1.22.1
- Class clash fixed: medical cards now use `hc-*` (`mc-*` belongs to the mini calendar in calendar.css); the Dreams page frame is `drm` (`.dr` is the Daily right page). New prefixes must be checked against `git grep` of css/js before use.
- `view-study.js ST.dailyGroup`: two-line rows (`st-row2`, `st-row-b`, `st-row-m`); `studyplus.js` compass: `sp-list` of today's sessions, `sp-acts` (`study-add`, `study-log`, `sp-sched` → `ST.bulkAdd`, `sp-plan` → `ST.editPlan`), `sp-how`.

## 1.23 — Live values, Adjust the plan, Aartis & Mantras

| File | What it does | Data |
|---|---|---|
| `js/marketvals.js` | `MV.refresh({ ids, quiet })`: FD/RD maths (`MV.fdAt`, `MV.rdAt`), MF via `api.mfapi.in` (`/mf/search?q=`, `/mf/<code>/latest`, `/mf/<code>?startDate=&endDate=`; CORS open), shares via the user's Apps Script (`MV.SCRIPT`, GOOGLEFINANCE in a sheet it creates). Transfers to/from the holding after `unitsOn` → `mk.lots[recordId] = { u, nav, d, a }` (next published NAV); NAV-pending amounts count at cost. Writes `value` + `valueAt` (no double counting with `FN.hValue`). Wraps `views.finance.mount` for the 6-hour auto refresh. Hooks: `finance.js r_assets` (`bar`, `btn`, `note`), `finlinks.js sipsHtml` (`sipNote`). | `holding.mk { kind mf|px|fd|rd, code, sname, units, unitsOn, sym, qty, rate, comp q|m|h|y|s, inst, lots, nav, navOn, price, at, err }`, `finance.mkAt`, `finance.mkAuto`, `finance.priceUrl` |
| `js/voiceexp.js` | 1.26.14 — expenses from the Expense Voice phone app: `VX.parse`, `VX.preview`, `VX.fromFiles` (also from ⋯ → Import records for .json), folder / Google Drive pick-up (`VX.pickUp`, `VX.open` settings window). Add-only: never changes an existing record. | `finance.records` (adds, `src:'voice'`), `finance.voice`; idb `voice-dir`, `voice-seen` (this device) |
| `js/birthdays.js` | 1.26.15 — family birthdays: Settings → Birthdays, and the decorated diary on the day (`B.paint` from app.render, banner, garland, side decorations, confetti). | `birthdays.list`, `birthdays.opt`; localStorage `ed-bd-burst` (this device) |
| `js/sky.js` | 1.26.17 — sunrise, sunset, moonrise / moonset with direction, the moon now (Daily weather card, Panchang card). | none (worked out on the device) |
| `js/studyadjust.js` | `SA.plan(kind, v)` (dry run → `{ moves, dels, mins, times, adds, msg }`) and `SA.apply(kind, v)` for `catch` / `off` / `add` / `drop` / `change` / `load`; open sessions only; re-weeks, `ST.extendWeeks`, sorts; one checkpoint. `SA.open(kind)` dialog; entry points in `studyplus.js` (`sa-open`) and `study.js` Plan menu. | — |
| `js/aarti.js` | Pooja tab `aarti` (`AR.html`), reader `AR.read(id)` (modes hi/en/both/meaning, size and theme in localStorage `e-diary-aarti-*`, Wake Lock, jaap counter — document keydown while open), `AR.edit`, `AR.addStarters()`. `--font-deva` stack (system Devanagari fonts, nothing downloaded). | `pooja.texts[{ id, title, titleHi, kind, deity, hi, en, meaning, notes, link, when, fav }]`, `pooja.japa{ date: { id: n } }` |

- `sync.js`: `pooja` lists add `texts`, deep `japa: 2`. `visibility.js`: part `pooja.aarti`.

## 1.24 — Edit the plan, plans together, Roadmap, Daily watermark, Letters

| File | What it does | Data |
|---|---|---|
| `js/studyedit.js` | `ED.studyEdit`: `pattern(trId)`, `reschedule(trId, {days,time,min,from,to,slotNo}, dry)` (re-makes open sessions, carries topic/source/note in order), `shift`, `deleteSubject`, `addSubject`, `combine(shelfId)` / `separate(partId)` / `dropPart(partId)` / `deletePlan()`, `clashes(k)` (time overlap, or same slot when both untimed), `mark(root)` (MutationObserver adds `.st-clash` + `data-clash` to `[data-sid]`), `open(tab)` editor (`spe-*` classes; action `spe-open`). `after()` re-weeks and sorts. | `plan.parts[{ id, title, meta }]`, `track.part`, `session.part` |
| `js/studyadjust.js` | new kind `gap` (`SA.gap(from)` finds ≥2 empty days followed by open sessions); link to the editor. | — |
| `js/studylink.js` | `SL.dedupe(plan)` merges subjects with the same name (+part) and topics with the same subject+name (own copy wins); exam topic ids normalised to `tp-ex-…`; runs in `reconcile` and once on load. | — |
| `js/roadmap.js` | view `studyRoad`; `RM.toPlan(subject, ids, { how: fill|new, track, from, days, time, min })`, `RM.reconcile()` on every change (ticked → done, deleted → todo). | `roadmap.subjects[{ id, name, why, target, color, topics[{ id, name, hrs, st: todo|plan|done, sid, trackId }] }]` |
| `js/watermark.js` | `WM.pick(dateKey)` → `{ id, line }` (festival → forces day → Shravan/Kartik → weekday), `WM.svg(id, line)`, `WM.html(k)` used by `view-daily.js` right page (`.dr > .wm`). Appearance setting. | `settings.watermark` (false = off) |
| `js/letters.js` | view `letters` (Passwords group). Letters are vault items `{ kind: 'letter', type: god|pitr|family, style: postcard|inland|email, to, place, pic, email, subject, body, sign, date, auto }`; `vault.js` `V.logins()` excludes them, `V.lockedHtml` is shared. Auto-send: `LT.script(token)` Apps Script (doPost `ping|save|clear|test|status`, letters chunked in script properties, 6-hourly `check` trigger: warning to owner, then MailApp to family, marks sent), `LT.ping()` (any device, throttled 3 h via localStorage `ed-letter-ping`), `LT.push()` (pending retry). | `letterSvc { url, token, days, warn, on, pending, syncedAt, sentAt }` |

- `sync.js`: `roadmap` (`subjects` list), `letterSvc` picked whole. `app.js`: Study group adds Roadmap; Passwords group adds Letters.
- CSS in `css/life.css` (`spe-*`, `st-clash`, `rm-*`, `.dr > .wm`, `lt-*`).

## 1.24.1 — Daily picture variety
- `js/watermark.js`: `ART` has ~38 drawings; `POOL[weekday]` families picked by week number, `FEST` (festival regex → family), `FORCES` (MM-DD), Shravan/Kartik pools; `WM.drawn(k)` never repeats yesterday's id. `WM.pick(k)` adds `own` (user picture) via `WM.ownFor(k)` and `luck.mode` (`mix` alternate days / `mine` / `drawn`); festivals and forces days (`why`) keep the drawing. `WM.MANTRAS` (29, by day number), `WM.GRAHA` (weekday beej mantra), `WM.square(w)` (Lo Shu + w; sum 3w+15), `WM.dayNumber`, `WM.personal` (uses `dreams.dob`). `WM.stripHtml(k)` in `view-daily.js` before the foot; `WM.today(k)` dialog; `WM.picsDialog()`.
- Data `luck { mode, pics[{ id, src, title, day: '' | '0'..'6', updatedAt }] }` (sync `nested('luck', ['pics'])`); `settings.luckLine`.

## 1.24.2 — 365-day picture schedule
- `js/wmimages.js` (generated): `ED.WM_IMAGES = [{ k: theme, t: subject, f: Commons file, a: author, l: licence, u: thumbnail URL }]` — Wikipedia lead images of curated articles (temples, Shakti Peethas, Divya Desams, Paadal Petra Sthalams, deities, Armed Forces), free licences only (PD, CC0, CC BY, CC BY-SA, GODL-India, FAL), credited in `WM.today`.
- `js/watermark.js`: `WM.items()` = photos + drawings (`DRAWN_THEME`); `WM.dayInfo(k)` → theme list (FEST → FORCES → Shravan → WEEK[dow] → MONTH); `WM.year(y)` builds a per-year schedule once — strong days first, then ordinary days in seeded-shuffled order, each taking the first unused item of its themes (themes shuffled with a year seed) → 365 different items. `WM.drawn(k)` returns `{ theme, item, line, why, month }`. `WM.paint(viewId)` keeps `.page-right > .pg-wm` (called from `app.render`); `settings.wmAll`. `WM.yearDialog(y)`.
- `sw.js`: images from upload/thumb.wikimedia.org are cache-first in cache `edpics-1`.

## 1.24.3 — Years, symbols, Drive copies
- `watermark.js`: `WM.symYear(y)` (symbols only: least-recently-shown drawing among the day's themes, never two days running), `WM.sched(y)` (mode-aware), `WM.yearDialog(y, tab)` with tabs `year` (year and month navigation), `sym`, `drive`. Photos carry `data-f` (Commons file) so `ED.luckDrive.swap(layer)` can replace them with a Drive blob.
- `js/luckdrive.js`: `LD.saveYear(y)` — fetch each photo (CORS from Wikimedia), multipart upload to Drive folder `E-Diary pictures/<year>` (scope drive.file, `ED.gdrive` token); `luck.drive` is a flat map (`y:_root`, `y:<year>`, `f:<Commons file>`) merged key by key (`sync.js` deep `{ drive: 1 }`); `luck.useDrive`; `LD.swap`, `LD.freeDevice` (cache `edpics-1`). `sw.js` keeps the latest 150 pictures.

## 1.24.4 — Chosen pictures
- `luck.fix` (flat map, synced key by key): `'YYYY-MM-DD'` or `'*MM-DD'` (every year) → `'p:<Commons file>'` | `'d:<symbol id>'` | `'o:<own picture id>'`. `WM.fixOf(k)`, `WM.pick(k)` applies it first (keeps a festival's line); `WM.chooseFor(k)` dialog (search, theme filter, 60 at a time); year view tap mode `choose`; `paint` key includes the choice.

## 1.24.5 — Load time
- `sw.js`: app files (`ASSETS`) and navigations are cache-first from the version cache when not on localhost; install pre-caches with `cache: 'reload'` so one version is complete; the page's existing "new version — Reload" toast covers updates.
- `watermark.js`: `WM.dayInfo` memoised; year schedules kept in localStorage `ed-wm-y-<year>` / `ed-wm-s-<year>` with a signature of the picture set; `WM.ready(y)` / `WM.later(y, cb)` build the calendar in 25 ms steps after the first paint (`paint` and `stripHtml` wait; `.wm-strip-wait` is replaced when ready).

## 1.25 — Manifestation journal

**1.25 (sw `e-diary-1.25-r10`):** GS `frsb` (8.05, payout `'p'`), holding type `rbib`; gs payout notes show yearly interest.

**1.25 (sw `e-diary-1.25-r11`):** aarti reader mode `full` (“अर्थ सहित”), shown when `verses(meaning).length > 1`: per index i renders H[i], E[i] and M[i] (lines split, `lang` by script) in `.ar-pair.ar-full` with `.ar-m`; falls back to `both` when a text has no per-verse meaning.

**1.25.1 (sw `e-diary-1.25.1`):** `ED.VERSION = '1.25.1'`. studyplus `line(pins, x)`: pins sorted by %, grouped when < 24% apart; each pin draws a `.tick`, each group one `.pin` label block (`.lft` < 12%, `.rgt` > 88%), height from `--rows`. Pace < 60 min/day shown in minutes. Versioning: patch releases 1.25.x bump `ED.VERSION` and the sw cache name together; a major change starts 1.26.0.

**1.25.2 (sw `e-diary-1.25.2`):** `plan.topics` parent links may nest to any depth. study.js: `ST.topicNode`, `ST.topicKids`, `ST.addTopic(trackId, parentName, parentId)`, `ST.renameTopic` (topics, week themes, session topic/moreTopics, source topic/sub), `ST.deleteTopic` (subtree; confirm when sessions/weeks use it; sessions keep their slot, sources are unfiled); `ST.subTopics` returns all descendants. Actions `study-topic-add|ren|del` (data-track, data-name, data-pid). view-study topics(): recursive `row(t, lvl)` with `--lvl` indent; tp-ex-/tp-iv- topics get ＋ only.

**1.25.3 (sw `e-diary-1.25.3`):** studylink `SL.prepChoices(keep)` → [{key 'ex:<id>'|'iv', label, tops:[{subj,name}], subj}], `SL.prepEnsure(key)` → trackId (track named like the exam, else the existing track holding most of its topics, else new; topics added with plain `tp` ids so the auto link never removes them), `SL.prepLabel`. Session field `s.prep` (set from `#ss-prep` / `#ba-prep`, deleted for regular study).

**1.25.4 (sw `e-diary-1.25.4`):** idealday timeline: segments sorted, grouped while their drawn boxes (min height `MINH` 20 px) overlap, greedy column per group; a group with >1 column sets `left`/`width` as calc fractions of the lane.

**1.25.5 (sw `e-diary-1.25.5`):** `ED.ideal.print(all)` builds a self-contained A4 HTML document (one `<section>` per season × day type with blocks) in a hidden iframe and calls its `print()` (fallback: a new window). Menu: `id-menu` → `id-print`.

**1.26.0 (sw `e-diary-1.26.0`):** new `js/renewals.js` (`ED.renewals`, view `renewals` in the Finance group between Money and Financial Plan), styles at the end of `css/finance.css`. Data `renewals.list[]` = { id, name, kind, provider, ref, cover, cost, cycle (monthly|quarterly|half|yearly|2y|3y|5y|10y|once), due, remind, auto, accountId, categoryId, cal ''|diary|google, link, notes, active, paid{due: recordId}, skipTask, eventId, holdingId }. `RN.reconcile` (store change + day change): ticked reminder → pay; auto + due ≤ today → pay (record `fr-rn-<id>-<due>`, due += cycle); reminder task `tk-rn-<id>-<due>` (link.k 'renewal') on due − remind; stale open reminders removed. Calendar via `FX.linkEvent`; Google via `GC.setPick('e:'+eventId)` or `GC.templateUrl`. Sync: `nested('renewals', ['list'])`. `FN.dues` includes `RN.dues()`.

**1.26.1 (sw `e-diary-1.26.1`):** sync.js merge3 — `gone0` (both sides' markers) known up front; `nested()` keeps a section that one side lacks entirely, and its lists use `keepList` (mergeList, then items dropped as "deleted on one side" come back unless a deletion marker exists); top-level keys merge3 does not name are carried over (later edit wins, one-sided kept). renewals.js: open reminders whose item is not in this copy are no longer removed; `RN.restoreFrom(raw)` / action `rn-restore` adds missing items from a backup, device copy or `{renewals:{list}}` file.

**1.26.2 (sw `e-diary-1.26.2`):** renewals item `usage` = { on, total, unit, every day|week|month|days, days, start, log{date: used} }. `RN.period(x, k)` → { ps, pe, len } (month periods by `U.addMonths` from `start`); `RN.usage(x, k)` → share = total/len, availToday = share×(idx+1) − used before today, leftToday, left, pace, runsOut, days[]. `RN.logUse` (action `rn-use`; 'meter' mode stores reading − earlier days of the period). Log trimmed to ~400 days.

**1.26.3 (sw `e-diary-1.26.3`):** `usage.meter{date: reading}` (cumulative for the period); `relog(x, P)` rebuilds `usage.log` for that period as reading − previous reading (≥ 0). `meterOf` seeds readings once from an older day-amount log. The log dialog has only reading + date.

**1.26.4 (sw `e-diary-1.26.4`):** new `js/cards.js` (view `cards`, Passwords group: vault · cards · letters). Vault items of `kind: 'card' | 'cert'` { type, person, title, name, number, issuer, date, valid, grade, link, notes, imgs[≤2 JPEG data URLs, ≤1400 px] }; `V.logins()` now = items without a kind. vault.js: `V.fold(key, head, body, forceOpen)` renders `<details class="fold" data-fold>`; folded keys in localStorage `ed-folded` (capture `toggle` listener; `data-forced` while searching); action `fold-all`. gcal.js: `askFirst()` once per diary (settings.gcal.askFirst) sets `pick = true`, `auto = false` and marks existing copies (`map[k].id`) as `one`; never put `askFirst`/`pick` in the default settings (normalize would skip the marking). **Versioning rule from the owner: stay in 1.26.x — do not start 1.27.**

**1.26.5 (sw `e-diary-1.26.5`):** cards.js — `link` on both kinds (+ `driveId` when uploaded); `CD.dlUrl(u)` (Drive `/file/d/<id>`, `open?id=`, `uc?id=` → `uc?export=download&id=`; Docs/Sheets/Slides → `/export?format=pdf|xlsx`; folders and other sites → ''); `linkBtns(x)`. `CD.toDrive(file, person, title)` multipart upload (scope drive.file via `ED.gdrive` token / `signIn(true)`) into folders `E-Diary cards & certificates/<person>`; ≤ 25 MB; nothing but the link is stored. `shrink()` now ≤ 800 px, JPEG 0.6. `sizeNote()` when previews exceed 2 MB. Measured with 40 entries / 40 previews (6.6 MB vault): page render ≈ 20 ms, unlock ≈ 0.5 s.

**1.26.6 (sw `e-diary-1.26.6`):** `task.emoji` ('' or missing = none). `M.emo(t)`, `M.ttl(t, fallback)` (model.js) are used for every task title shown: tasksui row + menu header, calendar.js (all-day strip, time grid, multi-day lists, month grid), matrix, horizons, view-plan, view-daily copy text, `GC.bodyFor` summary, `M.taskIcs`, `M.taskText`. New `js/taskemoji.js` (after editors.js): `ED.taskEmoji.pick(anchor, cur, cb)` (categories `TE.cats` [name, [[emoji, words]]], search, recent in localStorage `ed-emoji-recent`, No emoji, own emoji) and `TE.forTask(anchor, t)` (⋯ menu). Editor: `.te-titlerow` with `#<P>-emo` (`data-te="emoji"`, `data-emo`), read in `collect()`. Linked-task reconcilers only compare `title`, so they never touch the emoji.

**1.26.7 (sw `e-diary-1.26.7`):** emoji data moved to `js/taskemoji-data.js` (`ED.TASK_EMOJI` = [[group, 'emoji words|…']], loaded before taskemoji.js; 38 groups, ~1,200 distinct). taskemoji.js: `TE.unique()`, picker markup `.te-emo-head` (current + `[data-none]`), `.te-emo-search` (`.te-emo-q`, `.te-emo-n` count), `.te-emo-tabs` (`.te-tab[data-jump]`, `.on` follows scroll via rAF), `.te-sec[data-sec][data-name]` sections with sticky blurred `h4`, `.te-emo-foot` (hover preview + `.emoji-own`). Search: word-prefix match on emoji words + group name (≤2-letter words must match whole), duplicates across groups hidden. Styles: the 1.26.7 block in components.css.

**1.26.8 (sw `e-diary-1.26.8`):** taskemoji-data.js — 'Weather & meteorology' removed; added 'Content & social media', 'Kitchen & household items', 'Kids & baby', 'Zodiac & astrology', 'Arrows & shapes', 'Office objects & stationery', 'More flags' (44 groups, ~1,360 distinct). CSS: `.te-emo-pop` 500 px, `.te-grid` cells minmax(44px) with 27 px emojis (42 / 26 px on phones), list height min(360px, 48vh), paste box 196 px.

**1.26.9 (sw `e-diary-1.26.9`):** exam.js — subject box value `ED.state.ex.lastSubjBy[examId]` (or the exam's only subject); empty subject = exam name. studylink.js — `rel(a, b)` (equal or whole-word containment, normalised), `SL.repairSubjects()` once (`exam.subjFix = 1`; a topic whose `subj` relates to another exam's name and not its own gets its own exam's name; `SL.repaired`). Mapping: `track(subj)` when subj is not generic and not related to the exam; else `trackFor(exam)` = exact name → related name → `made['ex:<examId>']` → `ensure(name)` ('deleted' respected); a non-generic subj unrelated to exam/track becomes parent topic `tp-exs-<examId>-<slug>` (or your own topic of that name) and the exam topics get `parent`. Hidden topics `settings.studyLink.hide['p:<plan>'][id]` (`SL.hide`, `SL.hiddenCount`, `SL.unhideAll`), exams out of Study `settings.studyLink.skipEx[id]` (`SL.skipped`, `SL.skipExam`); filter regex now `tp-(ex|exs|iv)-`. study.js — `ST.topicRows(trackId)` ([name, level] tree in topicsFor order), `ST.prepGroups(trackId)` (per exam not already this subject's, + interview), `topicSelect` renders both (selected once); `ST.deleteTopic` hides linked ids; `ST.clearTopics`, `ST.deleteSubjectAsk` (via `ED.studyEdit.deleteSubject`); actions `study-topic-clear`, `study-subj-del`, `sl-skip`, `sl-unhide`. view-study.js topics(): ✕ on linked topics, `.st-tp-acts` buttons, skip buttons per exam, hidden note. settings.js — `SET.newer(a, b)`, `SET.latestVersion()` (fetch `sw.js?check=` no-store, parse `VERSION`), `SET.loadLatest(msgEl)` (flushNow, `reg.update()` → `controllerchange` → reload; fallback `window.EDrepair` after 2.5 s with nothing installing or 15 s); General tab block `#sg-upd-check`, `#sg-upd-go`, `#sg-upd-msg`.

**1.26.10 (sw `e-diary-1.26.10`):** studylink `SL.repairSubjects` runs again once (`exam.subjFix = 2`): also fixes a `subj` matching `EXAMLIKE` (/olympiad|exam|examination|entrance|ntse|kvpy|nso|imo|nco|ieo|igko/) that does not relate to its own exam's name. exam.js: syllabus heading `.ex-gh` with actions `ex-subj-ren` (prompt; sets `subj` on that exam's topics, `lastSubjBy`) and `ex-subj-del` (confirm; removes them), both with checkpoint + undo; styles at the end of `css/more.css`.

**1.26.11 (sw `e-diary-1.26.11`):** emoji picker group buttons renamed `.te-tab` → `.te-etab` (taskemoji.js, components.css); `.te-tab` belongs to the task editor's Notes/Subtasks/Checklist/Sharing tabs (editors.js). Check new class names against `grep` of js/css before use.

**1.26.12 (sw `e-diary-1.26.12`):** aarti.js — `pooja.japaNow = { <textId>: { n, updatedAt } }`, the running jaap count kept until **Reset count** (`checkpoint` + `undoToast`); `jnow(id)` (`AR.japaCount`) falls back to the latest day in `pooja.japa` for texts counted before 1.26.12. Each count still adds to `pooja.japa[today]` (the daily log). The list card shows the running count and today's. sync.js: `pooja` deep `japaNow: 1` (merged by text, later `updatedAt` wins).

**1.26.13 (sw `e-diary-1.26.13`):** aarti.js — `AR.align(x)` → units `{ hi[], en[], me[], heads, eheads, mheads, after, whole }`: (1) equal blank-line blocks (meaning per block, or whole at the end as `whole: 'meaning'`); (2) else `couplets(txt, mField)` (verse lines end in `।` `,` `;` = carry on, `॥` `||` `.` `!` `?` = close; `isLab` labels १./1./Doha N/॥ चौपाई ॥; `॥ … ॥` lines of ≥2 words are one-line verses; in the meaning field `MEAN` lines and their continuation attach to the last couplet, lines > 16 words are prose) paired by `pairUp` (numbered stretches by number, the rest in order); meaning couplets join the unit whose verse words match (`key`), else the next unit without a meaning; closing one-line verses after the last explained one are merged; leftovers → `whole: 'more'`; (3) null → `stacked()`. Reader: `hasBoth` = two of hi/en/meaning; modes `both` (Hindi → `.ar-tr` → `.ar-mean`) and `full` (Hindi → meaning) both via `trio()`; `hasFull` = hi + meaning. CSS at the end of `css/life.css` (`.ar-u`, `.ar-sec`, `.ar-vcard`, `.ar-lab`, `.ar-tr`, `.ar-mean`, `.ar-mlab`, `.ar-whole`).

**1.26.14 (sw `e-diary-1.26.14`):** new js/voiceexp.js (`ED.voiceExp`, after marketvals.js; in sw ASSETS) — `VX.parse(json, name)`: Expense Voice files (`kind:'finance-records'` / `app:'E-Diary Expenses'`, `records[]` already in record shape, `categories[]` names) keep their own `id`, `categoryId` (if that category exists with the same kind, else by name / alias / `FN.guess`), `accountId` (if it exists), `notes`, `createdAt`; transfers are skipped; other shapes are read tolerantly (array or `expenses|entries|items|records…`, or date-keyed map; synonyms for amount/date/desc/category/payment) with id `fr-vx-` + hash(own id or date|time|amount|desc|cat + occurrence). Whole-diary backups throw. `status(x, same)`: `have` (id in records), `gone` (`meta.gone[id]` or this device's `idb voice-seen.ids`), `same` (date|type|amount|lower(desc) already there), `new`; only `new` is added automatically, `gone`/`same` only when ticked in `VX.preview`. Records are added through `FN.addRecord` with `src:'voice'` (checkpoint + undoToast); no existing record, category or setting is changed. Pick-up: folder handle in idb `voice-dir` (File System Access, read), Google Drive folder by name via `ED.exercise.driveToken()/driveTokenNow()` (drive.readonly, new exports in exercise.js); files named `E-Diary — …` / `e-diary-backup-…` skipped; per-file read marks (size:lastModified / Drive modifiedTime) kept in idb `voice-seen` on this device only, set once none of a file's entries is still new — so looking never commits or syncs. Auto run 8 s after load, every 10 min, on visibility. Settings `finance.voice = {driveOn, driveFolder, ask, auto, account, lastAt, lastN}` (merged by pick). finance.js: 🎙 Voice button next to Add record, ⋯ menu item, `FN.importFile` hands a .json to `VX.fromFiles` (csv/xlsx path unchanged). CSS `.vx-*` in finance.css (cards on phones).

**1.26.15 (sw `e-diary-1.26.15`):** new js/birthdays.js (`ED.birthdays`, after watermark.js; in sw ASSETS). Data `birthdays = { list: [{ id, name, rel, date: 'YYYY-MM-DD' | '--MM-DD' (year unknown), theme: balloons|flowers|stars|cake|diyas, color '#rrggbb', msg, updatedAt }], opt: { on, where: 'daily'|'all', banner, garland, sides, confetti, motion, updatedAt } }` (defaults all on, where daily). `B.on(k)` (29 Feb → 28 Feb in other years), `B.age(x, k)`, `B.next(x)`. `B.paint(viewId)` is called from `app.render` after `ED.watermark.paint`: the day is `ED.state.date` on the Daily page, otherwise today (only when `where === 'all'`); `B.preview` (Settings → Preview) shows one person now. It adds `.pg-bd` (z 1, after `.pg-wm`, pointer-events none) to `.page-left` / `.page-right` with a colour wash, an SVG garland and side decoration drawn per theme, the `.bd-banner` at the top of `#pg-left`, classes `bd-day` / `bd-still` and `--bd` on `#spread`; confetti `B.burst(color)` (fixed `.bd-confetti`, 90 CSS-animated pieces, removed after 5 s) once per day and person set per device (localStorage `ed-bd-burst`); reduced motion turns movement and confetti off. Actions `bd-burst`, `bd-stop`. Settings tab `birthdays` (`tab_birthdays` / `bind_birthdays`; listeners added once per settings body). sync.js `nested('birthdays', ['list'])`. CSS `.pg-bd`, `.bd-*` at the end of css/life.css.

**1.26.16 (sw `e-diary-1.26.16`):** birthdays.js → special days (data key `birthdays` kept). Items gain `kind` (birthday|anniversary|festival|religious|national|other; missing = birthday), `rule` (yearly|once|hindu|tithi|easter; missing = yearly), `fest` (Panchang festival name; matched when a ` · ` / ` / ` part of a `ED.panchang.day(k).festivals` line starts with it and no letter follows; only the first of two days; Navratri also by the first `navratriDay` when Pratipada is kshaya), `am` + `tithi` (amanta month 0–11, tithi 1–30 at sunrise, not adhik), `off` (days from Easter Sunday, Gregorian computus), `title` (banner heading; default by kind via `B.heading`). `B.match(x, k)`, `B.on(k)` (sorted birthday → anniversary → religious → festival → national → other), `B.next(x, from)` (Panchang rules scan ≤ 400 days, memoised). `B.THEMES` = 26 objects { id, label, emo, garland: bunting|marigold|stars|lights|tricolour|hearts|leaves, side: balloons|cake|flowers|diyas|stars|glyphs (g[])|flag, fall: confetti|snow|petals|colours|stars|tricolour, color }; an item's `color` '' = the look's colour. `B.PRESETS` groups (Hindu, Sikh, Christian, Islamic — `once`, typed per year — Jain & Buddhist, National). Settings tab label *Special days*; form fields shown by `.bd-form[data-rule][data-kind]`. CSS: 1.26.16 block at the end of css/life.css (`.bd-r-*`, `.bd-pgrp`, `.bd-pchip`, `.bd-f-*` falls).

**1.26.17 (sw `e-diary-1.26.17`):** birthdays.js — `B.FALLS` (21: confetti, fireworks, colours, belpatra, ramleaf, mata, rain, ganesh, flowers, petals, roses, lotus, diyas, om, kites, snow, heavysnow, stars, hearts, balloons, tricolour); item `fall` ('' = the look's `fall`, `fallOf(x)`); `B.burst(color, fall, k)` builds `.bd-confetti.bd-f-<fall>` pieces (`i.g` emoji/letters, `i.svg` inline SVG — `BEL`, `LEAF(fill, 'राम'|'ॐ'|'卐'|'श्री')`, `DIYA`; `.bd-fw` bursts with `--tx/--ty` sparks; `.drop` rain + `.bd-flash` / `.bd-bolt` lightning; `.flake` snow, `.bd-mist`; `.bd-deepak` big diya with the day's Devi), removed after 10 s. `B.NAVDURGA` [name, symbol] × 9; Navratri (`fest` Chaitra/Sharad Navratri…) matches every `navratriDay` of that amanta month; side kind `mata` and `subLine` show the day's form. `opt.loop` + `B.loop(on)` (1.5 s tick: celebrate when nothing is falling, the banner is there and the page is visible; stops when the banner goes); action `bd-loop`. Right-hand `side()`: drawings mirrored inside the SVG (`<g transform="translate(120 0) scale(-1 1)">`), text/emoji/flag only placed at `120 − x` — no CSS `scaleX(-1)` any more. Within 1.26.17 (sw `e-diary-1.26.17-r2`): look `basant` (fall `basant`), preset *Basant Panchami (Saraswati Puja)* (`fest` Vasant Panchami); falls `kites` / `basant` draw `KITE(c1, c2)` SVGs as `i.svg.kite` (bottom → top, `bdKite` sway, `--dx`, `--r`); `basant` adds yellow/white flowers, books and petals. New `js/sky.js` (`ED.sky`, after birthdays.js; in sw ASSETS): SunCalc's moon position, rise/set (hour-by-hour quadratic search, local day) and illumination; sunrise/sunset from `ED.panchang.sunTimes`; `SK.day(k)`, `SK.line(k)` (appended inside `view-daily` `weatherHtml`, all three branches, `.wx-sky` in views.css) and `SK.rows(k, row)` (pooja.js Panchang card).

**1.26.17.1 (sw `e-diary-1.26.17.1`, `ED.VERSION = '1.26.17.1'`):** fall `belpatra` = `BEL` leaves + bhasma (`i.ash` grey dots, `bdSnow` drift; soft ash `i.cloud`); no glyphs. **Versioning rule from the owner: sub-versions only — 1.26.17.1, 1.26.17.2, 1.26.17.3 …** (`SET.newer` compares any number of parts).

**1.26.17.2 (sw `e-diary-1.26.17.2`):** panchang.js — kshaya tithi after Amavasya is matched against the next month (`b.am`), and `navratriDay = 1` on the Amavasya day when Pratipada is kshaya (birthdays.js Navratri match uses month+1 when tithi 30); new FEST rows; Sankranti labels extended; `out.pitruPaksha` (amanta 5, aparahna tithi ≥ 15) and `out.shradh` (aparahna tithi, first day of a repeated tithi, kshaya one added) with festival line `Pitru Paksha — <tithi> Shraddh`; Onam = first sunrise with Shravana nakshatra (21) and sidereal Sun in Simha (4). birthdays.js — `FALLID` maps the old `om` fall to `kalash`; no ॐ in any fall; new falls shradh, tulsi, peacock, modak, coins, akshat, kalash, sindoor, moon, sun, lohri, harvest, ganga, lanterns, sweets, rakhi, onam, rangoli, gold, gifts, butterflies, bubbles, leaves, doves, music (SVG `MODAK`, `COIN`, `LADOO`, `JALEBI`, `RAKHI`, `LANTERN`); themes shradh, lakshmi, tulsi, ganga, purnima, karva, harvest, onam, puja; rakhi/chhath/lohri themes default to rakhi/sun/lohri falls; preset group “Hindu vrats, jayantis & Shraddh”; fest `Pitru Paksha` matches every `pitruPaksha` day. CSS `i.kusha`, `i.bubble`, `i.ember`, `i.coin`.

**1.26.17.3 (sw `e-diary-1.26.17.3`):** study.js `ST.separate()` (first step of `keepInStep`): sessions carry `pid` (plan id; shelf entries' `plan.id` = shelf `id`); sessions in `study.sessions` with another pid go to that shelf plan, legacy ones (no pid) go home when their id is in a shelf plan or their track belongs only to a shelf plan; unknown plans → shelf entry `sp-aside` (“Sessions put aside”), plans in `study.dropped` (deleted/replaced on purpose, `ST.markDropped`) → dropped; leftover `Subject (restored)` tracks removed. Cause: stash moved sessions without deletion markers, so `keepList` in sync re-added them. studyedit.js — Plan studio cards (`spx-*`), `SE.clearOpen`, `SE.remember`/`bringBack` (`plan.removed`), `SE.restart(from)`; subject delete without a confirm (undo toast); combine sets `pid`, separate sets `pid`. studylink.js — with other plans kept, a plan the link has not worked with gets no subjects made (`fresh`), and once (`plan.linkSep`) empty `auto:'link'` tracks are removed (made[k] = 'deleted').

**1.26.17.4 (sw `e-diary-1.26.17.4`):** new js/studyplans.js (after studyedit.js; in index.html and sw.js ASSETS). `ST.consolidate(sides, {gone})` rebuilds the study section from one or more copies: entries = active plan, its old `parts` (un-combined), shelf, `sp-aside`; plan meta = copy with the latest `plan.updatedAt`, lists unioned by id; each session id is owned by the plan of its strongest copy (shelf/part 3 > active 2 > aside 1; ties: the latest plan created before the session — ids from `U.uid` carry their time, `tOf`), version from the owner's copies, ticks unioned; then per plan: subjects of the same name merged, exact copies (slot time from plan.slots) merged only between copies of different origin (`sig`), active-only copies of a shelved plan's sessions dropped (time-tolerant), sessions older than their plan moved to the plan of their time (few only, same subject name), moved copies (same subject/topic/book/min, unique pair) and edited slots (same date/time/min/subject, one per origin) merged. Active plan = latest `study.activeAt` (set by switchTo, new plan, import) else this device's. `study.v = 2`. `ST.merge3` is used by sync.js for `study` (plan by plan); `ST.repair` (keepInStep) runs consolidate when `looksWrong` (v ≠ 2, parts, junk tracks, duplicate/aside shelf, foreign pids, ids in both active and shelf), else stamps `pid`. `ST.planBar` (in view-study compass), action `study-switch`; `ST.copyFrom(srcId, {tracks:Set, loose, items})`; Plan studio tab `copy`; “Show together” removed from the UI (SE.combine kept, unused). Tested on the owner's three device files (Drive backups 17 Dec 2026): every pair and chain of syncs gives the same two plans (102 / 228 sessions, 111 ticks).

**1.26.17.5 (sw `e-diary-1.26.17.5`):** studyplans.js consolidate — gone-marked sessions are kept until step 2a: one whose twin (same day, minutes, subject name, compatible time, same topic or the only twin) lives in another plan with top ≤ 2 is resurrected in its own plan (twin dropped, newer edits/ticks taken); ids listed in `ST.lastResurrected`, which sync.js removes from the deletion markers before its sweep. Cross-plan copy rules now treat as the original a shelf/part copy or an older id (`isHome`: copies are made after originals); new cross-plan slot rule (same date, time, min, subject name; one per plan). Empty subjects in a newer plan whose id is in an older plan (or renamed by show-together, `tr-p…`) are removed with their topics/books, unless `copiedAt` (set by ST.copyFrom). Tested: the Mac file of 18 Dec (446 mixed sessions, no part markers, 110 originals deleted there) + phone/work files → 102 / 228 (111 ticks) in every order.

**1.26.17.6 (sw `e-diary-1.26.17.6`):** new js/leaves.js (`ED.leaves`, after holidays.js; index.html and sw.js ASSETS). Data `leaves = { list: [{ id, type, from, to, half, title, note, src, updatedAt }], opt: { show: {mini, month, week, study, daily}, rhAll, quota: {CL, RH, EL, HPL}, open: { [year]: {EL, HPL, CO} } } }`; sync.js `nested('leaves', ['list'])`. Types in `T` (colour, group, `work` = counts working days only: CL, SCL, RH, CO). `L.on(k)` (working-day types are not marked on weekends/GH inside a range), `L.main`, `L.attrs(k, where)` → class `lv` (+`lv2` when two, `lv-opt` for an RH not taken when `rhAll`) and `--lv` colour, used by calendar.js (minical buttons, month `.m-num`, week heads via `L.tag`), view-study.js (`.sm-num .sm-d`), view-daily.js (`.dl-num`, `L.dailyStrip`). `L.days(x, asOn, year)` → {taken, planned}; `L.record(year, asOn)`. DoPT 2026/2027 GH + RH tables in `DOPT`; `L.loadDopt` uses ids `lv-dopt-gh-<date>-<i>`. Settings tab `leaves` (settings.js); the add form updates its day count on input without redrawing (so a click on Add is never lost). CSS in life.css (1.26.17.6 block).

**1.26.17.7 (sw `e-diary-1.26.17.7`):** view-daily.js — `.dl-num` no longer gets `L.attrs` (CSS `.dl-num.lv` removed). leaves.js — types TOUR, TRG, TRAV, LTC (group `travel`: `title` = place, `note` = purpose; calendar days; not leave), DUTY renamed “On duty outside office”; `isPlace`; `record().travel`; “Tours & travel” card; travel pill “→ place”. `.lv-pill` is inline-block so long labels flow. Regression: all 16 pages and 12 Settings tabs open without errors on the owner's data; study plan scenarios and the three-device sync tests unchanged (102 / 228).

**1.26.17.8 (sw `e-diary-1.26.17.8`):** leaves.js — `st.editId`: list rows get ✏️ (`data-lv="edit"`), the form becomes “Change this entry” with Save changes / Cancel (`save` updates the entry in place, keeps its id — so `loadDopt`, which skips ids `lv-dopt-gh-…`, never re-adds a moved DoPT holiday; `src` gets “(changed)”); `newhol` buttons (GH / RH) preset the form and focus the name. The day cache key is now every entry's id, type, dates and half flag (was length + latest updatedAt, which missed an edit made in the same millisecond).

**1.26.17.9 (sw `e-diary-1.26.17.9`):** new js/holcalc.js (`ED.holcalc.year(y)` → {gh, rh}: fixed dates; Panchang festival lookup `fest(y, name)` / `tithi(y, am, t)`; Easter computus; Islamic months from `newMoonNear` (Panchang tithi 30→1, bisected) + first Delhi sunset ≥ 22 h after it, fallback tabular Hijri; DoPT conventions: Holi = Holika Dahan + 1, Janmashtami = Bhadrapada K8 at sunrise, Saptami/Mahanavmi = Durga Ashtami ∓ 1, Valmiki = Ashwin Purnima at sunrise, Govardhan = Diwali + 1; 99/100 vs DoPT 2026–2027 — only Bakrid 2026 differs). leaves.js: `L.listFor(y)` → built-in `DOPT` | website file (`L.checkOnline`, `data/holidays-<y>.json`, kept in localStorage `e-diary-holidays-online`) | computed (`kind: 'prov'`); `L.parseList(text, y)` (ISO, d.m.y, “January 26”, “26 Jan”, name on the line before; Saka dates, weekdays, serial numbers stripped); `L.loadDopt(y, {list, type})` — provisional entries carry `prov: true` and ids `lv-prov-…`; an official list confirms a provisional entry on the same day (keeps its name if `edited`) and removes unedited provisional GH entries it does not have; edits set `edited`. Settings: year ‹ ›, provisional note, Paste box, Check the website, “provisional” tags.

**1.26.17.10 (sw `e-diary-1.26.17.10`):** studyplans.js `ST.copyFrom(srcId, sel)` — sel = { tracks (whole subjects), topics, books, lectures, readings: Sets of source ids, dest: { srcTrackId: activeTrackId | 'new' } }; the old { tracks, loose, items } form still works. Items whose trackId is not a subject of the source plan count as loose. Topics are copied parents first; a topic's parent is the copied parent, else a same-named topic in the destination subject, else top level; duplicates (same name + place, same title, same title + kind) are skipped (`n.skipped`); copies are deep (`U.clone`), new ids, `track` label set to the destination subject. studyedit.js Copy tab: `cpGroups` (a group per source subject + `__loose`), state `s.csel = { keys: Set('tp:'|'bk:'|'lc:'|'ri:' + id), whole: Set, open: Set, dest, q }`, `destGuess` (same name; else the one active subject sharing a word that only this source subject has), `cpRefresh` updates ticks / part-ticks / summary in place (no redraw); cards `.spx-cg` (old `.spx-cp` CSS removed).

**1.26.17.11 (sw `e-diary-1.26.17.11`):** studyplans.js `ST.renamePlan(id, name)` (active or shelf plan; trims, max 120; stamps `plan.updatedAt` — and the shelf entry's — so `ST.consolidate` picks the new name at sync; returns { was, title, dup | same }) and `ST.renamePrompt(id)` (ED.ui.prompt + checkpoint/commit + undo toast). studyedit.js Plans tab: `s.ren` = plan being renamed (✏️ `data-se="ren"`, double-click `.spx-pln`, Enter → `saveRename`, Save/Cancel); the modal's `beforeClose` returns false while the rename input has focus — ui.js handles Esc on document in the capture phase, so stopping the key event inside the modal cannot keep it open. study.js: ✏️ (`data-x="ren"`) in My study plans; “Rename this plan…” in the Plan menu.

**1.26.17.12 (sw `e-diary-1.26.17.12`):** new js/addlink.js (`ED.addLink`, before research.js): `norm`, `doi`, `key`/`same` (one key for abs/pdf/DOI of an arXiv paper, youtu.be/watch…), `isPrivate` (never sent), `kindOf`, `slug`, `read(url)` → { kind, title, authors, venue, site, year, date, doi, link, pdf, abstract, cites, src } | { failed } — Crossref / DataCite / OpenAlex by DOI, Crossref `alternative-id` (ScienceDirect), NCBI esummary (PubMed), YouTube / Vimeo oEmbed, Wikipedia, else r.jina.ai with api.microlink.io as backup (after a failure or 9 s; 25 a day free); `row(to)` the box, form `al-add`; `wire(el, o)` fills an FX.form without touching what you typed. research.js: `RS.addLink`, `RS.byLink`, `RS.byDoi`, `RS.byArticle`, `RS.byTitle` (exact title only), `RS.delPaper` (`rs-del`), papers get `kind` (none = paper), `src: 'link'`; CSV has “What it is” as its last column. scibits.js: `SB.addLink`, `SB.editBit`, `SB.del`; bits get `text`, `kind`, `src`. Sync unchanged (lists of `research`).

**1.26.17.13 (sw `e-diary-1.26.17.13`):** new js/celebrate.js (`ED.celebrate`), js/fxatlas.js (`ED.FXA`: places in icons/fx.webp, 93 pictures, ~320 KB) — both before birthdays.js; the pictures are rendered from the models in tools/fx (Blender `bpy`; `models.py`, `pack.py`). `start(fall, { color, k, theme, name, label, loop })`, `stop(quick)`, `active`, `touched`; four canvases in `.bd-show` (z 9000, no pointer events): sky (¼ size; `s.night` gradient, `s.light` cut through it), main, glow (additive, trails fade), bloom. A scene is `C.scenes[fall](s, o)`: it adds to `s.act` (emitters), `s.back` / `s.front` (drawings; return false = finished), `s.body` (`add`), `s.sp` (`spark`), `s.puff`, and sets `s.dur`. `pace()` lowers `s.q` and then the resolution when frames are slow. Tests: `C.manual = true`, then `C.tick(dt)`. Decorations: `C.garland(kind)`, `C.side(themeId, right, devi)`, `C.icon(themeId)`; `--fx` holds the picture's address. birthdays.js: the old DOM burst, SVG garland and sides are gone; `B.burst(color, fall, day, item)` starts the scene; looks changed: diwali → `diwali`, dussehra → `dussehra`, eid → `eid`, christmas garland `xmas`. tools/build.mjs puts fx.webp inside the single file.

**1.26.17.14 (sw `e-diary-1.26.17.14`):** new js/forces.js (scenes `tricolour`, `airforce`, `navy`, `army`; uses `ED.celebrate.kit`; loaded after celebrate.js) and icons/forces.webp (17 pictures, ~90 KB, loaded only for these four or for their side decorations; `ED.FXB` in js/fxatlas.js, with `m` = named points such as muz, ex, hub, vls). Models: tools/fx/forces.py. In forces.js: `formation`, `helis`, `transport`, `climb`, `trident`, `trail` (smoke by distance), `flag` (the national flag drawn in strips; from either side saffron is on top and the 24-spoke Chakra is whole), `programme(s, [[at, f]…], length)` (repeats with Keep celebrating). birthdays.js: `lookOf(x)` / `forcesOf(x)` — Army, Navy and Air Force days saved as tricolour before `FORCES_AT` show the new look and its scene; anything saved later is kept as chosen. Nothing in the data is rewritten.

**1.26.17.15 (sw `e-diary-1.26.17.15`):** celebrate.js: `busy` (pointerdown, keydown, wheel, touchmove) sets `s.work` instead of ending the show; `calmDown` eases `s.calm` 0…1 (sky × 0.2, whole show × 0.42) and cuts `s.hole` — the focused field, or the open window — out of `.bd-show` with a CSS mask; half the frames are drawn while calm. `.bd-stop` button and Esc (when no window or menu is open) → `finish()`, which also turns off Keep celebrating. birthdays.js loop restarts after 4 quiet seconds.

**1.26.17.16 (sw `e-diary-1.26.17.16`):** celebrate.js `busy`: Esc is looked at before the show's own buttons are ignored.
**1.26.17.17 (sw `e-diary-1.26.17.17`)** — `js/birthdays.js`: `B.clashes()` (days of the next 365 with more than one special day, grouped by the ids that meet, cached), `B.leader(list)` and `leadFirst` in `B.today`; the choice is `birthdays.opt.lead = { 'id+id' (sorted): id }`, so it needs no migration and an unknown id falls back to the order of `B.on`. `js/basant.js` (new): the scene `basant` in two parts, mela and puja, with a curtain between them; pictures in `icons/basant.webp` (`ED.FXC`, fetched only for this show: `C.load(2)`). `js/celebrate.js`: `kitesOf`/`thread` (sag from slack, never below the hand; bridle; one kite is cut and drifts off), also used by the scene `kites`. Models: `tools/fx/basant.py`; the painting is Raja Ravi Varma's Saraswati (public domain, Wikimedia Commons), `tools/fx/saraswati.jpg`; the Khanda outline is from Noto Sans Symbols (OFL).
**1.26.17.18 (sw `e-diary-1.26.17.18`)** — the scene `drones`. `js/drone3d.js` (`ED.celebrate.air`): machines modelled by code (`shape()`: surf, lathe, tube, loft, wing, box; `MODELS`), a small WebGL renderer on its own canvas (`view`, `begin`, `draw(name, matrix, state)`, `end`, `lights`, `tips`), one context kept between shows; `ready()` is false without WebGL and the show then draws `icons/drones.webp` (`ED.FXD`, made by `tools/fx/drones.mjs` from the same models). `js/swarm.js` (`C.sky3`, `C.swarm(show, N)`): `words()` turns any text into lights (single-stroke letters `G`; other scripts are drawn with the device's font, thinned with Zhang–Suen and followed as strokes), `figures.*`, and the flight between figures (`go(figure, {wave, dur, by, up, bow})`). `js/drones.js`: programme `CUE`, flights as natural cubic splines; attitude from acceleration (rotors tilt, wings bank). `birthdays.list[].write` holds the words (synced with the item); `B.skyText`, `B.skySign` give the defaults; garland, sides and icon `drones` in `js/celebrate.js`.

**1.26.17.19 (sw `e-diary-1.26.17.19`)** — `js/birthdays.js`: a preview belongs to one date (`B.preview` = an id, or `'*'` for the day as it will be; `B.previewOn`; `B.today('daily')` ends it on another date). `birthdays.opt.leadHow = { 'id+id' (sorted): 'one' | 'turn' | 'both' }`, read by `B.how(list)`: no entry means `one` when `opt.lead` has a choice, else `both`. For `turn`, `B.today` returns `who` = the current one plus `all` and `i`; `startRound` goes round once when the page opens, `bd-next` steps, `loopTick` alternates under Keep celebrating (the show gets `loop: false, cycle: true`). `js/celebrate.js`: `C.stopped` = when Stop or Esc was last used; it ends a round.

**1.26.17.20 (sw `e-diary-1.26.17.20`)** — *Shows fetched when needed:* `C.PART` in `js/celebrate.js` maps a show to `[scripts, sheets of pictures, {key: large picture}]`; `C.need(fall)` fetches them (→ `false` when one cannot be had; tried again next time) and `C.start` waits for it. `index.html` therefore no longer loads `forces, basant, drone3d, swarm, drones`; a test that uses their functions must first `await ED.celebrate.need(fall)`. *New shows:* `js/defence.js` (hangar, range, radar, para, valour), `js/science.js` (space, lab, aero, chip, cosmos, weather), `js/occasions.js` (deepotsav, rath, success); shared parts in `C.force` (`js/forces.js`) and `C.kit`. `s.solid` = the page does not show through. Pictures: `js/fxatlas2.js` (`ED.FXE`, sheet 4, `--fx5`, class `five`) with `icons/defence.webp`; `hangar, hangar2, peaks` — all made by `tools/fx/defence.py` (Blender) and packed by `tools/fx/pack2.py`; `icons/earth.webp` joins NASA's Blue Marble (day, above) and Black Marble (night lights, below), public domain. *Looks:* 14 new `B.THEMES`, grouped by `B.GROUPS`; garlands `lamps` and `nodes`; three new `B.PRESETS` groups; `showsHtml` (gallery), `data-bdx="show" | "try"`. `B.skySign` gives a star for pictures of sheet 4 (the swarm does not load it). *Appearance:* `js/look.js` `N1` (SVG patterns, each made once when first shown), `PGROUPS`, papers `engineer, draft, iso, hex, log, field` (`PAGE_SIZE` may be a list, one size per layer). *Projects:* `p.trl`, `PR.STAGES`, `addStages`. *Others:* `CATSETS` in `js/settings.js`, `ED.quotes.mottoes` with `settings.serviceMottoes`, `SITES.defence` in `js/scibits.js`. `tools/build.mjs` inlines the later scripts and pictures. A new show file must be added to `C.PART`, `sw.js` ASSETS and `tools/build.mjs`.

**1.26.17.21 (sw `e-diary-1.26.17.21`)** — `js/finplan.js`: figures carry their financial year (`plan.at[k]`, `goal.asOf`, `event.asOf`; missing = 2026) and savings their day (`plan.savingsOn`, `wealth.amountOn`; missing = 2026-12-23). `FP.val(k, y)` gives a figure in year y, `FP.costNow(g)` a goal's price this year, `settle(rate)` fixes today's levels before a rate is changed. `FP.run({ savings, on })` starts in the year of the savings figure (its first year counts for the part `fr`), and returns the rows from this year on; `R.now` = this year in full, `R.now.save` = what a month leaves, `R.needM` = the least monthly investment that has every payment ready after the savings (`R.used`) are taken in date order, `R.goals[].sip` the same for one goal alone, `done`, `dueNow`, `goal.paidFy`. `js/wealth.js`: `WL.run()` (own amount invested), `retFn(i, fr)`, `evenly(g)`; `WL.start(R)`, `WL.right()`. Nothing in the stored plan is changed by time; only typing a figure stamps it. Checks: the same financial year must show the same amounts whichever year the plan is opened in.

**1.26.17.22 (sw `e-diary-1.26.17.22`)** — `js/advanced.js`: scenes quantum (Grover's search on three qubits, worked out from the amplitudes), datacentre, mind, collider (simulated events), fusion (field lines seen with the eye of `tools/fx/advanced.py`), command (needs `js/science.js` for `C.force.globe`), deepsea. Models in `tools/fx/advanced.py`; `icons/datacentre.webp`, `icons/fusion.webp`; more pictures in `icons/defence.webp` (qfridge, detector, rack, neural, torus; the balloon and radiosonde are out). Scene, look, days, texture `windbarb` and look `metoffice` removed; `B.reconcile()` (js/birthdays.js, called at start) deletes the two weather days made from the ready-made list and moves other days from `weather` to `quantum`; `TH`, `FALLID` and `LK.get` do the same for data that has not been through it.

**1.26.17.23 (sw `e-diary-1.26.17.23`)** — `js/education.js`: scenes education, study, deepstudy, exam, interview, research, summit, newjob, newpost. Sheet of pictures 5 (`js/fxatlas3.js`, `ED.FXF`, `icons/study.webp`, `--fx6`, class `six`) and five places (`icons/study-desk, library, boardroom, office, stairs.webp`), all from `tools/fx/education.py`, packed by `tools/fx/pack3.py`; `ED.FXF.p` holds points of the places (pages of the notebook, name plates, steps), so writing drawn by the scene (`quad`, `inkOn`, `plate`) lies on them. `place()` shows a place wider on a phone. Garland `pencils`; `B.GROUPS` begins with “Study, exams & career”; a ready-made yearly day without a date asks for it (`ask` in the preset handler).

**1.26.17.24 (sw `e-diary-1.26.17.24`)** — `js/shiv.js`: scenes kailash, tapasya, damrucode, trinetra, neelkanth, trishakti, tandav, ghanta and the film sankalp. Rule of the file: no God or divine being as a figure, only signs. `ACT.<id>(s, {film})` returns `{sky, back, front}` drawn at its own time `t` (`tt` only runs on); `SOLO` holds the lengths; the film (`CH`: act, from, to, seconds, Hindi, English) plays the acts one after the other and keeps only the current one (two at a change) in memory. `wish(s)` = message of the day (`s.o.msg`, now passed by `B.burst` and by Try / Watch) → `manifest.cfg.main` desire (sankalpa → statement → title) → a line of its own; name from `settings.ownerName`. `mount()` places Kailash: in a low, wide window the picture is made smaller so that the signs have sky (`sum`, `sea`) and the range goes on past its edges; `place(…, an)` leans a picture up or down. Pictures are painted once to the size shown (`sized`, `stamp`). `signs()` draws the emblem from points of light. Sound: WebAudio only after the button (`SND`, `localStorage['ed-shiv-sound']`), closed when the show ends. Files fetched when a show plays: `js/shivdata.js` (`ED.SHIV`: points of the places, summit and level lines, signs), sheet 6 (`js/fxatlas4.js` — in the page, `ED.FXG`, `icons/shiv.webp`, `--fx7`, class `seven`) and `icons/kailash-night, kailash-dawn, tapasya-cave, trinetra-hall, sealed-file, open-file.webp`; all made in `tools/fx/shiv` (`sdf.c` + `sculpt.py` shapes by signed distance, `kailash.py`, `places.py`, `sprites.py`, `symbol.py`, packed by `pack4.py`). Garland `rudraksh`; `B.GROUPS` begins with the new family; look textures kailasa, tripundra, sutra, rudraksha, neelring, trishuls, chandrama.

**1.26.17.25 (sw `e-diary-1.26.17.25`)** — `js/steps.js`: scenes freshstart, target, streak, growth, published, prototype, presentation; no pictures of its own (borrows tree1, sarson, l_peepal, diya). `run(s, P, sky, back, front)` gives every scene its own time and the dark between two rounds; `streak` reads its number, `published` its last stage, from the day's name. `B.PRESETS` value `'today'` = a day that can come again: the date is filled in, `added()` counts it only for today, no “Add all”. Rule in `js/shiv.js`: nothing is ever drawn flying over Kailash.

**1.26.17.26 (sw `e-diary-1.26.17.26`)** — `js/lists.js`: `LI.tripHTML(t)` builds the printed packing list, `ls-print` prints it from a hidden frame (as Ideal Day does).

**1.26.17.27 (sw `e-diary-1.26.17.27`)** — `plan.topics[].url` holds a topic's link (`ST.linkTopic`, action `study-topic-link`, cleaned by `ED.addLink.norm`); `study-topic-fold` folds a topic's tree without a re-render; open / folded state is per device in localStorage `ediary-study-fold`. New `js/studylect.js`: a link typed into ＋ → `ED.studyLect.fromLink`; NPTEL pages are read through Jina Reader (HTML) then Microlink, `parse()` takes the page's `astro-island` props or its lesson links, `put()` adds or fills in links, and a pasted list is the fallback.

**1.26.17.28 (sw `e-diary-1.26.17.28`)** — `ST.moveTopics(trackId, names, {id}|{name}|{top})` changes only `parent` (ids and names stay) and refiles `topic` / `sub` of books under the new main topic; `ST.moveTopicAsk` is its window (action `study-topic-move`). Exam / interview topics are not movable: studylink.js sets their parent.

**1.26.17.29 (sw `e-diary-1.26.17.29`)** — `js/studylect.js`: `graphy()` recognises Graphy / Spayee addresses, `parseGraphy()` reads `.courseContents` of the public page, `putNested()` adds course → section → item; `topic.src` (`gr:<course>|<section>|<item>`) finds what is already here. Unreadable links open the paste window (`byHand`).

**1.26.17.30 (sw `e-diary-1.26.17.30`)** — `topic.stat` (`d` studying, `s` studied, `r` under review, `c` completed; absent = not started), `ST.STAT`, `ST.setStat`, action `study-topic-stat`; a topic with others under it has no status of its own (worked out in view-study.js). `study-stat-filter` keeps its choice in `ED.state.study.tstat`. Exam / interview topics keep their own status.

**1.26.17.31 (sw `e-diary-1.26.17.31`)** — `js/studylect.js`: `simpli()` finds the public page from the name in the link (`slPage()`, word overlap ≥ 0.6 with the list `SLP`, taken from www.simplilearn.com's site map), `parseSimpli()` reads `#curriculum_content_child`; adding goes through `putNested()`. Refresh `SLP` from the site map when new courses are missing.

**1.26.17.32 (sw `e-diary-1.26.17.32`)** — the list `SLP` is replaced by `js/simplidata.js` (696 public pages and the courses inside each program; fetched only for a Simplilearn link, inlined by `tools/build.mjs`). `slPage()` and `simpli()` are now async; `np.mod` is the part of a program's page, `np.kind` H (lesson list `#p_1`) or A (program, `.course-programs` + `.prev-info`).

**1.26.17.33 (sw `e-diary-1.26.17.33`)** — `topic.ord` is the place of a topic among its level (`ST.byOrd`, `ST.orderTopics`; without it: last, in list order), `topic.wk` marks an entry made only to hold the place of a week's topic. Pointer-event drag and arrow keys on `.st-grip` in view-study.js.

**1.26.17.34 (sw `e-diary-1.26.17.34`)** — topic names stay unique within a subject (everything refers to a topic by name; studylink.js merges equal ones). `topic.label` is the short name shown in the tree when `name` had to be made longer: `ST.newName`, `ST.topicLabel`, `applyName`, `relabel` in study.js.

**1.26.17.35 (sw `e-diary-1.26.17.35`)** — Topics rows: `.grow` is a flex row of `.st-dot`, `.st-fold` / `.st-nofold` and `.st-txt`; `.st-has` marks a line with others under it; the tree lines are a background on `li.st-sub` (`--in` per level).

**1.26.17.36 (sw `e-diary-1.26.17.36`)** — `KEPT` / `ST.keptFor` / `ST.keptGroups` in study.js; `topicOpts` builds the options, `wireTopic` swaps the list in for the `__papers` / `__bits` choices. Only the title is stored, in `session.topic`.

**1.26.17.37 (sw e-diary-1.26.17.37):** `js/kundli.js` (new, `ED.kundli`): `KD.chart(b)` sidereal ascendant and Moon (Lahiri, `ED.panchang`), `KD.dasha`, `KD.day(key)` → `{main, also, avoid, planet, why}`, `KD.fit(item, key)`, `KD.card`, `KD.chips`; details in `wardrobe.kb.z` (base64 of JSON: hidden, not encrypted) and never rendered; places from a list, else Open-Meteo geocoding. `js/lists.js`: `FOODS`/`NUT` corrected, `REF` + `fillFood` (missing values of own foods, `est: true`, at read time only), `LI.checkFood(f)` → `{why, to}`, `f.okv` = keep mine, `LI.pickFood(day, meal)`, `LI.foodValues()`, `ED.state.lists.mtab` = week | targets | plans | values; `allFoods()` is cached for one tick (`afc`). `js/health.js`: `m.pauses = [{from, to, t, why}]`, `HL.pause/resume/paused`; `HL.doses` leaves paused doses out unless ticked. `.fin-tiles`/`.fp-tiles` size the amount with `--ch` and container units.

**1.26.17.38 (sw e-diary-1.26.17.38):** `js/health.js`: `offLine` (paused doses of the day shown), `HL.pause` starts from `st().day` when it is later than today and shows `.hl-back`.

**1.26.17.39 (sw e-diary-1.26.17.39):** new `js/meters.js` (`ED.meters`, view `meters` in the Finance group), data `meters = { list, reads, bills }` (created on the first save; `sync.js` nested). Three modes (`KINDS[…][4]`): dial, veh, use. `points(m)` = start value + readings + bill readings that fit, with the running total `c`; `MT.use(m, a, b)` interpolates evenly (a reading stands at the start of its day), `MT.cost` = bill share by days, else `MT.tariff` (flat / slabs / last bill), `MT.fills` / `MT.mileage` full tank to full tank, `MT.forecast`. Results are cached for one tick (`memo`). Money records `fr-mt-<entry id>` only when ticked; an equal expense within 3 days is linked instead (`recOwn: false`). Reminder tasks `tk-mt-<meter>-<YYYY-MM>`, closed by a reading. `HL.pauseNow(id)`; `HL.pause` starts from today.

**1.26.17.40 (sw e-diary-1.26.17.40):** view `jyotish` (life group, after pooja). `js/jyotish.js` is a stub: it registers the view and fetches `js/jyotishcalc.js` (`ED.jcalc`, C), `js/jyotishtext.js` (`ED.jtext`, T) and `js/jyotishpage.js` (`ED.jypage`, JP) on the first visit; `tools/build.mjs` puts the three behind the stub in the single file. Data `jyotish = { people: [ { id, rel, name, nm, z, noTime, stage, field, goal, by, city, plan: { goal, ids }, v: { home, office, q, done }, updatedAt } ] }`, created on the first save; `z` is the same base64 JSON as `wardrobe.kb.z` (hidden from view, not encrypted). `sync.js` nested. **C:** planets from a short VSOP87 table (Astronomy Engine, MIT; notice in the file) with the Sun and the Moon of `js/panchang.js`, Lahiri ayanamsa, mean Rahu; checked against the Swiss Ephemeris for 1900–2100 (within 0.02°). `C.chart` → houses (from the Moon when `noTime`), Ashtakavarga; `C.run` Vimshottari maha / antar / pratyantar; `C.gochar` transits with vedha; `C.day(c, k, num, govt).sc` a score for each purpose (`C.level` 1–4; `calm` = Moon in the 8th or the 7th tara, never above Good); `C.hours`, `C.slots` hora, choghadiya, Rahu Kaal, Abhijit; `C.span` the strength of a stretch of days for six parts of life; `C.scale` 2–5 against the same person's own weeks or months. **JP:** `prof(p)` works a person out once (`cache`, `memo`); `practices` picks from `T.DO` by the running periods and the goal, `fits` leaves out what does not suit the stage; `why` gives the reasons that `C.span` counts. Under 18 (`x.young`): studies and talents, no recruitment. No text may frighten: a weak day always comes with what to do. `prof` must refresh `h.p` on a cache hit (undo and sync replace the objects). `app.tabs()` scrolls `.subnav` to the open page at 900 px and below.

**1.26.17.41 (sw e-diary-1.26.17.41):** `jyotishpage.js` `diaryDates()` takes every job with `status` other than `no` and `applied`.

**1.26.17.42–46 (sw e-diary-1.26.17.46, released together):**
- `js/search.js` `KINDS()` = one line per searchable list `[icon, kind, items, title(x), [fields], sub(x), go(x)]`: add a line for every new section. `js/trash.js` (`ED.trash`): `store.commit()` without `opts.reason` compares with the state before and keeps deleted items in `data.trash.list` for 30 days (item as JSON text, so an id is never found twice). `js/speak.js` (`ED.speak.read(text)` = parser, no microphone needed in tests).
- `js/lazy.js`: pages fetched when first opened (`appspage`, `paperspage`, `reviewpage`, `familypage`; each sets `ED.pages.<id> = { left, right, mount, open }`), `ED.lazyOpen(id, item)`, `ED.printDoc`, `ED.wordDoc` (real .docx by `js/docx.js`: HTML → WordprocessingML + stored zip). `tools/build.mjs` puts all of them into the single file.
- Data: `apps { list, posts, macp, quals, trains, awards, rec }`, `papers { list }`, `review { weeks, years }`, `trash { list }` (js/sync.js `nested`). Family Sheet = vault items `kind: 'fam'`, encrypted like letters; `V.lock` re-renders `family` too.
- `js/calrem.js` (`ED.calrem.want()` → Map key → Google event; keys `m:day@time`, `b:kind:id:day`, `l:kind:id:day`), settings `settings.gcal.rem`, ids in `data.gcal.rem` (never in `gcal.map`, which older versions clean). `GC.plan()` = both; `GC.toDo()` = what the “Reconnect” notice counts (the rolling medicines are left out while 7 days are in Google). `mineIds` in js/meetings.js hides these events in the diary.
- `js/gdpics.js` + `js/gdrive.js`: device copy with `slim` instead of `data` (strings over 20,000 characters → `ediary-pic:<sha-256>`), pictures as files `appProperties { ediary: 'pic', h }`. Only when all peers active in the last 60 days have `pv ≥ 1` and the lock is off; otherwise whole copies (and at once, if this device's copy was light). A missing picture throws `code: 'pics'`: that peer is skipped and tried again, never merged. Daily clean-up (older than 2 days, not named by this device or any `gd-base`). Merging itself is unchanged: `readCopy` always returns a complete diary.
- **1.26.17.47:** `CH.heat` draws ≤ 10 weeks as an HTML grid (`.hcal`), longer spans as SVG with a maximum width. js/meters.js had shared names with js/meetings.js and `CH.meters` (`mt-sel`, `mt-month`, `ED.state.mt`, `.mt-total`): now `mu-…` and `ED.state.mu`; speak form `.spk-f`. Before adding a page, check that its action names, state key and class prefix are not in use.

**1.26.17.48–52 (sw e-diary-1.26.17.52, released together):**
- `js/dayflow.js` (`ED.dayflow`): `items(k)`, `free(k)` (day hours less `settings.day.busy` and events; `office` stretches take tasks, not study), `load(k)`, the Daily strip, focus timer (state in localStorage `e-diary-focus`, records in `data.dayflow.focus`, minutes added to `task.spent` / `session.foc` → `spent`), diary questions, `pastDays(k)`. Windows in `js/dayplan.js`, fetched when first used (`DF.win`): `propose(k, opt)` is the planner (no overlap, longest rule: own three, then priority), `book(y, opt)` the year book.
- Simple mode: `settings.simple = { on, keep }`, `ED.shown()` in js/app.js, `VS.used()` in js/visibility.js. Charts: `wide(o)`/`labs(n)` in js/charts.js draw at phone width.
- `js/gcal2way.js`: `pull()` before each sync, `events.list?updatedMin&showDeleted`, only ids in `gcal.map`; starting point per device in localStorage `e-diary-gpull`; `settings.gcal.two = false` turns it off.
- Family Board: `js/famcore.js` (window.Fam: AES-GCM with a key from the family code, last-change-wins merge, compare-and-set against the Apps Script made by `Fam.script`, the lists on the screen) is used by `js/boardpage.js` and by the stand-alone `family.html`. Data `data.board`.
- **1.26.17.53:** `pastDays` looks 3 days either way, then the last 3 pages; `dq-go` scrolls to the notes.
- **1.26.17.54:**
  - *Three tasks:* `DF.top(k)` → `[{ id, o | s, done, title, code, min, note }]`, `DF.setTop(k, ids, name)`, `DF.openItem(x, k)`; card `.d3` in the Daily strip (`d3-open`, `d3-edit`, `d3-menu`). `W.three(k, { swap })` in js/dayplan.js is the list used by *Start the day*, *Close the day* and the window of its own; it redraws on store changes and keeps typed text (`data-keep`).
  - *Look:* `css/polish.css` is loaded last: section colour `--sec` from `.spread[data-grp]`, `.pg-head`, `.tiles`, `div.empty` (`FX.empty(icon, title, text, act, label, data)`), windows, phone rules. No text below 11 px; `:where(p) { margin: 0 }`. Text in a chosen colour: `color-mix(in srgb, X, #fff var(--tint-mix))`; white letters on `--good-fill` / `--bad-fill`, on `--accent` always `--accent-ink`.
  - *Charts:* `CH.wide(o)` = the width shown, `stepOf(labels, width, max)` = every how many places a label stands, `xl()` keeps labels inside the picture.
  - *Calendars:* `CP.bundle(l)` joins many study sessions at one time, `CP.layout(items, max)`; on a phone `.cp-heads/.cp-allday/.cp-grid/.cp-lists` scroll sideways together (`CP.afterRender`). `ED.studyEdit.clashNote(k)`.
  - *Fields:* `ED.ui.need(el, msg)` marks a field that has to be filled in. `app.render()` scrolls the window to the top when the view changes (phones). Print rules in css/binder.css need `!important` against `#ed-look`.
  - *Names that clashed:* meters `mt-` → `mu-` (Events use `mt-`), Simple mode `sm-` → `vs-` (Study month uses `sm-`), food values `mv-` → `fv-` (Live value uses `mv-`). Look for a free prefix before adding a page.
- **1.26.17.55:** `DF.items(k)` still lists all open things; `x.cnt` = counts towards the day, `x.guess` = the usual 30 minutes. `DF.load(k)`: `need`, `cn` from counted items, `rest`, `restMin` for the others, `n` all. `t.durSet` = the length was chosen in the window (then it counts without a time). `QUICK` = reminders of 5 minutes.
- **1.26.17.56:** js/cards.js `life(x)` = late / soon / near / later / perm / ask; `x.noexp` (true, false, or absent = by kind, `ENDS`) is stored in the encrypted entry. The list uses `.rn-card` and `.rn-ring` of Insurance & Subscriptions with the extra states `u-perm` and `u-ask`; `row(x, who)` draws both kinds, `top()` the tiles and the choice (`cd-f`).
- **1.26.17.57:** js/cards.js `settings.cardDrive = { id, name, flat }`; `CD.pickFolder()` (Google Picker, app id = project number from the Client ID, no developer key), `target(person)` gives the folder for an upload and fails when the chosen one is gone, `CD.moveAll()`, window `CD.folderWin(done)`.
- **1.26.17.58:** `span(n)` (from 31 days) is shown in `whenLine(x)` as `.cd-span`.
- **1.26.17.59:** `health.visits[].patient`; `ED.health.visitName(v)` is the title for the task and the event.

**1.25 (sw `e-diary-1.25-r9`):** `MV.fdVal(P, rate, comp, start, due, k, matAmt)` — with `mk.matAmt`, value = P·(matAmt/P)^(days/term); used by refresh, `MV.maturity` and the dialog preview (`#mv-ma`, `.mv-fdo`).

**1.25 (sw `e-diary-1.25-r8`):** FD `comp` adds `'p'` (payout: `fdAt` = principal); `'s'` = simple interest paid at maturity; GS scss / pomis → `'p'`.

**1.25 (sw `e-diary-1.25-r7`):** `MV.quote(sym)` (reader `f=quote`) fills px rows with no GOOGLEFINANCE price; `MV.navOn(code, k)` = NAV on/before k; MF dialog `#mv-uv` + `data-x="units"` computes units = value ÷ NAV.

**1.25 (sw `e-diary-1.25-r6`):** SGB `mk.how` = `mkt` (`mk.sym`, `MV.sgbQuote` → reader `f=quote&s=` → script `quote()`: Yahoo chart `SYM-GB.NS/.NS/-GB.BO/.BO`, then NSE quote-equity with cookies; on success `prem`/`calOn` re-derived from `goldGram`) | `gold` (`prem`, calibrated from the broker price → `calOn`) | `manual` (`price`, `priceOn`); `mk.est` marks estimates (note starts “≈”). Reader script `v: 3`.

**1.25 (sw `e-diary-1.25-r5`):** `ST.keepInStep()` (store change listener, reason `study-step`): orphan sessions → a track (id kept, “Subject (restored)”; empty trackId → “Study”); `p.weeks` extended before/after with `auto: true` weeks (label `wkLabel`, phase copied) and empty auto weeks trimmed at both ends, weeks renumbered 1…N; `s.week` = `ST.weekOf(s.date).n`; `p.start`/`p.end` = first/last session; subtitle dates, “N weeks”, “N hours” rewritten. Matrix cell falls back to the week's session topics.

**1.25 (sw `e-diary-1.25-r4`):** study — `ST.span()` from session dates (fallback plan.start/end); sessions `moreTopics[]`, `moreSrc[]` with `ST.topicsOf/srcIdsOf/hasTopic/usesSrc/topicText/dropSrcFromSessions`; topics may have `parent` (subtopic), `ST.topicTree/mainTopics/subTopics`, sources gain `topic`, `sub` (`ST.fileFields/wireFile/readFile`); Year → Books & lectures `yearly.srcTree` (`st().srcView`, `#st-src-q` search, action `study-src-here`); Topics tab link section + `sl-go`. studylink — `ensure()` adds missing subjects (`tr.auto='link'`), `settings.studyLink.made['p:<plan>'][name] = trackId|'deleted'|'gone'`; dedupe key includes `parent`. marketvals — kinds `etf` {code,sname,qty}, `px` rows [{sym,qty,note,price}], `sgb` {grams,series,issue,prem,gold,goldSrc} (`MV.goldGram`: xaus.com → reader CURRENCY:XAUINR), `nps` {rows[{code,name,short,units,nav}], unitsOn} (`MV.npsSchemes/npsNavs`, npsnav.in, reader `f=nps|nps-schemes|gold` fallback), `gs` {scheme (GS table), rate, bal, balOn, comp} (`MV.yrAt` monthly-after-5th, credited 31 March; fd-type schemes use `fdAt`). FN.HTYPES adds etf, sgb, bonds, ssy, small.

**1.25 (sw `e-diary-1.25-r3`):** `DR.goalPick(d)` select (`data-change="dr-goal-link"`) sets/clears `dream.goalId` to an existing goal; checkpoint + undoToast.

**1.25 update (sw cache `e-diary-1.25-r2`, ED.VERSION still 1.25):** `MJ.edit` saves as you go (`persist` on step change, debounced input/change, `beforeClose`, visibilitychange/pagehide); the page flushes its 0.4 s typing timer on hide. `MJ.ensureDream()` adds desire `mj-defint` and dream `dr-defint` once (`cfg.defSeed`), fixed ids so devices never duplicate; `DEF_THEMES` and `DEF_ACTIONS` (`mj-idea` chips) apply when `isDef(x)`; `mj-defint` action brings it back.
- `js/manifest.js`: view `manifest` (Purpose group). `ED.manifest`: `desires()`, `active()`, `focus(k)`, `day(k, make)`, `STEPS` (grat, say, vis, plan, act, eve), `score(k)`, `streak()`, `best()`, `tradSankalpa(k, desire)` (Panchang → Sanskrit), `edit(id)` (5-step guide), `visualise()`, `weekText()`, `remindCheck()`. Typing saves silently (no redraw); the aligned action becomes an A task (`day.taskId`).
- Data `manifest { desires[], days{date: entry}, cfg{ main, quick, remind, morning, evening, name, gotra, fem, speak } }`; sync `nested('manifest', ['desires'], { days: 1 })`. CSS `mj-*` in `life.css`.
