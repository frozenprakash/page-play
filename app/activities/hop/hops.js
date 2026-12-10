// Shows the hops one by one: the hopper jumps to the next cell and an arc is drawn for each jump.

const SVG = "http://www.w3.org/2000/svg";
const STEPS = [0, 0.2, 0.4, 0.6, 0.8, 1]; // how far along a jump each animation frame is

// The see-through layer over the strip that the arcs are drawn on.
export function arcLayer() {
  const layer = document.createElementNS(SVG, "svg");
  layer.setAttribute("class", "hop-arcs");
  layer.setAttribute("aria-hidden", "true");
  return layer;
}

// Where the hopper stands on a cell: the middle of the bottom of its perch, measured inside the strip.
function footOf(cell, strip) {
  const perch = cell.firstElementChild.getBoundingClientRect();
  const box = strip.getBoundingClientRect();
  return { x: perch.left + perch.width / 2 - box.left, y: perch.bottom - box.top, height: perch.height };
}

const mix = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
// A point on the curve from a to b that bends towards c. `t` runs from 0 to 1.
const along = (a, c, b, t) => mix(mix(a, c, t), mix(c, b, t), t);

// Resolves when the animation ends, also if it was cut short.
const finished = (animation) => animation.finished.catch(() => {});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Draws one curve from a to b bending towards c, and moves the hopper along it.
// `home` is the foot of the cell the hopper is in. `fade` is "out" or "in" for half jumps.
function glide({ arcs, hopper }, [a, c, b], home, time, fade) {
  const arc = document.createElementNS(SVG, "path");
  arc.setAttribute("d", `M${a.x} ${a.y} Q${c.x} ${c.y} ${b.x} ${b.y}`);
  arc.setAttribute("pathLength", "1");
  arcs.append(arc);
  arc.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: time });

  const frames = STEPS.map((t) => {
    const p = along(a, c, b, t);
    const opacity = fade === "out" ? 1 - t : fade === "in" ? t : 1;
    return { transform: `translate(${p.x - home.x}px, ${p.y - home.y}px)`, opacity };
  });
  return finished(hopper.animate(frames, { duration: time }));
}

// Hops from `from` to `to`, one cell at a time. `cells` is every cell in strip order, and
// `from` and `to` are places in that list. `ended()` says the round is over, so stop.
export async function playHops(parts) {
  const { strip, cells, hopper, from, to, sfx, ended } = parts;
  const step = to > from ? 1 : -1;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Many hops go faster, so a long run does not drag.
  const time = calm ? 40 : Math.max(200, Math.min(440, 2600 / Math.abs(to - from)));
  const pitch = footOf(cells[1], strip).x - footOf(cells[0], strip).x; // from one cell to the next

  for (let at = from; at !== to; at += step) {
    if (ended()) return;
    const a = footOf(cells[at], strip);
    const b = footOf(cells[at + step], strip);
    const up = a.height * 1.3; // the bend point; the curve itself rises half as high
    const beyond = { x: a.x + step * pitch, y: a.y }; // where the next cell would be in this row
    const before = { x: b.x - step * pitch, y: b.y };
    const peak = (p, q) => ({ x: (p.x + q.x) / 2, y: p.y - up });

    if (Math.abs(a.y - b.y) < 1) {
      await glide(parts, [a, peak(a, b), b], a, time);
    } else {
      // The next cell is in the other row: half a jump off the end of this row,
      // then half a jump in at the start of the other one.
      const c1 = peak(a, beyond);
      await glide(parts, [a, mix(a, c1, 0.5), along(a, c1, beyond, 0.5)], a, time * 0.6, "out");
      if (ended()) return;
      cells[at + step].firstElementChild.append(hopper);
      const c2 = peak(before, b);
      await glide(parts, [along(before, c2, b, 0.5), mix(c2, b, 0.5), b], b, time * 0.6, "in");
    }
    if (ended()) return;
    cells[at + step].firstElementChild.append(hopper);
    sfx("tap");
    await wait(calm ? 0 : 90);
  }
}
