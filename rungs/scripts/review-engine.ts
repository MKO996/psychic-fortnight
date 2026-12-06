import { getGraph } from '../src/engine/graph';
import { getHint } from '../src/engine/hint';
import { isValidMove } from '../src/engine/moves';

const start = 'fish';
const target = 'boat';
const common = getGraph(4, 'path');
const valid = getGraph(4, 'valid');
const print = (route: readonly string[]) => route.map((word) => word.toUpperCase()).join(' -> ');
const par = common.shortestPath(start, target)!;
const shortest = valid.shortestPath(start, target)!;
console.log(`Par (${par.length - 1}): ${print(par)}`);
console.log(`Shortest (${shortest.length - 1}): ${print(shortest)}`);

const distances = valid.distancesFrom(target);
const closer = shortest[1];
const detour = valid.neighbors(closer).find((word) =>
  isValidMove(closer, word, [start, closer])
    && distances.get(word) === distances.get(closer)! + 1
    && valid.shortestPath(word, target, new Set([start, closer])),
)!;
const played = [start, closer, detour];
const hint = getHint(detour, target, played);
if (hint.kind !== 'position') throw new Error('Expected a detour hint');
const graph = hint.source === 'common' ? common : valid;
const route = graph.shortestPath(detour, target, new Set([start, closer]))!;
const next = graph.neighbors(detour).find((word) =>
  isValidMove(detour, word, played)
    && detour[hint.position] !== word[hint.position]
    && graph.shortestPath(word, target, new Set(played))?.length === route.length - 1,
)!;
console.log(`Played: ${print(played)}`);
console.log(`Hint: ${JSON.stringify(hint)} (zero-based position)`);
console.log(`Proof: ${print([detour, next])} reduces remaining ${hint.source} distance from ${route.length - 1} to ${route.length - 2}.`);
