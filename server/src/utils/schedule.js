const clampEase = (e) =>
  Math.min(2.5, Math.max(1.3, Number.isFinite(e) ? e : 2.5));

function computeNext(card, rating) {
  const safeCard = card || {};
  let ease = Number.isFinite(safeCard.ease) ? safeCard.ease : 2.5;
  let intervalDays = Number.isFinite(safeCard.intervalDays)
    ? safeCard.intervalDays
    : 0;
  let lapses = Number.isFinite(safeCard.lapses) ? safeCard.lapses : 0;

  if (rating === 'again') {
    intervalDays = 1;
    ease = clampEase(ease - 0.2);
    lapses += 1;
  } else if (rating === 'hard') {
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
    ease = clampEase(ease - 0.15);
  } else if (rating === 'good') {
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * ease));
  } else if (rating === 'easy') {
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * ease * 1.3));
    ease = clampEase(ease + 0.15);
  } else {
    throw new Error(`Invalid rating: ${rating}`);
  }

  const dueDate = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  return { ease, intervalDays, dueDate, lapses };
}

module.exports = { computeNext, clampEase };