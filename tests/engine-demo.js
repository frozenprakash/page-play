// Runs one engine with its demo data. Used while building and testing engines.

import { playSteps, starsFor } from "../app/activities/host.js";

const name = new URLSearchParams(location.search).get("engine") || "choose";
const root = document.getElementById("activity");
document.getElementById("title").textContent = `Engine demo: ${name}`;

const response = await fetch(`../app/activities/${name}/demo.json`);
if (!response.ok) {
  root.textContent = `No demo.json found for "${name}".`;
} else {
  const demo = await response.json();
  playSteps(root, [{ engine: name, say: demo.say, data: demo.data }], {
    onFinish(result) {
      root.dataset.finished = "yes";
      root.textContent = `Finished: ${result.rounds} rounds, ${result.mistakes} mistakes, ${starsFor(result)} stars.`;
    },
  });
}
