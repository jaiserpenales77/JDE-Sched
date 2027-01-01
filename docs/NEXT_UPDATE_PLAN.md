# LineUp: next update plan

Changes that are built and tested but not live yet. They wait on the
`claude/next-update` branch, so nobody sees them: only the
`claude/file-to-application-l25bre` branch deploys to the live app. When
it's time, ask Claude to run this plan, and everything below goes live
together.

## What's in the next update

1. **Allergen PPE line note.** A line running an allergen this shift gets
   a note across the top of its box: "Allergen running on this line (M).
   Please wear the required allergen PPE." (the allergen codes in
   brackets). It counts
   the work order the line is on now and each one after it whose
   changeover starts before the shift ends; one with no time yet, a
   skipped one, or a line that isn't running doesn't count. "Allergen"
   is the same as the schedule's allergen highlight (any code but N,
   including the Hub's allergen list). It comes first, before the other
   notes; the Lines panel shows "+ Allergen PPE note". Tested: unit tests
   in 3 time zones (wording, running WO, later WO inside / after the
   shift, no time yet, skipped, not running, each code once, note order),
   typecheck, lint and build; on the test database with the sample data,
   Line 8 (running 2681041, allergen M) gets the note and Line 9 (no
   allergen) doesn't (no page errors, nothing sent to the live database).
2. **Dumping line note.** A running line whose current work order is
   dumping (bulk item A662 or A624, the same rule as the Dumping
   highlight; a dumping work order later on doesn't count until it
   starts) gets "Dumping work order in progress. Please follow safe
   rotation schedule.", right after the allergen note; the Lines panel
   shows "+ Dumping note". The Dumping changeover note under the row stays
   as it is. Tested: unit tests in 3 time zones (wording, running WO
   dumping, next WO dumping but not started, running out of sequence,
   not running, not a dumping bulk, note order), typecheck, lint and
   build; on the test database with the sample data, Line 8 (running
   allergen 2681041, next WO on A624) shows only the allergen note, and
   with A624 on the running WO it shows the dumping note (no page
   errors, nothing sent to the live database).

## Planned (not built yet)

Ideas agreed on but not built. Nothing here goes live with an update;
when one is built and tested it moves up to "What's in the next update".

Nothing yet.

---

## Released

### 2027-01-01: Line Assignments Compact layout toggle (off by default)

1. **Line Assignments: "Compact layout" toggle (off by default).** In
   Customize Print Design for Line Assignments, a new checkbox "Compact
   layout" (off until a shift turns it on; turning it off brings back
   today's layout and the shift's own box positions, which are kept).
   With it on, the lines go in rows of six in board order, placed and
   sized for you (custom positions pause, and their checkbox greys out).
   Each row checks itself: with 4 or more boxes in the row, lines that
   are down become thin sideways strips and the boxes share the row;
   with fewer, lines that are down stay upright as slim, short gray bars
   and the boxes keep their usual width. A line is "down" only when it
   isn't Scheduled and has nobody on it, so no names are ever hidden.
   Each line stays one box with one header; trainees show as today; the
   crew badge drops under the line name when a box is narrow. The page
   always shrinks to fit one sheet, as custom positions do. Mockups:
   https://claude.ai/artifact/XwUVqrTkz67Tx9PR71RdQn ("4 per row").
   Tested: unit tests in 3 time zones (down line rule, 4-per-row flip,
   3 stay bars, every line, order kept), typecheck, lint and build; on a
   local test database with copies of 3rd shift's 12/29 board: toggle
   off prints today's layout unchanged; as saved (Lines 8, 9, 10, 12
   running) the top row is slim bars and the bottom row four boxes and
   two strips; only Line 7 running with 8 people prints all 8; every
   line running with Line 7 at 8 people fits one page at 78% (today's
   layout: 77%); no names cut off and no badge over a line name in any
   (no page errors, nothing sent to the live database).

### 2026-12-28: A662 counts as dumping again

1. **A662 counts as dumping again.** The 12/16 change is undone: bulk
   items A662 and A624 both get the Dumping highlight and the Dumping
   changeover note, and the legend says "Bulk item A662 / A624" again.
   Everything else stays (the running work order fix, the allergen list,
   the daily quote). Saved boards aren't changed. Tested: unit tests in 3
   time zones (A662 and A624 dumping, highlighted, Dumping note), typecheck,
   lint and build; on the test database, an A662 row and an A624 row both
   get the Dumping highlight and the legend reads "Bulk item A662 / A624"
   (no page errors, nothing sent to the live database). The test database
   has no line rates, so its changeover notes weren't shown for either.

### 2026-12-28: Times start at the work order that's running

1. **Times start at the work order that's running.** When a work order
   started out of sequence and every one before it is either not started
   or finished, the line's times start there: from Schedule as of, its
   bottles left, with no changeover into it (the one before it didn't
   run). The skipped work orders show "Skipped" and no time; no
   changeover, cap or count change is marked into the running one, and
   no changeover notes come from them. "Running WO done" in the Lines
   panel and "Next" in the summary use the running one. Lines in
   sequence are timed as before. Found on 3rd shift's Line 12 (12/28):
   Postnatal (2690575) not started, Multi for Him (2689766) 36% done; with
   the line Running, Multi for Him now ends 12/28 6:00 AM instead of
   after Postnatal and a 40 min changeover. Saved boards aren't changed.
   Tested: unit tests in 3 time zones, typecheck, lint and build; on a
   local test database with a copy of 3rd shift's board (Line 12 set to
   Running there only), the printout and Lines panel show the times
   above (no page errors, nothing sent to the live database).

### 2026-12-28: "REMINDER:" before the daily quote

1. **"REMINDER:" before the daily quote.** A Daily quote box now reads
   "REMINDER: " and then the day's quote, on the same line, as the 3rd
   shift box did before ("REMINDER: Do your best ..."). On its own line it
   made the longest quotes print at about 14px; on the same line they
   print as big as before. Saved boards aren't changed. Tested: unit tests
   in 3 time zones, typecheck, lint and build; on a local test database
   with a copy of 3rd shift's 12/28 board, every quote with "REMINDER:"
   fits the Shift Note box on the printout at 20.8px, nothing cut off (no
   page errors, nothing sent to the live database).

