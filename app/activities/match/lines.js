// Draws the lines that join matched tiles, on an SVG laid over the board.
// The board must be the tiles' positioned parent (position: relative).

const SVG = "http://www.w3.org/2000/svg";
// One colour per pair, so lines that cross can still be followed. Clear on light and dark.
const COLOURS = ["#e63946", "#3a86ff", "#f77f00", "#8338ec", "#2a9d8f"];

export function makeLines(board) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "match-lines");
  svg.setAttribute("aria-hidden", "true");
  board.append(svg);
  const links = []; // { from, to }: a left tile and the right tile it is joined to

  function draw() {
    svg.innerHTML = links
      .map(({ from, to }, i) => {
        const x1 = from.offsetLeft + from.offsetWidth;
        const y1 = from.offsetTop + from.offsetHeight / 2;
        const x2 = to.offsetLeft;
        const y2 = to.offsetTop + to.offsetHeight / 2;
        const colour = COLOURS[i % COLOURS.length];
        return `<g stroke="${colour}" fill="${colour}">`
          + `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`
          + `<circle cx="${x1}" cy="${y1}" r="7"/><circle cx="${x2}" cy="${y2}" r="7"/></g>`;
      })
      .join("");
  }

  // Tiles move when the phone is turned or the window changes size.
  const watcher = new ResizeObserver(draw);
  watcher.observe(board);

  return {
    join(from, to) {
      links.push({ from, to });
      draw();
    },
    stop() {
      watcher.disconnect();
    },
  };
}
