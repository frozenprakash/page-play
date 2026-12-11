# 📖 PagePlay

School books a child can play. Pick a book, turn the pages in 3D, tap a page, and it opens as a small activity that teaches what that page teaches.

It is free and runs in the browser on a phone or a computer. There are no ads, no accounts and no tracking.

**▶ Play now: https://frozenprakash.github.io/page-play/**

## Books

| Grade | Book | Pages | What it teaches |
|---|---|---|---|
| 1 | [🥭 Maths](https://frozenprakash.github.io/page-play/#/cbse/grade-1/maths) | 128 | Where things are, long and round, numbers to 100, making ten, adding and taking away to 20, measuring, patterns, parts of the day, equal groups, money, sorting and counting |
| 2 | [🪁 Maths](https://frozenprakash.github.io/page-play/#/cbse/grade-2/maths) | 137 | Counting in groups, solid and flat shapes, lines, numbers to 100, adding and taking away with tens and ones, measuring and weighing, times and sharing, seasons and time, money, picture charts |

The page numbers follow the NCERT *Joyful Mathematics* books used in many CBSE schools, so a child can open the same page here as in class.

## How it works

1. **Shelf:** pick a book.
2. **Book:** turn the pages, or jump straight to a page number.
3. **Page:** tap it. A voice reads out what to do.
4. **Activity:** a few short rounds. A wrong answer gets a gentle hint, and finishing puts stars on the page.

- **18 kinds of activity:** count, match, sort, trace, hop along a number strip, sums with carrying, sharing equally, reading a clock, picture charts and more.
- **Read aloud:** every question and hint has a recorded voice, so a child can play before they can read.
- **Private:** progress is saved only in the browser on that device. Clearing the site's data clears the stars.

## Run it on your computer

It is plain HTML, CSS and JavaScript. Any static web server works, for example:

```sh
python -m http.server 8000
```

Then open http://localhost:8000. The 3D book loads [three.js](https://threejs.org/) from the jsDelivr CDN, so it needs internet.

## Folder layout

```
index.html      the website's only page
app/            code: the shelf, the 3D book and the activities
content/        the pages, as data: board / grade / subject / chapter / page
assets/         pictures and voice
tools/          scripts that check the pages, make the voice and build the site
tests/          pages for trying one part on its own
```

Each kind of activity is written once. A page is a short data file that says which activities to use, with which numbers, words and pictures. Every push to `main` publishes the site.

## Licence

- **Code:** [MIT](LICENSE).
- **Words, questions and voice made for PagePlay:** [CC BY 4.0](LICENSE-CONTENT.md).
- **Pictures:** [Noto Emoji](https://github.com/googlefonts/noto-emoji) by Google, Apache 2.0. See the [picture credits](assets/shared/pictures/CREDITS.md).

PagePlay contains no textbook pages, pictures or exercises: every page is written from scratch to teach the same skill. It is an independent project, not affiliated with NCERT, CBSE or any school.

Sister project: [🎈 Open Learning Games](https://github.com/frozenprakash/open-learning-games).
