import Board from './components/Board.jsx';
import Controls from './components/Controls.jsx';
import ResultOverlay from './components/ResultOverlay.jsx';
import { useGame } from './game/useGame.js';
import { MAX_MISTAKES } from './game/gameReducer.js';
import { DIFFICULTIES } from './lib/sudoku.js';
import { formatTime } from './lib/format.js';

export default function App() {
  const { state, dispatch, best } = useGame();
  const { difficulty, mistakes, elapsed, status } = state;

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

          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-rule pt-4 text-sm">
            {Object.entries(DIFFICULTIES).map(([key, { label }]) => (
              <div key={key} className="contents">
                <dt className="text-graphite">{label}の最速</dt>
                <dd className="tabular-nums">{best[key] != null ? formatTime(best[key]) : '—'}</dd>
              </div>
            ))}
          </dl>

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
