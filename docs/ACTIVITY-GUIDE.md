# Activity guide: engines and their data

An activity engine is a small, reusable game mechanic. It gets data, shows rounds, and reports right and wrong. It knows nothing about books, grades or pages.

This file is the contract: the data format of every engine, and how to write one.

## Items: the things an engine can show

Everywhere this guide says *item*, it means one of these. `app/activities/shared/items.js` turns an item into an element.

| Item | Shows |
|---|---|
| `{ "picture": "bird" }` | one picture |
| `{ "picture": "bird", "count": 4 }` | a group of 4 birds. Optional `"layout"`: `"row"`, `"grid"` (default) or `"scatter"` |
| `{ "number": 5 }` | the numeral 5 on a card |
| `{ "text": "under" }` | a word on a card |
| `{ "fingers": 7 }` | hands holding up 7 fingers (0 to 10) |
| `{ "dots": 6 }` | 6 dots in a dice-like pattern (0 to 10) |
| `{ "colour": "red" }` | a colour patch. Names: red, orange, yellow, green, blue, purple, pink, brown, black, white |
| `{ "scene": { "thing": "cat", "where": "on", "place": "chair" } }` | a small position picture. `where`: `on`, `under`, `inside`, `outside`, `above`, `below`, `beside` |

Any item may also carry `"label": "ball"`, a word shown under it and spoken when tapped.

## Rounds

Every engine's data is `{ "rounds": [ ... ] }`. Every round may have:

- `"say"`: the question, spoken and shown. Required on the first round; later rounds reuse the previous `say` if they leave it out.
- `"hint"`: what the voice says after a wrong try. Optional; there is a kind default.

## The engines

### `choose` – tap the right one

```json
{ "say": "Which group has more?",
  "show": [ { "scene": { "thing": "cat", "where": "under", "place": "bed" } } ],
  "options": [ { "picture": "apple", "count": 6 }, { "picture": "banana", "count": 9 } ],
  "answer": 1,
  "hint": "Count each group. Nine is more than six." }
```

- `show` (optional): items displayed above the options, as the thing being asked about.
- `options`: 2 to 4 items.
- `answer`: the position of the right option, counting from 0. A list such as `[0, 2]` means the child must pick all of those.

### `count` – count, then tap the number

```json
{ "say": "How many fish?",
  "show": [ { "picture": "boat", "count": 2 }, { "picture": "fish", "count": 3 } ],
  "answer": 3,
  "choices": [2, 3, 4] }
```

- `show`: one or more items to count from.
- `answer`: the right number. `choices`: 3 or 4 numbers including the answer.

### `match` – join each thing on the left to its partner on the right

```json
{ "say": "Match the birds to the fingers.",
  "pairs": [
    { "left": { "picture": "bird", "count": 4 }, "right": { "fingers": 4 } },
    { "left": { "picture": "bird", "count": 7 }, "right": { "fingers": 7 } }
  ] }
```

- `pairs`: 2 to 5 pairs. The right side is shuffled when shown. The child taps a left item, then its partner.

### `order` – tap the numbers in order

```json
{ "say": "Tap the numbers from smallest to biggest.",
  "cards": [2, 8, 3, 5, 6],
  "direction": "up",
  "layout": "row" }
```

- `cards`: 3 to 9 different numbers.
- `direction`: `"up"` (smallest first, default) or `"down"`.
- `layout`: `"row"` (cards move into a line of slots as they are tapped, default) or `"scatter"` (numbers spread around; a path is drawn between them as they are tapped, like joining dots).

### `missing` – fill the gaps in a number line

```json
{ "say": "Which numbers are missing?",
  "sequence": [null, 5, 6, null, 8],
  "tray": [3, 4, 7, 9] }
```

- `sequence`: numbers in order, with `null` for each gap. 1 to 3 gaps.
- `tray` (optional): the numbers offered. Must include every missing number. Left out, the engine makes one.

### `sort` – put each thing where it belongs

