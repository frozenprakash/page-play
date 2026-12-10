# Architecture

PagePlay is a static website: HTML, CSS and JavaScript files served as they are. There is no server, database, login, framework or build step. It is hosted on GitHub Pages.

Status: the parts described here exist. Voice files and offline use are still to come.

## The main idea

**Activities are engines. Pages are data.**

School books repeat the same kinds of exercise many times: match, count, put in order, find the missing number, trace a letter. PagePlay writes each kind once, as a reusable *activity engine*. A page is then a short data file saying which engine to use and what to put in it.

This is what lets the project grow. A new grade is mostly new data files. A teacher can add a page without writing code.

## Folders

```
index.html                 the shelf of books
app/                       code only, no lesson content
  main.js                  starts the site, swaps screens
  core/                    loading pages, saved progress, sound, pictures, addresses
  views/                   the screens: shelf, book, page, finish
  book/                    the 3D book (knows nothing about lessons)
  activities/              one folder per activity engine
    <engine-name>/         index.js, style.css, schema.json, demo.json, README.md
    shared/                the round runner and the items engines show
  ui/                      style sheets shared by the screens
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

## A page file

```json
{
  "page": 20,
  "kind": "activity",
  "title": "Birds and fingers",
  "picture": "bird",
  "steps": [
    { "engine": "match", "say": "Match the birds to the fingers.", "data": { "rounds": [ ... ] } }
  ],
  "grownups": "Show a number with your fingers and ask your child to bring that many spoons."
}
```

- `page` is the page number in the printed book, so a child can find it.
- `kind` is `activity` (opens one or more engines), `listen` (a poem or story page, in our own words) or `together` (something to do with a grown-up).
- Each step names an engine and gives it data. The data is checked against the engine's `schema.json` by `node tools/check-content.mjs`.

The full format is in [CONTENT-GUIDE.md](CONTENT-GUIDE.md); the engines are in [ACTIVITY-GUIDE.md](ACTIVITY-GUIDE.md).

## How the parts talk

```
shelf  ->  book view (3D book)  ->  play view  ->  activity engine
               |                        |               |
          paints faces              page data      result (mistakes)
               |                        |               |
          core: loader             core: loader    core: progress (stars)
```

- `core` loads data and stores progress in the browser (`localStorage`). Nothing leaves the device.
- `book` turns pages. It is handed blank canvases and asks `views` to paint them; it knows nothing about lessons.
- `views` are the screens. They join the book, the page data and the engines.
- An engine gets a container, its data and a callback for the result. It knows nothing about books, grades or subjects.

## The 3D book

The book is drawn with three.js: soft, bending pages that turn by drag or tap. It sits behind one module in `app/book/`. On a device that cannot run it smoothly, the same module shows a simple flat page turn, so every child can still use the site.

Activities are mostly flat 2D drawing, which is light on cheap phones. An activity loads three.js only if it truly needs 3D.

## Rules

1. One job per file. Aim under 200 lines; 300 is the limit (`node tools/check-file-length.mjs`).
2. `app/` never contains lesson content. `content/` never contains code.
3. Nothing is loaded from other websites, with one exception: three.js, which comes from the jsDelivr CDN at a fixed version through `app/book/three.js`.
4. Sound is pre-made files, so every device speaks with the same voice.
5. Instructions are in English for now. Text lives in data, not code, so other languages can be added later.

## Hosting limits to keep in mind

GitHub Pages allows a site of up to 1 GB and about 100 GB of traffic a month. Drawings are SVG and sound files are small, to stay well inside that.
