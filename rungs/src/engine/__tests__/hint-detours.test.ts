import { getGraph } from '../graph';
import type { WordLength } from '../dictionary';
import { puzzleFromSeed, type Difficulty } from '../generator';
import { getHint } from '../hint';
import { currentWord, playWord, startLadder } from '../ladder';
import { changedIndex, isValidMove } from '../moves';
import { createRng, pick } from '../random';

it('gives shortest-route hints or proves a dead end after detours on 300 puzzles', () => {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  const rng = createRng(20261206);
  let away = 0;
  let positions = 0;
  let stuck = 0;
  for (let seed = 0; seed < 300; seed++) {
    const puzzle = puzzleFromSeed(seed, difficulties[seed % difficulties.length]);
    const graph = getGraph(puzzle.start.length as WordLength, 'valid');
    let state = startLadder(puzzle);
    const stepCount = 2 + Math.floor(rng() * 7);
    for (let step = 0; step <= stepCount; step++) {
      const current = currentWord(state);
      const blocked = new Set(state.rungs.slice(0, -1));
      const distances = graph.distancesFrom(puzzle.target, blocked);
      const remaining = distances.get(current);
      const hint = getHint(current, puzzle.target, state.rungs);
      const moves = graph.neighbors(current).filter((word) => isValidMove(current, word, state.rungs));

      if (hint.kind === 'stuck') {
        expect(remaining).toBeUndefined();
        stuck++;
      } else if (hint.kind === 'position') {
        expect(remaining).toBeDefined();
        expect(moves.some((word) =>
          changedIndex(current, word) === hint.position && distances.get(word) === remaining! - 1,
        )).toBe(true);
        positions++;
      } else {
        expect(current).toBe(puzzle.target);
        break;
      }

      const detours = moves.filter((word) => word !== puzzle.target);
      if (step === stepCount || !detours.length) break;
      const farther = detours.filter((word) => (distances.get(word) ?? Infinity) > (remaining ?? Infinity));
      const next = pick(rng, farther.length ? farther : detours);
      if (farther.length) away++;
      const result = playWord(state, next);
      if (!result.ok) throw new Error(`Illegal detour: ${current} -> ${next}`);
      state = result.state;
    }
  }
  expect(away).toBeGreaterThan(0);
  expect(positions).toBeGreaterThan(0);
  expect(stuck).toBeGreaterThan(0);
}, 30_000);