### 2026-12-28: Longer daily quotes

1. **Longer daily quotes.** The 60 built-in quotes are now encouraging
   lines of one or two full sentences each (80 to 119 characters), not
   only about work, in place of the short ones. Same rotation (one per
   calendar day, the same on every shift). Saved boards aren't changed.
   Tested: unit tests in 3 time zones (60 quotes, unique, each a full
   sentence, 70 to 130 characters, rotation), typecheck, lint and build;
   on a local test database with a copy of 3rd shift's 12/28 board (Daily
   quote on), every quote fits the Shift Note box on the printout at 20.8
   to 21.9px with nothing cut off, and 12/28 shows "Every big
   accomplishment starts with the decision to try. Give today your honest
   effort and be proud of it." (no page errors, nothing sent to the live
   database).

### 2026-12-28: Daily quote in a comment box; comment text fits

1. **Daily quote in a comment box; comment text fits its box.** Each
   comment box on Line Assignments has a **Daily quote** switch. On, the
   box shows a short, work-friendly quote from a built-in list of 60, one
   per calendar day (the board's date), so every shift's board that day
   shows the same one and the next day shows the next. Typing in the box
   turns it off and uses your own message. The switch carries to the next
   day's board when a board is copied. On the free-form printout, a
   comment's text now shrinks to fit its box (never above its own font
   size), so nothing is cut off: on 3rd shift's 12/28 board, the Shift
   Note (bold 24px, "REMINDER: Do your best ...") ran 4px past the bottom
   at the printed size and now prints at about 20px and fits. Nothing is
   changed in saved boards: the switch is off until someone ticks it.
   Tested: unit tests in 3 time zones (one quote a day, next day the
   next, starts over, bad date, quotes unique and short, own text vs
   quote, fit sizes), typecheck, lint and build; on a local test database
   with a copy of 3rd shift's board, the printout's box fits today's text
   and all 60 quotes (20.8 to 24px), the old 24px cut-off reproduced, and
   the switch, typing your own message and the printout work (no page
   errors, nothing sent to the live database).

### 2026-12-22: Work order started out of sequence

1. **Work order started out of sequence.** When a work order has started
   (% Complete above 0) while one before it on its line isn't done (under
   100%), the line keeps its Seq order, but on the printout that work
   order shows its progress bar and bottles left (where its changeover
   would be), and the line gets a note across the top: "Work order
   2688007 started out of sequence. Please follow up with your Supervisor
   for info." The note shows whatever the line's status, before the other
   notes; the Lines panel shows "+ Out of sequence note (WO ... started)".
   Estimated times don't change (still in Seq order, with the
   changeover). Found on 3rd shift's Line 12 (12/22): 2688007 was 8.4%
   done behind 2690575, not started, and the printout showed "MAJOR · S3"
   instead of its progress. Tested: unit tests in 3 time zones (started
   behind a not-started one, first started, after a finished one, two
   started, blank %, note wording and order, Seq order kept), typecheck,
   lint and build; on a local test database loaded with a copy of 3rd
   shift's data, Line 12 shows the note, 2688007's 8% and 62.8k left, and
   the same times as before (no page errors, nothing sent to the live
   database).

### 2026-12-16: Post Planned Maintenance note

1. **"Post Planned Maintenance" note from the week plan.** On any line,
   the first shift that runs it after a PM gets a note across the top of
   its box: **Post Planned Maintenance** in bold, then smaller, in
   italics, "Provide feedback on any issues that occurred after the PM."
   That can be the very next shift (PM on 1st,
   runs 2nd: 2nd gets it) or a later one, skipping shifts where the line
   didn't run (Ready, Not scheduled or blank): PM on 1st, off on 2nd,
   runs on 3rd gets it on 3rd. Later shifts don't. "Runs" means Running,
   Partial shift or Overtime. It looks back up to a week, and stops at a
   shift the week plan doesn't cover (no plan, no note). It comes first,
   before the PM prep note and the typed note; the Lines panel shows
   "+ Post Planned Maintenance note (PM on 12/16 1st shift)" under that
   line's note box. Tested: unit tests in 3 time zones (PM right before,
   PM with a gap, ran in between, Ready / Not scheduled in between, plan
   gap, no plan, month change, note order and wording), typecheck, lint
   and build; bold title and smaller italic text checked in the preview; on the test database with a seeded week plan, line 5 (PM
   12/16 1st, off 2nd, running 12/17 3rd) got the note and the panel
   hint, lines 1 and 9 didn't.

### 2026-12-16: Import week plan is a clear button

1. **Import week plan looks like a button.** A supervisor didn't know it
   was one, so the week plan wasn't being updated. It's now a big solid
   blue button with an upload icon, the label "Import week plan" in bold
   and a hint under it, "Click to load this week's plan (Excel)". It has
   a raised edge, a darker hover, a pressed look when clicked and a focus
   ring, and says "Importing…" while it reads the file. Same place (Lines
   panel), same steps.
   Tested: typecheck, lint and build; on the test database, light and
   dark mode screenshots, and a click still opens the file picker (no
   page errors).

### 2026-12-16: Duplicate work orders out on import; darker printout grays

