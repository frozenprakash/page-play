// The "scatter" layout: numbers spread around a square; a line joins them as they are tapped.

import { scatterSpots } from "./spots.js";

// Adds the newest point to the line and lets only the new piece draw itself in.
function grow(line, points) {
  let length = 0;
  let before = 0;
  for (let i = 1; i < points.length; i += 1) {
    before = length;
    length += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  }
  line.setAttribute("points", points.map((p) => `${p.x},${p.y}`).join(" "));
  line.style.transition = "none";
  line.style.strokeDasharray = length;
  line.style.strokeDashoffset = length - before;
  line.getBoundingClientRect(); // make the browser take in the starting point
  line.style.transition = "";
  line.style.strokeDashoffset = 0;
}

export function drawScatter({ wanted, tap, api }) {
  const { el } = api.tools;
  // More than sixteen numbers need smaller circles to fit the square.
  const area = el("div", { class: wanted.length > 16 ? "order-area is-crowded" : "order-area" });
  area.innerHTML = '<svg class="order-path" viewBox="0 0 100 100" aria-hidden="true"><polyline points=""/></svg>';
  const line = area.querySelector("polyline");
  const spots = scatterSpots(wanted);
  const joined = [];

  wanted.forEach((number, i) => {
    const spot = spots[i];
    const tile = el("button", {
      class: "tile order-dot",
      type: "button",
      text: String(number),
      style: `left:${spot.x}%;top:${spot.y}%`,
    });
    tile.addEventListener("click", () => {
      if (tile.classList.contains("is-right") || !tap(number, tile)) return;
      tile.classList.add("is-right");
      joined.push(spot);
      grow(line, joined);
    });
    area.append(tile);
  });
  api.stage.append(area);
}
