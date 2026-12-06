import { getGraph } from '../graph';
import type { WordLength } from '../dictionary';
import { puzzleFromSeed, type Difficulty } from '../generator';
import { getHint } from '../hint';
import { currentWord, playWord, startLadder } from '../ladder';
import { changedIndex, isValidMove } from '../moves';
import { createRng, pick } from '../random';

it('prefers a shortest common route, then checks all words, after detours on 300 puzzles', () => {
  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  const rng = createRng(20261206);
  const counts = { common: 0, any: 0, stuck: 0, rareOnly: 0, allWordRareOnly: 0 };
  const examples: { current: string; position: number; reducing: string[] }[] = [];
  let away = 0;
  for (let seed = 0; seed < 300; seed++) {
    const puzzle = puzzleFromSeed(seed, difficulties[seed % difficulties.length]);
    const length = puzzle.start.length as WordLength;
    const graph = getGraph(length, 'valid');
    const common = getGraph(length, 'path');
    let state = startLadder(puzzle);
    const stepCount = 2 + Math.floor(rng() * 7);
    for (let step = 0; step <= stepCount; step++) {
      const current = currentWord(state);
      const blocked = new Set(state.rungs.slice(0, -1));
      const distances = graph.distancesFrom(puzzle.target, blocked);
      const remaining = distances.get(current) ?? Infinity;
      const hint = getHint(current, puzzle.target, state.rungs);
      const moves = graph.neighbors(current).filter((word) => isValidMove(current, word, state.rungs));
      const commonDistances = common.distancesFrom(puzzle.target, blocked);
      // A rare current word is absent from the common graph but may enter it in one move.
      const commonRemaining = Math.min(...moves.map((word) => (commonDistances.get(word) ?? Infinity) + 1));

      if (hint.kind === 'stuck') {
        expect(remaining).toBe(Infinity);
        counts.stuck++;
      } else if (hint.kind === 'position') {
        counts[hint.source]++;
        const hinted = moves.filter((word) => changedIndex(current, word) === hint.position);
        const reducing = hinted.filter((word) => distances.get(word) === remaining - 1);
        const rareOnly = reducing.length > 0 && reducing.every((word) => !common.words.has(word));
        if (rareOnly) counts.allWordRareOnly++;
        if (hint.source === 'common') {
          expect(commonRemaining).toBeLessThan(Infinity);
          expect(hinted.some((word) => commonDistances.get(word) === commonRemaining - 1)).toBe(true);
        } else {
          expect(commonRemaining).toBe(Infinity);
          expect(remaining).toBeLessThan(Infinity);
          expect(reducing.length).toBeGreaterThan(0);
          if (rareOnly) counts.rareOnly++;
          if (examples.length < 5) examples.push({ current, position: hint.position, reducing });
        }
      } else {
        expect(current).toBe(puzzle.target);
        break;
      }

      const detours = moves.filter((word) => word !== puzzle.target);
      if (step === stepCount || !detours.length) break;
      const farther = detours.filter((word) => (distances.get(word) ?? Infinity) > remaining);
      const next = pick(rng, farther.length ? farther : detours);
      if (farther.length) away++;
      const result = playWord(state, next);
      if (!result.ok) throw new Error(`Illegal detour: ${current} -> ${next}`);
      state = result.state;
    }
  }
  expect(away).toBeGreaterThan(0);
  expect(counts.common).toBeGreaterThan(0);
  expect(counts.any).toBeGreaterThan(0);
  expect(counts.stuck).toBeGreaterThan(0);

  if (process.env.RUNGS_HINT_EVIDENCE === '1') console.log(JSON.stringify({ counts, examples }, null, 2));
}, 30_000);
