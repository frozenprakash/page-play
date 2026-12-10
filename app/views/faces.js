// Decides what each face of a book is (cover, note, lesson page, blank, back)
// and paints it, fetching page data and pictures as they are needed.

import { chapterOf, loadPage, peekPage } from "../core/loader.js";
import { loadPicture } from "../core/pictures.js";
import { getStars } from "../core/progress.js";
import { drawCover, drawNote, drawPage } from "./page-face.js";

const FRONT_FACES = 2; // the cover and the note inside it

export function makeFaces(book, requestRedraw) {
  const pageCount = book.lastPage - book.firstPage + 1;
  const needsBlank = (FRONT_FACES + pageCount) % 2 === 0;
  const faceCount = FRONT_FACES + pageCount + (needsBlank ? 2 : 1);
  const images = new Map(); // picture name -> image, once loaded

  const faceOfPage = (page) => page - book.firstPage + FRONT_FACES;
  const pageOfFace = (face) => {
    const page = face - FRONT_FACES + book.firstPage;
    return face >= FRONT_FACES && page <= book.lastPage ? page : null;
  };

  // The image if it is ready; otherwise starts loading it and redraws later.
  function imageFor(name, face) {
    if (!name) return null;
    if (images.has(name)) return images.get(name);
    loadPicture(name).then((image) => {
      images.set(name, image);
      if (image) requestRedraw(face);
    });
    return null;
  }

  function draw(face, canvas) {
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const side = face % 2 === 0 ? "right" : "left";
    const page = pageOfFace(face);

    if (face === 0) return drawCover(ctx, W, H, { book, image: imageFor(book.picture, face) });
    if (face === 1) {
      return drawNote(ctx, W, H, {
        side,
        lines: [
          "Turn the page. Tap a page to play.",
          `The page numbers follow ${book.follows}.`,
          "PagePlay is an independent project. It is not affiliated with NCERT or CBSE.",
        ],
      });
    }
    if (face === faceCount - 1) return drawCover(ctx, W, H, { book, image: imageFor(book.picture, face) });
    if (page == null) return drawNote(ctx, W, H, { side, lines: ["More pages are coming soon."] });

    const data = peekPage(book.id, page);
    if (!data) loadPage(book, page).then((loaded) => loaded && requestRedraw(face));
    drawPage(ctx, W, H, {
      book,
      chapter: chapterOf(book, page),
      pageNo: page,
      data,
      stars: getStars(book.id, page),
      image: data ? imageFor(data.picture, face) : null,
      side,
    });
  }

  return { faceCount, faceOfPage, pageOfFace, draw };
}
