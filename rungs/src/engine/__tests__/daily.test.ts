import { DAILY_EPOCH, dailyNumber, dailyPuzzle, utcDateKey } from '../daily';

describe('daily puzzle', () => {
  it('same date gives the same puzzle every time', () => {
    expect(dailyPuzzle('2027-03-14')).toEqual(dailyPuzzle('2027-03-14'));
  });

  it('different days give different puzzles', () => {
    const keys = new Set<string>();
    for (let day = 1; day <= 28; day++) {
      const p = dailyPuzzle(`2027-02-${String(day).padStart(2, '0')}`);
      keys.add(`${p.start}-${p.target}`);
    }
    expect(keys.size).toBe(28);
  });

  it('numbers days from the epoch, starting at #1', () => {
    expect(dailyNumber(DAILY_EPOCH)).toBe(1);
    expect(dailyNumber('2026-11-17')).toBe(2);
    expect(dailyNumber('2027-11-16')).toBe(366);
  });

  it('follows the weekly difficulty rhythm', () => {
    expect(dailyPuzzle('2026-11-16').difficulty).toBe('easy');
    expect(dailyPuzzle('2026-11-18').difficulty).toBe('medium');
    expect(dailyPuzzle('2026-11-21').difficulty).toBe('hard');
  });

  it.each([
    ['2026-12-05T23:30:00Z', '2026-12-05', 'daily-v1-20', 'eager', 'basis'],
    ['2026-12-06T00:00:00Z', '2026-12-06', 'daily-v1-21', 'combo', 'level'],
    ['2026-12-06T00:30:00Z', '2026-12-06', 'daily-v1-21', 'combo', 'level'],
    ['2026-12-06T09:00:00+14:00', '2026-12-05', 'daily-v1-20', 'eager', 'basis'],
  ])('uses the UTC day for %s', (instant, dateKey, id, start, target) => {
    const key = utcDateKey(new Date(instant));
    expect(key).toBe(dateKey);
    expect(dailyPuzzle(key)).toMatchObject({ dateKey, id, start, target });
  });

  it('keeps a single Daily through the London spring clock change', () => {
    const instants = [
      '2027-03-27T23:59:59+00:00',
      '2027-03-28T00:00:00+00:00',
      '2027-03-28T00:59:59+00:00',
      '2027-03-28T02:00:00+01:00',
      '2027-03-29T00:59:59+01:00',
      '2027-03-29T01:00:00+01:00',
    ];
    const ids = instants.map((instant) => dailyPuzzle(utcDateKey(new Date(instant))).id);
    expect(ids).toEqual([132, 133, 133, 133, 133, 134].map((n) => `daily-v1-${n}`));
  });

  it.each(['2026-11-01', '2026-11-15', '2026-11-16'])('returns Daily #1 for %s', (key) => {
    const first = dailyPuzzle(DAILY_EPOCH);
    expect(first).toMatchObject({ id: 'daily-v1-1', number: 1, dateKey: DAILY_EPOCH });
    expect(dailyPuzzle(key)).toEqual(first);
  });

  it.each(['2026-02-30', '2026-11-00', '2026-11-1', 'invalid'])('rejects invalid date key %s', (key) => {
    expect(() => dailyPuzzle(key)).toThrow('Bad date key');
  });

  it('golden: known dates keep their puzzles', () => {
    const golden = ['2026-11-16', '2026-11-18', '2026-11-21', '2027-01-01'].map((key) => {
      const p = dailyPuzzle(key);
      return `${key} #${p.number} ${p.difficulty}: ${p.start} -> ${p.target} (par ${p.par})`;
    });
    expect(golden).toMatchSnapshot();
  });
});
