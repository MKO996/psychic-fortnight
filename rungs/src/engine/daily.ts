import schedule from './data/daily-schedule.v1.json';
import wordsV1 from './data/words.v1.json';
import { createDictionary, type WordLength } from './dictionary';
import { dailyNumber, DAILY_SEED_VERSION, seededDailyPuzzle } from './daily-seed';
import type { Puzzle } from './generator';
import { getGraph } from './graph';

export { DAILY_EPOCH, DAILY_SEED_VERSION, dailyNumber, utcDateKey } from './daily-seed';

export interface DailyPuzzle extends Puzzle {
  dateKey: string;
  number: number;
  id: string;
}

const entries = schedule.entries as readonly Omit<DailyPuzzle, 'id' | 'solution'>[];
let pinnedDictionary: ReturnType<typeof createDictionary> | undefined;

/** Pinned dates have the same puzzle and solution even when the live dictionary changes. */
export function dailyPuzzle(dateKey: string): DailyPuzzle {
  const number = dailyNumber(dateKey);
  const id = `daily-${DAILY_SEED_VERSION}-${number}`;
  const entry = entries[number - 1];
  if (!entry) return { ...seededDailyPuzzle(dateKey), id };

  pinnedDictionary ??= createDictionary(wordsV1);
  const solution = getGraph(entry.start.length as WordLength, 'path', pinnedDictionary)
    .shortestPath(entry.start, entry.target)!;
  return { ...entry, id, solution };
}