1. **Duplicate work orders come out on import.** A duplicate is on the
   same line with the same WO #, count, bulk item and WO quantity (seq
   and the rest don't matter). The same WO on another line stays. One copy stays: the one already started (% Complete above 0,
   the furthest along if more than one), else the first in the file. Rows
   with no WO # are never duplicates. The import box says how many came
   out and lists them (WO # and line) before you click Replace. Only the
   Excel import does this; rows typed in by hand and saved schedules
   aren't touched. Tested: unit tests in 3 time zones (started copy stays
   even when it's later, any one field different keeps both, case and
   spaces ignored, blank WO # kept, same WO on another line kept),
   typecheck, lint and build; on the test database, a file with 7 rows
   imported as 5: the 45% copy kept on line 5, the copy on line 9 kept,
   both 900002 rows (different qty) kept.
2. **Darker grays on the printed schedule,** so they don't fade when the
   printer is low on ink. Line boxes: grid lines, the Not scheduled box
   and next-shift cell, greyed-out rows, "Not Started Yet", "no rate" and
   the no-work-orders text. The other designs (Clean grid, Striped, Line
   bands, Modern): their light gray lines and shading, and the title
   date. Text on the grays stays dark and readable. The app's own screens
   don't change; the print preview does, since it is the printout. The
   Column headers fill is a setting (Customize Print Design), so it's
   left as set. Tested: typecheck, lint and build; print preview checked
   on the test database (no page errors).

---

### 2026-12-16: A662 no longer dumping; the Hub's allergen list wins over N

1. **Bulk A662 is no longer dumping; only A624 is.** A work order with
   bulk item A662 no longer gets the light blue Dumping highlight, the
   "Dumping" changeover note or the QA list's Dumping line. A624 works as
   before. The legend above the table says "Bulk item A624". (Asked for
   item 23251, which runs on A662.) Tested: unit tests in 3 time zones
   (A662 not dumping, no highlight, no note; A624 still all three),
   typecheck, lint and build; on the test database, an A662 row has no
   highlight or note and an A624 row is highlighted.
   **Job Instruction:** no change (it doesn't name the bulk items).
   **How to check it:** a work order on A662 (like 23251) prints with no
   Dumping highlight and no Dumping changeover note; one on A624 still has
   both.
2. **The Hub's allergen list wins over N.** A work order whose Allergen
   box says **N** is still an allergen when the Hub's allergen list
   (Stored Data) has its FG item: it takes the list's code, the allergen
   highlight, the A column and the allergen changeover/QA lines. A code in
   the box (S, M, ...) still wins over the list, and a blank box still
   takes the list's code. Hovering the box in the table says the list
   wins. (Before, N meant none whatever the list said.) Tested: unit tests
   in 3 time zones (S kept; N or n with a listed item takes the list's
   code and highlight; N with an unlisted item stays none; blank takes
   the list; saved work orders unchanged), typecheck, lint and build;
   on the test database, a listed FG item with N prints as an allergen
   with the list's code, an unlisted one doesn't.
   Matched by FG item only (a bulk-item match was tried and taken out, as
   asked).
   **Job Instruction:** no change.
   **How to check it:** an item on the Hub's allergen list with N in its
   Allergen box prints highlighted as an allergen, with the list's code.

### 2026-11-12 (later): bold labels on changeover notes and remarks

1. **Bold labels on changeover notes and remarks.** On the Line boxes
   printout, "Changeover Notes:" and "Remarks:" print in **bold** (upright)
   and the note itself stays in italics, so the two are easy to tell apart.
   Same colors and size as before. Tested on the test database: the
   remarks and changeover note rows read the same as before, with the
   label bold; the other printout tests (one page, notes, slate, cotton,
   desiccant) unchanged.
   **Job Instruction:** no change (the screenshots show the same rows).
   **How to check it:** a row under a work order reads "**Changeover
   Notes:** *Cap Change*" or "**Remarks:** *...*".

2. **Network check: allow or remove a network from the Hub (from another
   session, in the same release).** The `lineupNetwork` function can now
   add an IP address or range to the allowed networks, until removed or
   for a number of days, and take an entry off; Owners only. See
   `docs/NETWORK_ACCESS_PLAN.md`. Only in the repo until the functions are
   deployed again from Cloud Shell; after deploying, don't click Save on
   the Blocking functions page.

### 2026-11-12: Import week plan

1. **Import week plan: the line statuses fill in by themselves, for every
   shift.** The Lines panel has a new **Import week plan** button. Pick the
   weekly packaging schedule (the workbook with the **Daily Line Sched**
   sheet) and LineUp reads which lines run each shift: a number (1, or a
   part like 0.5) is Running or Partial shift, PM is PM / Cleaning, Ready
   is Ready line, OT is Overtime, blank is Off. One import is shared by all
   three shifts, so only one person needs to do it each week. Every line's
   this-shift and next-shift status then comes from the plan (shown with a
   dashed outline), the estimated times, the PM prep note and the
   printout follow it, and nobody has to tick the lines by hand. Clicking
   a status still changes it, for this shift only: at the next shift the
   plan decides again. A line left blank in the plan falls back to the
   JDE file's Line Status, as now. Shifts the plan doesn't cover work as
   they do today, and the panel says whether this shift is in the plan.
   Importing again (next week's file) replaces those shifts and keeps the
   rest for 4 weeks. Only the line statuses are saved (no products or
   counts), and the weekly file itself is never stored or committed.
   Tested on the test database with the 11/09–11/13 workbook: 54 shifts
   read; 11/11 3rd shift shows lines 5, 9, 10 and 12 Running, as on the
   printout, and Line 5's PM next shift adds the PM prep note; 1st shift
   sees the same plan; a pick wins for its shift only; the rules refuse
   signed-out access, other documents, extra fields and a bad shift name.
   **Needs outside the app (you):** publish the new
   rule in the Firebase console (Firestore Database → Rules), inside
   `match /databases/{database}/documents { ... }`, next to the
   `jde-sched-names` block:

   ```
   match /jde-sched-plan/{id} {
     allow read: if jdeAnyShiftAccount();
     allow write: if jdeAnyShiftAccount()
       && id == 'week'
       && request.resource.data.keys().hasOnly(['shifts', 'file', 'importedAt', 'importedBy'])
       && request.resource.data.shifts is map
       && request.resource.data.shifts.size() <= 200
       && request.resource.data.file is string
       && request.resource.data.file.size() <= 200
       && request.resource.data.importedAt is number
       && request.resource.data.importedBy in ['1st', '2nd', '3rd'];
   }
   ```

   (It's also in `firestore.rules` in the repo.) Without it, the import
   says the database doesn't take week plans yet, and nothing else
   changes.
   **Job Instruction:** a new revision, **Rev. 2026-11-12**: Part B step 1
   says to import the week plan once a week (screenshot with the button),
   step 2 to check the dashed statuses and click any that are wrong (for
   your shift only), the tip and the Quick card the same, and the
   troubleshooting row for a wrong color mentions importing the newest file.
   **How to check it:** import this week's file on any shift, then open
   LineUp on another shift: the running lines are already marked.
   **Announcement:** "LineUp can now read the weekly packaging schedule.
   Once a week, click Import week plan in the Lines panel and pick the
   file: every shift's line statuses fill in by themselves. You can still
   click a status to change it for your shift."

2. **Sign-in log (from another session, in the same release).** The
   sign-in check (`allowedNetworksOnly`) now also adds every sign-in to
   the Hub's Activity Log, with the app, the account and the IP address;
   see "The sign-in log" in `docs/NETWORK_ACCESS_PLAN.md`. It's only in
   the repo until the functions are deployed again from Cloud Shell
   (that page's step 3). After deploying, don't click Save on the
   Blocking functions page.

### 2026-11-11: line notes across the top, the automatic PM prep note

1. **Line notes across the top of the line's box.** A line's note (Lines
   panel) now prints as a light sky-blue band across the **top** of the
   line's box, full width, with a small solid blue **NOTE** tag in front,
   so it reads as the line's note, not part of a work order (it was a row
   under the last work order, with an arrow). Tested on the test database:
   the band's place, width, colors and tag, the line and next-shift cells
   covering just the work orders, saving, reload and clearing; the other
   printout tests unchanged.
   **Job Instruction:** a new revision, **Rev. 2026-11-11**: Part B step 4
   says the note prints across the top of the line's box (and about the PM
   prep note), Extras step 8 the same, and the screenshots show the band.
   **How to check it:** a line with a note shows it at the top of its box,
   after a blue NOTE tag.
2. **Automatic PM prep note.** A line that runs this shift (Running,
   Partial shift or Overtime) with **PM / Cleaning** next shift gets a line
   note by itself, in the same blue NOTE band at the top of its box:
   "Prepare the line for Planned Maintenance at the end of the shift:
   remove the caps and bottles from the hoppers, and make sure all Zone 1
   components are off the line."
   A typed note still prints too, after it. The Lines panel shows "+ PM prep
   note (next shift is PM)" under that line's note box. Tested: unit tests
   (which statuses get it, with and without a typed note) and the printout
   tests.
   **How to check it:** set a running line's Next shift to PM; its box gets
   the PM prep note.

Nothing changed in Firebase or the Hub.

**Announcement:** "Production Schedule: line notes now print across the top
of the line's box with a blue NOTE tag. A line that runs this shift with PM
next shift gets a note by itself: prepare the line for Planned Maintenance at
the end of the shift. The Job Instruction is updated (Rev. 2026-11-11)."

### 2026-11-10 (evening): Filler Slate Setup, line notes, a slimmer Lines panel

1. **Changeover note "Filler Slate Setup".** On a Merrill filler line (3, 7,
   8 and 11: the **Merrill filler lines** setting in Estimated times, so
   it follows that setting), an **S1 Count Change** also gets "Filler Slate
   Setup" in its changeover notes, after "Count Change" (for example
   "Count Change, Filler Slate Setup"). Not on Cremer lines, and not on
   S3 / S4 (a full changeover that also changes the count). Shown wherever
   the changeover notes are: the Line boxes printout. Tested: unit tests
   in three time zones (Merrill and Cremer lines, S1, S3, the setting) and
   the printout on the test database.
   On the other (Cremer) lines a count change is no longer noted at all
   ("Cap & Count Change" becomes "Cap Change"); the changeover code (Minor ·
   Count) and the Count column's highlight still show it.
   **Firebase:** no change. **Job Instruction:** no change.
   **How to check it:** a Merrill line with a count change shows "Count
   Change, Filler Slate Setup" under that work order on the printout; a
   Cremer line's count change shows only Minor · Count.
2. **Line notes.** The Lines panel has a **Line note** box for each line
   (up to 200 characters); the note prints at the bottom of that line's
   box on the Line boxes printout as "Line Note: …" on a light sky-blue
   band (the changeover notes and remarks stay yellow). Saved with the
   shift's lines, so it stays from day to day like the statuses; empty the
   box to take it off. Tested on the test database: saving, a reload, the
   printout row, its color, the box reaching down over it, and clearing it.
   **How to check it:** type a note for a line in the Lines panel; the
   preview shows it at the bottom of that line's box.
3. **Lines panel without Breaks & lunch and Crew (EE).** The two columns
   are gone from the Lines panel. The estimated times always use the
   standard rule: Lines 1 to 7 stop for breaks and lunch, Lines 8 and up run
   through them (a Yes / No picked before is ignored; the Estimated times
   panel says so). The Line boxes printout keeps its EE column, blank, to
   write the crew in by hand. Tested: unit tests (a saved Yes / No ignored,
   Lines 1-7 vs 8 and up) and the printout tests.
   **Job Instruction:** a new revision, **Rev. 2026-11-10** (14 pages): Part
   B step 4 is now "Add a line note (optional)" (in place of "Check breaks
   and crew"), the quick card's B3 says the same, the troubleshooting row
   for wrong times gives the breaks rule, Extras step 8 lists the
   changeover notes as they are now (count and Filler Slate Setup on the
   Merrill lines), and the screenshots show the new printout look (sample
   data only).
   **How to check it:** the Lines panel shows the statuses, the line note
   and the running WO's time; the printout's EE column is blank.

Nothing changed in Firebase or the Hub.

**Announcement:** "Production Schedule: each line has a Line note box in the
Lines panel; the note prints at the bottom of the line's box, in blue. On
Lines 3, 7, 8 and 11, an S1 count change now says Filler Slate Setup. The
Breaks & lunch and Crew boxes are gone from the Lines panel (the times use
the standard break rule, and the printout's EE column is left blank to
write the crew in). The Job Instruction is updated (Rev. 2026-11-10)."

### 2026-11-10 (later): desiccant and allergen from the Hub, the Line boxes look

Released to LineUp and to the Packaging Lead Hub (its `claude/next-update`
into `claude/modest-gauss-y18sdh`).

1. **Desiccant from the Hub.** The Packaging Lead Hub gets a **Stored Data →
   Desiccant** section, like Cotton: Admins and Owners add, change and
   remove the FG items that take desiccant ("Yes", or the desiccant it
   takes); Leads see the list. Saved as `desiccantItems` in
   `pk030/storedData`; in the Hub's Export / Import (import: admins only),
   the Activity Log and `tools/pk030_db.py`. Each Stored Data list's heading
   now shows how many FG items it has.
   In LineUp, a work order's own **DES** box still wins (from the Excel
   file, or typed; N means none); when it's blank, the Hub's list fills it
   in: the Line boxes DES column, the changeover notes (Add / Change /
   Remove Desiccant), the QA Changeover List and the QA Gemba Walk (a
   Desiccant box only when the work order has one), and the table shows it
   in gray in the blank box.
   Tested on the test database: the Hub's section as an Owner and a Lead
   (and the database refusing a Lead's change), the export and import, and
   LineUp's DES column, note, QA sheets, the gray box and N in the box;
   the other Hub and printout tests are unchanged.
   **With the release:** the 70 FG items whose limiting machine is the
   desiccant machine in the Line Lead MDI Router are added to the live
   Stored Data as "Yes" (`tools/pk030_db.py`, as an Admin; one Activity Log
   entry each; the list is in chat, not this public repository). Like
   cotton, the router only names the limiting machine, so other FG items
   that take desiccant are added by hand.
   **Firebase:** no rules change (admins can already write Stored Data, and
   LineUp's shift accounts can already read it). **Job Instruction:** no
   change (it doesn't cover the Hub, and the DES column was already there).
   **How to check it:** in the Hub, Stored Data → Desiccant lists 70 items;
   in LineUp, a work order for one of them (for example 1717 or 4066 on
   Line 8) shows Yes in its DES column on the printout, and its blank
   Desiccant box in the table shows Yes in gray.
   **Announcement:** "Stored Data has a new Desiccant section, like Cotton.
   LineUp uses it when a work order's DES box is empty: on the printout,
   in the changeover notes and on the QA sheets."
2. **Line boxes printout: scheduled lines stand out.** Each line scheduled
   this shift (Running, Partial shift or Overtime) has a thicker border
   (2.25 px) in its own status color: green for Running, orange for Partial
   shift, gold for Overtime; the other lines keep their thin border in
   their status color. The gap
   between lines is a little bigger (12 px, was 7). Tested on the test
   database with the other printout tests.
   **How to check it:** the preview shows each scheduled line in a thicker
   box in its status color.
3. **Line boxes printout: "NEXT SHIFT" under next shift's status.** The
   last column's cells say what the line does next shift with "NEXT SHIFT"
   under it, smaller (RUNNING / NEXT SHIFT, OVERTIME / NEXT SHIFT, PM /
   CLEANING / NEXT SHIFT). Tested with the other printout tests.
   **How to check it:** the last column of the preview.
4. **Allergen from the Hub.** The Hub gets a **Stored Data → Allergen**
   section, like Cotton and Desiccant: the FG items with an allergen and
   its code as the schedule's Allergen column has it (M, S, C, R, I; the
   code must be typed, and is saved in capitals). Saved as `allergenItems`.
   In LineUp, a work order's own Allergen box still wins (the Excel file
   usually fills it, N included); when it's empty, the Hub's code fills it
   in for the schedule and printouts (the saved work order keeps its empty
   box): the allergen highlight, the A column, the Washroom Prep List and
   the QA Changeover List's allergen test (REQUIRED when an allergen comes
   off the line), and the table shows it in gray.
   Tested on the test database: the Hub's section as an Owner and a Lead
   (the code required, capitals, the database refusing a Lead), and in
   LineUp the gray box, the highlight, the A column, N in a box winning,
   the REQUIRED allergen test and the washroom list.
   **With the release:** the 76 FG items with an allergen in the Line Lead
   MDI Router (Attribute19: M 29, S 21, C 13, R 7, I 3) are added to the
   live Stored Data (`tools/pk030_db.py`, as an Admin; the list is in chat,
   not this public repository). Seven items show N on some lines and a
   code on others; they're added with the code.
   **Firebase:** no rules change. **Job Instruction:** no change.
   **How to check it:** Hub → Stored Data → Allergen lists 76 items.
5. **Line boxes printout: bigger work order text.** The work order rows
   print 5% bigger than the Table text size (7 pt prints as about 7.35 pt),
   with a little less line spacing and padding, so each row is no taller
   than before and a full schedule still fits its page. Headers, notes
   and remarks are unchanged. Tested with the other printout tests
   (centering and page count included).
   **How to check it:** the work order rows in the preview read larger.
6. **Line boxes printout, Washroom Prep List and QA sheets in Roboto.** A
   clear, professional font built into LineUp (like its Barlow), so they
   print the same on every computer (it was Calibri, which depends on the
   computer); it loads when LineUp opens, so a printout never waits for it.
   Roboto is a little wider than Calibri, so the Line boxes columns were
   rebalanced from measurements at the printed width: more room for BULK,
   EST. TIME and the line and next-shift cells, less for the columns that
   had room to spare (DES, CAP, BTL, WO, WO QTY, LEFT); nothing is cut off.
   The status words in the line and next-shift cells are a little smaller
   so NOT SCHEDULED and PARTIAL SHIFT fit on one line, and the summary line
   is 8.5 pt (was 9). The other designs (Classic and so on) keep Calibri.
   Tested with the other printout tests (centering and page count).
   **How to check it:** the preview's text looks rounder and crisper; BULK
   and EST. TIME show in full.

**Done with the release (2026-11-10):** the 70 desiccant and 76 allergen
FG items from the router were added to the live Stored Data as an Admin
(`tools/pk030_db.py`, one Activity Log entry each; read back: all stored).

Nothing changed in the Firebase rules. The Job Instruction stays at Rev.
2026-11-09: the steps don't change (its screenshots show the printout
before these looks).

**Announcement:** "Stored Data has new Desiccant and Allergen sections, like
Cotton, filled from the Line Lead MDI Router. LineUp uses them when a work
order's DES or Allergen box is empty. The Production Schedule printout has a
new font (Roboto), slightly bigger work order text, a thicker border in
each scheduled line's status color, and NEXT SHIFT under next shift's
status."

### 2026-11-10: unlock message, holiday greeting banner

1. **Unlock screen: a failed sign-in that isn't the password says so.**
   Only Firebase's wrong-password errors show "That password isn't right";
   anything else (for example the network check failing, as on 2026-11-09)
   shows "Couldn't unlock right now (the error). Try again in a minute; if
   it keeps happening, contact the LineUp administrator." "Access
   restricted", too many tries and no internet are unchanged. Tested on
   the test database: a wrong password, the right one, and a refused
   network. Nothing changes in Firebase or the Job Instruction.
   **How to check it:** type a wrong password: it still says "isn't right".
2. **Line boxes printout: the holiday greeting as a festive banner in the
   title bar.** "Thank you, veterans", "Happy Thanksgiving!" and the rest
   move from the date line into the title bar's empty space, as a ribbon:
   cream with gold trim and notched ends, tilted a little, the greeting
   almost as big as the title in the holiday's color, with the holiday's
   icons and gold sparkles each side. It sits centered in the empty space:
   between the title and the status legend, right of the title on a
   landscape page, or on its own row under the title on a portrait page.
   Tested on the test database: all 12 themes fit in the bar, on screen and
   printed landscape and portrait, and the other printouts are unchanged.
   **How to check it:** with a holiday theme on (Automatic, on a holiday's
   dates), the greeting is a banner in the title bar, not by the date.

Nothing changed in Firebase. The Job Instruction stays at Rev. 2026-11-09
(its troubleshooting still covers a wrong password, and Extras step 7's
"greeting in the preview" still holds).

**Announcement (optional):** "On holidays, the Production Schedule
printout now has a holiday banner in its title bar."

### 2026-11-09: Production Schedule in the workbook's look, Washroom and QA printouts, network check

1. **New printout design, Line boxes (now the default):** each line is a
   box in the color of its status (Running, Partial shift, Overtime, Ready
   line, PM / Cleaning, Not scheduled), with the line's name and status on
   the left and next shift's status on the right. Every work order shows a
   progress bar (or Not Started Yet), bottles left, the changeover into it
   (Minor · S1 / Count, MAJOR · S3 / S4, with minutes and INTL), a new cap
   in orange, the crew (EE) and an estimated time. Changeover notes (cap,
   count, bottle, cotton, desiccant, dumping, international) and remarks
   go on a line under the work order. At the top: the shift, the date and
   "as of" time, the lines by status, the minor and major changeovers left
   before the end of the shift, and the next one. **Holiday themes** work
   on it too: the theme's color on the title bar, the band under it and
   the column titles, its icons by the title and in a strip, its greeting
   by the date, and its scene under the schedule when there's room (the
   status colors never change; the washroom list stays plain). Classic,
   Clean grid, Line bands and Striped are still in Customize Print Design,
   and they now take their green boxes and READY / PM / OT tags from the
   statuses.
