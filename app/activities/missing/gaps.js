// Works out which number belongs in each gap of a sequence, and makes a tray when none is given.

// The sequence with every gap filled in, by counting on in the same steps as the numbers shown.
export function filledIn(sequence, tray) {
  const known = sequence.flatMap((value, at) => (value == null ? [] : [{ at, value }]));
  const first = known[0] || { at: 0, value: 1 };
  const last = known.at(-1) || first;
  let step = last.at > first.at ? (last.value - first.value) / (last.at - first.at) : 1;
  const fill = () => sequence.map((value, at) => value ?? first.value + (at - first.at) * step);

  // With only one number shown the line could run either way: the tray tells which.
  const missing = (full) => full.filter((_, at) => sequence[at] == null);
  if (known.length < 2 && tray && !missing(fill()).every((n) => tray.includes(n))) {
    step = -1;
    if (!missing(fill()).every((n) => tray.includes(n))) step = 1;
  }
  return fill();
}

// The missing numbers plus one or two wrong numbers from close by.
export function makeTray(sequence, full) {
  const missing = full.filter((_, at) => sequence[at] == null);
  const step = Math.abs(full[1] - full[0]) || 1;
  const nearby = [Math.max(...full) + step, Math.min(...full) - step, ...missing.flatMap((n) => [n + 1, n - 1])]
    .filter((n, at, all) => n >= 0 && !full.includes(n) && all.indexOf(n) === at);
  return [...missing, ...nearby.slice(0, missing.length > 2 ? 1 : 2)];
}
