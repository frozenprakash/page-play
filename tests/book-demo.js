// Demo for app/book: a 40-face book of numbered pastel pages.
// Open tests/book.html, or tests/book.html?mode=flat for the flat view.

import { createBook } from "../app/book/book.js";

const FACE_COUNT = 40;
const params = new URLSearchParams(location.search);
const log = document.getElementById("log");
const info = document.getElementById("info");
let paintRound = 0; // changes the look a little on each "Redraw"

function say(text) {
  log.textContent = `${text}\n${log.textContent}`.slice(0, 2000);
}

function drawCover(ctx, w, h, index) {
  ctx.fillStyle = index === 0 ? "#2f6f8f" : "#8f4f2f";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#ffe9a8";
  ctx.lineWidth = w * 0.015;
  ctx.strokeRect(w * 0.06, w * 0.06, w * 0.88, h - w * 0.12);
  ctx.fillStyle = "#ffe9a8";
  ctx.font = `bold ${w * 0.13}px Georgia, serif`;
  ctx.fillText(index === 0 ? "Demo Book" : "The End", w / 2, h * 0.4);
  ctx.font = `${w * 0.06}px Georgia, serif`;
  ctx.fillText(`face ${index}`, w / 2, h * 0.52);
}

function drawPage(ctx, w, h, index) {
  ctx.fillStyle = `hsl(${(index * 47 + paintRound * 90) % 360} 70% 88%)`;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(0, 0, 0, 0.07)";
  for (let y = h * 0.72; y < h * 0.9; y += h * 0.04) ctx.fillRect(w * 0.12, y, w * 0.76, h * 0.012);
  ctx.fillStyle = "#3a2c12";
  ctx.font = `bold ${w * 0.5}px system-ui, sans-serif`;
  ctx.fillText(String(index), w / 2, h * 0.42);
  ctx.font = `${w * 0.05}px system-ui, sans-serif`;
  ctx.fillText(index % 2 ? "back of a sheet" : "front of a sheet", w / 2, h * 0.66);
  ctx.textAlign = "left";
  ctx.fillText("top left", w * 0.04, h * 0.05);
  ctx.textAlign = "right";
  ctx.fillText("bottom right", w * 0.96, h * 0.97);
}

function drawFace(index, canvas) {
  const ctx = canvas.getContext("2d");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (index === 0 || index === FACE_COUNT - 1) drawCover(ctx, canvas.width, canvas.height, index);
  else drawPage(ctx, canvas.width, canvas.height, index);
}

const book = createBook(document.getElementById("book"), {
  faceCount: FACE_COUNT,
  startFace: Number(params.get("start")) || 0,
  mode: params.get("mode") || "auto",
  drawFace,
  onFaceTap: (index) => say(`tap face ${index}`),
  onChange(faces) {
    say(`onChange [${faces.join(", ")}]`);
    info.textContent = `${book.kind} · showing ${faces.join(" and ")}`;
  },
});

document.getElementById("prev").onclick = () => book.prev();
document.getElementById("next").onclick = () => book.next();
document.getElementById("go25").onclick = () => book.goTo(25, { animate: true });
document.getElementById("redraw").onclick = () => {
  paintRound++;
  for (const face of book.visibleFaces) book.redraw(face);
};

window.book = book; // for poking at it from the console and from tests
