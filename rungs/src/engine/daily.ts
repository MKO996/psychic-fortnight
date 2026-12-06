import schedule from './data/daily-schedule.v1.json';
import { dailyNumber, DAILY_SEED_VERSION, seededDailyPuzzle } from './daily-seed';
import type { Puzzle } from './generator';

export { DAILY_EPOCH, DAILY_SEED_VERSION, dailyNumber, utcDateKey } from './daily-seed';

export interface DailyPuzzle extends Puzzle {
  dateKey: string;
  number: number;
  id: string;
}

type ScheduleEntry = Omit<DailyPuzzle, 'id' | 'solution'> & { route: readonly string[] };
const entries = schedule.entries as readonly ScheduleEntry[];

/** Validate the date key before clamping dates earlier than Daily #1. */
export function dailyPuzzle(dateKey: string): DailyPuzzle {
  const number = Math.max(1, dailyNumber(dateKey));
  const id = `daily-${DAILY_SEED_VERSION}-${number}`;
  const entry = entries[number - 1];
  if (!entry) return { ...seededDailyPuzzle(dateKey), id };

  const { route, ...puzzle } = entry;
  return { ...puzzle, id, solution: [...route] };
}
