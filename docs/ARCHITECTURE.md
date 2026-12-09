# Architecture

PagePlay is a static website: HTML, CSS and JavaScript files served as they are. There is no server, database, login, framework or build step. It is hosted on GitHub Pages.

Status: this is the design. The code does not exist yet.

## The main idea

**Activities are engines. Pages are data.**

School books repeat the same kinds of exercise many times: match, count, put in order, find the missing number, trace a letter. PagePlay writes each kind once, as a reusable *activity engine*. A page is then a short data file saying which engine to use and what to put in it.

This is what lets the project grow. A new grade is mostly new data files. A teacher can add a page without writing code.

## Folders

```
index.html                 the shelf of books
app/                       code only, no lesson content
  core/                    finding and loading pages, saved progress, sound, settings
  book/                    the 3D book, page strip, page view
  activities/              one folder per activity engine
    <engine-name>/         index.js, view.js, style.css, schema.json, README.md
  ui/                      shared parts: buttons, hints, stars, grown-ups card
content/                   data only, no code
  <board>/                 for example cbse
    grade-<n>/
      <subject>/           maths, english, ...
        book.json          chapters and the page map
        chapter-<nn>/
          chapter.json
          page-<nnn>.json
          assets/          art and sound used only by this chapter
assets/shared/             art, sounds and fonts used everywhere
tools/                     scripts that run on a computer (checks, sound making)
tests/
docs/
```

Each grade folder stands alone. If the site outgrows one repository, a grade can move out without changes to the code.

## A page file (draft)

```json
{
  "page": 18,
  "kind": "activity",
  "title": "One more",
  "engine": "count-and-choose",
  "say": "How many birds can you see?",
  "data": {
    "rounds": [
      { "picture": "bird", "count": 3, "choices": [2, 3, 4] }
    ]
  },
  "grownups": "Count real things at home, adding one each time."
}
```

- `page` is the page number in the printed book, so a child can find it.
- `kind` is one of:
  - `activity` – opens an engine.
  - `listen` – a poem or story page: a short page in our own words, with a link to the official audio or video.
  - `together` – a craft, game or project to do with a grown-up.
- `say` is the line the voice speaks. Its sound file is made ahead of time.
- `data` is checked against the engine's `schema.json` before a page can be merged.

The format will settle while the first chapter is built.

## How the parts talk

```
shelf  ->  book (3D pages)  ->  page view  ->  activity engine
                                     |               |
                                  page data      result (done, stars)
                                     |               |
                                   core: loader   core: progress
```

- `core` loads data and stores progress in the browser (`localStorage`). Nothing leaves the device.
- `book` shows pages and knows nothing about what an activity does.
- An engine gets a container, its data and a callback for the result. It knows nothing about books, grades or subjects.

## The 3D book

The book is drawn with three.js: soft, bending pages that turn by drag or tap. It sits behind one module in `app/book/`. On a device that cannot run it smoothly, the same module shows a simple flat page turn, so every child can still use the site.

Activities are mostly flat 2D drawing, which is light on cheap phones. An activity loads three.js only if it truly needs 3D.

## Rules

1. One job per file. Aim under 200 lines; 300 is the limit (`node tools/check-file-length.mjs`).
2. `app/` never contains lesson content. `content/` never contains code.
3. Libraries are copied into the repository, not loaded from other sites, so the site works offline.
4. Sound is pre-made files, so every device speaks with the same voice.
5. Instructions are in English for now. Text lives in data, not code, so other languages can be added later.

## Hosting limits to keep in mind

GitHub Pages allows a site of up to 1 GB and about 100 GB of traffic a month. Drawings are SVG and sound files are small, to stay well inside that.
