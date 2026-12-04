import { generate, countSolutions, DIFFICULTIES, PEERS } from '../src/lib/sudoku.js';
let ok = true;
for (const d of Object.keys(DIFFICULTIES)) {
  const times = [], clues = [];
  for (let k = 0; k < 10; k++) {
    const t = performance.now();
    const { puzzle, solution } = generate(d);
    times.push(performance.now() - t);
    clues.push(puzzle.filter(Boolean).length);
    const valid = solution.every((v, i) => v >= 1 && PEERS[i].every(p => solution[p] !== v));
    const consistent = puzzle.every((v, i) => v === 0 || v === solution[i]);
    if (!valid || !consistent || countSolutions(puzzle) !== 1) { ok = false; console.log('NG', d); }
  }
  console.log(d, 'clues', clues.join(','), 'max ms', Math.max(...times).toFixed(1));
}
console.log(ok ? 'ALL OK' : 'FAILED');
process.exit(ok ? 0 : 1);
