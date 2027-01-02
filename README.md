# E-Diary Planner

A leather-bound personal planner that runs on your own computer: prioritised daily tasks (A1, B2, C3…), a habit tracker, an events and meetings calendar with your Google events, interview preparation, health and medicines, life roles, goals and achievements, a mission statement with values, career notes and progress graphs, a study planner that reads your Excel study plan, financial planning and records, an encrypted password log, and a diary page for every day. It can also copy your dated plans into Google Calendar.

It works offline, needs no installation or account, and your entries stay on your computer. The same folder can also be put on a free website so you can use it from any device.

---

## 1. Open it on your computer

### Windows 10 / 11
1. Unzip the folder to a place you will keep, for example `Documents\E-Diary`.
2. Double-click **`Start E-Diary (Windows).bat`**. The diary opens in its own Microsoft Edge window, like an app.
3. For an icon on the Desktop and in the Start menu, double-click **`Create Desktop Shortcut (Windows).bat`** once. Right-click the Start-menu entry to pin it to the taskbar.

If Windows shows "Windows protected your PC", click **More info → Run anyway** (the scripts only open the diary).

### Mac
1. Unzip the folder and move it to `Documents`.
2. Double-click **`Create Mac App (Mac).command`** once. The first time, macOS may refuse because the file was downloaded: right-click it, choose **Open**, then **Open** again.
3. It creates **E-Diary.app** in your home Applications folder. Drag it to the Dock. It opens the diary in its own Chrome, Edge or Brave window (or Safari if none of those is installed).

You can also double-click **`Start E-Diary (Mac).command`** directly.

### Linux
Run **`./"Start E-Diary (Linux).sh"`** (or double-click it and choose *Run*). It opens in its own Chrome, Chromium, Edge or Brave window, otherwise in your default browser.

### Any computer, any browser
Double-click **`index.html`**, or the all-in-one **`E-Diary (single file).html`**. Chrome, Edge, Safari and Firefox all work.

> **Where is my diary saved?** Inside the browser that opens it, on this computer. Use the same launcher or browser each time. Export a backup now and then (see section 4).

---

## 2. Put it on a free website (use it from anywhere)

The diary is a static web app: no server code, no database. Any free static host works.

**GitHub Pages** (free, permanent address)
1. Create a free account at github.com and click **New repository** (for example `e-diary`, Public).
2. Click **Add file → Upload files**, drag in everything *inside* the diary folder (not the zip), and click **Commit changes**.
3. Open **Settings → Pages**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and **Save**.
4. After a minute your diary is at `https://YOUR-NAME.github.io/e-diary/`.

**Netlify Drop** (fastest)
Go to <https://app.netlify.com/drop> and drag the diary folder onto the page. You get a link immediately; sign up to keep it.

**Cloudflare Pages, your office intranet, or any web server**
Upload the folder as plain files.

### Install it like an app from the website
- **Chrome / Edge (Windows, Mac):** open your diary's address and click the install icon in the address bar (or ⋮ → *Cast, save and share → Install page as app*). It then opens in its own window and works offline.
- **iPhone / iPad:** Safari → Share → **Add to Home Screen**.
- **Android:** Chrome → ⋮ → **Install app** (or *Add to Home screen*).

> **Sharing the link is safe.** The website only delivers the app. Every person's diary is kept in their own browser; nothing is uploaded to the website. Never upload your *backup file* to a public repository.

### Host it on your own computer (home or office network)
- **Windows:** double-click **`Host on this computer (Windows).bat`**. It serves the diary at `http://localhost:8080` and, if you allow it, at your PC's network address for other devices. Keep the window open while it is in use.
- **Mac:** double-click **`Host on this computer (Mac).command`** (uses the Mac's built-in Python or Ruby).
- **Linux:** run **`./"Host on this computer (Linux).sh"`** (uses Python 3), or copy the folder into any Nginx/Apache web root.

---

## 3. Using the diary

The side tabs hold related pages together; the pages of the open tab are the buttons in the top bar (each tab reopens the page you last used; keys 1–8 open the tabs):

| Side tab | Pages inside |
|---|---|
| **Planner** | Daily Tasks · Monthly Tasks · Events & Meetings · **Eisenhower Matrix** |
| **Purpose** | Roles · Goals · Mission |
| **Notes & Life** | Notes · Progress · Travel & Tour · Grocery · Weekly meals |
| **Study** | Year · Month · Week & Day · **Mind Maps** · **Govt Jobs** |
| **Finance** | Money · Financial Plan |
| **Interview & Exams** | Interviews · **Exam Preparation** |
| **Health**, **Passwords** | one page each |

| Page | What it does |
|---|---|
| **Eisenhower Matrix** (Planner) | Your open tasks sorted automatically into four boxes: **1 Do first** (urgent & important), **2 Schedule** (important, not urgent), **3 Delegate** (urgent, not important) and **4 Eliminate / later**. *Urgent* = due within 2 days or overdue; *important* = priority A or B, or linked to a goal (change both with **Rules**). Drag a task to another box, or use its ⋯ menu to move it, give it a date or delegate it; tick it done right there. The left page is the urgent column, the right page the not-urgent one, so the two rows line up across the diary. |
| **Exam Preparation** (Interview & Exams) | Each exam with its key dates (last date to apply, admit card, exam day, result — the exam day and the last date to apply can go into your calendar), a countdown and the topics-a-day pace you need. **Syllabus**: paste the topics one per line under a subject; click a topic's status to move it on (not started → learning → done → revised). **Revision**: done topics come back for revision after 1, 3, 7, 15, 30 and 60 days. **Mock tests**: scores over time against your target. |
| **Mind Maps** (Study) | Plan a project, a paper or a topic as a mind map: the central idea in the middle, main branches to both sides in their own colours. Templates for a project plan, a research paper and a study topic. Keys on the map: **Tab** sub-idea, **Enter** idea beside, **F2** rename, **Space** done, **Delete** remove, arrows to move, Ctrl+↑/↓ reorder; drag an idea onto another to move it. Give an idea a due date and notes, and **Make it a task** (or tasks for every open end point of a branch) — ticking the task ticks the idea. Branches show how many end points are done. |
| **Govt Jobs** (Study) | Government of India openings at **Pay Level 13A / 14** (direct recruitment, deputation, lateral entry) in defence, intelligence, AI & deep tech and scientific organisations, with the last date counted down, eligibility, and a link to the official notice. Mark each **Interested / Applied / Not for me**, add notes, put the last date in your calendar, or track it in Interview Prep. In the copy inside Claude a weekly check (Mondays) refreshes the list automatically; elsewhere add jobs yourself or import a list. Always confirm the details in the official notice. **My websites**: add any careers page to watch; inside Claude the Monday check searches them too. Web-search links for NTRO, IB, ARC/DG Security, NATGRID/NSCS/DIA circulars are built in. |

**Study in the Planner:** the day's study sessions appear on Daily Tasks (today's page also lists sessions from the last 30 days that were not ticked), as a "📘 2/3 study" line on each day of the Monthly calendar, and in the day lists of the week calendar (sessions with a time are in the time grid).

