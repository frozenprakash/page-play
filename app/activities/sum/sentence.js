// The written number sentence: "3 + 2 = ?", "14 − ? = 6", "4 × 3 = ?" or "3 + 3 + 3 + 3 = ?".

// A sentence with more than this many numerals and signs is "long": style.css then
// picks a letter size that keeps it on one line. Sums up to 20 never get there.
const LONG = 6;

export function sentenceEl(el, sum) {
  const number = (value) => el("span", { class: "sum-num", text: String(value) });
  const sign = (text) => el("span", { class: "sum-sign", text });
  const ask = el("span", { class: "sum-ask", text: "?" });
  let parts;
  if (sum.repeat) {
    // Multiplying written as adding: the size of one group, once for every group.
    parts = [];
    for (let i = 0; i < sum.a; i += 1) parts.push(i > 0 && sign("+"), number(sum.b));
    parts = [...parts.filter(Boolean), sign("="), ask];
  } else {
    parts = [number(sum.a), sign(sum.op), sum.part ? ask : number(sum.b), sign("="), sum.part ? number(sum.result) : ask];
  }
  const sentence = el("div", { class: "sum-sentence" }, parts);

  const letters = parts.reduce((total, part) => total + (part === ask ? 0 : part.textContent.length), 0);
  if (letters > LONG) {
    // About how wide the sentence is, in letter heights: numerals and signs, the question box, the gaps.
    sentence.style.setProperty("--len", (letters * 0.64 + 1.9 + (parts.length - 1) * 0.2).toFixed(2));
    sentence.classList.add("is-long");
  }
  return sentence;
}
