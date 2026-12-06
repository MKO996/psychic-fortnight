import { getDictionary, type Dictionary, type WordLength } from './dictionary';
import { getGraph } from './graph';
import { changedIndex } from './moves';

export type Hint =
  | { kind: 'position'; position: number } // "change letter number N" (0-based)
  | { kind: 'solved' }
  | { kind: 'stuck' }; // no way forward without erasing a rung

/**
 * Reveals WHICH letter to change next, never the new word.
 * Finds a shortest legal route, preferring common words among equally short routes.
 */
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

  const length = from.length as WordLength;
  const validRoute = getGraph(length, 'valid', dictionary).shortestPath(from, to, blocked);
  if (!validRoute) return { kind: 'stuck' };

  const commonRoute = getGraph(length, 'path', dictionary).shortestPath(from, to, blocked);
  const route = commonRoute?.length === validRoute.length ? commonRoute : validRoute;
  return { kind: 'position', position: changedIndex(route[0], route[1]) };
}
