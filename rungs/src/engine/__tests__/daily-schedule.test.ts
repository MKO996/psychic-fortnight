import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildDailySchedule, dataDir, LAST_DATE, scheduleFile, sha256 } from '../../../scripts/build-daily';
import schedule from '../data/daily-schedule.v1.json';
import words from '../data/words.json';
import { DAILY_EPOCH, dailyNumber, dailyPuzzle, utcDateKey } from '../daily';
import { getDictionary, type WordLength } from '../dictionary';
import { getGraph } from '../graph';
import { isValidMove } from '../moves';
import { seededDailyPuzzle } from '../daily-seed';

it('requires a dictionary version bump when the word file changes', () => {
  const expectedHashes: Record<number, string> = {
    1: 'd37abb3ae775f1708400775b8197585ef8b3aa981cea5d525982009956bca03e',
  };
  const actual = sha256(readFileSync(resolve(dataDir, 'words.json')));
  if (actual !== expectedHashes[words.version]) {
    throw new Error(`words.json SHA-256 ${actual} does not match registered version ${words.version}. Bump version when the file changes and register its new hash.`);
  }
});

it('reproduces the committed schedule byte for byte from the pinned dictionary', () => {
  expect(Buffer.from(buildDailySchedule()).equals(readFileSync(scheduleFile))).toBe(true);
}, 30_000);

it('covers every UTC day with legal solutions and exact distances in the current dictionary', () => {
  expect(schedule.entries).toHaveLength(dailyNumber(LAST_DATE));
  const epoch = Date.parse(`${DAILY_EPOCH}T00:00:00Z`);
  const dictionary = getDictionary();
  for (const [index, entry] of schedule.entries.entries()) {
    const { dateKey, number, start, target, par, shortest, route } = entry;
    const key = utcDateKey(new Date(epoch + index * 86_400_000));
    const length = start.length as WordLength;
    const path = getGraph(length, 'path').shortestPath(start, target);
    const valid = getGraph(length, 'valid').shortestPath(start, target);
    const puzzle = dailyPuzzle(key);
    const legal = dictionary.isWord(start) && dictionary.isWord(target)
      && route[0] === start && route.at(-1) === target && route.length === par + 1
      && route.every((word, i) => i === 0 || isValidMove(route[i - 1], word, route.slice(0, i)));
    expect({ key, number: index + 1, par: path && path.length - 1, shortest: valid && valid.length - 1, legal })
      .toEqual({ key: dateKey, number, par, shortest, legal: true });
    expect(shortest).toBeLessThanOrEqual(par);
    const { route: solution, ...fields } = entry;
    expect(puzzle).toMatchObject({ ...fields, solution, id: `daily-v1-${number}` });
  }
}, 30_000);

it('uses the seeded fallback after the last scheduled day', () => {
  const key = '2030-01-01';
  const fallback = seededDailyPuzzle(key);
  expect(dailyPuzzle(key)).toEqual({ ...fallback, id: `daily-v1-${fallback.number}` });
});
