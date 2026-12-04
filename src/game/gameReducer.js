import { generate, PEERS, SIZE, bit, candidates } from '../lib/sudoku.js';
import { cellPoints, clearBonus, hintPenalty, mistakePenalty, timeBonus } from './scoring.js';

export const MAX_MISTAKES = 3;
const HISTORY_LIMIT = 200;

export function createGame(difficulty, { best = {}, highScores = {} } = {}) {
  const { puzzle, solution } = generate(difficulty);
  return {
    best, // 難しさごとの最速タイム（ヒントなしでクリアしたときだけ更新）
    highScores, // 難しさごとの最高得点（クリアしたときだけ更新）
    difficulty,
    puzzle,
    solution,
    values: [...puzzle],
    notes: Array(SIZE).fill(0),
    selected: puzzle.findIndex((v) => v === 0),
    notesMode: false,
    mistakes: 0,
    hints: 0,
    elapsed: 0,
    score: 0,
    streak: 0, // ミスなしの連続正解数
    lastGain: null, // 直前の得点の増減 { amount, id }（表示用）
    bonus: null, // クリア時のボーナス内訳 { clear, time }
    status: 'playing', // 'playing' | 'won' | 'lost'
    history: [],
  };
}

const isGiven = (s, i) => s.puzzle[i] !== 0;
const isCorrect = (s, i) => s.values[i] !== 0 && s.values[i] === s.solution[i];
const isSolved = (values, solution) => values.every((v, i) => v === solution[i]);

function snapshot(s) {
  const history = [...s.history, { values: s.values, notes: s.notes, score: s.score, streak: s.streak }];
  if (history.length > HISTORY_LIMIT) history.shift();
  return history;
}

// 正しい数字を置いたとき、同じ行・列・ブロックのメモからその数字を消す
function clearPeerNotes(notes, i, n) {
  const next = [...notes];
  next[i] = 0;
  for (const p of PEERS[i]) next[p] &= ~bit(n);
  return next;
}

function placeValue(s, i, n, usedHint = false) {
  const values = [...s.values];
  values[i] = n;
  const correct = n === s.solution[i];
  const notes = correct ? clearPeerNotes(s.notes, i, n) : s.notes;
  const mistakes = correct ? s.mistakes : s.mistakes + 1;

  const d = s.difficulty;
  let streak = s.streak;
  let delta;
  if (usedHint) delta = -hintPenalty(d);
  else if (correct) delta = cellPoints(d, ++streak);
  else {
    streak = 0;
    delta = -mistakePenalty(d);
  }
  let score = Math.max(0, s.score + delta);

  let status = s.status;
  let best = s.best;
  let highScores = s.highScores;
  let bonus = null;
  if (isSolved(values, s.solution)) {
    status = 'won';
    bonus = { clear: clearBonus(d), time: timeBonus(d, s.elapsed) };
    score += bonus.clear + bonus.time;
    const prev = best[d];
    if (s.hints === 0 && !usedHint && (prev == null || s.elapsed < prev)) {
      best = { ...best, [d]: s.elapsed };
    }
    bonus.newHighScore = highScores[d] == null || score > highScores[d];
    if (bonus.newHighScore) highScores = { ...highScores, [d]: score };
  } else if (mistakes >= MAX_MISTAKES) status = 'lost';

  const lastGain = { amount: score - s.score, id: (s.lastGain?.id ?? 0) + 1 };
  return { ...s, values, notes, mistakes, status, best, highScores, score, streak, bonus, lastGain, history: snapshot(s) };
}

function input(s, n) {
  const i = s.selected;
  if (i < 0 || isGiven(s, i) || isCorrect(s, i)) return s;

  if (s.notesMode) {
    if (s.values[i] !== 0) return s;
    const notes = [...s.notes];
    notes[i] ^= bit(n);
    return { ...s, notes, history: snapshot(s) };
  }
  if (s.values[i] === n) return s;
  return placeValue(s, i, n);
}

function erase(s) {
  const i = s.selected;
  if (i < 0 || isGiven(s, i) || isCorrect(s, i)) return s;
  if (s.values[i] === 0 && s.notes[i] === 0) return s;
  const values = [...s.values];
  const notes = [...s.notes];
  values[i] = 0;
  notes[i] = 0;
  return { ...s, values, notes, history: snapshot(s) };
}

function fillNotes(s) {
  const notes = s.values.map((v, i) => (v === 0 ? candidates(s.values.map((x, j) => (isCorrect(s, j) || isGiven(s, j) ? x : 0)), i) : 0));
  return { ...s, notes, history: snapshot(s) };
}

function hint(s) {
  let i = s.selected;
  if (i < 0 || s.values[i] === s.solution[i]) {
    i = s.values.findIndex((v, j) => v !== s.solution[j]);
  }
  if (i < 0) return s;
  const next = placeValue(s, i, s.solution[i], true);
  return { ...next, selected: i, hints: s.hints + 1 };
}

function move(s, dr, dc) {
  const from = s.selected < 0 ? 0 : s.selected;
  const r = (Math.floor(from / 9) + dr + 9) % 9;
  const c = ((from % 9) + dc + 9) % 9;
  return { ...s, selected: r * 9 + c };
}

export function gameReducer(s, action) {
  if (action.type === 'new') return createGame(action.difficulty ?? s.difficulty, { best: s.best, highScores: s.highScores });
  if (action.type === 'select') return { ...s, selected: action.index };
  if (action.type === 'move') return move(s, action.dr, action.dc);
  if (action.type === 'toggleNotes') return { ...s, notesMode: !s.notesMode };
  if (s.status !== 'playing') return s;

  switch (action.type) {
    case 'input':
      return input(s, action.n);
    case 'erase':
      return erase(s);
    case 'undo': {
      if (s.history.length === 0) return s;
      const prev = s.history[s.history.length - 1];
      // 正解で得た点は取り消すが、ミスやヒントの減点は取り消さない
      return {
        ...s,
        values: prev.values,
        notes: prev.notes,
        score: Math.min(s.score, prev.score),
        streak: Math.min(s.streak, prev.streak),
        lastGain: s.score > prev.score ? { amount: prev.score - s.score, id: (s.lastGain?.id ?? 0) + 1 } : s.lastGain,
        history: s.history.slice(0, -1),
      };
    }
    case 'hint':
      return hint(s);
    case 'fillNotes':
      return fillNotes(s);
    case 'tick':
      return { ...s, elapsed: s.elapsed + 1 };
    default:
      return s;
  }
}