| Tab | What it does |
|---|---|
| **Daily Tasks** | Big date page. Add tasks with a priority code, grouped by role (*FROG: To be tamed first*, *Smaller Frog*, *Do / Delegate or Schedule*…). Tick the circle to complete; right-click (or ⋯) to forward, delegate, move or cancel. Mini calendar, all-day events, hourly timeline with a “now” line, quote of the day, weather, and a lined **Daily Notes** page (with pictures). |
| **Monthly Tasks** | **Master Tasks** — things to do “some day” with no date — plus two month calendars and a calendar panel (1, 3, 5, 7 days or a month). Drag a task onto a day to schedule it. A **Habits** line shows how the month's habits are going, and the month calendar shows a dot per habit each day. Switch the left page to **Habit tracker** for the full month. |
| **Roles** | Your life roles with this week's progress and the next pending task. The ✋ button shows only that role in the calendar. Drag cards to reorder. |
| **Goals** | Goals with a due date, a value, and progress from their linked tasks. Tick the circle when a goal is achieved; it moves to **Achievements** with the date and total days. |
| **Mission** | Your personal mission statement (rich text and photos; Hindi/Devanagari works) and your **Values**, each with the progress of its goals. |
| **Notes & Life** (was Career Graph) | Notebooks of notes (career plans, milestones, ideas) and a **Progress** view: tasks done per week, completion rate, study hours, and a progress analysis by role, priority, weekday, category and goal (4, 12 or 26 weeks). |
| **Study Year** | Your study plan at a glance: share of the plan covered, hours actually studied, this week, pace against the plan, study streak. Graphs: **progress through the plan** (covered vs what the plan says, day by day, "so far" or the whole plan), **hours studied each day** (last four weeks and the week ahead), hours per plan week, a heat-map of every day, progress by subject and where your time went in the last 30 days. Also the weekly pattern, study slots, phases, the **track matrix** (subjects × weeks), **books & lectures** (add your own), **topics** per subject, and notes. |
| **Study Month** | A month calendar of study sessions (tick them right there), hours studied each day of the month, this month's hours by subject, and the plan weeks that fall in the month. |
| **Study Week & Day** | The week day by day (a small graph), its topics per subject, all seven days with their sessions, and the chosen day in detail: slot, subject, topic, book or lecture, **time spent**, a notes box, **Done** ticks, *Log study time*, *Mark the day done*. |
| **Finance** | Records of money received, spent and **transferred** between your own accounts (with a first guess at the category), a monthly budget per category, monthly bills you tick as paid, savings pots, accounts with balances, and policies/investments with renewal and maturity dates. Money put into savings and investments counts as **saved**, not spent. Graphs: received, spent and put aside for 12 months, the financial year so far, where the money went against the budget, share of income saved. |
| **Finance Plan** | A goal-based financial plan for the years ahead: your income, living costs, savings and age today, and goals in today's money — a house (with a loan), children's education, sightseeing, a computer, a car, a wedding, anything else — each with its own price rise. The plan adds pay rises, inflation, **income tax** (India new or old regime for FY 2026-27, or a flat rate such as 12%) and tax on investment growth, and shows a **year-by-year schedule** (earnings, tax, in-hand money, living costs, goals and EMIs, what is saved, savings at year end and in today's money), what each goal will cost when it is due, how much to invest each month, and guidance on managing the money. **Portfolio & risk** turns it into a wealth plan like a wealth manager's report: investment approaches (conservative, balanced, aggressive or your own mix of six asset classes), the underlying allocation, short-term cash-flow buckets and emergency corpus, compounding at the expected growth and ±2% with today's value, portfolio growth with your cash flows, what a SIP and a step-up add, and risk — the chance of 7% returns and of no loss, a bad year in 20, and a simulation of 1,000 possible markets giving the chance your money lasts and the likely, bad and good outcomes. |
| **Interview Prep** | Interviews coming up (post, organisation, date and time, venue or link, stage, a countdown; each can go into your calendar with a reminder), a **question bank** by category with your answer notes and how ready you are (new → needs work → ready), a **Practise** mode (one question at a time, the weakest first, a two-minute answer clock, *Show my notes*, *Got it* / *Needs work*), **Readiness** charts and a daily pace to the next interview, documents to carry, and mock interviews with scores. *Add common questions* gives twenty to start with. |
| **Health** | Health, medicine and treatment: today's medicines to tick **Taken** or **Skipped** (with a stock count that warns when to refill, and optional reminders at dose times), your medicines (dose, times, days, before/after food, what for), treatments and conditions with the next follow-up, **doctor's appointments** (can go into your calendar), **readings** — blood pressure, pulse, blood sugar, weight, temperature, SpO₂ — with charts, **reports** (lab tests, scans, with a link to the file) and a **medical card** to copy or show in an emergency. Kept in the diary like other entries (not in the encrypted password log); it is a record, not medical advice. |
| **Events & Meetings** | A separate event calendar with your **Google Calendar events** (read from Google — never changed from here) and the diary's own events: the next two weeks as an agenda, a month calendar, and for any event a **plan** — agenda, attendees, notes, decisions and **action items**, which can become diary tasks. Choose which Google calendars to show with the ⚙ button. |
| **Passwords** | A password log locked with your master password (encrypted on your device), with a generator, strength check, reused/old-password warnings and earlier passwords; plus a list of **important websites** grouped by type. |

**The task editor** (click a task) has: status (Normal, In Progress, Completed, Forwarded, Delegated, Cancelled), priority letter and number, due date and time, duration, start date, alarm, category (colours the title), repeating rule (daily, weekdays, weekly on chosen days, monthly, yearly, with an end date), role, goal, meeting (linked event), parent task and sub-list, and tabs for **Notes**, **Subtasks**, **Checklist** and **Sharing** (copy, e-mail, WhatsApp, calendar file `.ics`).

**Quick add:** type `A1 Call the bank @5:30pm` in *Add Task* to set the priority and time in one go.

**Drag to plan the day** (Daily page timeline and the week calendar):
- Drag a task from the list onto an hour to give it that time; drag it up or down to move it in 15-minute steps.
- Drag the **bottom edge** of a task or event to make it longer or shorter.
- Drop a task or event on **All day events** to make it all-day; drag it from there back onto an hour to give it a time again. (The task editor also has an *All Day* switch.)
- On a touch screen, press and hold an item for a moment, then drag.

**Study planner from your Excel file:** open *Study Year* → **Plan → Import plan from Excel or CSV** and choose your workbook (for example *Scientist-F_Study_Plan.xlsx*). The diary reads the Daily Plan sheet (one row per session: Week, Date, Slot, Track, Min, Topic, Source / task, Done), and also the Read Me notes and weekly pattern, the Weekly Overview (phases, week notes), the Track Matrix (topics per week) and the Books and Lectures sheets.
- **Tick a session** when you finish it, and type the **time spent** if it differs from the plan. The graphs count study on the day you did it: a session ticked ahead of its day counts on its planned day, one ticked a day late counts on its planned day, and one caught up later counts on the day you tick it. The Year, Month and Week & Day pages use the same weeks and the same figures, and moving to another month on the Month page moves Week & Day with it.
- **Slots:** **Plan → Plan settings** lists your study slots — add as many as you like, give each a name, a start time (so sessions show on the Daily timeline and in Google Calendar) and a usual length. **Plan → Add to the schedule** puts a slot or subject into many days at once (for example *Night revision* on weekdays until the end of the plan).
- **Books, lectures and topics:** add your own on *Study Year → Books & lectures* and *Topics*. The session editor offers them as drop-down lists (and *A new topic…* for anything else).
- **Papers, patents, news and more:** the same *Books & lectures* page also keeps **Papers (writing)**, **Papers (reading)**, **Patents (writing)**, **Patents (reading)**, **News** and **Employment News**, each with its own status list (for example *Drafting → Submitted → Under review → Accepted*, or *To check → Applied*), a date (target date, read-by date, last date to apply — overdue ones turn red), authors or source, journal or patent office, a link and notes. **Add a category** makes your own (things you read or things you write). They are offered in the session editor too.
- **Plan → Export progress** gives the Daily Plan sheet back as a .csv with Done, *Studied on* and *Time spent*. Importing a newer copy of the same workbook keeps your ticks, slot times, books, topics and the sessions you added in the diary.

**Finance:** add each amount you receive or spend (*Add record*; *Transfer* for money moved between your own accounts, such as a cash withdrawal), or import a bank statement (.csv or .xlsx — Debit/Credit columns, a Dr/Cr column or amounts marked Dr/Cr all work) from the ⋯ menu. Set a monthly budget on the *Budget* page; savings and investments have their own section. Tick *Bills* as paid each month. Keep only the last four digits of any account or card number here.

**Finance Plan:** click **Fill from my records** (or type your numbers under *Your numbers*), then add goals with the buttons (House, Child's education, Sightseeing, Computer…). Each goal takes its cost in today's money, the year you need it, its yearly price rise, anything already set aside, whether it repeats (a trip every 2 years, a new computer every 5), and an optional loan. The right-hand page shows the projection, the **Year by year** schedule (exportable to Excel) and **How to manage**. These are estimates from fixed rates — not financial advice.

**Wealth plan (Finance Plan → Portfolio & risk):** pick an approach with **Use this** (and **Compare** a second one), or **Change the weights** to make your own mix. *Return and risk assumptions* holds each asset class's expected growth and yearly swings — start from *Past 20 years* (index growth 2005–2025, as printed in typical Indian wealth reports) or *Cautious*, and change any figure. Tick *Use this approach's growth* to make the goal plan grow your savings at the portfolio's rate. The **Wealth report** tab on the right shows the chance the plan works, compounding (with your savings and goals, or a lump sum alone), the range of outcomes, the year-by-year table with money parked for goals due soon, the SIP effect and the risk table. Illustrations only; there is no past-performance backtest.

**Events & Meetings and Google:** inside Claude the page reads your Google Calendar through the same connector (it asks once to allow *list events*); in the downloaded copy it uses your Google sign-in (Client ID in Settings → Google Calendar) — click **Show my Google events**. Events are read for the month shown and the next three weeks, refreshed every few minutes while the page is open, and kept in this browser so the calendar appears at once next time. If Google refuses (for example *Insufficient scope*), the page says how to fix it and keeps showing what it read last. Events the diary itself sent to Google are shown once, as diary events.

**Habit tracker:** add a habit (Daily Tasks → ☰ → *Add a habit to track*, or Monthly Tasks → *Habit tracker* → **Add a habit**) with a symbol and the days it applies to (every day, or chosen weekdays). Each day it appears under **Habits** on the Daily Tasks page: mark it **fully achieved**, **partly achieved** or leave it **not yet done** (click the same choice again to clear it). The Monthly Tasks page shows the summary — kept this month (partly counts half), fully / partly / not yet counts and the best run — a dot per habit on each calendar day, and in *Habit tracker* the month grid (click a square: fully → partly → not yet), each habit's share and streak (🔥 days in a row), and a day-by-day chart. *Stop tracking* keeps a habit's history but stops asking from tomorrow.

**Passwords:** the first time, choose a master password (there is no way to recover it — write it down somewhere safe). The log locks itself after 5 idle minutes (change it in the ⋯ menu), when you click **Lock**, or when you close the diary with the book button at the top.

**The book:** the diary opens from its closed cover and pages turn when you move between days and sections. Turn the cover off in Settings → General; animations are skipped automatically if your computer is set to reduce motion.

**Planning the Franklin–Covey way**
- **A** = vital, **B** = important, **C** = nice to do, **D** = delegate or someday. Number tasks in the order you will do them.
- The *frog* is the hardest, most important task of the day. Do it first.
- Unfinished tasks roll forward to today (you can set how far back in Settings).
- Drag one task onto another to put it before or after; the numbers update.

**Keyboard:** `N` new task (new record on Finance, new login on Passwords) · `E` new event · `T` today · `←` `→` previous / next day, week or month · `1`–`9`, `0` the first ten tabs · `/` or `Ctrl K` search · `Space` tick the focused task · `Ctrl Enter` save an editor · `Esc` close · `?` help.

**First steps**
1. The diary opens with example entries so you can see how it works. Click **Clear examples** in the banner when you are ready.
2. Adjust your roles (Roles tab) and categories (Settings → Categories).
3. Settings → **Weather & Quotes**: pick your city (New Delhi is the default) and add your own quotes.
4. Settings → **Backup & Sync → Add India holidays** adds the central-government gazetted holidays for 2026 and 2027.

---

## 4. Keep your diary safe, and use it on more than one computer

Open **Backup & Sync** from the cloud icon at the top.

- **Export backup (.json)** saves everything (tasks, notes, goals, pictures, settings) to one file. **Import** restores it or moves the diary to another browser or computer. **Export tasks (.csv)** opens in Excel.
- **Automatic daily snapshots:** the diary keeps a copy of itself for each of the last 7 days you used it.
- **Keep the diary in Google Drive** (or OneDrive, Dropbox — Chrome or Edge on a computer; works with the single-file copy too):
  1. Install **Google Drive for desktop** (drive.google.com/download) and sign in; a *Google Drive* folder appears on your computer.
  2. **Backup & Sync → Save diary to a file…** and save `e-diary.json` in **Google Drive → My Drive**.
  3. Every change is written to the file within seconds and once more when you close the diary; Google Drive uploads it. When the diary opens it reads the file first (click **Open it** on the bar at the top — the browser asks once per visit, or never if you choose *Allow on every visit*). **Load the latest now** and **Save to it now** do it by hand.
  4. On another computer: install Google Drive for desktop, open the diary and choose **Open a diary file…** → the same file. Changes from both computers are merged item by item.
- **See my data** (Backup & Sync) shows everything the diary has stored, section by section, in readable form, and where it is kept.
- **Cloud sync with GitHub (optional, free):** syncs through a secret gist in your GitHub account and also works on phones. Create a *fine-grained* personal access token with only the **Gists: read and write** permission. Choose a passphrase: the diary is encrypted (AES-256) on your device before upload. Enter the same Gist ID and passphrase on each device.

> Each browser keeps its own copy of the diary. Clearing a browser's data erases that copy, so keep a backup or turn on one of the sync options.

### Lock the diary with a password

**Settings → Password lock** encrypts the whole diary with your password: this browser's copy, the daily snapshots, the Google Drive file, exported backups, GitHub sync and the copy in your Claude account. From then on the diary asks for the password every time it opens; the book button at the top locks it at once, and it locks itself after the minutes you choose (15 by default).

- **How it works:** AES-256-GCM encryption; the key is made from your password with PBKDF2-SHA256 (600,000 rounds) and is kept only in memory while the diary is open. The password is never stored anywhere.
- **How safe:** no lock is truly "unhackable" — the strength is your password. A sentence of five or more unusual words (e.g. *tamarind kite ledger monsoon brass*) is beyond guessing with today's computers; a name, date or short word is not. The lock does not protect the diary while it is open on your screen, or against a virus or keylogger on your computer.
- **There is no reset.** Forget the password and nobody can open the diary. Write it down somewhere safe, or keep an unlocked backup in a safe place. The lock screen's *Forgot the password?* can only start a new, empty diary.
- The password log keeps its own master password as before.

### See and understand the code

- **The single file** (`E-Diary (single file).html`) holds the whole app: open it in a text editor such as VS Code or Notepad++ (right-click → Open with). Each part starts with a comment like `/* js/finance.js */`, so you can jump between them. In Chrome or Edge, right-click the page → *View page source*, or press **F12 → Sources**.
- **The folder version** (in the zip) has the same code split into readable files: `js/` (one file per part, e.g. `js/health.js`), `css/` (the look), `index.html`. Start with `DEVELOPER-GUIDE.md`, which explains how it is organised, where data is stored and how to change it.
- **Your data:** Backup & Sync → **See my data**, or *Export backup* and open the `.json` file in any text editor. Developers can also look in the browser: **F12 → Application → IndexedDB → e-diary → kv → db** (when the diary is locked, this shows only scrambled text).

### Google Calendar (copies your plans to your phone)

**Settings → Google Calendar** links your Google account. After that, every task that has a time or is marked all-day, your diary events, and (if you choose) study sessions with a start time are copied into your Google calendar, and kept up to date as you drag, tick, edit or delete them in the diary — a drag reaches Google within a few seconds and the diary says *Sent to Google Calendar*. Changes made in Google are not copied back. Example entries are never copied (drag one and it becomes yours).

**Inside Claude** the diary uses your **Google Calendar connector**. As soon as you drop a task on a time or on **All day events**, it is added to Google Calendar — no click needed, even before you link everything (turn this off in Settings → Google Calendar). *Link Google Calendar* copies all your timed and all-day items and keeps them in step.

> **If nothing reaches Google:** Google must give the connector permission to add events. In claude.ai open **Settings → Connectors → Google Calendar**, **Disconnect**, then **Connect** again and, on Google's permission screen, **tick every calendar box** (Google leaves them unticked). The diary shows a red note at the top while Google refuses (for example *Insufficient scope*), keeps what you dragged waiting, and sends it when you click **Try again** or reopen the diary. **Settings → Google Calendar → Check connection** tests it.

**The downloaded copy** uses Google sign-in in the browser, which needs:
1. **The diary opened from a web address** — start it with *Host on this computer* (`http://localhost:8080`) or use your GitHub Pages / Netlify site. A double-clicked file cannot use Google sign-in.
2. **Your own free "Client ID" from Google** (about 5 minutes, once). The steps are shown in Settings → Google Calendar and in `DEVELOPER-GUIDE.md` (section 2 D). In short: Google Cloud Console → enable **Google Calendar API** → **Google Auth Platform**: Branding (Get started, External), Audience → add yourself as a test user, Clients → **Web application** with your diary's address under *Authorized JavaScript origins* → copy the Client ID into the diary.

Google gives browser apps a one-hour pass; your next drag renews it (or click **Reconnect** on the bar that appears). Once a Client ID is saved, dragging a task to a time or to *All day* signs you in if needed and adds it straight away. **No Client ID?** After you drag, the diary offers **Add to Google Calendar**, which opens Google Calendar with the item filled in — one click on Save. Every task also has **Sharing → Google Calendar** and **.ics** file buttons.

---

## 5. Files

| File or folder | Purpose |
|---|---|
| `index.html`, `css/`, `js/`, `icons/` | The app. |
| `manifest.webmanifest`, `sw.js` | Make it installable and let it work offline when served from a website. |
| `E-Diary (single file).html` | The same app in one file — easy to e-mail or upload anywhere. |
| `Start E-Diary …`, `Create …`, `Host on this computer …` | Launchers for Windows (`.bat`), Mac (`.command`) and Linux (`.sh`). |
| `DEVELOPER-GUIDE.md` | How the code works, where data is stored, and how to deploy and edit it. |
| `tools/windows/*.ps1` | Scripts the Windows launchers use. |
| `tools/build.mjs` | Rebuilds the single-file copy after you edit the app: `node tools/build.mjs` |

If you change the app and host it on a website, also change `VERSION` at the top of `sw.js` so installed copies download the new files.

---

## 6. Troubleshooting

- **A banner says storage is blocked / nothing is saved.** You are probably in a private or incognito window, or the browser blocks site data. Use a normal window.
- **The weather does not show.** It needs an internet connection. Check the city in Settings → Weather & Quotes.
- **Reminders do not pop up.** Reminders ring while the diary is open (a tab or its app window). Allow notifications in Settings → Reminders.
- **The Mac `.command` file will not open.** Right-click it → Open → Open. This is only needed the first time.
- **My diary looks empty in another browser.** Each browser has its own copy. Export from the first one and import into the other, or use the diary file or cloud sync.
- **Excel import says it found no sheet.** The sheet needs a first row with column names including *Date* and *Track* (or *Subject*). Old `.xls` files: save as `.xlsx` first.
- **Dragged tasks do not appear in Google Calendar (inside Claude), or the note says "Insufficient scope".** The connector is linked without calendar permission. Reconnect it and tick the calendar boxes, as described under *Google Calendar* above; waiting items are then sent.
- **The diary asks for a password I don't remember.** It cannot be opened without it (that is the point of the lock). If you have an unlocked backup, choose *Forgot the password?* → start a new diary, then import the backup.
- **Google says "Access blocked" or "origin mismatch".** Add the exact address you use (for example `http://localhost:8080`) under *Authorized JavaScript origins* of your Client ID, and add your Gmail address as a test user.
- **I forgot the master password of the password log.** It cannot be recovered and the entries cannot be opened. On the locked page click *Forgot the master password?* to delete the log and start a new one (everything else in the diary stays).

Weather data by [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0). Holiday lists: Department of Personnel & Training, Government of India. Quotes are credited to their authors.


### Govt Jobs on your computer — automatic weekly updates (v1.8.2)
1. Install **Google Drive for desktop** and sign in (a *Google Drive* folder appears on your computer).
2. Every Monday (~7:00 IST) a Claude scheduled task researches Level 13A/14 openings and saves `e-diary-jobs-feed-YYYY-MM-DD.json` into the **E-Diary Jobs** folder in My Drive (it creates the folder on its first run; you can also create it yourself and drop the starter file in).
3. In the diary (Chrome or Edge): **Study → Govt Jobs → Link the E-Diary Jobs folder…**, pick *Google Drive → My Drive → E-Diary Jobs*, choose **Allow on every visit**.
4. From then on the diary reads the newest list whenever it opens; new openings are marked **new**. Websites you add under **My websites** are saved to `e-diary-my-websites.json` in that folder, and the Monday task searches them too.

### Several study plans and changing the length (v1.9)
- **Several plans:** keep as many study plans as you like; one is shown at a time (on the study pages, in Daily Tasks and in the calendar). **Plan ▾ → Switch to “…”** or **Plan ▾ → My plans…** to change which one is shown — each keeps its own sessions and ticks.
- **Importing or making a plan** when you already have one asks: **Add as another plan** (the current one is kept) or **Replace** it (an update of the same plan keeps your ticks, as before).
- **Deleting** the plan shown brings back the most recent saved one.
- **Plan ▾ → Number of weeks: add or remove…** — use − / + or type the number. Added weeks go after the current end and can repeat the last week’s sessions (switch on by default). Removing weeks takes them off the end with their sessions; you are asked first if any of them are ticked. The plan’s end date and summary line follow.

### v1.10 additions
- **Saving to Google Drive:** Settings → Backup & Sync → *Keep the diary in Google Drive*. Once the diary file is linked: **Save automatically** (on = every change within seconds; off = only when you click **Save to it now** or press **Ctrl+S**) and **Ask before closing if changes are not saved** (the browser asks “Leave site? Changes you made may not be saved”; choose *Cancel* to stay and the diary saves at once). Ctrl+S saves to the linked file anywhere in the diary.
- **Planner → Bucket List:** places, skills and milestones by category, with status (Someday, Planned, In progress, Done), a target year or date, rough cost, why it matters and steps. Any step can become a planner task; ticking the task ticks the step. Ideas to start with, progress by category and an “Achieved” list on the right.
- **Important websites → Categories:** your own categories and subcategories — add, rename, reorder, remove. Typing a new category or subcategory when adding a website also adds it. Websites are grouped by category, then subcategory.
- **Medicines → How often:** every day, alternate days, or once in 3, 4, 5, 6, 7 … 90 days, counted from the “From” date (works together with chosen weekdays). Stock days-left follows.
- **Password log:** three wrong master passwords in a row erase the password log (from the diary and the snapshots in this browser; undo cannot bring it back). The lock screen shows how many tries are left; the count survives closing the diary and is reset by the right password. Turn it off or on from the password log’s ⋯ menu.

### v1.11 additions
- **One PC at a time (Google Drive diary file):** the diary file records which PC has it open (Settings → Backup & Sync → *This PC’s name*). Another PC that opens the same file gets it **read-only**: it shows the file’s data, keeps none of its own changes and writes nothing, with a red bar saying where the diary is open. When the first PC closes the diary (or 6 minutes after it goes quiet — switched off, crashed, offline), the next PC takes over automatically (it checks every minute), or choose **Take over**. **Release for other PCs** in Settings hands it over without closing. When a PC opens the file it takes the file’s data as it is, so old data on that PC no longer overwrites newer data.
- **Planner → Weekly and Yearly:** Planner now has Daily · Weekly · Monthly · Yearly (plus Events, Eisenhower, Bucket List). Yearly: tasks for the year → *Schedule to a month* (it goes to Monthly Tasks, noted with the month). Weekly: tasks for the week, or bring them in from Monthly Tasks (*This week*) → *Schedule to a day* (it goes to Daily Tasks). Every item that was scheduled stays where it was, greyed out, with “Scheduled for …” and how its copy is doing; ticking the copy done shows done all the way up. *Unschedule* brings it back and removes the copies. Monthly Tasks lists what was scheduled on to a week under “Scheduled to a week”. Everything that was there before works as it did.
- **Notes & Life → Wardrobe:** *My clothes* (shirts, trousers, shoes… with colour, occasion, size, cost, condition, “wore today”), *Outfit plan* (a week of top / bottom / footwear / layer, with *Suggest the week*), *To buy* (what, expected cost, must-have or nice-to-have, by when, where; a budget; suggestions from your basic set and worn-out items; *Bought* asks the price paid and adds it to My clothes).

### v1.12
- **Desktop app and Google sign-in:** the E-Diary desktop shortcut and “Start E-Diary (Windows)” now start a small hidden web server and open the diary at **http://localhost:47812** in its own window (an unusual port, so it does not clash with other programs; v1.12.1), so Google sign-in (Google Calendar) works. Run **Create Desktop Shortcut (Windows)** once to update the shortcut. In your Google Cloud Client ID, *Authorized JavaScript origins* must include `http://localhost:47812`. The first time, link your Google Drive diary file again in Settings → Backup & Sync (the browser keeps a separate copy per address).
- **Monthly → Weekly:** a Monthly task’s ⋯ menu has **Schedule to a week…**; scheduled tasks stay in Monthly Tasks, greyed out, under “Scheduled to a week” with “Scheduled for week of …” and the status of the copy.

### On a Mac (first time)
macOS blocks scripts downloaded from the internet (“Apple could not verify…”). Do this once:
1. Click **Done** on the warning.
2. Open **System Settings → Privacy & Security**, scroll down to the message about “Start E-Diary (Mac).command” and click **Open Anyway**, then enter your password and click **Open**.
   *Or*, in Terminal: `xattr -dr com.apple.quarantine ` followed by dragging the E-Diary folder into the Terminal window, then Enter — this clears the block for every file in the folder.
3. Double-click **Start E-Diary (Mac).command** again. Run **Create Mac App (Mac).command** once to get an E-Diary app in Applications / the Dock.
Without these, you can always double-click **E-Diary (single file).html** — it opens in your browser (Google sign-in needs the web address, though).

### v1.14 — purchases in Bills, Google Drive sync, looks and themes, phone version

**Groceries and clothes in Finance → Bills**
- Every grocery list with items shows in **Finance → Bills → Planned purchases** with its total, and in **Overview → Coming up** when it has a date. The Wardrobe "To buy" list shows there too, one line per item.
- Each grocery list also puts one task on its shopping date in the daily tasks, named like **Groceries — 17 Oct 2026** (with a cart). Clicking it opens the grocery list.
- **Ticking the task done** marks the groceries as bought and the bill as paid, and adds the spending to Money (Groceries). Ticking the last item on the list does the same.
- **Deleting the task** takes the list out of the planner and out of Bills. The list itself stays, with **Add it back** on the Grocery page. Deleting the list removes both.
- Moving the task to another day moves the shopping date, and changing the date on the list moves the task. Price changes update the bill.
- **Ticking a wardrobe item in Bills** asks what it cost, marks it bought, adds it to My clothes and records the spending under Shopping & clothes.
- Two switches below the list: show purchases in Bills, and add them to Money records.

**Saving across devices — Google Drive sync (recommended)** — Settings → Backup & Sync
- The diary talks to Google Drive directly. You don't need Google Drive for desktop or to choose a file, and nothing is read-only.
- Each device keeps its own full copy, e.g. "E-Diary — Office PC.json", in the folder **E-Diary sync**, and writes only that copy. Two devices can never write over each other.
- Each device reads the others' copies and merges them in, item by item. Additions, edits and deletions from every device all come through, in whatever order the devices sync.
- **Setting it up:** it uses your Google Calendar Client ID. Turn on the **Google Drive API** once in Google Cloud Console, then click **Turn on Google Drive sync** on each device. A device that already has its own entries is asked whether to merge them or use the copy in Drive.
- **Sign-in:** Google's sign-in lasts one hour. The diary renews it by itself if pop-ups are allowed for its address; otherwise your next click renews it.
- **Unsaved changes:** a notice and the cloud icon show when changes are waiting to go to Drive, and the browser asks before you close in that case.
- **Two diary windows on the same PC** (e.g. the shortcut clicked twice) now merge their changes instead of one overwriting the other.

**Looks and themes** — the palette button in the top bar, or Settings → Appearance
- 21 ready-made looks:
  - Classic leather, Executive black, Navy officer, Oxblood, Forest green, Royal purple, Denim, Sky blue, Deep teal, Dusty rose, Walnut wood, Kraft paper, Carbon, Ivory;
  - Indian Army (camouflage), Indian Air Force (sky and clouds), Indian Navy (sea waves), Intelligence (map contours), Cyber Security (circuit board), Hacking (0/1 code) and Aviation (aircraft). These use colours and patterns only — no emblems or insignia.
- Or choose each part yourself:
  - cover colour (or any colour);
  - texture: leather, pebbled, suede, linen, canvas, denim, wood, kraft, carbon, smooth, camouflage, sky, waves, contours, circuit, code, aircraft;
  - pages: plain, white, cream, ruled, dotted, squared, vintage;
  - accent colour, rings (silver, gold, rose gold, black), lettering (gold or silver) and text (modern or book type).
- Light or dark works with every look. The look is saved with the diary, so it is the same on every synced device.

**The mobile version (Android)**
- On a phone the diary has a bottom bar (Today · Planner · Notes & Life · Money · More), a round **+** button to add a task, and swipe left/right on the daily page for the next or previous day.
- Bigger touch targets; **More** holds every section and tool.
- Settings → Install & Help → Layout switches between phone and computer layouts by hand.
- **Installing:** it installs from Chrome (⋮ → Install app) when opened from a web address (https), not from a file.
- **Shortcuts:** long-press the app icon for Today, New task, Groceries and Bills.
- **Sharing:** Android's **Share** menu can send text from any app to E-Diary as a new task.
- **Hosting:** see "E-Diary Mobile" below, and the Raspberry Pi set-up in `tools/pi/`.

### E-Diary Mobile — getting it onto an Android phone
The phone version needs the diary at an **https web address**. Choose one:
1. **Raspberry Pi at home (any internet connection, changing IP is fine):** copy the folder to the Pi and run `bash tools/pi/install.sh`.
   - It installs **Tailscale** and serves the diary at `https://ediary.<your-tailnet>.ts.net`.
   - Install the Tailscale app on the phone and PCs, and sign in with the same account.
   - In the Tailscale admin console → DNS, turn on MagicDNS and HTTPS Certificates.
2. **GitHub Pages (free, no Pi):** upload the folder's contents to a GitHub repository → Settings → Pages → Deploy from branch `main` /root. The address is `https://<you>.github.io/<repo>/`.

Then:
- add the address (without the final /) to your OAuth Client ID's **Authorized JavaScript origins**;
- open it in Chrome on the phone, ⋮ → **Install app**;
- turn on **Google Drive sync**.

### v1.13.4 — phone: "file could not be found"

- On Android the browser is only given a link to the one copy of `e-diary.json` you picked. When Google Drive brings in a newer copy (e.g. after you used the diary on your PC), that link stops working and the diary used to show "Could not read e-diary.json: A requested file or directory could not be found…".
- Now the diary explains this and offers **Choose the file again**. Pick `e-diary.json` in Google Drive; the latest diary loads and anything you changed on the phone meanwhile is merged in (no "Two diaries" question for the same file).

### v1.13.3 — Google sign-in address shown

- Settings → Google Calendar now shows the exact address the diary is open at (e.g. `http://localhost:47812`). That address must be in **Authorized JavaScript origins** of your Client ID in Google Cloud Console, or Google shows "Error 400: origin_mismatch".

### Launcher fix (Windows, with 1.13.2)

- The desktop shortcut now checks that the hidden diary server is showing **this** folder. A server left running from an older copy (for example, before the diary was unzipped to a new place) kept showing the old version; it is now stopped and restarted from the right folder, on the same address, so your entries stay.
- After unzipping somewhere new, run **Create Desktop Shortcut (Windows).bat** from the new folder once, so the shortcut points there.

### v1.13.2 — a second PC can never wipe the Drive copy

- **Before every automatic save** (and the 2-minute "still open here" signal) the diary looks at what the Drive file holds now. If it is a version this PC has not seen — saved by another PC, or a newer copy Google Drive delivered late — it is merged in item by item first, never written over.
- **A blank or new diary never replaces a file that has entries.** On a new PC the entries in the file are loaded instead.
- **"Save diary to a file…" first asks** whether a diary file already exists in Drive, and offers to open it. If you still pick the existing file there, the diary opens it instead of writing over it.
- **Changes made before the file was reconnected** (the "Open it" bar) are merged with the file, not dropped.
- The file now carries a readable time stamp (`stamp`), so the check is quick even when the diary has a password.
- If something was ever lost: Settings → Backup & Sync → Automatic daily snapshots (on the PC that had it), Undo right after a replace, or Google Drive's own version history (right-click the file in drive.google.com → File information → Manage versions).

### v1.13.1 — updates show at once

- The diary now always loads its newest files when opened from the desktop shortcut (it used to show the previously stored copy until a second reload). The stored copy is only used when the files can't be reached.
- Settings → General → About shows the version number, so you can check which one is running.

### v1.13 — Google Calendar: your choice, never twice
- **Only the items I choose** (Settings → Google Calendar): nothing is copied by itself; open a task, event or study session and click **Add to Google Calendar** (or a task’s ⋯ menu). Turning it on takes the automatic copies out of Google; the ones you chose stay.
- **Item by item, in any mode:** the task / event / study-session editors show **In Google Calendar ✓** or **Add to Google Calendar**; clicking takes an item out of Google (it stays in the diary) or puts it in. A task’s ⋯ menu has the same.
- **Never twice:** before adding, the diary looks in Google for the same item (its E-Diary tag) or the same title at the same time, and reuses it instead of adding another.
- **Remove duplicates from Google Calendar** (button in the same settings): removes extra copies made earlier — for example by the diary opened from different addresses or PCs before this version — keeping one of each.

### v1.15 — editing a study plan, wardrobe purchases in the planner

**Your app address:** https://batraamul.github.io/e-diary/ — install it from there on every device (Chrome/Edge → Install; Android → ⋮ → Install app; iPhone → Safari → Share → Add to Home Screen). New versions arrive by themselves: the app shows "A new version of the diary is ready" → **Reload**. No reinstall needed.

**Study → Plan ▾**
- **Change the start date…** moves the whole plan — every week and every session — by the same number of days. Ticked sessions keep their tick, minutes and notes. The window warns you if the new date falls on a different weekday (then each session moves to another weekday too). Also reachable from Plan settings (“Starts on … Change the start date…”). Undo works right after.
- **Change many sessions (move, change, delete)…** — choose *which* sessions (subject, slot, weekdays, from–to dates, with or without ticked ones; the window counts them as you choose) and *what to do*: move to another weekday in the same week, move by a number of days (negative = earlier), change the subject, change the slot (the session then uses the new slot's time), change the planned minutes, or delete them. Example: Physics, all slots, Tuesdays, from next Monday → Move to Thursday.
- **Removing a subject that has sessions:** Plan settings → the bin next to the subject now works for every subject. It asks first (and says how many sessions are already ticked); on **Save** the subject goes with its sessions and its own topics. Undo brings them back.

**Wardrobe “To buy” in the daily planner** (like groceries)
- Every item on the To-buy list is a task **Buy: <item>** on its **Buy by** day (an item without a date gets today). “Must have” items are priority A. The task shows a small person icon; clicking it opens Wardrobe → To buy.
- **Ticking the task** marks the item bought at its expected cost, adds it to My clothes and records the spending under Shopping & clothes; the message offers **Change price** for what you actually paid. Unticking undoes all of that (the clothes entry goes again unless you have worn it since).
- Marking the item bought on the Wardrobe list ticks the task. Moving the task to another day changes Buy by, and changing Buy by moves the task.
- **Deleting the task** takes the item out of the planner and Finance → Bills; it stays on the To-buy list with **Add back to planner**. Deleting the item removes its task.
- Items bought before 1.15 do not get tasks.

### v1.16 — Pooja & Vrat with the Hindu calendar, Exercise with phone data, Welfare & Help, calories in Weekly meals

Notes & Life now has four pages in the top bar: **Notes & Life · Exercise · Welfare & Help · Pooja & Vrat**.

**Pooja & Vrat**
- **Hindu calendar (Panchang), worked out on your device, no internet needed:** tithi with its end time, paksha, Hindu month (purnimanta, as used in North India, and amanta), Vikram and Shaka samvat, nakshatra, yoga, vaar, ritu, sunrise and sunset for your city (Settings → Weather), a month calendar with tithis, festivals and Ekadashis, and the festivals and vrats coming up.
- **The Daily page shows a Panchang line** under the date (switch it off in Pooja & Vrat → Settings).
- **My poojas:** pick everyday rituals (morning pooja, Surya arghya, Gayatri jaap, Hanuman Chalisa on Tue/Sat, Shiv abhishek on Mondays…) or add your own with its time and days. Each one is a repeating task in the Daily planner under the new role **Spiritual & Pooja**; switching one off stops it from today and keeps the days you ticked.
- **Vrats:** tick the ones you keep (Ekadashi, Pradosh, Purnima, Amavasya, Sankashti and Vinayaka Chaturthi, Masik Shivaratri, the weekday vrats, Navratri, Karva Chauth, Janmashtami, Maha Shivaratri…). Each falls on its day as a task, named (e.g. *Vrat: Rama Ekadashi*), with the food rules and paran in its notes. These tasks do not roll forward. Deleting one skips that day only.
- **Festivals** can be put in the planner too (on by default). Dates follow the tithi at sunrise (and at sunset, moonrise or midnight for Diwali, Karva Chauth and Janmashtami); your local almanac may differ by a day when a tithi changes close to those times.

**Exercise**
- Ready plans: *Lose weight, chest & belly fat (6 days)*, *Build muscle — Push/Pull/Legs*, *Chest focus + fat loss*, *Beginner full body*, *At home, no equipment*. Change any day or exercise. Each exercise shows sets × reps and how to do it; tick them off and **Log this workout**.
- **Which exercises for…** chest, stomach / belly fat, weight loss and muscle mass — with the honest note that fat comes off the chest and belly only with overall fat loss.
- Workout days go into the Daily planner (under Health & Fitness) at the time you choose.
- **Phone / watch data:** **Read from Google Drive** reads the newest `Cycling-backup.json` the phone app saves (steps per day, cycling and exercise sessions with distance and calories, your height, weight and step goal); or **Choose the backup file…**. You can also log workouts and steps by hand. Steps against your goal for 14 days, active minutes and calories burned. Reading from Drive asks Google once for read-only Drive access and uses the same OAuth Client ID; turn on the Google Drive API for that project.

**Welfare & Help** — whom you helped and how: date, person, kind of help, what you did, amount, status, follow-up date (a task in the planner) and, if you like, the amount in Money. Totals by kind and by person; export to Excel.

**Weekly meals (moved from Grocery) — calories, protein, fat and carbs**
- The meal planner is now on **Weekly meals**: choose a day, add foods; each meal and the day add up calories, protein, fat and carbohydrate against your targets. Every built-in food has calories, fat and carbs; your own foods ask for them (“add calories”).
- **My numbers:** weight now, weight you want, height, age, sex, activity and pace. The diary works out your calories (Mifflin-St Jeor BMR × activity, less a deficit to lose or plus a little to gain), protein, fat, carbs, saturated fat and fibre, your BMI with Asian cut-offs, the healthy weight range for your height, and how many weeks to your goal. Height, weight and step goal are filled in from the phone app’s backup.
- The week at a glance: every day’s meals with kcal, protein, fat and carbs, green when on target. Grocery’s right page now shows the list summary and notes.

**Other changes**
- **Habits → How often:** every day, alternate days, or once in 3 … 30 days, counted from “Track from” (as for medicines).
- **Medicines:** when a medicine has 5 days of stock or less, *Buy medicine: …* goes into the Daily planner (Health & Fitness) and Finance → Bills with amount 0. Ticking it marks it bought (enter the price if you like; it then goes into Money under Health); entering the new stock ends the round. **Deleting a medicine deletes everything made from it** — its ticks, tasks, bill and purchase records.
- **Exam & Interview → Study:** a switch keeps exam topics (by subject) and interview question categories in the Study planner’s topic lists. **Add to my daily & study plan…** adds the exam / interview day, key dates and a daily preparation task to the Daily planner, and all subjects and topics to the Study plan, in one click; the tasks follow when the dates change.

### v1.16.1 — Exercise: cycling, distances and analysis
- The diary shows what is in the phone app's latest **backup file** in Google Drive. If that backup is more than 2 hours old, a note says when it was saved and that steps and rides after it are missing — make a new backup in the phone app, then **Read from Google Drive**.
- New tiles: walking km today, **cycling km** and walking · running km for the last 7 days. The 7-day step average counts only days that have data.
- **Analysis:** distance per day by walking, cycling and running (14 days), week by week (steps a day, goal met, km by kind, active minutes, calories), and a list of rides, runs and walks with average and top speed.
- Calories from walking now follow the phone app (about 0.5 kcal per kg per km). Once Google has given access in a session, the page reads the phone file again by itself when opened.

### v1.16.2
- **Pooja & Vrat → Vrats → My own vrats:** add your own vrat with a **start and stop date** — kept on chosen weekdays (e.g. 16 Somvar), every day (a 40-day sankalp), on a tithi every month, or once — with its deity, food rules and paran. Each day is a task under Spiritual & Pooja; switch it off or remove it to take the coming days out.
- **Only poojas and vrats go into the Daily planner.** Festivals (Kartik Purnima, Guru Nanak Jayanti, Dev Deepawali…) stay on the Hindu calendar and the Panchang line, not in the task list; festival tasks not yet done were removed. Settings has a switch to put them back if you ever want them.
- **Exams and interviews** added with “Add to my daily & study plan…” go under **FROG: To be tamed first** with the category **Career** (made if your diary has no Career category); earlier ones were moved there too.

### v1.17 — Research papers, one “Medicines due” task, appointments in the planner
- **Study → Research papers** (in place of Notes; the study plan’s own notes are now under **Subjects → About this plan**). Make a **topic** (e.g. *SDR*, with search words *software defined radio*) and **subtopics** (e.g. *Spectrum sensing*). Keep papers under them with authors, journal, year, DOI, link, PDF, the **abstract** and **your own summary**, and a status: To read, Reading, Read, Cited in my work. **Export (CSV)** gives the whole list.
- **Search latest** looks up the topic only when you click (the diary never searches by itself): **Latest papers** (journals and conferences of every publisher, last 12 months — Crossref), **Preprints · arXiv** (Cornell University’s arXiv, via DataCite), **IEEE** (last two years), **Most cited** and **From India** (OpenAlex), and an **Overview** (Wikipedia). **Save** keeps a result, with its abstract, under the topic you are on. **Other sites** opens ScienceDaily, Science Reporter, Electronics For You, gov.in, PIB, DST, DRDO/ISRO/CSIR, Shodhganga, IITs, IISc, MIT, Cornell, Stanford, Google Scholar, IEEE Xplore, Nature, ScienceDirect, Springer, YouTube, NPTEL and more — already searched for your words.
- All these services are free. OpenAlex gives each internet connection about 100 searches a day; a free key from openalex.org (**Search settings**) gives ten times more. The other tabs need no key.
- **One “💊 Medicines due” task a day** in the Daily planner (with the dose times). Click it to open the Health page on that day’s list. It ticks itself when every dose is marked Taken or Skipped; ticking the task marks the doses still open as Taken. Switch it off on the Health page.
- **Doctor’s appointments are daily tasks** (on their date and time, under Health & Fitness) and, with the switch on, a **calendar entry with a reminder an hour before**. The **Next visit** date becomes a “Next visit due” task; click it and the appointment form opens filled in — save it to book the visit. Moving the task moves the appointment and its calendar entry; deleting the appointment removes its tasks.

### v1.17.1
- A doctor’s visit whose **Next visit** is the same day no longer makes a second “Next visit due” task (the extra one is removed). A next visit on a later date still gets its own task.
- Tasks made from other pages show their own small icon — a heart for medicines and appointments, Om for poojas and vrats — instead of the grocery cart on every one.

### v1.18 — Projects and Science bits
- **Study → Projects:** one place for each research project. Cards show every project with its status, progress, next milestone and things to buy. The chosen project has its brief, objectives, lead, team, funding and sanctioned budget, and a **work plan**: the steps in order, what is done in each, and the **tools used**. Click a step’s number to move it To do → In progress → Done; a step with a due date can go into the daily tasks.
- **Milestones:** each one can go into the **daily tasks on the deadline, some days before it (8 by default), or both**, and into your **calendar**. Ticking the deadline task marks the milestone reached, and the other way round; moving the task moves the deadline (and the calendar entry and the reminder).
- **To procure:** items with specification, quantity, unit price, vendor, mode (GeM, tender, direct…) and need-by date. Switch an item on to **select it for purchase**: it becomes a task on its need-by day and a planned purchase in **Finance → Bills**. Ticking either marks it bought, and the spending goes to Money records. Listed vs spent vs sanctioned budget is shown.
- **Tools & methods**, **Research links** (the project’s research topics and their saved papers; buttons for Research papers and Science bits with the project’s words), a dated **Log**, and a **Timeline** of steps and milestones with today marked.
- **Linked and kept in step:** tasks go under the role *Research & Projects* and count towards the goal you choose. Deleting a project, step, milestone or item takes its tasks, calendar entry, bill and Money record with it; a dropped project leaves the planner and calendar.
- **Study → Year → Science bits:** type a topic (or pick one of your research topics or projects) and press **Get latest bits**. Tabs: Top stories, ScienceDaily & science sites, World universities (MIT, Stanford, Harvard, Caltech, Oxford, Cambridge, ETH…), Newspapers · science (NYT, Guardian, BBC, Reuters, The Hindu, Indian Express…), India (gov.in, IITs, CSIR…), Tech talk (Hacker News), Space, and **Open on the site** links. Choose the last 7 days, 30 days or year. Nothing is fetched until you click; **Save** keeps a bit with your note.
- The news tabs read Google News through a free public relay (api.allorigins.win, then api.codetabs.com), because a web page cannot read Google News directly. If a relay is busy, press Try again or use Open on the site. Hacker News and Space are read directly.

### v1.18.1 — Science bits: on-topic and in the period you chose
- Several words are searched as **one phrase** (“software defined radio”), not as separate words that can match anywhere.
- Bits older than the period you chose (7 days, 30 days, a year) are dropped even when the news service sends them.
- Bits whose title does not contain all your words are moved to a folded **“less closely related”** list under the results instead of being mixed in. They can still be opened and saved.
- Changing the period looks again straight away.

### v1.18.2 — Research papers on topic; Science bits no longer stuck
- **Research papers:** several words are searched as one phrase on arXiv, Most cited and From India, and Latest papers / IEEE ask Crossref’s bibliographic search for 60 results. Every result is checked: papers with all your words in the title or abstract are listed; the others go to a folded **“less closely related”** list (those missing just one word first). Before, “software defined radio” on arXiv gave 2 papers on SDR out of 20; now 20 of 20.
- **Science bits:** the free relays are asked all at once (the first good answer wins), with a fourth relay (rss2json), instead of one after another. A tab for particular sites (ScienceDaily & science, World universities, Newspapers, India) also asks for Top stories at the same time: if the site search does not get through, it shows the bits from those sources among Top stories, with a note, instead of an error. The longest wait is now about 15 seconds instead of about 45.

### v1.18.3 — Science bits: your own news reader
- Web pages may not read Google News directly, and the free shared relays are often busy or blocked. Science bits can now use **your own news reader**: a 10-line Google Apps Script under your Google account (free, used only by you). Set it up once with **⚙** next to *Get latest bits* (or the link under a “relay did not answer” message): the steps and the script are shown there, with **Copy the script** and **Test and save**. The address is kept in the diary, so all your devices use it.
- When it is set, it is asked first (the shared relays stay as backup) and its answer — even “nothing found” — is trusted. **Stop using it** in the same window goes back to the shared relays.

### v1.18.4 — Exercise: link and remarks
- Each exercise in your plan has two optional fields: **Link** (a video or page showing how to do it) and **Remarks** (form tips, weight used, how it felt). The day’s list shows the remarks under the exercise and a ↗ button that opens the link; both also appear in the day’s workout task.
- A web address typed into *Reps / time* is moved into **Link** by itself the next time you open the exercise.

### v1.18.5 — Clickable links, exercise pictures
- **Links open with a plain click.** In any note (tasks, workout, diary pages), clicking a link shows **Open link** / **Copy link** — no Ctrl/⌘ needed. Web addresses typed as plain text in notes become links by themselves.
- The day’s **workout task** now lists each exercise with a **how-to ↗** link when the exercise has one.
- In the exercise form, an **Open** button sits next to the Link field.
- **Picture (optional)** for each exercise: choose a photo from your phone or computer (it is made small, a few tens of KB) or paste an image address. A thumbnail shows in the day’s list; click it to see it large with the link and remarks. **Remove picture** takes it off.

### v1.18.6 — Transfers into policies & investments
- **Money → Add record → Transfer:** the *To* list now has your **Policies & investments** (FDs, PPF, gold bonds, shares, mutual funds, insurance…) under the accounts, and the *From* list has them too (an FD maturing into your bank, a withdrawal). The account’s balance changes as for any transfer; the investment’s **invested amount and value** grow by the money put in (or shrink by money taken out).
- **⇄** beside each policy or investment (Assets) opens a transfer into it straight away. The table shows “+₹… moved” under its value.
- When you type a new value from a statement, it is taken as it is: transfers recorded before that are not counted again.
- *Spent* and *Received* still use accounts only; a premium or investment paid from a bank is best recorded as a Transfer to that policy or investment.

### v1.18.7 — Account balance that stays what you type
- An account’s balance now has a date: **Balance** and **Balance on (date)**. The diary shows that balance plus the records **after** that date (on the same day, those you enter after typing it), and nothing dated after today. Before, every record ever entered was added to it, so a balance typed from the passbook drifted by records already included in it.
- Open an account to see **how the balance is worked out**: the typed balance and date, money in and out since, the records dated before it that are not counted, and records dated in the future that will count on their day.
- Accounts saved before 1.18.7 show the old figure until you open and save them; “Balance on” is filled with today, which is right when the balance you typed is today’s.

### v1.19 — SIPs, money for goals, end dates, done stamp, category detail, tabs, distances
- **Pooja & Vrat:** each vrat has **Keep it until** (open the vrat), each everyday pooja has **Until**, and festivals in the planner have an end date too. Leave them empty to keep them going.
- **SIPs (Money → Accounts & policies → SIPs):** amount, day of the month, from which account, into which investment, from / until. On each date the instalment is recorded by itself as a transfer: the bank balance goes down and the investment’s value goes up. Deleting an instalment skips that month; **Stop the SIP** ends it. The next instalment shows in Overview → Coming up.
- **Money for goals:** commit all, an amount or a share (%) of an account or investment (FD, shares, mutual fund…) to a savings goal or a Financial Plan goal, with **Withdraw by** and **Move it to**. The goal shows *saved + committed*; the account / investment shows what is committed from it. A reminder — “Withdraw ₹… from … → … for goal …” — goes into the daily tasks, the calendar, or both (some days before the date, as you choose). Ticking it marks the money moved; **Record the transfer** moves it in Money.
- **Done tasks** are no longer struck through: dimmed, with the green tick and a **DONE** stamp (✓ in the calendars). Cancelled tasks stay struck through.
- **Money → Planning → Budget:** click a category to see every item spent on it that month, what added up most, and the last 12 months against the budget.
- **Tabs:** Exercise is now under **Health**; Projects, Mind Maps and Govt Jobs are under **Interview & Exams**.
- **Distances:** a day whose distance cannot come from its steps (e.g. 526 km typed for 9,904 steps) is recalculated from the steps × your stride from the phone app (0.7055 m); only that distance changes. Typing such a figure is now refused with an explanation. The phone backup on Google Drive was checked and is correct (walking = steps × 0.7055 m; rides match their GPS tracks).

### v1.19.1 — Morning / Evening exercises; goal money recorded when done
- **Exercise:** each exercise has **When: Any time · 🌅 Morning · 🌇 Evening**, shown as a MORNING / EVENING stamp on the day’s list. Remarks that only said “Morning exercise / Morning schedule” (or Evening…) were turned into this choice; other remarks are kept as they are.
- **Money for goals → Done:** marking it done (in the form, or by ticking its reminder in the daily tasks) records the move in **Money → Records** as a transfer — taken out of the source account or investment and put into “Move it to” — on the day it was marked done, for the amount at that time. The goal then shows it as *moved* (no longer *committed*). Unticking Done takes the record out again; a record you delete yourself is not made again, and one you edit is left as you edited it. “Move it to” can now also be an investment (e.g. an RD).

### v1.20 — Cancel with a reason, mood of the day, repeating goal money
- **Cancel with a reason:** choosing **Cancelled** for a task (⋯ menu) asks why — Off day, Sick, Travelling, Holiday… or your own words. For a repeating task only that day is cancelled. The reason shows on the task (✕ Sick). **Day off…** on the Daily page cancels all of that day’s open tasks with one reason. Reopening a task clears its reason.
- **Mood of the day:** a mood row on the Daily page — 😊 Happy, 🤩 Happiest day, 🤔 Thinking, 🤒 Sick, 😑 Dull, 🥳 Excited, 🏃 Busy day. Click to set (again to clear); the month’s moods show beside it.
- **Settings → General → Daily page:** edit the moods (one per line: emoji and name) and the reasons for cancelling, and switch the mood row off.
- **Money for goals — One time or repeating:** **How often**: One time, Every day, Every week, Every month (on the same date, e.g. the 1st) or Every year, from the first date until **Last time** (or the goal’s date). The goal counts all the times still to come as committed and the ones done as moved. One reminder repeats in the daily tasks and/or the calendar; ticking a time (or **Moved for …** in the form) records that move in Records, and unticking takes it out. One-time commitments work as before.

### v1.20.1 — Mood moved under Habits
- The mood is now a small **“How is your day?”** card at the top of **Habits** on the Daily page: round emoji buttons with their names, the chosen one lit up and named in the card, and this month’s moods beside it. It shows even when no habit is due (today and past days).
- **Day off** is a button on that card, and also in the day’s ☰ menu (so it works for future days too).

### v1.20.2 — Transfers count as put aside
- A **Transfer** from an account into an investment, policy or another account now counts under **Budget → Saving & investing** when its destination name or note shares words with a saving category (e.g. a SIP into *Franklin India Flexi Cap Fund* → *Franklin India Flexi Cap – Direct (SIP)*; “For goal: Vehicle_Repair” → *For goal: Vehicle_Repair*; *PPF ACCOUNT* → *SBI PPF*). It adds to **Put aside**, never to Spent.
- The record shows “put aside in …”. To choose yourself, open the transfer: **Count as saving under** — Automatic (by name), a category, or Don’t count.
- Money taken out of an investment, and transfers with no matching name, are not counted.

### v1.21 — Home stock, saved meal plans, events in Daily tasks, activity insights, Ideal Day
- **Home stock** (Notes & Life → Grocery → *List summary & notes*): keep groceries 🥫 and usables 🧴 with how much you **have**, the date you will **need** more and how much to **get**. Each row is coloured by need — finished or due (red), within 3 days (amber), this week (blue), fine (green). **To list** puts an item on the grocery list; **Pull … needed items** adds everything due within a week (or finished) in one click. Ticking it bought on the list (or through its task or bill) adds the quantity back to what you have and clears the date; unticking puts both back.
- **Weekly meals**: **Save plan…** keeps the whole week or one day under a name; **Saved plans** (right page) shows each as a card with its calories and protein — use it for the week or for a day, update it, rename, copy or delete. New **insights**: calories and protein by day against your targets, where the calories come from (protein / fat / carbs against the usual ranges), calories by meal, the top protein foods, and how varied the week is.
- **Events & Meetings**: an event can also be a **Daily task** — the switch *Also: In Daily tasks* in the event, or **Add to Daily tasks** in its dialog. The task keeps the event’s day, time and repeat; moving the task moves the event. *In Google Calendar* copies it there (when Google is set up). A Google event can be copied into the Daily tasks too.
- **Activity & watch → Insights**: choose **Day, Week, Month or Year** and step back through time. A goal ring, steps, distance, active time, calories and the best day, with ▲▼ against the period before; the day’s workouts on an hours strip; steps and distance by day or by month; a year heat map; time by activity; morning / afternoon / evening; and your most active weekday.
- **Ideal Day** (Purpose → Ideal Day): your best day hour by hour for each season — IMD’s winter, summer, monsoon and post-monsoon (change which month is which) — for a working day and a holiday. Start from a suggested day, change any block, copy one season to another. The right page shows the 24 hours as a clock, hours by kind, a balance check (sleep, exercise, long desk stretches, dinner before bed, family time, planning), the seasons compared, *now and next* for today, and **Put in Daily tasks…** for any date.
- **Mood**: a colour for each mood, a big emoji when chosen, a line about the day, and the month as a ribbon of moods (click a day to open it).


### v1.22 — Dreams, medical cards, watch list, clearer Study pages, show / hide pages
- **Dreams** (Purpose → Dreams): what you want to be, do or have — and **by what age** — with up to six **pictures**, what it looks like, why it matters and the first steps. Your birth date turns each age into a year and a countdown; a **life line** shows you now and each dream at its age. Cards are filtered by status (dreaming, working on it, achieved) and area of life. **Make it a goal** creates a goal due on that birthday, so its tasks reach your Daily page; **Achieved!** marks it with a trophy. *Overview* shows dreams by area and by decade of life.
- **Medical cards** (Health → Medical cards): any number of cards — health insurance, CGHS, Ayushman Bharat, ABHA, hospital, employer — for each family member, with the number (hidden until clicked), insurer, helpline, cover, validity and **photos of the front and back**. Cards ending within 30 days are flagged. The emergency medical card stays at the top.
- **Watch list** (Notes & Life → Watch list): web series, TV serials, films, documentaries, shows, sport, podcasts, YouTube, plays and concerts, books and games — to watch, watching, finished, dropped. **+1 ep** moves to the next episode (and season); rate with stars; a poster picture; who suggested it. A serial that airs at a fixed time can go into the **Daily tasks** on its days. The summary shows hours watched, by kind, by platform, favourites and who suggested what.
- **Study**: a **today card** at the top of the Year, Month and Week & Day pages — how the pages connect (Year → Month → Week & Day → Daily page), today's sessions with the next one to tick, and earlier sessions still open. A new **Insights** tab: study days, consistency, the length of a session, on-time ticks, **when you will finish at your recent pace** (and the hours a day to finish on time), your weekdays, the time of day you study, subjects falling behind, planned against actual time. Settings → Appearance → **Larger text on the Study pages**; clearer keyboard focus. The plan and its data are unchanged.
- **Settings → Pages & parts**: switch off any page (except the Daily page) or part of a page — Notes & Life views, Study tabs, Health tabs, the quote, habits, mood or study sessions on the Daily page, activity insights. **Nothing is deleted**; tasks and reminders from hidden pages carry on; **Show everything** brings it all back.

### v1.22.1 — Fix: the month calendar on the Daily page; friendlier Study
- **Fixed**: the small month calendar on the Daily page had fallen into one long column (1.22's medical-card styles used the same name as the calendar). The Dreams page no longer borrows the Daily page's styles either.
- **Daily page → Study plan**: each session shows the full subject name and, under it, the topic (or the book / task) — no more “—”; a session without a topic says *no topic yet — click to add one*.
- **Study → today card**: all of today's sessions with tick boxes (the next one marked), click any to change its topic, time or minutes; buttons for **Add a session**, **Log study time**, **Add to the schedule** and **Subjects, slots & times** (no longer only in the Plan menu); a short **How the Study planner works**. “Track matrix” is now **Subjects by week**.

### v1.22.2 — Fix: activity figures cut off
- Activity & watch → Insights: the ▲▼ badges showed a long sentence that ran out of the boxes. They now show only the percentage, with a short “vs last week / month / year” under it (the full comparison is in the tooltip), and every figure wraps instead of being cut off — on any screen width.

### v1.23 — Values that update themselves, Adjust the study plan, Aartis & Mantras
- **Live values** (Money → Accounts & policies → 📈 beside an investment): fill the details once and **Refresh values** keeps the value up to date — it also runs by itself when Finance opens, at most every 6 hours (switch off in ⚙).
  - **Mutual funds**: search the scheme by name and type the units you hold on a date. NAVs come from AMFI’s daily figures (api.mfapi.in, free). **Every SIP instalment — and any money moved in or out — turns into units at that day’s NAV** (the next published NAV on a holiday), so the units and the value grow by themselves. Each SIP shows its units, the average NAV and what they are worth.
  - **Shares / ETFs / gold ETFs**: symbol (NSE:RELIANCE, BOM:500325, NSE:GOLDBEES) and quantity; prices come from your own free Google Sheet price reader (Google Finance), set up once in ⚙ — exchanges do not let web pages read prices directly.
  - **Fixed and recurring deposits**: rate, how often interest is added, start and maturity — the value today and at maturity are worked out, no internet needed.
  - Bank balances stay as typed or imported from statements: banks share balances only with licensed Account Aggregators.
- **Study → Adjust the plan** (on the today card, “Catch up…” beside sessions left over, and in Plan ▾): **Catch up** (fit the missed sessions into the coming days, push the rest later, or let them go), **Days off** (move everything later, or skip those days), **Add a subject** (weekdays, slot or time, minutes, dates), **Drop or pause a subject**, **Change a subject** (minutes, time), **Lighter or heavier** (all sessions ±%). Each shows what will change before you apply it; ticked sessions are never changed; Undo right after.
- **Pooja & Vrat → Aartis & Mantras**: write aartis, mantras, chalisas, stotras and bhajans in Hindi and in English letters, with the meaning. Read them large — Hindi, English, both verse by verse (side by side on a computer, one under the other on a phone) or the meaning; A−/A+, light, sepia or dark, keep the screen on; a jaap counter (tap or Space) with malas of 108 for mantras. Seven well-known texts can be added to start (Gayatri, Mahamrityunjaya, Om Namah Shivaya, Vakratunda, Guru mantra, Shanti mantra, Om Jai Jagdish Hare).

### v1.24 — Edit the study plan, plans shown together, Roadmap, Daily picture, Letters
- **Study → Edit the plan** (today card, and Plan ▾) — one screen with three tabs:
  - **Subjects**: each subject shows its usual days, time and minutes. **Schedule** re-makes its sessions from a date to a date on the days, time and minutes you choose — the topics, books and notes already on them move to the new sessions in the same order. Move a subject’s dates by any number of days, rename it, delete it (ticked sessions stay in your progress), or add a new subject with its schedule.
  - **Sessions**: every session in a table — change the date, time, minutes, subject or topic in place; tick many and move them, give them a time or minutes, or delete them.
  - **Plans**: the plan shown and your other plans. **Show together** puts another plan (for example *Yaju_Class 9*) on the same Year, Month, Week & Day and Daily pages as yours; **Separate again** takes it back out; **Delete** removes a part or a whole plan. Every change can be undone right after.
- **Same time on the same day** — sessions that overlap are outlined and marked ⚠ wherever they are listed, with “Same time as … — give one of them another time”.
- **Adjust the plan → Close a gap**: finds empty days (like 5–19 Nov) and pulls the later sessions back.
- **Study → Roadmap**: long-term subjects with their topics (and rough hours), why they matter and a target date. **Put into the plan…** sends chosen topics into the study plan, as the topics of a subject’s next sessions or as new sessions; a topic then shows *In the plan*, turns *Done* when its session is ticked, and goes back to *To do* if that session is deleted. Duplicate subjects and topics are refused.
- **No duplicates from Exams** — subjects and topics sent from Interview & Exams to Study are checked by name; any doubles already made are merged (your own copy is kept).
- **A light picture on the Daily page** behind your notes, chosen for the day: Shiva at Kailash and the Shiv Pariwar (Ganesh, Gauri, Kartikeya), Hanuman, Shiva temples, diyas for Kartik and Diwali, Krishna for Janmashtami and Holi, Ram for Ram Navami and Dussehra, Surya, and the Armed Forces and Intelligence on Saturdays and on Army Day, Republic Day, Kargil Vijay Diwas, Independence Day, Air Force Day, Navy Day and Vijay Diwas — each with a short line in Sanskrit or Hindi. Original line drawings, very faint. Switch it off in ⚙ Settings → Appearance.
- **Passwords → Letters** (inside the password log, same master password, encrypted): a **postcard to God**, an **inland letter to the forefathers**, and **letters to family** (with “Open in my email”).
  - **Auto-send**: mark a family letter “send by itself if I do not open the diary for 15 days” (you choose the days). A small free Google Apps Script in your own Google account (“letter keeper”, set up once from Letters → Set it up) keeps those letters and sends them with your Gmail if the diary is not opened on any device for that long — it emails you a warning a few days before. Opening the diary anywhere resets the count. Only letters you mark are copied to it; letters to God and the forefathers never leave the encrypted log.

### v1.24.1 — A new Daily picture every day, your own pictures, mantra and numbers of the day
- **About 40 drawings** now: Shiva, Kedarnath, Nandi, bilva leaves, rudraksha mala, trishul and damru, Ganga, Om (Mondays and Shravan); Hanuman, Sanjeevani, Ram naam (Tuesdays); Ganesh, modak, Shubh-Labh (Wednesdays); temples, Guru, peepal, shankh-chakra, tulsi (Thursdays); Gauri, Lakshmi, Shri Yantra, Navdurga diyas (Fridays); the Armed Forces, Navy, Army, Air Force, satellites, radar and Intelligence (Saturdays); Surya, Konark wheel, sunrise, Kartikeya (Sundays); festival and Kartik drawings. Each weekday’s family changes every week, never the same drawing two days running, in three layouts.
- **The weekday’s navagraha yantra** (3 × 3 magic square — Surya 15, Chandra 18, Mangal 21, Budh 24, Guru 27, Shukra 30, Shani 33) sits faintly in a corner.
- **Mantra and numbers of the day** — a line at the foot of the Daily page: one of 29 mantras and verses for work, learning and happiness in turn (Ganesh, Lakshmi, Saraswati, Hanuman, Gita 2.47, Gayatri, Mahamrityunjaya, Sarve bhavantu sukhinah…), the graha of the weekday, the *Shubh ank* of the date and — with your birth date in Dreams — your personal day number. Tap it for the meaning, the graha’s beej mantra, the yantra and a link to the jaap counter.
- **Your own pictures** (Settings → Appearance → My pictures, or from that line): add photos of your deities, temples you visited or places that bring you luck — or an image address — choose a weekday for each or any day, and show them in turn with the drawings, only yours, or only the drawings. They are shown faint and in grey, kept small (~700 px) and synced. Festivals and Armed Forces days keep their own drawing.

### v1.24.2 — 365 different pictures a year: deities, temples, Jyotirlingas, Shakti Peeths
- **The picture of the day is now mostly real photographs and old paintings** — about 600 from Wikimedia Commons (Jyotirlingas and Shiva temples, the Shakti Peeths and Devi temples, the Divya Desams and Vishnu temples, Ashtavinayak and Ganesh temples, Hanuman, Ram and Krishna temples, Sun temples, Murugan’s abodes, Kailash and Manasarovar, the Ganga ghats, Raja Ravi Varma’s Lakshmi, Saraswati and Kali, and the Armed Forces — India Gate, the National War Memorial, INS Vikrant, Tejas, Arjun…), plus the drawings.
- **Every one of the 365 days of a year has a different picture** (the same on every device). Festivals get their deity (Diwali → Lakshmi, Shivaratri → Shiva, Navratri → the Devi…); Armed Forces days get the Forces; Shravan is Shiva’s month; otherwise the weekday: Monday Shiva, Tuesday Hanuman and the Devi, Wednesday Ganesh, Thursday Vishnu, Friday the Shakti Peeths and Lakshmi, Saturday the Armed Forces, Sunday Surya and Kartikeya. The Diwali greeting now appears only on Diwali.
- **Everywhere**: the picture of the day sits faintly behind the right-hand page of every section, a little stronger on the Daily page (switch in ⚙ Settings → Appearance).
- Tap the line at the foot of the Daily page to see the picture clearly with its place, photographer and licence; **The year’s pictures** shows all 365, month by month — tap a day to open it. Pictures seen once stay available offline (a drawing shows if one cannot load).

### v1.24.3 — 2027 (and every year), the symbols, and keeping the pictures in Google Drive
- **Every year has its own 365 pictures** — 2027, 2028 and on are made the same way as 2026, in a different order (no 2027 day repeats 2026’s picture on the same date), with that year’s festivals (Diwali 2027 → Lakshmi, Shivaratri → Shiva …). Open *Pictures of the days* (tap the mantra line, or ⚙ Appearance → The year’s pictures) and step through the years and months.
- **Symbols**: a tab shows all 38 drawn symbols with their mantra lines. *My pictures → Only the symbols* shows only these, in turn, never the same two days running, each weekday keeping its deity.
- **Keep in Google Drive**: save a year’s photographs (about 50 MB) into “E-Diary pictures / <year>” in your own Drive (same Google sign-in as Drive sync; each file keeps its credit). With *Use my Drive copies* on, the page takes each day’s picture from your Drive, so the diary does not depend on Wikimedia. This device keeps only the latest ~150 pictures; *Free the picture space* clears them.

### v1.24.4 — Choose the picture for any date
- **Your choice wins**: tap the mantra line on the Daily page → *Choose the picture*, or in *Pictures of the days* switch to “✎ Tap a day to choose its picture”. Search (Kedarnath, Kamakhya, Om…) or filter by deity — Shiva, Devi & Shakti Peeths, Ganesh, Hanuman, Vishnu, Krishna, Ram, Surya, Armed Forces, the symbols or your own pictures — from about 640.
- For **only that date** or **every year on that date** (a birthday, an anniversary, your kuldevi’s day). Festivals can be changed too (their greeting stays). Chosen days show ★ in the year view; *Back to the diary’s choice* undoes it. Choices sync to your other devices.

### v1.24.5 — Opens faster, especially on phones
- After the first visit the diary’s files now come straight from the phone’s own copy instead of being downloaded again on every open (a new version is fetched in the background; it shows on the next open, or press *Reload* when offered).
- The picture of the day no longer delays the page: the year’s 365-day plan is worked out once in the background and kept on the device, so the page appears first and the picture a moment later (and at once from then on).

### v1.24.6 — The diary always opens (and can repair itself)
- If one page cannot be drawn, the diary still opens and that page says what went wrong, with a button to the Daily page.
- If the diary has not opened after 15 seconds, a box offers **Repair and open**: it removes only the stored copy of the app (never your entries) and fetches a fresh one. The same repair runs from the address **…/e-diary/index.html?repair**.

### v1.25 — Daily Manifestation Journal (Purpose → Manifest)

**RBI Floating Rate Savings Bonds 2020 (Taxable) (within 1.25):** investment type *RBI Floating Rate Bond*; 📈 Live value → *PPF · EPF · … · Post office* → scheme *RBI Floating Rate Savings Bond 2020* (8.05% for Jul–Dec 2026 = NSC rate + 0.35%, reset every 1 Jan and 1 Jul). Interest is paid to your bank every 6 months, so the value stays the amount invested; the note shows the half-yearly interest. Change the rate when RBI announces it.

**Aartis & Mantras — “अर्थ सहित” (within 1.25):** when a text's *Meaning* is written verse by verse (a blank line between verses, in the same order as the Hindi), the reader shows an extra **अर्थ सहित** button: each verse, its English transliteration and its meaning together. The Sunderkand Path uses this.

**1.25.1 — Study → Insights → When you will finish:** marks that fall close together on the timeline (Start, Today, Plan ends, At this pace) now share one label block, so the labels no longer overlap; a far-off finish shows its year, and a very slow pace reads in minutes a day. *Version numbers from here on:* small fixes go 1.25.1, 1.25.2 …; a major change starts 1.26.0 (then 1.26.1 …).

**1.25.2 — Study → Year → Topics as a tree:** under each subject, topics can go as deep as you like — Topic → Subtopic → Sub-subtopic … (＋ on any line adds one level below it). Every line has ✎ to rename and ✕ to delete. Renaming also renames the week's topic, the sessions and the books / lectures / papers filed under it; deleting removes everything under it too (you are asked first if sessions or weeks use it, and Undo brings it back). Exam and interview topics are changed in Exam preparation / Interview Prep. When filing a book, the Subtopic list now offers every level under the topic.

**1.25.3 — a study session for an exam or an interview:** *New study session* and *Add to the schedule* have a **For** list: regular study, each exam (today or later) or Interview preparation. Choosing one puts the session under that exam's subject (the subject named like the exam if you have it; otherwise one is added), adds the exam's syllabus topics / your interview question categories to that subject, and fills Topics so you pick one (＋ Another topic for more). The choice is kept with the session.

**1.25.4 — Purpose → Ideal Day:** blocks whose times overlap (or that are too short to fit their name, like a 3-minute wake-up) are placed side by side in columns instead of hiding behind the next block. Hover or tap a narrow block for its full name and times.

**1.25.5 — Ideal Day: print / save as PDF:** ⋯ → *Print / save as PDF…* → *This day only* or *Every season, working days and holidays*. Each day plan prints on its own A4 page: a 24-hour colour strip, the time-table (time, activity, kind, length, notes) and the hours by kind. In the print window choose *Save as PDF* to keep a PDF.

**1.26.0 — Finance → Insurance & Subscriptions (new page):** everything that renews — health / life / vehicle / home / travel insurance, OTT, music, cloud, news, mobile & internet, gym and club memberships, domains, licences, AMCs — with its price, how often it renews and the next due date.
- **Reminder:** a task “🔁 Renew … — ₹… · due …” goes into the Daily planner the number of days before that you choose (15 by default). Tick it when paid.
- **Payment in Money:** on the due date (if *Record the payment automatically* is on), or when you tick the reminder or press **Paid**, a spending record goes into Money (category and account as you set) — never twice — and the next renewal date is set by the cycle. Renewals also appear in Money → Overview → *Coming up*.
- **Calendar:** optional all-day entry on the due date in the diary calendar, or in the diary and Google Calendar (copied by your Google Calendar link; if that is not set up, Google Calendar opens with the entry filled in).
- **At a glance:** what it all costs a year and a month, what is due in 30 days, a 12-month *deadline runway* (dots sized by amount, coloured overdue / this week / this month / later), a countdown list, cost by kind and insurance cover. Each item has a countdown ring.
- Insurance policies already in Money → Accounts & policies can be brought in with one button.

**1.26.1 — safer sync:** a device still running an older version of the app (before reloading) could leave out a page it did not know yet — that is how Insurance & Subscriptions went missing on the Mac and the phone. Now a page or an item that one device simply does not have is kept; only a real deletion (which always leaves a deletion marker) removes it on the other devices. *Insurance & Subscriptions → Bring back from a file…* adds the items from a backup or device copy that are missing here and changes nothing else. After an update, reload the diary on every device (the “A new version is ready → Reload” message).

**1.26.2 — usage allowance (Insurance & Subscriptions):** in an item's form, *Usage allowance* → *Track how much of it I use each day*: an amount (100 % by default, or hours, GB, messages…) spread evenly over a period that resets every day, week, month or few days, from a day you choose (e.g. when Claude's weekly limit resets). Each day's share = amount ÷ days (100 % over 7 days ≈ 14.3 % a day). **Use** logs what you used on a day — or the meter reading (total used so far this period) — and what is not used carries over: available today = share × days so far − used before today (nothing used on day 1 → 28.6 % on day 2; 5 % used → 23.6 %). The card shows today's amount left and the period left with a small bar per day; *Daily usage* on the right page shows each day's available vs used, and whether it will last at this pace.

**1.26.3 — log the reading, not the day's use:** **Use** / **Log use** now asks only for the usage as the service shows it — the total used so far this period. The diary works out each day's use from the last reading: 10 on day 1, 20 on day 2 → 10 used on day 2. Entering a new reading the same day replaces it; a missed day can be filled in by changing *Reading taken on*; a reading lower than the last one counts as 0 used. Days logged before this change are kept.

**1.26.4 — Cards & Certificates, folding groups, Google Calendar only when you choose:**
- **Passwords → Cards & Certificates (new page).** *Cards* (left): Aadhaar, PAN, passport, driving licence, voter ID, ration / family card, health cards, office and student IDs, bank cards, vehicle RC… for you and each family member, grouped by person. The number is hidden until you press the eye or copy it; a *Valid till* date shows “Valid N more days” / “Expired”. *Certificates & achievements* (right): degrees and marksheets, courses, awards, publications, sports, service and civil certificates, grouped name-wise, newest first. Each entry has details and up to two pictures (made smaller before saving). Everything is inside the encrypted password log — same master password, locks with it.
- **Folding groups.** Logins are grouped by their *Group* (with “★ Kept at the top” first) and websites by category; cards and certificates by person. Click a group's heading to fold or open it; *Fold all · Open all* at the top. Folded groups are remembered on that device; searching opens every group.
- **Google Calendar.** Saving or timing a task, event or study session no longer copies it to Google Calendar by itself. *Only the items I choose* is now switched on (and “send as soon as I drop it on a time” off): use **Add to Google Calendar** in the task, event or study session. Items already in Google Calendar stay there and keep in step. Both switches can be changed back in Settings → Google Calendar.
- *Version numbers:* the diary stays in the 1.26 series from here on — 1.26.5, 1.26.6 …

**1.26.5 — originals in Google Drive (Cards & Certificates):**
- Every card and certificate has **Link to the original** (Google Drive, DigiLocker or the issuer's site). The row then has **Open** and, for a Google Drive or Docs file, **Download**. A link adds nothing to the diary's size.
- **Upload the original to Google Drive…** (in the form, when Google Drive sync is set up) puts a PDF or picture into *E-Diary cards & certificates / <name>* in your Google Drive and fills in the link. It uploads in the background — keep typing — and only the link is saved in the diary. The file is private to your Google account like anything you put in Drive yourself (it is not encrypted by the diary).
- Pictures are now small previews (at most 800 px, about 30–100 KB) for a quick look. When pictures add more than 2 MB to the diary, the Cards page says so and suggests links instead, so syncing stays quick.

**1.26.6 — an emoji for any task (optional):** the task editor has an emoji button left of the title (🙂+). It opens about 585 emojis in 16 groups — Travel & places, Transport (bus, train, metro, flight, auto, taxi…), Celebrations (birthday, anniversary, wedding, Diwali…), Work & office, Study, Health & fitness, Food, Family, Home & chores, Money & shopping, Faith & spiritual, Nature & weather, Sport & hobbies, Tech, Time & reminders, Symbols — with a search box (“train”, “birthday”, “exam”, “temple”…), your recent ones first, and a box to type or paste any other emoji. **No emoji** removes it; new tasks have none unless you choose one. It works for every task in the diary (tasks made by Study, Money, Health, Pooja… too) and can also be set from a task's ⋯ menu. The emoji shows before the title in the Daily list and timeline, the week and month calendars, Weekly / Monthly / Yearly tasks, the Eisenhower matrix, Google Calendar, .ics files and shared text. The title itself is not changed.

**1.26.7 — many more emojis, a nicer picker:** the emoji list now has about 1,200 different emojis in 38 groups. New groups: People & gestures, Road vehicles (car, bus, scooter, auto, tractor, EV…), Rail, air & sea, Meetings & communication, Research, papers & journals (IEEE, Springer, Elsevier, Nature, Scopus, submission, revision, accepted, conference, thesis…), Patents & innovation, AI & computing, Edge AI & electronics, Networking & internet, Cyber security, Space & satellites, Drones & aviation, Defence & weapons (missile, radar, navy, air force…), Science & lab, Weather & meteorology (radiosonde, Doppler radar, cyclone, fog, IMD colour alerts…), Engineering & tools, Government & admin (file, noting, GeM, tender, sanction…), Clothing & style, Energy & environment, Buildings & infrastructure, more animals and flags. The picker shows the current emoji at the top, a rounded search box (every word you type must match; an emoji appears once), a row of group icons that lights up as you scroll, a name preview when you point at an emoji, and the box to paste your own. **No emoji** is still there and stays the default.

**1.26.8 — emoji list tidied and enlarged:** the *Weather & meteorology* group is gone. Seven new groups take the list to about 1,360 different emojis in 44 groups: Content & social media (YouTube, reel, podcast, hashtag, sponsorship…), Kitchen & household items, Kids & baby, Zodiac & astrology (the 12 rashis, the grahas, muhurat, nazar), Arrows & shapes, Office objects & stationery, and More flags (about 100 more countries). The emojis in the picker are bigger and sharper (27 px in 44 px cells on a computer) and the picker is a little wider.

**1.26.9 — exam topics in the right subject, deleting them, a topic tree in the session list, check for a new version:**
- **Fixed — Science and Cyber topics under Mathematics.** In Exam preparation the *Subject* box kept the last subject you typed, even after switching to another exam, so the Orange Science and Orange Cyber Olympiad syllabus was saved under “National Mathematics Olympiad” and showed in that subject's topic list in Study. The box now belongs to each exam (empty means the exam itself), and topics already filed under another exam's name were moved back to their own exam once (Science 12, Cyber 12). Each exam's topics now go to its own study subject — the one named like the exam (or holding its name, e.g. *National Mathematics Olympiad* for *… Level 1*, *UAV and airborne systems* for *UAV*).
- **Topic with subtopics.** A syllabus subject of an exam that is not a study subject of its own (e.g. *Electronics*, *Aptitude*) becomes a topic of the exam's subject, with its topics as subtopics. (Before, each such subject was added as a separate study subject.)
- **The Topics list when you add or edit a session** (and *Add to the schedule*) shows the subject's topics as a tree — subtopics indented under their topic with ↳ — and then every exam (📝 name · date, with its topics) and 🎤 Interview preparation (its question categories; by interview when there are several), so whatever is in Exam preparation and Interview Prep can be picked in any session.
- **Deleting in Study → Year → Topics:** exam and interview topics now have ✕ (they leave the Study lists and are not brought back; they stay in Exam preparation / Interview Prep). Each subject has **Delete all topics** (every topic and subtopic at once, e.g. the whole *National Mathematics Olympiad* list; sessions stay, without their topic) and **Delete subject…**. Each exam under *From your exams and interviews* has **Take its topics out of Study** / **Put its topics back in Study**, and **Bring them back** restores deleted exam / interview topics. Undo works for all.
- **Settings → General → App version:** shows the version, **Check for a new version** (reads it from the diary's website) and **Load the new version now** (or *Load a fresh copy anyway*). Your entries are not touched. The automatic “A new version of the diary is ready → Reload” message stays as it was.

**1.26.10 — the subject inside an exam, fixed for good:** 1.26.9 moved a mis-filed syllabus back only when the exam whose name it carried was still in the list. When that exam had already been deleted (e.g. the Orange Science Olympiad topics still under “National Mathematics Olympiad” after the Maths exam was removed), nothing changed. Now a syllabus subject that is itself the name of an exam (“… Olympiad”, “… Exam”, “… Examination”…) and not this exam's name is put under this exam's name, once. Ordinary subjects (Physics, Electronics…) are left as they are. And every subject heading in **Exam preparation → Syllabus** has **✎ Rename** (type another subject's name to move its topics there; the Study planner follows) and **🗑 Delete** (the subject with its topics). Undo works for both.

**1.26.11 — fixed: the task editor's tabs overlapping.** Since 1.26.7 the *Notes · Subtasks · Checklist · Sharing* tabs were squeezed on top of each other, because the emoji picker's group icons used the same style name. The picker's icons now have their own name; both look as intended.

**1.26.12 — the jaap count stays:** in *Pooja & Vrat → Aartis & Mantras*, a mantra's counter now keeps its count — across days, after closing the diary and on your other devices — until you press **Reset count** (Undo works right after). The line under the counter shows the malas, the total counted and today's count; each day's count is still kept. A count made before this version carries on from the last day it was counted.

**1.26.13 — verse by verse in Aartis & Mantras:** **Both** now shows each verse as one card: the Hindi, then the same verse in English letters, then its meaning — one verse after another, on the phone and the computer. It works however the three were typed (with or without blank lines, numbered १. / 1., *Meaning:* lines); a closing section such as *The Deeper Message* comes last under *More*. **अर्थ सहित** shows each Hindi verse with its meaning. If a text's parts cannot be matched verse by verse, Both shows the whole Hindi, then the English, then the meaning, one after the other. **हिन्दी**, **English** and **Meaning** are unchanged.

**1.26.14 — expenses from the Expense Voice phone app:** the JSON file the phone app saves can now be added to **Finance → Money**. Press **🎙 Voice → Upload the file…** (or ⋯ → *Import records* and choose the .json): a list shows every expense with its date, amount and category — the app's own category is used, and you can change any category or account, or untick an entry — then **Add**. The diary can also pick the files up by itself: **🎙 Voice → Choose the folder…** (Chrome or Edge on a computer — for example a folder of Google Drive for desktop where the phone saves), or **Read the voice app's files from a Google Drive folder** (folder name, default *Expense Voice*; read-only Drive access with your Client ID, *Check now* once per session). New files are looked at when the diary opens and every 10 minutes; new expenses are added with **Undo**, or tick *Show me the list before adding*. Nothing else changes: only new records are added; one already in the diary (same id, or same date, amount and description) is not added again, one you deleted is not brought back, and a whole-diary backup is refused here. The app's .csv still works with *Import records* as before.

**1.26.15 — family birthdays, a decorated diary on the day:** **Settings → Birthdays** keeps your family's birthdays — name, relation, date of birth (tick *Year not known* to leave the year out), a **look** for their day (🎈 Balloons & bunting, 🌼 Flowers & marigold, 🪔 Diyas & rangoli, 🎂 Cake & candles, ✨ Stars & sparkle), a **colour** and an optional message. On the day the diary is decorated as you choose there: a **banner** with the name, the age they turn and your message (with *🎉 Celebrate* and *Send wishes* on WhatsApp), a **garland** across the top of the pages, **decorations at the sides**, **confetti** when the page opens (once a day), and **gentle movement** (floating balloons, flickering candles) — on the **Daily page** only (the Daily page of any date that is a birthday shows it too), or on **every page** that day. Each switch can be turned off, and **Preview** shows a person's decorations at once. *Add my own birthday* takes your date from Dreams. Birthdays sync to your other devices; nothing else in the diary changes.

**1.26.16 — special days: festivals and events too, many more looks:** *Settings → Birthdays* is now **Settings → Special days**. Besides birthdays it keeps **anniversaries, festivals, religious days / pujas, national days and any other event**. *Date is* can be: **same date every year** (birthday, anniversary, Christmas, Republic Day…), **only once** (a date you type — e.g. Eid, which follows the moon), **a Hindu festival from the Panchang** (Diwali, Holi, Navratri, Dussehra, Karva Chauth, Janmashtami, Shivaratri, Guru Nanak Jayanti, Lohri, Baisakhi… — the diary finds the date every year), **a Hindu tithi every year** (month, paksha, tithi — e.g. Guru Gobind Singh Jayanti, Mahavir Jayanti, your family puja) or **Easter-based** (Good Friday, Easter). **Festivals — add with one click**: ready sets for Hindu festivals, Sikh Gurpurabs, Christian, Islamic (you type the date), Jain & Buddhist and National days — one at a time or *Add all of these*. **26 looks**: Balloons, Cake, Flowers, Stars, Hearts & roses, Diyas, Diwali lights, Holi colours, Navratri, Dussehra, Janmashtami, Ganesh Chaturthi, Shivaratri, Ram Navami / Hanuman Jayanti, Rakhi / Bhai Dooj, Karva Chauth / Teej, Chhath / Sankranti, Lohri / Baisakhi, Gurpurab, Christmas (lights and snow), Easter, Eid (moon and lanterns), Buddha / Mahavir (lotus), New Year fireworks, National tricolour, and Celebration — each with its own garland (bunting, marigold, lights, stars, hearts, leaves, tricolour), side decorations and falling confetti, snow, petals, colours or stars. Each day can have its own **banner heading** (e.g. *शुभ दीपावली*, *Merry Christmas!*). A birthday shows the age, an anniversary the years; a Panchang day shows its month and tithi. Your birthdays from 1.26.15 stay as they are.

**1.26.17 — each festival celebrates in its own way; sun and moon times:**
- **🎉 Celebrate** now drops what fits the day: **firecrackers bursting** on Diwali and Dussehra, **bel patra** on Shivaratri, **Holi colours** (gulal clouds and splashes), **rain with lightning** on Janmashtami, **sacred leaves with “राम”** on Ram Navami and Hanuman Jayanti, **Mata's flowers, leaves with ॐ / 卐 / श्री and a lit diya** in Navratri, hibiscus, durva and ॐ for Ganesh Chaturthi, **heavy snowfall** at New Year, snow at Christmas, kites at Lohri / Sankranti, rose petals for anniversaries, lotus petals, floating lit diyas, stars, balloons and more. In **Settings → Special days** each day has *What falls when you celebrate* — keep the look's own or choose any of 21.
- **Navratri**: all nine days are decorated, and each day shows its form of the Devi with her symbol — Day 1 Maa Shailaputri ⛰️, 2 Brahmacharini 📿, 3 Chandraghanta 🔔, 4 Kushmanda ☀️, 5 Skandamata 🪷, 6 Katyayani ⚔️, 7 Kalaratri 🌑, 8 Mahagauri 🕊️, 9 Siddhidatri 🌺 — on the banner, at the side of the page with a lit diya, and under the big diya when you celebrate.
- **🔁 Keep celebrating** beside *Celebrate* (and a switch in Settings): it celebrates again and again while the decorated page is open; **⏸ Stop celebrating** ends it.
- **Fixed**: on the right-hand page the ॐ, ੴ and other letters and emoji were drawn mirrored (back to front). Now only drawings are mirrored there; every letter, symbol and the flag read correctly.
- **Basant Panchami** (within 1.26.17): a new look *🪁 Basant Panchami — Maa Saraswati, kites & books* (yellow marigold garland, kites, books and lotus at the sides) and the ready-made festival *Basant Panchami (Saraswati Puja)* in *Festivals → Hindu festivals* (date from the Panchang; banner *ॐ ऐं सरस्वत्यै नमः*). **Celebrate** sends **many kites flying** up across the page while yellow and white flowers (marigold, lotus, jasmine — offered to Maa Saraswati) and **books** fall. *What falls* also offers *Basant* and *Flying kites* (now real kites) for any day, e.g. Makar Sankranti.
- **Sun and moon**: the weather card on the Daily page shows **sunrise and sunset**, **moonrise and moonset** with the direction the moon rises and sets (e.g. *113° ESE*), how much of the moon is lit and — today — its height and direction now. *Pooja & Vrat → Panchang* shows the same moonrise, moonset and moon rows under sunrise and sunset. For the city in Settings → Weather, worked out on the device.

**1.26.17.1 — Shivaratri:** *Celebrate* now drops only what is dear to Mahadev — **bel patra and bhasma (vibhuti)**, soft grey ash drifting down with the leaves; trishul, ॐ and the moon no longer fall (they stay in the side decoration). *Version numbers from here on: 1.26.17.1, 1.26.17.2, 1.26.17.3 …*

**1.26.17.2 — Navratri day 1, no ॐ falling, more falls and more Hindu days:** when Pratipada begins and ends between two sunrises (as on 30 Sep 2027), the Panchang now keeps **Navratri day 1 / Ghatasthapana** on that day, and a Navratri special day starts there with Maa Shailaputri. **ॐ never falls** in any look (it stays only as side decoration; the old “Om and swastik” choice now drops a kalash, mango leaves with शुभ-लाभ and akshat). **25 more things to fall** — Shraddh (kusha, til, tulsi, water), tulsi, peacock feathers, modak, Lakshmi's gold coins, akshat, sindoor, moonlight, sun and arghya, Lohri bonfire, harvest, Ganga diyas, sky lanterns, sweets, rakhis, pookalam, rangoli, gold, gifts, butterflies, bubbles, autumn leaves, doves, music — and new looks (Shraddh, Lakshmi, Tulsi, Ganga, Purnima, Karva Chauth, Harvest, Onam, Puja). The Panchang now shows **each day of Pitru Paksha with its Shraddh tithi** (Purnima to Sarva Pitru Amavasya, by the afternoon tithi), **Onam**, and more days — Cheti Chand, Gangaur, Mahavir Jayanti, Parshuram Jayanti, Ganga Saptami, Sita Navami, Narasimha Jayanti, Mahesh Navami, Balarama Jayanti, Rishi Panchami, Radha Ashtami, Durga Saptami, Valmiki Jayanti, Gopashtami, Amla Navami, Vaikuntha Chaturdashi, Kalabhairav Jayanti, Vivah Panchami, Ratha Saptami, Bhishma Ashtami, Guru Ravidas Jayanti, Rang Panchami, Sheetala Ashtami, Vishwakarma Puja, Vishu and Bihu. Settings → Special days has a new group **Hindu vrats, jayantis & Shraddh** (Pitru Paksha decorates all 16 days).

**1.26.17.3 — Study plans never mix; deleting and planning again made easy:** only the **active** plan is on the Year, Month, Week & Day and Daily pages. Every session now belongs to its own plan, so when a sync brings back another plan's sessions they go back to that plan (no more “Subject (restored)”); sessions whose plan is no longer kept go to a separate plan, *Sessions put aside*, to look through, make active or delete. When you keep several plans, the Exam / Interview link no longer drops its subjects into a new plan (an exam's *Add to my plans…* still does). **Edit the plan** is now the **Plan studio**: a card for each subject with a progress ring, its days, what's next, missed sessions and a five-week strip; **🔁 Plan again** (quick picks: Mon–Fri, every day, Mon·Wed·Fri…, 15 min – 2 h, 2–12 weeks or to the plan's end, with a live preview), **🧹 Clear upcoming** and **🗑 Delete** in one click (Undo brings it back); deleted subjects stay listed to plan again in one click. The Plans tab shows each plan as a card (progress, timeline with today, subjects) with **▶ Make active**, **Delete**, and **Plan again from a date** — all open sessions, overdue ones too, move so the plan starts again on that day.

**1.26.17.4 — Study plans revamped (one plan shown, never merged):** every plan is kept whole — its subjects, topics, books, weeks, sessions and ticks — and only the **active** plan is on the study pages. A **Plans bar** at the top of the Year, Month and Week & Day pages shows all your plans with their progress; one click makes another plan active (it comes back exactly as you left it) and *Manage* opens the Plan studio. Syncing now works **plan by plan**, so one device can no longer push its plan's sessions into another device's plan, and the plan you chose last on any device is the one shown everywhere. **“Show together” is gone.** Diaries mixed up by earlier versions are **repaired automatically** on each device: plans shown together are separated again, sessions go back to their own plan (with every tick kept), copies of the same session become one, and “Subject (restored)”, “Older subject…” and “Sessions put aside” disappear. **Plan studio → 📋 Copy**: tick subjects of another plan and copy them — with their topics, books and lectures (and, if you like, loose books and papers) — into the active plan, then give them days with 🔁 Plan again; the other plan is not changed.

**1.26.17.5 — Old lectures no longer in a new plan:** a device that had shown two plans together could still hold the older plan's sessions (and copies of them) inside the newer plan, with nothing left to tell them apart. At the next sync with a device that has the older plan, they now go back to it: the original of each session returns to its plan (even if the other device had deleted it while the plans were shown together — it had been moved, not deleted), its copy leaves the newer plan (also a copy whose topic was changed there: same day, start time, minutes and subject), ticks and later edits are kept, and the older plan's subjects left empty in the newer plan are removed (never subjects you copied on purpose). The newer plan's weeks shrink back to its own dates.

**1.26.17.6 — Leaves & holidays:** a new Settings section. **Government holidays (DoPT, Delhi/New Delhi)** for 2026 and 2027 load with one click — the 17 gazetted holidays (Annexure-I) — and the restricted holidays (Annexure-II) can be availed with a tick (two a year). **Add a leave** in a few taps: Gazetted / Restricted / other holiday, Casual Leave (also half a day), Special CL, Earned Leave, Half Pay Leave, Commuted Leave, Comp off taken and Comp off earned, Study Leave, Child Care Leave, Paternity/Maternity, EOL, On duty / tour, other — from a date to a date, with a reason. **Your record for the year counts itself** from the days marked, as on today (days after today are planned): gazetted holidays on working days (Saturdays and Sundays apart), RH x of 2, CL x of 8 and what is left, EL / HPL / Comp off balances (opening balance you set + credits of 15 + 15 EL and 10 + 10 HPL on 1 Jan and 1 Jul − taken); CL, Special CL, RH and Comp off count working days only. **On the calendars** (each can be switched off): a circle round the date in the colour of the leave or holiday — the mini calendars on the daily page and planner, the Month grid (with a short label), the Week & Day column heads, the study Month calendar and the big date on the daily page, where the day's leave or holiday is also shown under the date. Sources: DoPT O.M. F.No.12/2/2023-JCA dated 03.07.2025 and 16.07.2026.

**1.26.17.7 — Tours and travel; no circle on the big date:** the daily page's big date has no circle any more (the day's leave, holiday or tour is shown under it; the mini calendars and other calendars keep their circles). Settings → Leaves & holidays adds **Official tour**, **Training / workshop / conference**, **Personal travel / trip** and **LTC journey** — each with its place and purpose, every calendar day counted, not counted as leave — shown in their own colours on the calendars and as “Official tour → Pune (IITM)” under the date; the record for the year gets a **Tours & travel** card (days away, by kind). “On duty” stays for duty outside office.

**1.26.17.8 — Change any holiday or leave; add missing holidays:** in Settings → Leaves & holidays every entry in the year's list has ✏️ — it opens in the form (date, to-date, type, name or place, note, half day) and **Save changes** keeps it as the same entry (Cancel leaves it as it was; Undo works). A DoPT holiday moved by you — e.g. an Id holiday that follows the moon — stays where you put it: loading the DoPT list again does not bring back the old date. Two new buttons, **Add a gazetted holiday that is missing** and **Add a restricted holiday that is missing**, open the form ready for the holiday's name (also for years whose DoPT list is not built in). The record and all the calendars follow every change at once.

**1.26.17.9 — Holidays for every year, not just 2026–2027:** Settings → Leaves & holidays opens any year (‹ ›). For a year whose DoPT list is not out yet the diary **computes it** — fixed dates, the Hindu/Sikh/Jain festivals from its own Panchang as DoPT dates them (Holi the day after Holika Dahan, Janmashtami by Ashtami at sunrise, Govardhan the day after Diwali …), Good Friday and Easter, and the Islamic holidays from the first evening the new crescent can be seen in Delhi — **marked provisional**. Checked against DoPT's own lists: 99 of the 100 holidays of 2026–2027 fall on the same day. When the O.M. comes out: **Paste the official list…** (copy the table from the PDF or a web page; the diary reads the dates and names, you check them, they go in), or the diary **picks it up from its website** (`data/holidays-<year>.json`, see data/README.md). Either way the provisional ones are confirmed or replaced in one step; holidays you changed yourself are kept as you made them. Restricted holidays that fall on a weekend are marked “not counted”.

**1.26.17.10 — Copy single topics, books, lectures or papers between plans:** Plan studio → 📋 Copy now lists every subject of the other plan as a card: tick it to copy the whole subject, or press **▾ Choose items** to tick only what you want — its **topics** (nested as in the plan; a topic takes the ones under it along; *Find…* narrows a long list and *All* ticks only what is shown), its **books**, its **lectures**, its **papers, patents & reading** — each list with All / None. Each subject has **Copy into**: a new subject, or any subject already in the active plan — the same name is chosen by itself, and a clearly similar one is suggested (e.g. *Linux Basics → Linux: KR Network Cloud Course*, marked “similar name”). Books, lectures and reading not tied to a subject (also those of subjects the plan no longer has, which could not be copied before) have their own card. A line at the bottom says exactly what will be copied; ticking never redraws the lists. Items already in the active plan are not copied twice; the other plan is never changed and no sessions are copied; Undo takes a copy back.

**1.26.17.11 — Rename any study plan:** the active plan or any plan kept aside. In Plan studio → Plans press ✏️ next to a plan's name (or double-click the name), type, Enter or Save — Esc or Cancel leaves it as it was (and does not close the Plan studio). Also from Plan ▾ → **Rename this plan…** and from **My study plans** (✏️ on each row). Only the name changes — subjects, sessions and ticks stay; Undo takes a rename back; the new name shows at once on the study pages, the plans bar, Plan studio and Copy, and wins at the next sync over an older copy on another device.

**1.26.17.12 — Add anything by its link (Research papers, Science bits):** under the search box there is now a second box: paste any link — a paper, article, video, PDF, web page, code — or a DOI / arXiv number, and press **Add by link**. The diary reads the title, authors, journal or site, date and abstract, fills in the form, and you check it and press Save. In Research papers it goes under the topic you are on (**My papers & links**); in Science bits it goes to **Saved bits** with your topic and note. A link typed in the search box itself is added the same way, and a link you already have opens the saved one. If a site does not let itself be read, the form still opens with the link — type the title. **Delete:** 🗑 on every paper, link and saved bit, and on saved search results, with Undo. ✎ on a saved bit now opens its note and all its details. **Get details from the link** in the form also fills the empty fields of an item you already have. Links only you can open (Google Drive, mail, OneDrive, an office network) are not sent to any lookup service.

**1.26.17.13 — Celebrations that look real:** the show on a special day was made again from the start. **Diwali** is now a night: the page goes dark, a row of diyas is lit, **anars** roar up as fountains of sparks, **phuljharis** are waved at both sides, **chakris** spin on the ground, rockets climb and burst (peony, willow, palm, ring, crackle, glitter that twinkles in the sky) with a finale — and each of them **lights up the page**. Every other look has its own real scene: Holi (gulal thrown in clouds, pichkari splashes), Dussehra (flaming arrows), Shivaratri (bel patra and bhasma under the crescent), Janmashtami (rain and lightning), Lohri (bonfire; rewri, peanuts and popcorn thrown in), Chhath (sunrise over the river), Ganga and Dev Deepawali (floating lamps and their reflections), Karva Chauth and Purnima (the moon), Christmas (tree, snowman, snow that settles), New Year, Eid (crescent and hanging lanterns), national days (jets with tricolour smoke, doves), Onam and Rangoli (laid before your eyes), Raksha Bandhan, Dhanteras (gold coins), birthdays (balloons, streamers, a lit cake), Pitru Paksha (quiet river, one diya) and the rest. The garland, the side decorations and the sign on the banner are 3D-rendered pictures instead of emoji. **A tap, a key or scrolling ends the show;** *Keep celebrating* steps aside while you work and returns after 15 quiet seconds. Works offline; a slow computer draws less by itself. New choices under “What falls when you celebrate”: Diwali night, Dussehra, Eid night.

**1.26.17.14 — National days and the Forces:** on **Republic Day, Independence Day and Gandhi Jayanti** fighters fly over in arrowhead formation trailing saffron, white and green smoke, a second formation comes from the other side, and three aircraft rise and break away as a trident — together with the confetti, doves and petals of before. Three new looks: **✈️ Air Force Day** (nine-ship arrowhead, a heavy transport with escorts and flares, helicopters carrying the flag, attack helicopters, a rolling vertical climb, the trident), **⚓ Navy Day** (an aircraft carrier launching fighters off its ski-jump, destroyers and frigates dressed with flags, a submarine surfacing, a missile leaving a destroyer, gun salute, naval helicopters, flypast) and **🎖️ Army Day** (tanks, a howitzer battery whose shells open in saffron, white and green, a missile carrier that raises and launches its missile, a rocket salvo, helicopters with the flag). Army Day, Air Force Day and Navy Day already in your list take their new look by themselves; they can also be added with one click under Festivals → National days, and changed as you like.

**1.26.17.15 — Go on writing while it plays:** the celebration no longer ends when you type, tap or scroll. As soon as you start, the night lifts and the show turns pale, the box or window you are writing in stays clear of it, and everything in the diary works as usual. When you pause (about 12 seconds while the cursor is in a box, 4 seconds otherwise) the show comes back in full. **✕ Stop** at the bottom left, or Esc, ends it; with *Keep celebrating* it also switches that off.

**1.26.17.16:** Esc stops the celebration also right after 🎉 Celebrate was pressed.
**1.26.17.17:** when two or more special days fall on the same day, Settings → Special days → “Two special days on the same day — whose animation?” lists the dates of the next 12 months and lets you choose which one gives the animation, garland, side pictures and colour (the banner still names them all; the choice holds every year they meet, and syncs). Basant Panchami is new: first the Basant mela at Gurdwara Baba Budha Sahib Ji, Dakoha, Jalandhar (Nishan Sahib, sangat, mustard fields, big wheel, stalls, kites), then Maa Saraswati's puja step by step (lamps, incense, yellow flowers, the first letters on the slate, aarti with bell). Kite threads hang, tighten and shiver like real ones and run to the hand that flies them; yellow flowers fall all through.
**1.26.17.18:** a new look, “🛸 Drone show”, for any special day (Settings → Special days → Edit → Look). At dusk over a lake a swarm of light drones rises from its deck, links itself into a network and writes your words, for example “Happy Birthday Amul”, in any language; then it draws a drone, a double helix, a peacock, a lotus and the sign of the day (cake, heart, diya, Tiranga, kite…). Meanwhile every kind of drone flies past in real 3D with its name: tricopter, quadcopter, hexacopter, heptacopter, octocopter, helicopter, fixed wing, flying wings, hybrid VTOL and tilt-rotor. The words come again in gold with sparks from the air, and the swarm lands. About a minute and a half; you can go on writing, and Stop or Esc ends it. Type the words under “Words the drones write in the sky” and press “Try it” to see them before saving. The page gets a string of lights carried by drones and drones at its sides.

**1.26.17.19:** Settings → Special days → Preview now keeps to one date; before, a previewed day covered every date until “End preview” was pressed. When two special days fall on the same day, each date in the list has a second choice: **Only** the chosen one, **One by one** (each has its turn with its own banner, garland, side pictures and show; a “Next” button is on the banner), or **All the names** with the animation of the chosen one, as before. A day you had already chosen is now shown alone. Preview in that list opens the date itself, and “End preview” brings you back.

**1.26.17.20:** Fourteen new looks for special days, each with its own live show: aircraft hangar, missile test range, radar and air defence room, paratroopers, valour memorial; space mission, laboratory, wind tunnel and UAV flight test, electronics and AI, observatory, weather balloon; Deepotsav, Rath Yatra, achievement. All earlier looks are as they were. Settings → Special days → **Watch the shows** plays any of them, and three new groups add 41 ready-made days (DRDO Day, Kargil Vijay Diwas, National Space Day, IMD Foundation Day…). Settings → Appearance has 21 new diary looks (hangar, missile range, radar room, camouflages, naval deck, stealth, Defence R&D blueprint, laboratory, met office, brocade, mandala…), 20 cover patterns and 6 papers. Study → Projects: kind “Defence R&D project”, technology readiness (TRL 1–9) and ready-made stages (requirement → PDR → CDR → trials → ToT; UAV; instrument; paper). Settings → Categories: ready-made defence and R&D sets. Science bits: a “Defence R&D” tab. Settings → Weather & Quotes: mottoes of the services (off until ticked). The programs and pictures of the shows are now fetched only when a show plays, so the diary opens with fewer files than before.

**1.26.17.21:** Financial Plan, four corrections. (1) The plan moves on by itself each April: age goes up, salary, costs and goal prices are raised from the year you typed them, a goal whose year has passed counts as paid, a repeating goal keeps its own years and a loan its remaining instalments. (2) This financial year counts only from the day of your savings figure, not in full. (3) “Goals need a month” counts every payment of every goal (four years of college, not only the first). (4) It first uses your savings above the emergency fund, nearest payments first. A goal due this year has a switch “Already paid this year”.

**1.26.17.22:** The weather-balloon look and show, IMD Foundation Day, World Meteorological Day, the “Met office” diary look and the two weather pictures among the daily pictures are gone; a day that used the look takes the quantum computer. Seven new looks with shows: quantum computer, AI data centre, AI model, particle collider, fusion reactor, joint operations centre, submarine on patrol. Seven new diary looks (Quantum computer, AI data centre, AI model, Particle collider, Fusion reactor, Operations centre, Submarine patrol) and fifteen more ready-made days (CISF, CRPF, NSG, ITBP, BSF and SSB Raising Days, World Quantum Day, the birth anniversaries of Dr. Kalam, Dr. Bhabha, Dr. Sarabhai and Sir C. V. Raman…).

**1.26.17.23:** A new family “Study, exams & career”: nine looks for special days, each with its own live show — Education (blackboard), Study (a desk at night), Deep study (the great library), Exam preparation, Interview preparation, Deep research, Success (the summit), New job, New post / promotion. New job and New post write your name (Settings → General) on the desk plate or over the steps. Sixteen ready-made days (Teachers' Day, National Education Day, Exam day, Interview day, New job, Work anniversary…), and seven diary looks: Blackboard, Old library, Exam preparation, Interview suit, Deep research, Success, New office.

**1.26.17.24:** A new first family of special-day looks and shows, “Study, exams & career — Defence & Intelligence with Mahadev’s grace”. Everything speaks through signs — trishul, damru, crescent, rudraksha, bel leaf, ash, lingam of ice, temple bell, Om, Kailash; no God is shown as a figure. Nine shows: *Sankalp* (a film of about a minute and a half, in seven chapters, about your own wish: the main desire of Purpose → Manifest, or the message typed for the day), *Kailash vigil*, *Trinetra*, *Damru cipher* (the fourteen Maheshwar sutras), *Tapasya* (108 beads, five steps of learning), *Neelkanth* (cyber shield), *Trishul*, *Tandav*, *Ghanta* (your wish rings the temple bell). Beside ✕ Stop there is a 🔕 Sound button — damru, bell, conch and a low Om, made by the diary itself, off until you ask. A rudraksha garland, eleven ready-made days (Sankalp day, Defence / Intelligence exam, interview, selected, joining, Oath day…) and seven diary looks: Kailash vigil, Trinetra, Damru cipher, Rudraksha, Neelkanth shield, Trishul guard, Crescent and ash. To see them: Settings → Special days → Watch the shows; the looks are in Settings → Appearance. Nothing of this is loaded before a show plays.

**1.26.17.25:** The sky above Mount Kailash now stays empty in every show: the drone, the satellite and the jets are gone (Kailash vigil, Trishul, the Sankalp film). In *Trishul*, knowledge is now Saptarishi — the seven stars waking one by one; the hall of *Trinetra* has a listening dish in place of the drone. New family “Everyday steps towards success” for the good days between the big ones, seven looks and shows: *Fresh start* (a road at first light, milestone by milestone), *Target met* (three arrows), *Streak* (one diya for each day; the number is taken from the day's name, 3 to 108), *Growth* (a seed becomes a great tree), *Paper / patent* (submitted, reviewed, revised, accepted, published — as far as the day's name says), *Prototype works* (six tests turn green, one at the second try), *Presentation* (a full hall, slides, applause). Twenty-four ready-made days (Settings → Special days): press one and today's date is already filled in; the same event can be added again on another day.

**1.26.17.26:** Travel & Tour → What to carry has a **Print** button (or Save as PDF): the whole list on plain A4 in two columns, by category, with quantities and boxes to tick by hand.

**1.26.17.27:** Study → Topics: a topic with subtopics **folds** (arrow beside its name), and every topic and subtopic, at any depth, can hold a **link** (🔗). Subjects and topics stay folded or open as you left them. ＋ also takes a **link** in place of a name: an NPTEL course or lecture link brings the lecture names, numbers and links; any other link brings its title.

**1.26.17.28:** Study → Topics: the folder button **moves** a topic or course, with all its lectures and links, into a new group (for example *Drones*), another topic, or back to the main list; **Group topics…** does several at once.

**1.26.17.29:** Study → Topics → ＋: the link of a course on a Graphy school (such as KR Network Cloud, `…/s/courses/…/take`) brings its days with their videos and notes, read from the school's public course page — no login or password. For other pages behind a login, copy the list there and paste it.

**1.26.17.30:** Study → Topics: every lecture and topic has a **status with a colour** — Studying, Studied, Under review, Completed (press the round dot). A course shows how many are completed, its dot marks everything under it, and the buttons above the list show one status at a time.

**1.26.17.31:** Study → Topics → ＋: the link of a **Simplilearn** course (`lms.simplilearn.com/courses/…`) brings its lessons by section, read from Simplilearn's public page of the course with the same name — no login or password.

**1.26.17.32:** Simplilearn links also work for courses that are **one part of a program** (for example *Build Your Own AI App: RAG and LangChain in Action* in the AI Accelerator Program) and for their free SkillUp courses.

**1.26.17.33:** Study → Topics: **drag** a course, topic or lecture by the six dots before it to change its place (what is under it goes along; up / down arrow keys work too). The number of topics under a line is now written out, as *(3 topics)*.

**1.26.17.34:** Study → Topics: different courses can have lines with the **same name** (a *Lesson 2* in each); in lists where you choose a topic the course is written behind it.

**1.26.17.35:** Study → Topics is easier to read: a course is a **bold heading on a band**, its topics are smaller, set in and joined to it by a line, and names of one level line up.

**1.26.17.36:** In a study session, the **Topics** list offers your saved **research papers** when the subject is about papers (Paper Reading…) and your saved **science bits** when it is Science bits; in other subjects choose *From my research papers…* or *From my science bits…* at the end of the list.

**1.26.17.37:** Notes & Life → Wardrobe shows a suggested colour for each day from your birth chart (kundli): enter date, time and place of birth once; they are never shown again in the diary. Weekly meals is easier to read: one summary for the day, a card for each meal with − / + servings, a searchable food picker, and a Review page with Week, My targets, Saved plans and Food values. 15 built-in foods have corrected values, and foods of your own without calories are estimated and listed for checking. Health → My medicines: pause a medicine or one of its doses, until you resume it or for some days. Finance: long amounts fit inside the cards.

**1.26.17.38:** Health: the medicines paused on a day are named under that day’s list, the Pause form says when the doses come back, and a pause starts from the day you are looking at.

**1.26.17.39 — Finance → Meters & Usage (new page):** everything you pay for by use. Any number of electricity, water and piped-gas meters, cars and bikes, LPG cylinders, generators and others. Give the starting value and its date, then note readings (one box for each meter in *Note readings*, or paste old ones), bills and fuel fills. You get the units of each month with its start and end dates and readings, use a day, cost (from the bill, or from your flat / slab rates), the likely total by the month’s end, mileage from full tank to full tank, ₹ a km, how long a cylinder lasts, and graphs by day, week, month or year with last year beside them; click a bar to open it. Bills due show in Money → Coming up; amounts go into Money only if you tick it. Optional monthly reminder, CSV file. Health: a pause starts today again, and one that has not begun has *Pause now* and *Cancel pause*.

**1.26.17.40 — Notes & Life → Jyotish & Vastu (new page, next to Pooja & Vrat):** guidance for the week, the month and the year, for yourself or anyone whose details you add. Press *Add my details* and give the birth date, time and place (or tick *The time is not known*), the work, and the main goal. The birth details are kept with your diary data, but they are never shown again. **Left page:** the main message, how strongly career, recruitment, money, learning, people and energy are supported, each day of the week or a coloured month calendar for an interview, a form, an exam, a meeting or joining, best practices (＋ puts each on a good day in the planner), what to do on a calm day, the season and the weather. **Right page:** *Career* (recruitment in the next 12 months, steps to your goal), *Good dates* (any date: best hours, Rahu Kaal, colour, what to keep ready; the interviews, exams and last dates in your diary), *Pooja* (mantra, offering, daan, vrats; *Add to my poojas*, *Count jaap*), *Vastu* (home and workplace, easy corrections without breaking anything), *Numbers* and *Chart*. ⋯ copies the guidance as text or prints it. A child under 18 gets studies and talents instead of recruitment. It is traditional belief for encouragement, not proof and not a promise. Everything is worked out on your device; the page is fetched only when you open it. On a phone, the row of pages in the top bar now moves by itself so that the open page is in view.

**1.26.17.41 — Jyotish & Vastu:** *Good dates* also lists the last dates of all open jobs in your Jobs list (except those marked *Not for me* or *Applied*), with the best day to send each form; several dates now stand one below the other.

**1.26.17.42 — Search, Recently deleted, speak an entry:** search now finds entries of every section (birthdays, Govt jobs, wardrobe, bucket list, trips, aartis and the rest) and pages by their name; words may be in any order. *Recently deleted* (Settings → Backup & Sync, or a link in the search window) keeps what you delete for 30 days. The microphone beside *Add Task* takes an entry in Hindi or English: a task, an event, money spent or received. *Add a subject* button in Study → Topics.

**1.26.17.43 — Applications and My Papers:** *Interview & Exams → Applications*: a file for each application with its stage, who has it, the next step (also in the planner) and a checklist (NOC, vigilance, APARs…); your service record once, and from it the bio-data in the government proforma or as a CV, to print or as a Word file. *Study → My Papers*: your manuscripts with journal, stage, days waiting, revision date (also in the planner), the reviewers’ points and the reply letter.

**1.26.17.44 — Review and Family Sheet:** *Planner → Review*: the week in ten minutes (what got done, what is still open, three lines, three aims for the next week) and the year in review with aims for the next year, to print or as a Word file. *Passwords → Family Sheet*: one locked page with people to call, accounts, policies, nominees and where the papers are.

**1.26.17.45 — Reminders when the diary is closed:** medicines, bills and last dates can go to the linked Google Calendar, so that the phone alerts you. Off until you turn it on (notice at the top, or Settings → Google Calendar).

**1.26.17.46 — Lighter Google Drive sync:** each picture and scanned card goes to Google Drive once instead of with every sync. It starts by itself when all your devices have this version. With the diary password on, copies stay whole and sealed.

**1.26.17.47 — Every day of the plan:** a study plan of up to 10 weeks shows as a small calendar with dates; longer plans keep small squares and are no longer stretched. Repaired: choosing a day or month in Planner → Events, progress bars on many pages, and long plan names under the *Plan* button (Events and the bars had been wrong since 1.26.17.39). When the hours left cannot be studied in the days left, Study insights says so instead of asking for them.

**1.26.17.48 — The day:** the Daily page shows how much time is planned and how much is free, and says when a day is too full (tap it for the next seven days; set *My hours* there). *Plan my day* puts tasks and study into free times for you to approve. *Start the day*: old tasks, your three, does it fit. *Close the day* (from 8:30 PM): what is left, the best thing today, three for tomorrow. *Focus timer* on every task and study session: rounds, breaks, and the real time is recorded.

**1.26.17.49 — Diary pages:** a question of the day in English or Hindi, *On this day* from earlier years (and a week, one, three and six months ago), and a *Year book* of all pages to print or as a Word file (☰ on the Daily page, or Planner → Review).

**1.26.17.50 — Simple mode:** Settings → Pages & parts → *Show only the pages I use*; *All pages* at the top brings the rest back. Chart labels on the phone are larger.

**1.26.17.51 — Google Calendar both ways:** a new time, date, length or title given in Google Calendar to an item of the diary comes back into the diary; the later change wins. Removing it in Google never deletes it here. Repeating items are left out.

**1.26.17.52 — Family Board:** *Notes & Life → Family Board*: shopping, bills and events shared with the family. They open a link on their phone and need no diary. The list is encrypted and kept in a small script in your own Google account (set up once).

**1.26.17.53:** the question of the day has a heading; *On this day* also takes pages from about the same day, or your last pages; *Diary page* button on phones.

**1.26.17.54 — Your three tasks, a clearer look, a full check:**
- **My three** can be changed at any time. On the Daily page each of them has ⋯ (edit, put another in its place, move up or down, take out, delete) and **Change** opens the whole list. *Start the day* and *Close the day* show the chosen ones on top with the same buttons; search and *Show all* reach every task of the day. Choosing a fourth asks which one to take out.
- **Look:** all pages share one heading with the colour of their section, one size of cards and numbers, darker and larger small text, a top bar in one row, calmer calendars and a clearer dark mode. Charts are drawn for the width they are shown in, and their labels no longer touch.
- **Phone:** another page now opens at its top (before, it opened as far down as the last page was); the week board slides sideways with days of a readable width; tables of Finance and Study fit or slide in their own box; the study month shows its ticks in two columns.
- **Study:** many sessions at one time appear as one block with their number, and one line offers *Give them their own times*.
- **Print:** *Print this day* leaves out the buttons and the cover.
- **Windows:** buttons stand on the right everywhere, a name that is missing is marked, *Settings* keeps its size.
- **Repaired:** the search for a fund and the rows for shares in *Live value*, the right page of *Events*, the calendar of *Study → Month*, meters in the search, sessions hidden at the right edge of the day, insurance amounts cut off.

**1.26.17.55 — “Does today fit?” counts only what is planned:**
- Counted are tasks with a time on that day, tasks with a length you chose, your three, and study sessions. Open tasks without a time, and tasks left from earlier days, stand apart as *Not counted* until you choose how long they take.
- Reminders that the diary makes itself (medicine, renewals, payments) take 5 minutes, no longer 30. A lecture entered twice at the same time is counted once.
- The window shows every counted item and its length can be changed there; *usual length* marks the 30 minutes used when none was chosen. It also says from when until when the free time runs. The task window keeps a length such as 10 or 20 minutes.

**1.26.17.56 — Cards & Certificates show how long they are valid:**
- Every card and certificate has the ring of *Insurance & Subscriptions*: the days left, the last day, and a colour (green, yellow from 90 days, orange from 30 days, red when expired; a passport turns yellow 180 days before, because many countries ask for six months).
- Without an end: ∞ and *No expiry*. A passport, driving licence, bank card, vehicle or school card without a date shows *Expiry date missing*. The form has *Does not expire* and says how many days a date leaves.
- On top: how many, the next to expire, expired, without expiry; and a choice *All · With expiry* (nearest first) *· No expiry*. A folded name shows what needs attention. Hidden numbers show their last four digits only.

**1.26.17.57 — Your own Google Drive folder for cards and certificates:** *Cards → Drive folder* (also beside the upload button). Choose a folder you have, or make a new one, once; every upload then goes there, in a subfolder for each name or all in one folder. Files uploaded before can be moved there, and their links keep working. Google's folder window may need the *Google Picker API* turned on once in your Google Cloud project; making a new folder does not.

**1.26.17.58:** beside the days left, a card or certificate also says about how many years and months that is.

**1.26.17.59:** a doctor's appointment has a *Patient*. The name is shown in the list, the daily task and the calendar, can be searched, and goes along to the next visit. A next visit dated before the appointment is pointed out.

**FD maturity amount (within 1.25):** an FD can take the *Maturity amount* from its receipt; its value then grows to exactly that amount on the maturity date (the bank's own rounding and day count). A cumulative FD's “Interest accruing / payable” table (one row per financial year) is the interest accrued each year for TDS and income tax — it is paid with the principal at maturity.

**Fixed deposits (within 1.25, 9 Nov 2026):** *Interest added* now says how the interest is paid — compounded every quarter / month / half year / year and **paid at maturity** (cumulative FD), **paid at maturity as simple interest, not compounded**, or **paid out to your bank account** (payout FD: the deposit stays at its principal and the note shows the yearly interest to your bank). SCSS and Post office MIS use the payout option.

**Funds and ETFs (within 1.25, 9 Nov 2026):** a share / ETF symbol Google Finance has no price for (many Indian ETFs, e.g. NSE:SETFGOLD) is read through your price reader's Yahoo Finance / NSE lookup (newest script). A mutual fund can be set up from the value on your statement instead of units: *Don't know the units?* → value on the “Units as on” date → **Work out the units** (value ÷ that day's NAV).

**SGB at its market price (within 1.25, 9 Nov 2026):** a Sovereign Gold Bond is now valued, by choice, at **its own market price on NSE / BSE** (symbol, e.g. SGBDE31III — read by your price reader's newest script through Yahoo Finance, then NSE; the same price your broker shows), at the **gold rate matched to your broker's price** (type the broker's price once; the premium over world gold is worked out and the value then follows gold), or at **a price you type**. When the market price cannot be read, the note starts with ≈ and says so, and the estimate uses the premium seen at the last market price. (The world price + 6% used before was about 10% below the market.)

**Study keeps up with every change (within 1.25, 9 Nov 2026):** after any change — a subject added or deleted, sessions added, moved or deleted, the plan edited, a sync — the plan's weeks grow to take sessions outside them (and shrink again when those are gone), each session's week follows its date, and the heading's dates, number of weeks and hours follow the sessions. *Subjects*, *Subjects by week* (a week without a theme shows its sessions' topics), *Topics*, *Books & lectures*, *Insights*, the Year / Month / Week & Day pages and the daily list all show the change at once. Sessions of a subject deleted on another device are kept under “Subject (restored)”.

**Study and Finance (within 1.25, 9 Nov 2026):**
- **Year at a glance → Topics** starts with *From your exams and interviews*: every exam's topics (by subject, coloured by not started / learning / done / revised) and every interview topic. Subjects that were missing from the study plan are now added for you (once — a subject you delete stays deleted), so the topics are offered when you plan sessions.
- **A study session can have several topics and several books / lectures / papers** (＋ Another topic, ＋ Another book / lecture / paper). The session counts under each topic.
- **Progress through the plan** and **When you will finish** now follow the real first and last session, so moving, adding or deleting sessions (Edit / Adjust the plan) changes them at once.
- **Topics → Subtopics:** ＋ beside a topic adds a subtopic. Books, lectures, papers and your own categories have *Topic* and *Subtopic* fields; **Books & lectures → By topic** shows them as Subject → Topic → Subtopic, folded, with a search box (title, author, topic, notes…). *List* keeps the old tables.
- **Finance → 📈 Live value** has new kinds: **shares on NSE and BSE** (one row per exchange or demat account, value = the sum), **ETF / bond ETF** by AMFI NAV (searched by name), **Sovereign Gold Bond** (grams × gold rate: world price in ₹ from xaus.com or your price reader, + Indian premium 6% for customs duty, adjustable; the 2.5% interest is shown), **NPS** (each scheme's units × NPS Trust NAV via npsnav.in), and **PPF / EPF / GPF / SSY** (balance on 31 March + later deposits, monthly interest on the balance after the 5th, added on 31 March) and **NSC / KVP / SCSS / MIS / Post office time deposits** (fixed rates, Oct–Dec 2026). New investment types: ETF / bond ETF, SGB, Bonds, SSY, NSC / KVP / SCSS / Post office.
- The price reader script (⚙ beside Refresh values) has a newer version that can also fetch NPS NAVs and gold when the browser cannot; the old one keeps working for share prices.

**Dreams → Goal:** besides “Make it a goal”, a dream can be linked to a goal you already have (“Or link to an existing goal”, open and done goals listed). Change or remove the link from the same list; removing it keeps the goal. Undo works.

**Update within 1.25 (saving fix, your dream):**
- What you write is now kept as you type — in the desire guide (every step, every few keystrokes, and when you close it with ✕ or leave the app) and on the page (saved at once when you switch apps). Before, a desire was saved only at the guide's last “Save”, so closing it part-way lost it.
- Your dream — **a Defence Intelligence scientific job in Delhi** — is written in once as the main desire (and in Purpose → Dreams, linked), with its sankalpa, Hindi purpose for the traditional sankalpa, obstacle and if–then plan. Today's theme and “Ideas for your dream” (notices of DRDO, NTRO, ARC, NATGRID and DIA; bio-data; APAR, vigilance clearance and NOC; interview answers; papers and patents; drones and cyber) are set around it. If you delete it, one tap brings it back.
Built from the research on what actually helps people reach a wish, Dr James Doty’s *Mind Magic*, *Manifest Anything in 100 Days* and the Sankalpa tradition.
- **Desires** — a 5-step guide: your wish; the best outcome and a picture (vision board); the wish written as already true, with “how believable is this?” and bridge wording if it feels far; your sankalpa (and a few Hindi words for the traditional one); the inner obstacle and an *if–then* plan; why it matters and who else it helps; and how to practise — Daily Sankalpa, 3-6-9, 55×5, Best Possible Self (14 days) or a 100-day journey. Keep 1–3 active; mark one 🎉 Manifested (with how it came) or Let go.
- **Each morning (about 5 minutes)** — gratitude (three specific things and why), the sankalpa said silently, aloud and once in writing (with the **traditional Sanskrit sankalpa** made from today’s Panchang — samvat, month, paksha, tithi, vaar, your name and gotra), a guided **2½-minute visualisation** (relax, feel it done, the obstacle, your plan, the first step), your if–then plan, and **one aligned action** that goes to that day’s tasks as an A task. Optional scripting. A theme for each day.
- **Each evening** — what moved you closer, signs and opportunities, belief and closeness 1–10, mood, a thank-you, and “I did my part — I hold the result lightly”.
- **Progress** — streak, days practised, actions done, a calendar, belief and closeness over time, the list of what moved you closer, and a **weekly report** to someone you trust (WhatsApp, email or copy).
- **How it works** — each step with its research and sources; morning and evening reminders while the diary is open; Quick mode for busy days.