2. **Lines panel** (in place of Scheduled Lines): each line's status this
   shift and next as colored buttons in the printout's colors (Running,
   Partial, OT, Ready, PM, Off: one click; a status that's automatic, not
   picked, has a dashed outline), a Yes / No switch for whether it stops
   for breaks and lunch (lines below 8 do), and its crew with − / +;
   **Schedule as of** with 🕒 Set to now; and the buttons This shift: all
   Running, Next shift = this shift and Clear statuses. Statuses stay from day to day, so until Schedule as of is
   today the printout shows a red **CHECK** in place of its summary (also
   for a WO on two rows). Lines ticked under the old Scheduled Lines start
   as Running. Each line's header on the tab has the same status picker.
3. **Estimated times on every work order** of a running line, the
   workbook's way: from Schedule as of, each changeover's minutes, then
   the bottles left at the Hub's Full Hour rate times the line efficiency,
   with break and lunch hours making 86% and 57% of a full hour on lines
   that stop for them. Checked against the workbook's own results for the
   same schedule: every time, note and count matches. **Estimated times**
   (was Estimated changeover) also sets the line efficiency, the break and
   lunch shares, the changeover minutes and the washroom settings.
4. **🖨 Print → Washroom Prep List:** every changeover until the end of
   the shift, first to last: time, line, filler (Cremer / Merrill), type
   and minutes, what comes off the line to wash (oily or powdery,
   allergen) and what goes on, with a Done box.
