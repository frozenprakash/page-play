// Helpers for writing text on a canvas (used to paint the book's pages).

// Splits text into lines that fit a width.
export function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line) line = candidate;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

// Draws centred, wrapped text. Returns the y position below the last line.
export function centredText(ctx, text, centreX, top, maxWidth, lineHeight, maxLines) {
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  let y = top;
  for (const line of wrapLines(ctx, text, maxWidth, maxLines)) {
    ctx.fillText(line, centreX, y);
    y += lineHeight;
  }
  return y;
}

export function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

export const FONT = '"Baloo 2", "Nunito", "Segoe UI", Roboto, system-ui, sans-serif';
