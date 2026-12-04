export default function Score({ score, streak, lastGain }) {
  const gain = lastGain?.amount ?? 0;
  return (
    <span className="relative flex items-baseline gap-2" aria-live="polite">
      <span className="text-graphite">得点</span>
      <span className="font-hand text-xl font-semibold tabular-nums text-ink">{score.toLocaleString()}</span>
      {lastGain && gain !== 0 && (
        <span
          key={lastGain.id}
          className={`gain-pop pointer-events-none absolute left-full top-0 ml-1 whitespace-nowrap font-hand text-sm font-semibold ${
            gain > 0 ? 'text-pen' : 'text-redpen'
          }`}
        >
          {gain > 0 ? `+${gain}` : gain}
        </span>
      )}
      {streak >= 2 && <span className="text-xs text-graphite">{streak}連続</span>}
    </span>
  );
}
