// A shuffled copy of a list. The original is left alone.

export function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Shuffles, but never returns the list in its original order (when it can).
export function mixedUp(list) {
  if (list.length < 2) return [...list];
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const copy = shuffled(list);
    if (copy.some((value, i) => value !== list[i])) return copy;
  }
  return [...list].reverse();
}
