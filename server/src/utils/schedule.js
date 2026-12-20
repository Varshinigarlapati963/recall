const clampEase = (e) => Math.min(2.5, Math.max(1.3, e));

function computeNext(card, rating) {
  let { ease, intervalDays, lapses } = card;

  if (rating === 'again') {
    intervalDays = 1;
    ease = clampEase(ease - 0.2);
    lapses += 1;
  } else if (rating === 'hard') {
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    ease = clampEase(ease - 0.15);
  } else if (rating === 'good') {
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * ease));
  } else if (rating === 'easy') {
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * ease * 1.3));
    ease = clampEase(ease + 0.15);
  }

  const dueDate = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000);
  return { ease, intervalDays, dueDate, lapses };
}

module.exports = { computeNext, clampEase };