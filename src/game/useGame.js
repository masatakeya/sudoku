import { useEffect, useReducer } from 'react';
import { createGame, gameReducer } from './gameReducer.js';
import { DIFFICULTIES } from '../lib/sudoku.js';

const SAVE_KEY = 'sudoku:game:v2';
const BEST_KEY = 'sudoku:best:v2';

function loadSaved() {
  const best = loadBest();
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved && saved.status === 'playing' && DIFFICULTIES[saved.difficulty]) {
      return { ...saved, best, history: [] };
    }
  } catch {
    // 壊れた保存データは無視して新しく始める
  }
  return createGame('easy', best);
}

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(BEST_KEY)) ?? {};
  } catch {
    return {};
  }
}

const KEY_MOVES = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadSaved);

  // 自動保存（Undo履歴とベストタイムは途中経過に含めない）
  useEffect(() => {
    const { history: _history, best: _best, ...rest } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest));
  }, [state]);

  useEffect(() => {
    localStorage.setItem(BEST_KEY, JSON.stringify(state.best));
  }, [state.best]);

  // タイマー：プレイ中かつタブが表示されているときだけ進める
  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = setInterval(() => {
      if (!document.hidden) dispatch({ type: 'tick' });
    }, 1000);
    return () => clearInterval(id);
  }, [state.status]);

  // キーボード操作
  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('select, input, textarea')) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        dispatch({ type: 'undo' });
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[1-9]$/.test(e.key)) {
        dispatch({ type: 'input', n: Number(e.key) });
      } else if (KEY_MOVES[e.key]) {
        e.preventDefault();
        const [dr, dc] = KEY_MOVES[e.key];
        dispatch({ type: 'move', dr, dc });
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        dispatch({ type: 'erase' });
      } else if (e.key.toLowerCase() === 'n') {
        dispatch({ type: 'toggleNotes' });
      } else if (e.key.toLowerCase() === 'h') {
        dispatch({ type: 'hint' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return { state, dispatch, best: state.best };
}
