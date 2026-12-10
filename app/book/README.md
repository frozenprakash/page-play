# book

A book with soft, bending pages that a child turns by dragging, with a flat fallback. It knows nothing about lessons: the caller paints every "face" on a canvas. Demo: `tests/book.html` (add `?mode=flat` for the flat view).

```js
import { createBook } from "./app/book/book.js";
const book = createBook(container, { faceCount, startFace, drawFace(index, canvas), onFaceTap(index), onChange(visibleFaces), mode });
book.goTo(face, { animate: true }); book.next(); book.prev(); book.redraw(face); book.resize(); book.destroy();
book.visibleFaces; // [face] or [left, right]
book.kind;         // "3d" or "flat"
```

- The container needs a size of its own; the book fills it. Wider than tall (1.2 : 1 or more) shows an open book of two faces, anything else shows one face. Face 0 is the front cover, the last face is the back cover.
- `drawFace` is called when a face is first needed, with a 3:4 canvas (768x1024, or 576x768 on a phone with little memory) already filled with paper white. Call `book.redraw(face)` when its data arrives later.
- `onChange` is called once just after the book is made, then each time it comes to rest on different faces. A tap during a turn is not reported. To turn on a tap, call `book.next()` from `onFaceTap`.
- `mode`: `"auto"` (3D if WebGL works and the user has not asked for reduced motion), `"3d"`, or `"flat"`. Left and Right arrow keys turn the page unless the focus is in a text box.
- Files: `book.js` picks the view; `book-3d.js`, `pages.js`, `sheet.js`, `turn.js`, `backdrop.js` are the 3D view; `book-flat.js` is the fallback; `state.js`, `layout.js`, `faces.js`, `input.js` are shared. `style.css` is added to the page by `book.js`.