5. **Cotton, for the cotton notes (Add / Change / Remove Cotton):** from
   the Packaging Lead Hub's cotton list in Stored Data (each FG item and
   "Yes" or the cotton it takes), saved as `cottonItems` in
   `pk030/storedData`. A blank Cotton box in the table shows the Hub's
   cotton in gray; a work order's own Cotton (a COT column in the Excel
   file, or typed in the box) wins over the list, and N in the box means
   none.

6. **For QA: 🖨 Print → QA Changeover List and QA Gemba Walk.**
   - **QA Changeover List:** every changeover until the end of the shift,
     first to last, with its time, line and type, the WO coming off and
     going on, a box for each component that changes (item / label, bulk,
     cap, bottle, count, desiccant, cotton, dumping, international, oily /
     powdery parts), "No [item] left on the line" (a full clearance on a
     major S3 / S4, red edge), a swab test (Done / N/A), an allergen test
     (REQUIRED, Pass / Fail, when an allergen comes off the line; otherwise
     Done / N/A) and QA initials and time.
   - **QA Gemba Walk:** each running line with its WO running now and what
     should be on the line (item, bulk, count, bottle, cap; allergen,
     desiccant and cotton only when the WO has them), three product checks (product looks right, label
     & lot correct, cap on & sealed), three rounds (time, OK / Issue,
     initials) and notes; lines not running get "idle and clear".
   Both come from the same schedule, statuses and times, and have QA / Date
   / Lead lines at the bottom.
