const { computeNext, clampEase } = require('../src/utils/schedule');

describe('schedule.computeNext boundaries', () => {
  test('empty card + again does not produce NaN', () => {
    const r = computeNext({}, 'again');
    expect(r.intervalDays).toBe(1);
    expect(r.lapses).toBe(1);
    expect(Number.isNaN(r.ease)).toBe(false);
  });

  test('empty card + hard does not produce NaN', () => {
    const r = computeNext({}, 'hard');
    expect(r.intervalDays).toBe(1);
    expect(Number.isNaN(r.ease)).toBe(false);
  });

  test('empty card + good works and lapses stays 0', () => {
    const r = computeNext({}, 'good');
    expect(r.intervalDays).toBe(3);
    expect(r.lapses).toBe(0);
  });

  test('ease floor is clamped at 1.3 after repeated hard', () => {
    let card = { ease: 1.4, intervalDays: 1, lapses: 0 };
    for (let i = 0; i < 5; i++) {
      card = computeNext(card, 'hard');
    }
    expect(card.ease).toBe(1.3);
  });

  test('ease ceiling is clamped at 2.5 after repeated easy', () => {
    let card = { ease: 2.4, intervalDays: 1, lapses: 0 };
    for (let i = 0; i < 5; i++) {
      card = computeNext(card, 'easy');
    }
    expect(card.ease).toBe(2.5);
  });

  test('invalid rating throws', () => {
    expect(() => computeNext({}, 'foo')).toThrow('Invalid rating');
    expect(() => computeNext({}, undefined)).toThrow('Invalid rating');
  });

  test('clampEase handles null/undefined safely', () => {
    expect(clampEase(null)).toBe(2.5);
    expect(clampEase(undefined)).toBe(2.5);
    expect(clampEase(1.0)).toBe(1.3);
    expect(clampEase(3.0)).toBe(2.5);
  });
});