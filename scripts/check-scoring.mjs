// 得点ルールの検証（ブラウザなしで reducer を直接動かす）
import { createGame, gameReducer } from '../src/game/gameReducer.js';
import { cellPoints, mistakePenalty, hintPenalty, clearBonus, timeBonus } from '../src/game/scoring.js';

let failed = 0;
const eq = (name, actual, expected) => {
  if (actual !== expected) {
    failed++;
    console.log(`NG ${name}: ${actual} !== ${expected}`);
  }
};
const empties = (s) => s.values.map((v, i) => (v === s.solution[i] ? -1 : i)).filter((i) => i >= 0);
const put = (s, i, n) => gameReducer(gameReducer(s, { type: 'select', index: i }), { type: 'input', n });
const wrongFor = (s, i) => (s.solution[i] % 9) + 1;

eq('cellPoints streak1', cellPoints('easy', 1), 10);
eq('cellPoints streak3', cellPoints('easy', 3), 12);
eq('cellPoints cap', cellPoints('easy', 50), 20);

let s = createGame('easy');
const [a, b, c, d] = empties(s);
s = put(s, a, s.solution[a]);
eq('first correct', s.score, 10);
s = put(s, b, s.solution[b]);
eq('streak 2', s.score, 21);
eq('streak value', s.streak, 2);
s = put(s, c, wrongFor(s, c));
eq('mistake penalty floors at 0', s.score, 0);
eq('streak reset', s.streak, 0);

// 戻す：正解の点は戻るが、ミスの減点は戻らない
s = createGame('medium');
const [e, f] = empties(s);
s = put(s, e, s.solution[e]);
s = put(s, f, s.solution[f]);
const before = s.score;
s = gameReducer(s, { type: 'undo' });
eq('undo removes gain', s.score, before - cellPoints('medium', 2));
s = put(s, f, wrongFor(s, f));
const afterMistake = s.score;
s = gameReducer(s, { type: 'undo' });
eq('undo keeps penalty', s.score, afterMistake);

// ヒント
s = createGame('hard');
for (let k = 0; k < 5; k++) s = put(s, empties(s)[0], s.solution[empties(s)[0]]);
const sc = s.score;
s = gameReducer(s, { type: 'hint' });
eq('hint penalty', s.score, sc - hintPenalty('hard'));
eq('hint keeps streak', s.streak, 5);

// クリア：ボーナスと最高得点
s = createGame('easy');
s = { ...s, elapsed: 300 };
for (const i of empties(s)) s = put(s, i, s.solution[i]);
eq('won', s.status, 'won');
eq('clear bonus', s.bonus.clear, clearBonus('easy'));
eq('time bonus', s.bonus.time, timeBonus('easy', 300));
eq('high score saved', s.highScores.easy, s.score);
eq('new high flag', s.bonus.newHighScore, true);
const carried = gameReducer(s, { type: 'new' });
eq('high score carried', carried.highScores.easy, s.score);
eq('new game score', carried.score, 0);

eq('mistake penalty value', mistakePenalty('easy'), 30);
console.log(failed ? `FAILED (${failed})` : 'ALL OK');
process.exit(failed ? 1 : 0);