7. **Only from the company's network and home (optional, off until set up):**
   the unlock screen explains a sign-in refused by the new network check
   ("Access restricted. LineUp can only be used on approved company
   networks…", with the network it saw). In the Hub (released with this): **Admin → LineUp: Network Access**, where an
   Owner allows the network they're on (home) for 30 days. The check
   itself is set up once in Firebase: see `docs/NETWORK_ACCESS_PLAN.md`.
8. **Printing fix: pages centered, nothing cut off.** With 🖨 Print Both,
   Chrome lays every page out at the first page's width: when Line
   Assignments and the Production Schedule had different margins (or
   orientations), one page came out shrunk and off to the left, and its
   left edge could be cut off by the printer. Now every report in the
   printout is as wide as the narrowest page allows, each page's left and
   right margins split what's left evenly (top and bottom stay as set),
   and anything sticking out past a report is cut off at its edge instead
   of shrinking every page. Printing one report alone is unchanged.
9. The Hub's **Stored Data → Cotton** section, which this reads, is already
   live (released on its own, 2026-11-04, see Released below).

**Not in it yet:** the workbook's product list (oily / powdery and
international for each item) and its line rates, to be added to the Hub's
Stored Data tab. Until then, an item is oily when its
description has SG, LSG or S/G, international when its description says
INTL or INTERNATIONAL, and the rates are the Hub's Line Rates.

