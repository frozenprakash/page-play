// Works out which number belongs in each gap of a sequence, and makes a tray when none is given.

// The sequence with every gap filled in, by counting on in the same steps as the numbers shown.
// The steps must all be the same size (ones, twos, tens, forwards or backwards).
export function filledIn(sequence, tray) {
  const known = sequence.flatMap((value, at) => (value == null ? [] : [{ at, value }]));
  const first = known[0] || { at: 0, value: 1 };
  const last = known.at(-1) || first;
  const fill = (step) => sequence.map((value, at) => value ?? first.value + (at - first.at) * step);
  if (last.at > first.at) return fill((last.value - first.value) / (last.at - first.at));

  // With only one number shown the line could go up or down, in ones or in bigger steps.
  // The tray tells which: the right step is one whose missing numbers are all in the tray.
  if (!tray) return fill(1);
  const gap = sequence.findIndex((value, at) => value == null && at !== first.at);
  const steps = [1, -1, ...tray.map((number) => (number - first.value) / (gap - first.at))];
  const fits = (step) => fill(step).every((number, at) => sequence[at] != null || tray.includes(number));
  return fill(steps.find(fits) || 1);
}

// The missing numbers plus one or two wrong numbers from close by.
export function makeTray(sequence, full) {
  const missing = full.filter((_, at) => sequence[at] == null);
  const step = Math.abs(full[1] - full[0]) || 1;
  const top = Math.max(100, ...full); // a line that stays within 100 gets no wrong number past 100
  const nearby = [Math.max(...full) + step, Math.min(...full) - step, ...missing.flatMap((n) => [n + 1, n - 1])]
    .filter((n, at, all) => n >= 0 && n <= top && !full.includes(n) && all.indexOf(n) === at);
  return [...missing, ...nearby.slice(0, missing.length > 2 ? 1 : 2)];
}
