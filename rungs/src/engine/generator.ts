import { getDictionary, type Dictionary, type WordLength } from './dictionary';
import { getGraph } from './graph';
import { createRng, pick, type Rng } from './random';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyRule {
  lengths: readonly WordLength[];
  minPar: number;
  maxPar: number;
}

/** Chosen from measured data: every (length, par) pair below has thousands of puzzles. */
export const DIFFICULTIES: Record<Difficulty, DifficultyRule> = {
  easy: { lengths: [3, 4], minPar: 3, maxPar: 4 },
  medium: { lengths: [4], minPar: 5, maxPar: 6 },
  hard: { lengths: [5], minPar: 5, maxPar: 8 },
};

export interface Puzzle {
  start: string;
  target: string;
  /** Fewest moves using common words. */
  par: number;
  /** Fewest moves using any valid word. */
  shortest: number;
  difficulty: Difficulty;
  /** One shortest common-word ladder, start..target. Used for "show me" and tests. Never shown during play. */
  solution: readonly string[];
}

/**
 * Picks a START, finds every common word reachable from it (BFS), keeps the
 * START/TARGET candidates whose distance fits the difficulty, and picks one.
 * Because the target comes FROM the search, every puzzle is solvable by construction.
 */
export function generatePuzzle(
  rng: Rng,
  difficulty: Difficulty,
  dictionary: Dictionary = getDictionary(),
): Puzzle {
  const rule = DIFFICULTIES[difficulty];
  for (let attempt = 0; attempt < 200; attempt++) {
    const length = pick(rng, rule.lengths);
    const endpoints = dictionary.words(length, 'endpoint');
    const graph = getGraph(length, 'path', dictionary);
    const start = pick(rng, endpoints);
    const distances = graph.distancesFrom(start);
    const targets = endpoints.filter((w) => {
      const d = distances.get(w);
      return d !== undefined && d >= rule.minPar && d <= rule.maxPar;
    });
    if (targets.length === 0) continue; // an isolated start word: try another
    const target = pick(rng, targets);
    const solution = graph.shortestPath(start, target)!;
    const shortest = getGraph(length, 'valid', dictionary).shortestPath(start, target)!.length - 1;
    return { start, target, par: solution.length - 1, shortest, difficulty, solution };
  }
  throw new Error(`Could not generate a ${difficulty} puzzle`);
}

/** Convenience for Endless mode and tests: a puzzle from a plain number seed. */
export function puzzleFromSeed(seed: number, difficulty: Difficulty, dictionary?: Dictionary): Puzzle {
  return generatePuzzle(createRng(seed), difficulty, dictionary);
}
