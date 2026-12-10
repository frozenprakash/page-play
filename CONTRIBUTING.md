# Contributing

Thank you for helping. You do not need to be a programmer: a page is a small data file, and drawings, voice checks and classroom feedback are just as useful as code.

## Rules for everything

1. **Made for young children.**
   - A voice gives every instruction. Never assume the child can read it.
   - Words on screen are few and simple.
   - A wrong answer gets a kind hint that explains why. No buzzers, no "game over".
   - An activity takes two to five minutes.
2. **Phone first.** It must work on a small, cheap Android phone held upright. Tap targets are at least 44 px.
3. **Private and safe.** No ads, analytics, trackers or accounts. No names, photos or voices of real children. Progress is saved only on the device.
4. **Original content only.** Never copy text, pictures, poems, stories or exercise questions from a textbook. Teach the same skill with your own words, art and questions. Read [docs/LEGAL.md](docs/LEGAL.md).
5. **Self-contained.** Do not load code, fonts or pictures from other websites. Put a copy in the repository, with its licence. The one exception is three.js, loaded from a CDN at a fixed version in `app/book/three.js`.

## Rules for code

1. **One job per file.** Aim for under 200 lines. 300 is the limit; `node tools/check-file-length.mjs` fails above it. If a file grows, split it.
2. **Code and content stay apart.** `app/` holds code and no lesson content. `content/` holds data and no code.
3. **Activity engines know nothing about books.** An engine receives data and reports the result. It never looks up a grade, subject or page.
4. **No build step, no framework.** Plain HTML, CSS and JavaScript modules.
5. **Every third-party file names its licence** in a `CREDITS.md` beside it. MIT, Apache 2.0, CC0 and CC BY are fine. Ask first for anything else.

## Adding a page

Pages live at `content/<board>/grade-<n>/<subject>/chapter-<nn>/page-<nnn>.json`. Follow [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md), then run `node tools/check-content.mjs`.

## Adding an activity engine

Each engine is its own folder under `app/activities/`. Follow [docs/ACTIVITY-GUIDE.md](docs/ACTIVITY-GUIDE.md). Open an issue first describing how it plays and which pages need it, so that two people do not build the same one.

## Ideas and problems

Open an issue. Say which book and page it is about, and what a child found hard or dull. Notes from parents and teachers are especially welcome.