**Firebase:** nothing changed in the database rules; the new settings are saved with each
shift's schedule, and LineUp's shift accounts can already read the Hub's
Stored Data (where `cottonItems` goes; Hub admins can change it without a
rules change). **Job Instruction:** the Production Schedule part
changes (Lines panel, Set to now, the new printout and the washroom list),
so it has a new revision, **Rev. 2026-11-09** (14 pages): Part B is now
"Set each line's status" (the Lines panel, next shift, breaks and crew,
Set to now, the preview), the printout check shows Line boxes, the
troubleshooting table has the red CHECK, "No line rate" and "Access
restricted", and Extras 8–11 cover changeover notes, the Washroom Prep
List, the QA sheets and the Estimated times panel.

**Also released with it, in the Packaging Lead Hub** (its `claude/next-update`
into `claude/modest-gauss-y18sdh`): the Admin tab's **LineUp: Network
Access** section (item 7), and `tools/pk030_db.py` taking cotton.

**The network check itself** was installed in Firebase by the project's
owner before the release (Identity Platform, the `allowedNetworksOnly`
blocking function and `lineupNetwork`, from Cloud Shell), with the
`jde-sched-access/network` document's `enabled` still **false**: nobody is
checked until it is set to true (`docs/NETWORK_ACCESS_PLAN.md`, steps 6–8).

**How to check it, once it's live:** on the Production Schedule tab, set
each line's This shift status in Lines, click 🕒 Set to now, and look at
the preview: no red CHECK, each line boxed in its color, estimated times
on the running lines. Print → Washroom Prep List. In the Hub (as an
Admin): Stored Data → Cotton → add an FG item from today's schedule; in
LineUp its blank Cotton box shows it in gray.


**Announcement:** "Production Schedule: the printout now looks like the
JDE Schedule workbook, with each line boxed in its status color, progress,
bottles left and estimated times on every work order. Set each line's
status in the new Lines panel at the start of the shift and click Set to
now (until then the printout shows a red CHECK). New: Print → Washroom
Prep List, and for QA, Print → QA Changeover List and QA Gemba Walk."

### 2026-11-04 (evening): Packaging Lead Hub only, Stored Data → Cotton

In the Packaging Lead Hub (repository `AutoCoordinator`, released from its
`claude/next-update` branch into `claude/modest-gauss-y18sdh`; LineUp not
changed): a new **Cotton** section on the Stored Data tab. Admins and
Owners add, change and remove the FG items that take cotton ("Yes", or the
cotton it takes; several FG items at once, with commas); Leads see the
list. Saved as `cottonItems` in `pk030/storedData`; in Export / Import
Stored Data (import: admins only) and the Activity Log. Tested end to end
on the test database: an Owner's changes reach the database, a Lead's are
refused by the rules, every tab opens for an Owner and a Lead, and
LineUp's next update shows the cotton.

