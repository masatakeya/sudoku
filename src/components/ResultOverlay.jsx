import { formatTime } from '../lib/format.js';

// 花丸：中心の渦巻きと、まわりの花びら
function spiralPath() {
  const pts = [];
  for (let t = 0; t <= Math.PI * 2 * 2.6; t += 0.12) {
    const r = 6 + t * 5.2;
    pts.push(`${(100 + r * Math.cos(t)).toFixed(1)} ${(100 + r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}

function petalsPath(count = 9, radius = 76) {
  const step = (Math.PI * 2) / count;
  let d = '';
  for (let k = 0; k <= count; k++) {
    const a = -Math.PI / 2 + k * step + 0.15;
    const x = (100 + radius * Math.cos(a)).toFixed(1);
    const y = (100 + radius * Math.sin(a)).toFixed(1);
    d += k === 0 ? `M${x} ${y}` : ` A 27 27 0 0 1 ${x} ${y}`;
  }
  return d;
}

function Hanamaru() {
  return (
    <svg viewBox="0 0 200 200" className="h-24 w-24 text-redpen sm:h-36 sm:w-36" aria-hidden="true">
      <path d={spiralPath()} pathLength="1" className="draw" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={petalsPath()}
        pathLength="1"
        className="draw"
        style={{ animationDelay: '0.9s' }}
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ResultOverlay({ state, best, onNewGame }) {
  const { status, elapsed, hints, difficulty, score, bonus } = state;
  if (status === 'playing') return null;
  const won = status === 'won';
  const isBest = won && hints === 0 && best[difficulty] === elapsed;

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-paper/90 sm:gap-3 text-center backdrop-blur-[2px]" role="dialog" aria-live="polite">
      {won ? (
        <>
          <Hanamaru />
          <p className="font-hand text-3xl font-semibold text-redpen">よくできました</p>
          <p className="text-graphite">
            {formatTime(elapsed)}
            {hints > 0 ? `／ヒント${hints}回` : isBest ? '／最速記録' : ''}
          </p>
          <dl className="mt-1 grid w-56 grid-cols-[1fr_auto] items-baseline gap-x-4 text-sm text-graphite">
            <dt className="text-left">書き込んだ分</dt>
            <dd className="text-right tabular-nums">{(score - bonus.clear - bonus.time).toLocaleString()}</dd>
            <dt className="text-left">クリアボーナス</dt>
            <dd className="text-right tabular-nums">+{bonus.clear.toLocaleString()}</dd>
            <dt className="text-left">タイムボーナス</dt>
            <dd className="text-right tabular-nums">+{bonus.time.toLocaleString()}</dd>
            <div className="col-span-2 my-1 border-t border-rule" aria-hidden="true" />
            <dt className="text-left text-ink">得点</dt>
            <dd className="text-right font-hand text-lg font-semibold tabular-nums text-ink">
              {score.toLocaleString()}
            </dd>
          </dl>
          {bonus?.newHighScore && <p className="font-hand font-semibold text-redpen">最高得点を更新しました</p>}
        </>
      ) : (
        <>
          <p className="font-hand text-3xl font-semibold text-redpen">ミスが3回になりました</p>
          <p className="text-graphite">得点 {score.toLocaleString()}。新しい問題で、もう一度どうぞ。</p>
        </>
      )}
      <button type="button" onClick={onNewGame} className="mt-2 rounded-md bg-ink px-6 py-2.5 text-white hover:bg-pen">
        新しい問題を始める
      </button>
    </div>
  );
}
