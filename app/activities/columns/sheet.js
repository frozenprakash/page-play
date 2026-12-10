// The written sum: T and O headings, one number above the other, a line, and two answer boxes.
// This file only draws it and changes what it shows; index.js decides when.

const ROW = { head: 1, above: 2, top: 3, bottom: 4, line: 5, answer: 6 };
const COLUMN = { sign: 1, rupee: 2, tens: 3, ones: 4 };

// A number as its two written digits. A number below ten has no tens digit.
const written = (n) => ({ tens: n >= 10 ? Math.floor(n / 10) : "", ones: n % 10 });

export function buildSheet(el, { a, b, sign, rupees }) {
  const sum = el("div", { class: "col-sum" });
  const put = (row, column, attrs, ...children) => {
    const node = el("span", { ...attrs, style: `grid-area:${ROW[row]} / ${COLUMN[column]}` }, ...children);
    sum.append(node);
    return node;
  };
  const cell = (row, column, text, extra = "") => put(row, column, { class: `col-cell ${extra}`.trim(), text: String(text) });

  // A soft band behind each column, so tens and ones look like two separate places.
  for (const column of ["tens", "ones"]) {
    sum.append(el("span", { class: `col-band is-${column}`, style: `grid-area:1 / ${COLUMN[column]} / 7 / auto` }));
  }
  cell("head", "tens", "T", "col-head");
  cell("head", "ones", "O", "col-head");

  const top = written(a);
  const bottom = written(b);
  const topTens = cell("top", "tens", top.tens);
  const topOnes = cell("top", "ones", top.ones);
  cell("bottom", "sign", sign, "col-sign");
  cell("bottom", "tens", bottom.tens);
  cell("bottom", "ones", bottom.ones);
  if (rupees) for (const row of ["top", "bottom", "answer"]) cell(row, "rupee", "₹", "col-rupee");
  sum.append(el("span", { class: "col-line", style: `grid-area:${ROW.line} / 1 / auto / -1` }));

  // The small place above the tens: a carried 1 lands here, or the tens that are left after opening a ten.
  const above = cell("above", "tens", "", "col-above");
  const boxes = {
    tens: put("answer", "tens", { class: "col-box", role: "img", "aria-label": "tens" }),
    ones: put("answer", "ones", { class: "col-box", role: "img", "aria-label": "ones" }),
  };

  return {
    node: sum,
    boxes,
    // Marks which box the next digit goes into. `locked` greys a box that cannot be filled yet.
    setActive(place, locked = false) {
      for (const [name, box] of Object.entries(boxes)) {
        box.classList.toggle("is-active", name === place && !locked);
        box.classList.toggle("is-locked", name === place && locked);
      }
    },
    fill(place, digit, faint = false) {
      boxes[place].textContent = String(digit);
      boxes[place].classList.remove("is-active");
      boxes[place].classList.add("is-right");
      // A nought in front of the answer is written pale, so "07" still reads as 7.
      boxes[place].classList.toggle("is-faint", faint);
    },
    // Carrying: a small 1 flies from the ones box to the top of the tens column.
    carry() {
      above.textContent = "1";
      const from = boxes.ones.getBoundingClientRect();
      const to = above.getBoundingClientRect();
      above.style.setProperty("--dx", `${from.left + from.width / 2 - (to.left + to.width / 2)}px`);
      above.style.setProperty("--dy", `${from.top + from.height / 2 - (to.top + to.height / 2)}px`);
      above.classList.add("is-flying");
    },
    // Opening a ten: the tens digit is crossed out with one less written above it,
    // and a small 1 in front of the ones digit makes it ten more (3 becomes 13).
    openTen() {
      topTens.classList.add("is-crossed");
      above.textContent = String(Math.floor(a / 10) - 1);
      above.classList.add("is-new");
      topOnes.prepend(el("span", { class: "col-extra is-new", text: "1" }));
    },
  };
}
