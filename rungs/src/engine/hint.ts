import { getDictionary, type Dictionary, type WordLength } from './dictionary';
import { getGraph } from './graph';
import { changedIndex } from './moves';

export type Hint =
  | { kind: 'position'; position: number; source: 'common' | 'any' } // Position is zero-based.
  | { kind: 'solved' }
  | { kind: 'stuck' }; // no way forward without erasing a rung

/** Reveals the next letter position on the shortest common route, with an all-word fallback. */
export function getHint(
  current: string,
  target: string,
  usedWords: Iterable<string>,
  dictionary: Dictionary = getDictionary(),
): Hint {
  const from = current.toLowerCase();
  const to = target.toLowerCase();
  if (from === to) return { kind: 'solved' };

  const blocked = new Set<string>();
  for (const w of usedWords) blocked.add(w.toLowerCase());
  blocked.delete(from);
  if (blocked.has(to)) return { kind: 'stuck' };

  const length = from.length as WordLength;
  const commonRoute = getGraph(length, 'path', dictionary).shortestPath(from, to, blocked);
  if (commonRoute) {
    return { kind: 'position', position: changedIndex(from, commonRoute[1]), source: 'common' };
  }

  const validRoute = getGraph(length, 'valid', dictionary).shortestPath(from, to, blocked);
  if (!validRoute) return { kind: 'stuck' };
  return { kind: 'position', position: changedIndex(from, validRoute[1]), source: 'any' };
}
