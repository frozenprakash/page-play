# PagePlay

School books a child can play.

PagePlay is a free, open-source website that looks like a shelf of school books. A child picks a book, turns the pages, taps a page, and that page opens as a small visual activity that teaches what the page teaches. Homework and revision feel like play.

**Status: early.** The first three chapters of Grade 1 Maths (pages 1 to 32) are playable. See the [plan](PLAN.html).

## How it works

1. **Shelf** – pick a book.
2. **Book** – turn the pages in 3D, or jump straight to a page number.
3. **Page** – tap it. A voice says what to do.
4. **Activity** – two to five minutes, with kind hints. A star appears on the page when it is done.

No login, no ads, no tracking. Progress is saved only on the child's own device.

## What it covers

It starts with Grade 1 Maths and English, following the page numbers of the NCERT textbooks that most CBSE schools use. More subjects, grades and languages come later.

PagePlay does **not** contain the textbooks. Every page here is drawn and written from scratch to teach the same skill as the matching book page. See [docs/LEGAL.md](docs/LEGAL.md).

## Folder layout

```
index.html      the shelf
app/            code only: the book, the activity engines, shared parts
content/        data only: board / grade / subject / chapter / page
assets/         shared art, sounds and fonts
tools/          helper scripts that run on a computer, not on the site
docs/           how it is built and the rules it follows
```

Two ideas hold it together:

- **Activities are engines, pages are data.** A small set of reusable activities (match pairs, count and choose, trace a letter…) is written once. Each page is a short data file that says which activity to use and with what numbers, words and pictures.
- **Small files.** One job per file, 300 lines at most. `node tools/check-file-length.mjs` checks it.

More in the docs:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) – how the parts fit together
- [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) – how to write a page (no coding needed)
- [docs/ACTIVITY-GUIDE.md](docs/ACTIVITY-GUIDE.md) – the activity engines and their data
- [docs/LEGAL.md](docs/LEGAL.md) – what may and may not be used

## Run it on your computer

It is plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server, for example:

```
python -m http.server 8000
```

Then open `http://localhost:8000`.

Checks to run before sending a change (they need [Node.js](https://nodejs.org/)):

```
node tools/check-file-length.mjs
node tools/check-content.mjs
```

Pages for trying parts on their own: `tests/engine.html?engine=choose` (one activity engine), `tests/book.html` (the 3D book), `tests/pictures.html` and `tests/items.html` (the pictures).

## Contributing

Teachers, parents, artists and programmers are all welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Licence

- Code: [MIT](LICENSE).
- Words, drawings and sound made for PagePlay: [CC BY 4.0](LICENSE-CONTENT.md).
- Third-party art, sounds and fonts keep their own licences, listed beside the files.

PagePlay is an independent project. It is not affiliated with, endorsed by or connected to NCERT, CBSE or any school.

Sister project: [Open Learning Games](https://github.com/frozenprakash/open-learning-games).
