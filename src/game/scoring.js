// 得点のルール。数字を変えるときはここだけ直せばよい。

export const SCORING = {
  easy: { cell: 10, targetSeconds: 10 * 60 },
  medium: { cell: 15, targetSeconds: 20 * 60 },
  hard: { cell: 20, targetSeconds: 30 * 60 },
};

const STREAK_STEP = 0.1; // 連続正解1回ごとに +10%
const STREAK_CAP = 10; // 最大 +100%（2倍）

// streak は「このマスを含めた連続正解数」
export function cellPoints(difficulty, streak) {
  const bonus = STREAK_STEP * Math.min(Math.max(streak - 1, 0), STREAK_CAP);
  return Math.round(SCORING[difficulty].cell * (1 + bonus));
}

export const mistakePenalty = (difficulty) => SCORING[difficulty].cell * 3;
export const hintPenalty = (difficulty) => SCORING[difficulty].cell;
export const clearBonus = (difficulty) => SCORING[difficulty].cell * 20;

export function timeBonus(difficulty, elapsed) {
  const { cell, targetSeconds } = SCORING[difficulty];
  return Math.round((Math.max(0, targetSeconds - elapsed) * cell) / 10);
}
