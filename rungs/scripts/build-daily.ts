import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createDictionary } from '../src/engine/dictionary';
import { DAILY_EPOCH, dailyNumber, seededDailyPuzzle, utcDateKey } from '../src/engine/daily-seed';

export const dataDir = resolve('src/engine/data');
export const scheduleFile = resolve(dataDir, 'daily-schedule.v1.json');
export const LAST_DATE = '2029-12-31';

export function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

export function buildDailySchedule(): string {
  const bytes = readFileSync(resolve('wordlists/archive/words.v1.json'));
  const words = JSON.parse(bytes.toString('utf8'));
  const dictionary = createDictionary(words);
  const epoch = Date.parse(`${DAILY_EPOCH}T00:00:00Z`);
  const entries = Array.from({ length: dailyNumber(LAST_DATE) }, (_, index) => {
    const key = utcDateKey(new Date(epoch + index * 86_400_000));
    const { dateKey, number, start, target, par, shortest, difficulty, solution } = seededDailyPuzzle(key, dictionary);
    return JSON.stringify({ dateKey, number, start, target, par, shortest, difficulty, route: solution });
  });

  return [
    '{',
    '  "scheduleVersion": 1,',
    `  "dictionaryVersion": ${words.version},`,
    `  "dictionarySha256": "${sha256(bytes)}",`,
    '  "entries": [',
    entries.map((entry) => `    ${entry}`).join(',\n'),
    '  ]',
    '}',
    '',
  ].join('\n');
}

if (require.main === module) writeFileSync(scheduleFile, buildDailySchedule());
