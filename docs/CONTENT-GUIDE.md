# Content guide: how to write a page

A page is one JSON file. No code. This guide is the contract between the people who write pages and the code that shows them.

## Where files go

```
content/cbse/grade-1/maths/
  book.json                     the book: title, colour, chapters and their page ranges
  chapter-03/
    page-018.json               one file per printed page, three-digit number
    page-019.json
```

Every printed page number of the book has exactly one page file, so a child can always find "their" page.

## The three kinds of page

### 1. `activity` – the child plays

```json
{
  "page": 20,
  "kind": "activity",
  "title": "Birds and fingers",
  "picture": "bird",
  "steps": [
    {
      "engine": "match",
      "say": "Match the birds to the fingers.",
      "data": { "rounds": [ ... ] }
    }
  ],
  "grownups": "Show a number with your fingers and ask your child to bring that many spoons."
}
```

- `steps` is a list. Most pages have one step. Use two or three when the book page practises more than one thing. Keep the whole page to about 6 to 12 rounds in total, two to five minutes.
- `engine` is the folder name of an activity engine. `data` is what that engine needs; the formats are in [ACTIVITY-GUIDE.md](ACTIVITY-GUIDE.md).
- `say` on a step is spoken when the step starts.

### 2. `listen` – a poem or story page in the book

We never copy the poem or story. We give the idea in our own few words and some things to talk about.

```json
{
  "page": 1,
  "kind": "listen",
  "title": "Where is the cat?",
  "picture": "cat",
  "say": "A cat is hiding. Is it on the chair? Is it under the bed? Let us look everywhere.",
  "talk": [
    "What is on your table right now?",
    "What is under your bed?"
  ],
  "grownups": "Read the poem in the book together and act out each line."
}
```

### 3. `together` – a craft, a game or a project to do with a grown-up

```json
{
  "page": 22,
  "kind": "together",
  "title": "Make a group",
  "picture": "girl",
  "say": "Play this with your friends or family.",
  "need": ["Three or more people", "Some open space"],
  "do": [
    "Walk around in a circle.",
    "One person claps and calls a number, like four.",
    "Quickly make groups of that many people."
  ],
  "grownups": "Start with small numbers and go up to nine."
}
```

## Fields every page has

| Field | Meaning |
|---|---|
| `page` | The printed page number. Must match the file name. |
| `kind` | `activity`, `listen` or `together`. |
| `title` | Two to five simple words, shown on the page in the book. Our own title, not the book's heading. |
| `picture` | One picture name for the page face (see below). |
| `say` | (listen, together) What the voice says when the page opens. |
| `grownups` | One short tip for a parent or teacher. |

## Pictures

Use only names from `assets/shared/pictures/pictures.json` (for example `bird`, `mango`, `ball`). If the picture you want is missing, pick the nearest one and list what you wanted in your pull request.

## Writing for a six-year-old

- The child cannot read yet. Everything important goes in a `say` line, which a voice speaks.
- Short sentences, twelve words at most. One idea each. Plain words.
- Say what to do: "Tap the bigger group." Not "Can you identify which group has more?"
- Hints explain: "Count again. Touch each bird as you count." Never "Wrong".
- Indian English spelling and everyday Indian things (mango, roti, auto, kite).

## Original content only

- Teach the same skill as the book page, with your own words, pictures and questions.
- Never copy the book's sentences, poems, stories, rhymes, character names or exercise questions.
- Numbers, letters and plain facts are free to use. If the book asks "5, _, 7", you may ask the same kind of question, with your own numbers or the same ones.
- Read [LEGAL.md](LEGAL.md).

## book.json

```json
{
  "id": "cbse/grade-1/maths",
  "title": "Maths",
  "grade": 1,
  "colour": "#3a86ff",
  "picture": "mango",
  "follows": "Joyful Mathematics, Class 1 (NCERT)",
  "firstPage": 1,
  "lastPage": 32,
  "chapters": [
    { "folder": "chapter-01", "title": "Where is it?", "picture": "cat", "pages": [1, 9] }
  ]
}
```

`lastPage` is the last page that has a page file, so the book can grow chapter by chapter. Chapter titles are our own.

## Check before you send

```
node tools/check-content.mjs
```

It checks every page file against these rules and against the engine's `schema.json`.
