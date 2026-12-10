// The "open a ten" button: a picture of one tied bundle, an arrow, and ten loose sticks.
// A picture, not words, because the child cannot read yet.

const STICK = 'fill="#e9b872" stroke="#9a6a3c" stroke-width="0.7"'; // the same sticks as ../shared/bundles.js

function stick(x, y, height, turn = 0) {
  const spin = turn ? ` transform="rotate(${turn} ${x + 1.5} ${y + height / 2})"` : "";
  return `<rect x="${x}" y="${y}" width="3" height="${height}" rx="1.5" ${STICK}${spin}/>`;
}

function picture() {
  let tied = "";
  let loose = "";
  for (let i = 0; i < 10; i += 1) {
    tied += stick(3 + i * 3.1, 5 + (i % 3), 38 - (i % 3));
    // Loose sticks lean a little each way, so they look untied.
    loose += stick(62 + i * 5.2, 6, 36, ((i * 7) % 11) - 5);
  }
  const band =
    '<rect x="1.5" y="21" width="34" height="8" rx="3" fill="#e63946" stroke="#a81f2b" stroke-width="0.8"/>' +
    '<circle cx="18.5" cy="25" r="2.6" fill="#ffd23f" stroke="#a81f2b" stroke-width="0.6"/>';
  const arrow =
    '<path d="M40 25h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  return `<svg viewBox="0 0 118 48" aria-hidden="true">${tied}${band}${arrow}${loose}</svg>`;
}

export function openTenButton(el, onOpen) {
  const button = el("button", { class: "tile col-open", type: "button", "aria-label": "Open a ten" });
  button.innerHTML = picture();
  button.addEventListener("click", () => {
    button.disabled = true;
    onOpen();
  });
  return button;
}
