// Draws hands holding up a number of fingers (0 to 10), as a small SVG.

const SKIN = "#f3c9a5";
const LINE = "#a9764f";
const FINGER_X = [14, 26, 38, 50]; // four fingers, left to right
const UP = { y: 4, height: 40 };
const DOWN = { y: 30, height: 14 };

function finger(x, raised) {
  const { y, height } = raised ? UP : DOWN;
  return `<rect x="${x}" y="${y}" width="10" height="${height}" rx="5" fill="${SKIN}" stroke="${LINE}" stroke-width="2"/>`;
}

// The thumb is drawn only when it is held out (the fifth finger).
// A folded thumb is tucked behind the palm, so it is never counted by mistake.
function thumb(raised, mirrored) {
  if (!raised) return "";
  const x = mirrored ? 56 : -4;
  const pivot = mirrored ? 60 : 12;
  const turn = mirrored ? 38 : -38;
  return `<rect x="${x}" y="44" width="20" height="10" rx="5" fill="${SKIN}" stroke="${LINE}" stroke-width="2" transform="rotate(${turn} ${pivot} 52)"/>`;
}

// One hand showing `count` fingers (0 to 5). The thumb is the fifth.
function hand(count, offsetX, mirrored) {
  const fingers = FINGER_X.map((x, i) => finger(x, mirrored ? 3 - i < count : i < count)).join("");
  const palm = `<rect x="10" y="38" width="54" height="40" rx="12" fill="${SKIN}" stroke="${LINE}" stroke-width="2"/>`;
  return `<g transform="translate(${offsetX} 0)">${thumb(count === 5, mirrored)}${fingers}${palm}</g>`;
}

export function handsEl(count) {
  const total = Math.max(0, Math.min(10, count));
  const twoHands = total > 5;
  const width = twoHands ? 168 : 84;
  const body = twoHands
    ? hand(5, 6, false) + hand(total - 5, 88, true)
    : hand(total, 6, false);
  const holder = document.createElement("span");
  holder.className = "hands";
  holder.innerHTML = `<svg viewBox="0 0 ${width} 84" role="img" aria-label="${total} fingers">${body}</svg>`;
  return holder;
}
