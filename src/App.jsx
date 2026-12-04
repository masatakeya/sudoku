import Board from './components/Board.jsx';
import Controls from './components/Controls.jsx';
import ResultOverlay from './components/ResultOverlay.jsx';
import Score from './components/Score.jsx';
import { useGame } from './game/useGame.js';
import { MAX_MISTAKES } from './game/gameReducer.js';
import { DIFFICULTIES } from './lib/sudoku.js';
import { formatTime } from './lib/format.js';

export default function App() {
  const { state, dispatch, best } = useGame();
  const { difficulty, mistakes, elapsed, status, score, streak, lastGain, highScores } = state;

  const startNew = (next) => {
    const inProgress = status === 'playing' && state.values.some((v, i) => v !== state.puzzle[i]);
    if (inProgress && !window.confirm('いまの問題をやめて、新しい問題を始めますか？')) return;
    dispatch({ type: 'new', difficulty: next });
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center px-3 pb-10 pt-5 sm:px-6 lg:pt-12">
      <header className="mb-4 flex w-full max-w-[540px] items-end justify-between gap-3 lg:max-w-none">
        <h1 className="font-hand text-4xl font-semibold leading-none text-ink">数独</h1>
        <nav aria-label="難しさ" className="flex rounded-md border border-ink/30 bg-white p-0.5 text-sm">
          {Object.entries(DIFFICULTIES).map(([key, { label }]) => (
            <button
              key={key}
              type="button"
              aria-pressed={difficulty === key}
              onClick={() => startNew(key)}
              className={`rounded px-3 py-1.5 transition-colors ${difficulty === key ? 'bg-ink text-white' : 'text-ink hover:bg-tint'}`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <div className="flex w-full flex-col items-center gap-5 lg:flex-row lg:items-start lg:gap-10">
        <section className="w-full max-w-[540px]">
          <div className="mb-2 flex items-baseline justify-between px-0.5 text-sm text-graphite">
            <span aria-label={`ミス ${mistakes}回（${MAX_MISTAKES}回まで）`} className="flex items-baseline gap-1.5">
              ミス
              <span className="font-hand text-base tracking-[0.2em]">
                {Array.from({ length: MAX_MISTAKES }, (_, k) => (
                  <span key={k} className={k < mistakes ? 'text-redpen' : 'text-rule'}>
                    ✕
                  </span>
                ))}
              </span>
            </span>
            <Score score={score} streak={streak} lastGain={lastGain} />
            <span className="tabular-nums text-ink" aria-label="経過時間">
              {formatTime(elapsed)}
            </span>
          </div>
          <Board state={state} dispatch={dispatch}>
            <ResultOverlay state={state} best={best} onNewGame={() => dispatch({ type: 'new' })} />
          </Board>
        </section>

        <aside className="flex w-full max-w-[540px] flex-col gap-6 lg:mt-7 lg:max-w-[260px]">
          <Controls state={state} dispatch={dispatch} />

          <table className="w-full border-t border-rule text-sm">
            <caption className="sr-only">これまでの記録</caption>
            <thead>
              <tr className="text-left text-xs text-graphite">
                <th className="pb-1 pt-4 font-normal"></th>
                <th className="pb-1 pt-4 text-right font-normal">最高得点</th>
                <th className="pb-1 pt-4 text-right font-normal">最速</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(DIFFICULTIES).map(([key, { label }]) => (
                <tr key={key} className={key === difficulty ? 'text-ink' : 'text-graphite'}>
                  <th scope="row" className="py-0.5 text-left font-normal">
                    {label}
                  </th>
                  <td className="text-right tabular-nums">{highScores[key] != null ? highScores[key].toLocaleString() : '—'}</td>
                  <td className="text-right tabular-nums">{best[key] != null ? formatTime(best[key]) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="hidden text-xs leading-relaxed text-graphite sm:block">
            キーボードでも遊べます。数字キーで書く、矢印キーで移動、Delete で消す、N でメモの切り替え、H でヒント、⌘Z で戻す。
          </p>

          <button type="button" onClick={() => startNew(difficulty)} className="self-start rounded-md border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-white">
            新しい問題
          </button>
        </aside>
      </div>
    </main>
  );
}
