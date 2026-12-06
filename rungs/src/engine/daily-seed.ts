import type { Dictionary } from './dictionary';
import { generatePuzzle, type Difficulty } from './generator';
import { createRng, hashString } from './random';

export const DAILY_EPOCH = '2026-11-16';
export const DAILY_SEED_VERSION = 'v1';

const WEEKDAY_DIFFICULTY: readonly Difficulty[] = [
  'hard', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard',
];

export function utcDateKey(now: Date): string {
  const year = String(now.getUTCFullYear()).padStart(4, '0');
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(key: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error(`Bad date key: ${key}`);
  const date = new Date(`${key}T00:00:00Z`);
  if (utcDateKey(date) !== key) throw new Error(`Bad date key: ${key}`);
  return date.getTime();
}

export function dailyNumber(dateKey: string): number {
  return (parseDateKey(dateKey) - parseDateKey(DAILY_EPOCH)) / 86_400_000 + 1;
}

export function seededDailyPuzzle(dateKey: string, dictionary?: Dictionary) {
  const number = dailyNumber(dateKey);
  const weekday = new Date(parseDateKey(dateKey)).getUTCDay();
  const seed = hashString(`rungs-daily-${DAILY_SEED_VERSION}:${dateKey}`);
  const puzzle = generatePuzzle(createRng(seed), WEEKDAY_DIFFICULTY[weekday], dictionary);
  return { dateKey, number, ...puzzle };
}
