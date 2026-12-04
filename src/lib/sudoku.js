// 数独のコアロジック。盤面は長さ81の配列（0 = 空き）で扱う。
// 候補は 1〜9 をビット 1<<1 … 1<<9 で表すビットマスク。

export const SIZE = 81;
export const ALL = 0b1111111110; // 1〜9 すべて

export const rowOf = (i) => Math.floor(i / 9);
export const colOf = (i) => i % 9;
export const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

// 各マスと同じ行・列・ブロックにあるマス（自分自身は含まない）
export const PEERS = Array.from({ length: SIZE }, (_, i) => {
  const set = new Set();
  for (let j = 0; j < SIZE; j++) {
    if (j !== i && (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i))) {
      set.add(j);
    }
  }
  return [...set];
});

export const bit = (n) => 1 << n;

export function popcount(mask) {
  let c = 0;
  while (mask) {
    mask &= mask - 1;
    c++;
  }
  return c;
}

export function digitsOf(mask) {
  const out = [];
  for (let n = 1; n <= 9; n++) if (mask & bit(n)) out.push(n);
  return out;
}

// マス i に置ける数字のビットマスク
export function candidates(board, i) {
  let used = 0;
  for (const p of PEERS[i]) used |= bit(board[p]);
  return ALL & ~used;
}

// 空きマスのうち候補が最も少ないものを選ぶ（MRV）
function pickCell(board) {
  let best = -1;
  let bestMask = 0;
  let bestCount = 10;
  for (let i = 0; i < SIZE; i++) {
    if (board[i] !== 0) continue;
    const mask = candidates(board, i);
    const count = popcount(mask);
    if (count < bestCount) {
      best = i;
      bestMask = mask;
      bestCount = count;
      if (count <= 1) break;
    }
  }
  return { index: best, mask: bestMask };
}

// 解の数を limit まで数える（一意性チェック用）
export function countSolutions(input, limit = 2) {
  const board = [...input];
  let count = 0;
  const search = () => {
    const { index, mask } = pickCell(board);
    if (index === -1) {
      count++;
      return;
    }
    for (let n = 1; n <= 9 && count < limit; n++) {
      if (mask & bit(n)) {
        board[index] = n;
        search();
        board[index] = 0;
      }
    }
  };
  search();
  return count;
}

export function solve(input, random = Math.random) {
  const board = [...input];
  const search = () => {
    const { index, mask } = pickCell(board);
    if (index === -1) return true;
    for (const n of shuffle(digitsOf(mask), random)) {
      board[index] = n;
      if (search()) return true;
    }
    board[index] = 0;
    return false;
  };
  return search() ? board : null;
}

export function shuffle(arr, random = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const DIFFICULTIES = {
  easy: { label: 'やさしい', clues: 38 },
  medium: { label: 'ふつう', clues: 31 },
  hard: { label: 'むずかしい', clues: 25 },
};

// 解が一つに決まる問題を作る。目標のヒント数まで減らせなければ、減らせたところで止める。
export function generate(difficulty = 'easy', random = Math.random) {
  const target = DIFFICULTIES[difficulty].clues;
  const solution = solve(Array(SIZE).fill(0), random);
  const puzzle = [...solution];
  let clues = SIZE;
  for (const i of shuffle([...Array(SIZE).keys()], random)) {
    if (clues <= target) break;
    const backup = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle) === 1) clues--;
    else puzzle[i] = backup;
  }
  return { puzzle, solution };
}
