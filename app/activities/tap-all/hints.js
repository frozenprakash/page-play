// What the voice says after a wrong try in tap-all, when the round has no hint of its own.
// `picked` is the set of positions the child has switched on.

export function defaultHint(round, picked) {
  if (round.answer) {
    if (picked.size === 0) return "Tap the ones that fit. Then tap the tick.";
    const extra = [...picked].some((position) => !round.answer.includes(position));
    if (extra) return "Some of these do not fit. Tap them again to take them off.";
    return "Good so far. There are more to find.";
  }
  if (picked.size === 0) return `Tap ${round.count}. Then tap the tick.`;
  return `You tapped ${picked.size}. We need ${round.count}.`;
}
