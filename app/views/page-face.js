// Paints one face of the book on a canvas: a cover, a lesson page or a blank.
// The book module asks for a face; this file decides what it looks like.

import { centredText, roundedRect, FONT } from "./canvas-text.js";

const PAPER = "#fffdf6";
const INK = "#1d3557";
const MUTED = "#6b7a90";
const KINDS = {
  activity: { label: "Play", colour: "#e85d04" },
  listen: { label: "Listen", colour: "#2a9d8f" },
  together: { label: "Together", colour: "#8338ec" },
};

function drawPicture(ctx, image, centreX, centreY, size) {
  if (image) ctx.drawImage(image, centreX - size / 2, centreY - size / 2, size, size);
}

// A soft shadow along the edge where the page meets the spine.
function drawGutter(ctx, W, H, side) {
  const width = W * 0.07;
  const x = side === "right" ? 0 : W - width;
  const shade = ctx.createLinearGradient(x, 0, x + width, 0);
  const dark = "rgba(60, 40, 10, 0.16)";
  shade.addColorStop(0, side === "right" ? dark : "rgba(0,0,0,0)");
  shade.addColorStop(1, side === "right" ? "rgba(0,0,0,0)" : dark);
  ctx.fillStyle = shade;
  ctx.fillRect(x, 0, width, H);
}

export function drawCover(ctx, W, H, { book, image }) {
  ctx.fillStyle = book.colour;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(0, 0, W * 0.06, H);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${H * 0.11}px ${FONT}`;
  centredText(ctx, book.title, W / 2, H * 0.09, W * 0.84, H * 0.12, 2);
  ctx.font = `700 ${H * 0.045}px ${FONT}`;
  centredText(ctx, `Grade ${book.grade}`, W / 2, H * 0.23, W * 0.8, H * 0.05, 1);
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.56, W * 0.31, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.fill();
  drawPicture(ctx, image, W / 2, H * 0.56, W * 0.42);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${H * 0.042}px ${FONT}`;
  centredText(ctx, "PagePlay", W / 2, H * 0.88, W * 0.8, H * 0.05, 1);
}

export function drawNote(ctx, W, H, { side, lines }) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  drawGutter(ctx, W, H, side);
  let y = H * 0.3;
  lines.forEach((line, i) => {
    ctx.fillStyle = i === 0 ? INK : MUTED;
    ctx.font = `${i === 0 ? 800 : 600} ${H * (i === 0 ? 0.05 : 0.03)}px ${FONT}`;
    y = centredText(ctx, line, W / 2, y, W * 0.76, H * (i === 0 ? 0.062 : 0.042), 5) + H * 0.035;
  });
}

function drawStars(ctx, W, H, stars) {
  ctx.font = `${H * 0.055}px ${FONT}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#ffb703";
  ctx.fillText("★".repeat(stars), W * 0.95, H * 0.105);
}

function drawBadge(ctx, W, H, kind) {
  const { label, colour } = KINDS[kind] || KINDS.activity;
  const width = W * 0.5;
  const height = H * 0.085;
  const x = (W - width) / 2;
  const y = H * 0.815;
  roundedRect(ctx, x, y, width, height, height / 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${height * 0.56}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, W / 2, y + height / 2 + height * 0.04);
}

export function drawPage(ctx, W, H, { book, chapter, pageNo, data, stars, image, side }) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = chapter?.colour || book.colour;
  ctx.fillRect(0, 0, W, H * 0.085);
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${H * 0.036}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(chapter?.title || "", W / 2, H * 0.046);

  if (data) {
    drawPicture(ctx, image, W / 2, H * 0.37, W * 0.5);
    ctx.fillStyle = INK;
    ctx.font = `800 ${H * 0.062}px ${FONT}`;
    centredText(ctx, data.title, W / 2, H * 0.6, W * 0.84, H * 0.072, 2);
    drawBadge(ctx, W, H, data.kind);
    if (stars > 0) drawStars(ctx, W, H, stars);
  }

  ctx.fillStyle = MUTED;
  ctx.font = `700 ${H * 0.036}px ${FONT}`;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = side === "right" ? "right" : "left";
  ctx.fillText(String(pageNo), side === "right" ? W * 0.93 : W * 0.07, H * 0.965);
  drawGutter(ctx, W, H, side);
}