Nothing changed in Firebase (admins could already write Stored Data, and
LineUp's shift accounts could already read it).

**Done after the release:** the 26 FG items whose limiting machine is the
cottoner in the Line Lead MDI Router were added to the live Stored Data as
"Yes" (2026-11-04, with the Hub's `tools/pk030_db.py` as an Admin; one
Activity Log entry each; the list is given in chat, not kept in this
public repository). Other FG items that take cotton are added by hand: the
router only shows the ones where the cottoner limits the speed. The live
LineUp starts using the list with its next update.

**Announcement (Hub):** "Stored Data has a new Cotton section: the FG
items that take cotton, and which. Admins keep it up to date; LineUp will
use it for its Add / Change / Remove Cotton changeover notes."

### 2026-10-27 (night): lead first, new line side panel, add people from a list

1. **A picked lead goes first** on a line (page, side panel chips and
   printout), above an MLL; with From Skills & Roles the MLL is first as
   before.
2. **A line's side panel, redesigned ("board look"):** a top bar in the
   line's status color with its name (click to rename), 👥 badge, Status
   and Note; then Crew (chips in the board's role colors, the picked lead
   green with a ⭐), Line lead (a card with Change), and Training ·
   dumping · overtime; Transfer team and Delete line as two buttons.
3. **Skills & Roles → 📋 Add from a list:** paste names one per line, a
   role after a tab, a " - " or on the end (MLL / MLT / LL); a preview
   shows who's new, and only new people are added.

Nothing changed in Firebase. The Job Instruction covers the Production
Schedule tab, so it stays at Rev. 2026-10-15.

**Once it's live, on 2nd shift:** Skills & Roles → 📋 Add from a list →
paste the 42 names from the 10/26 sheet (given in chat, not kept in this
public repository) → Add.

**Announcement:** "Line Assignments: a line's side panel has a new, tidier
look, and the lead you pick is listed first, above the MLL. Skills &
Roles: add several people at once with 📋 Add from a list."

### 2026-10-27 (evening): overtime from the other shifts' names (Line Assignments)

With **⏱ Overtime** picked in a line's side panel, the list is **From
another shift…**: the other shifts' people, grouped in shift order and
A–Z. Picking a name adds them to the line under OVERTIME, counted toward
the ZBS ("From 2nd Shift" in the panel; their ✕ takes them off the line).
Training and Dumping still pick from the line's own crew.

Each shift shares **only its people's names** in `jde-sched-names/{shift}`,
updated whenever someone on that shift unlocks LineUp; any shift reads all
three, a shift writes only its own, and schedules, boards, time off and
skills stay private. **Firebase:** the database rules gained the
`jde-sched-names` block, published by hand in the Firebase console
(Firestore Database → Rules). The Job Instruction stays at Rev. 2026-10-15.

**Announcement:** "Line Assignments: for overtime, pick ⏱ Overtime in the
line's side panel and choose the person from the other shifts' names
(grouped by shift, A–Z). They're added to the line and counted toward the
ZBS."

### 2026-10-27 (later): overtime counts toward the ZBS (Line Assignments)

People marked **Overtime** fill the line's ZBS spots: they're in the 👥
count, the light red over/under check and the "Short" warning, and their
spots fill in light green in the ZBS blocks design. They keep their light
green OVERTIME row; the badge only shows a "+1" for Training and Dumping,
which stay on top of the ZBS. The side panel's section is now called
**Training, dumping & overtime**. Overtime marks saved earlier count from
now on. Nothing changed in Firebase, and the Job Instruction stays at
Rev. 2026-10-15.

**Announcement:** "Line Assignments: people marked Overtime now count
toward the line's ZBS. Training and Dumping are still extra."

### 2026-10-27: line lead pick, extra people for training, dumping or overtime (Line Assignments)

1. **Pick a lead for a line:** a line's side panel has a **Line lead** box
   (starting on From Skills & Roles). The person picked is that line's
   Line Leader, green at the top of the crew (after any MLL), on the
   page and the printout; anyone else the roster calls a Line Leader is
   ordinary crew on that line, and its "No MLL or Line Lead" warning goes
   away. The pick moves with Transfer team and a copied day.
2. **Extra people on a line:** "Training on this line" became **Extra
   people on this line**: Training (gold, with what they're training on),
   Dumping (light blue) or Overtime (light green). They're listed after
   the crew under their own colored row, the 👥 badge shows a "+1" in each
   kind's color (bubbles and ZBS blocks too), and none of them count
   against the ZBS or can be the line's lead. People marked as training
   before stayed training.

Nothing changed in Firebase. The Job Instruction covers the Production
Schedule tab, so it stays at Rev. 2026-10-15.

**Announcement:** "On Line Assignments you can now pick a line's lead
(click the line, 'Line lead'), and mark extra people on a line as
Training, Dumping or Overtime ('Extra people on this line'). Extra people
are listed under their own colored row and don't count against the ZBS."

### 2026-10-21: crew counts, training on the line, crew count designs (Line Assignments)

1. **Crew count badges:** each line shows its crew against the ZBS (👥 4/4)
   on the page and the printout: light red when a scheduled line is over or
   under its ZBS, grey when it isn't running. Duty boxes can have one too
   (tick "Show a 👥 crew badge on this box"; People needed or a "Min 2" in
   the title). Customize Print Design turns the printed badges off. A
   badge never cuts off a name: it drops its icon, lets the title wrap
   when the box has room, or is left off that box.
2. **Training on the line:** mark people on a line as training, and on
   what (starting from their IP skill). They're listed last under a gold
   "TRAINING · CREMER" row, and the badge shows them as a gold "+1🎓" half
   instead of counting them in the ZBS.
3. **Crew count design picker** in Customize Print Design: Badge (the
   starting choice), Badge + bubble, ZBS blocks, Badge only.

Nothing changed in Firebase. The Job Instruction covers the Production
Schedule tab, so it stays at Rev. 2026-10-15.

### 2026-10-15: "Cap Change" in Remarks

When a work order's cap differs from the cap of the work order before it
on the same line, its blank Remarks shows **Cap Change**: gray on screen,
printed, and in Export Excel. Anything typed in Remarks wins, and nothing
is saved, so it follows the caps and Seq order. Nothing changed in
Firebase. The Job Instruction (Rev. 2026-10-15) has a new Extras step 8.

### 2026-10-11: holiday themes start on Automatic

Every shift's Holiday theme moved to Automatic once (including shifts the
earlier update saved as Off), so from October 15 the printout shows the
Halloween theme by itself. A shift that picks Off or one theme after that
keeps it, and Reset to defaults gives Automatic. Nothing changed in
Firebase.

### 2026-10-11: print titles, designs and holiday themes

1. **Shorter column titles on the printout** (CT, BTL SIZE, ALLRG, WO QTY,
   BTLS LEFT), each changeable in Customize Print Design. **Fit all
   columns** and double-clicking a column's edge can now narrow a column,
   and fit for the printed page.
2. **Choose a design** in Customize Print Design: Classic (the default),
   Clean grid, Line bands or Striped table.
3. **Holiday themes:** Off (the default), Automatic, or one of 12 themes,
   with a scene under the schedule when there's room.

Nothing changed in Firebase. The Job Instruction (Rev. 2026-10-11) has
four new Extras: fit the columns, change a printed title, choose a
design, and turn on a holiday theme.

**Once it's live, each shift:** clicks **Fit all columns** in the Print
Report Preview once, and picks its design and holiday theme in Customize
Print Design if it wants them.