```json
{ "say": "Does it roll or slide?",
  "bins": [ { "label": "Rolls", "picture": "ball" }, { "label": "Slides", "picture": "book" } ],
  "items": [
    { "item": { "picture": "orange" }, "bin": 0 },
    { "item": { "picture": "box" }, "bin": 1 },
    { "item": { "picture": "wheel" }, "bin": 0 }
  ] }
```

- `bins`: 2 or 3 places. Each has a `label` and an optional `picture`. Give every bin a picture when you can: the child cannot read the label.
- `items`: 3 to 8 things, each with the position of its bin, counting from 0. The child taps a thing, then a bin (dragging also works).

### `tap-all` – tap every one that fits

```json
{ "say": "Tap the bogies after the red one.",
  "items": [ { "picture": "engine" }, { "picture": "bogie" }, { "picture": "bogie", "label": "red" }, { "picture": "bogie" }, { "picture": "bogie" } ],
  "answer": [3, 4],
  "layout": "row" }
```

Two ways to say what is right:

- `"answer": [3, 4]`: exactly these positions (counting from 0).
- `"count": 8`: any 8 of the items, for "colour 8 stars". Then the items are usually all the same.

`layout`: `"row"` (default, wraps on a phone) or `"grid"`. A "Done" button checks the answer.

### `trace` – trace a number with a finger

```json
{ "say": "Trace the number three.",
  "glyph": "3",
  "show": [ { "picture": "fish", "count": 3 } ] }
```

- `glyph`: one of `"0"` to `"9"`.
- `show` (optional): items shown beside the big number.

## Writing an engine

An engine is a folder under `app/activities/`:

```
app/activities/choose/
  index.js        the engine (default export)
  style.css       its styles
  schema.json     JSON Schema for one round of its data
  demo.json       sample data: { "say": "...", "data": { "rounds": [...] } }
  README.md       two or three lines: what it is for
```

`index.js`:

```js
import { runRounds } from "../shared/rounds.js";
import { renderItem } from "../shared/items.js";
import { useStyle } from "../shared/style.js";

useStyle(import.meta.url); // loads style.css from this folder, once

export default {
  start(ctx) {
    return runRounds(ctx, (round, api) => {
      // Build the round inside api.stage (an empty element).
      // Call api.correct() once, when the child has got it right.
      // Call api.wrong() or api.wrong("a hint") for each mistake.
    });
  },
};
```

What you are given:

| Name | What it is |
|---|---|
| `ctx.root` | the element the activity lives in |
| `ctx.data` | this step's `data` |
| `ctx.tools.say(text)` | speak a line; returns a promise |
| `ctx.tools.sfx(name)` | a short sound: `"tap"`, `"good"`, `"oops"`, `"win"` |
| `ctx.tools.el(tag, attrs, ...children)` | make an element. `attrs` may hold `class`, `text`, `onclick`, `dataset`, any attribute |
| `api.stage` | empty element for this round |
| `api.correct()` | the round is done; the runner cheers and moves on |
| `api.wrong(hint)` | a mistake; the runner shakes the stage and gives the hint |
| `api.onCleanup(fn)` | run `fn` when the round ends (remove listeners, stop timers) |
| `renderItem(item, tools)` | element for an item |

The runner speaks and shows `round.say`, counts mistakes, moves between rounds and reports the result. An engine never does those itself.

Shared looks (in `app/ui/activity.css`): give tappable tiles the class `tile`; add `is-picked`, `is-right` or `is-wrong` to show state; `tile-row` and `tile-grid` lay tiles out.

Rules:

- One job per file, 200 lines as the aim, 300 as the limit. Split helpers into their own files in the engine's folder.
- Pointer events only (`pointerdown`, `click`), so touch and mouse both work. Tap targets at least 56 px.
- Everything must fit a 360 px wide phone held upright, without sideways scrolling.
- No text the child must read to succeed.
- No network requests, no storage, no knowledge of pages or books.

Try an engine on its own at `tests/engine.html?engine=<name>`, which runs its `demo.json`.
