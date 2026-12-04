import { Eraser, Lightbulb, PencilLine, Undo2 } from 'lucide-react';

function Tool({ icon, label, onClick, active = false, disabled = false, shortcut }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active || undefined}
      title={shortcut ? `${label}（${shortcut}）` : label}
      className={`flex flex-col items-center gap-1 rounded-md py-2 text-sm transition-colors disabled:opacity-35 ${
        active ? 'bg-ink text-white' : 'text-ink hover:bg-tint'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

export default function Controls({ state, dispatch }) {
  const { values, solution, notesMode, history, status } = state;
  const playing = status === 'playing';

  // その数字があと何個置けるか（正しく置かれたものだけ数える）
  const remaining = Array(10).fill(9);
  values.forEach((v, i) => {
    if (v !== 0 && v === solution[i]) remaining[v]--;
  });

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-4 gap-1">
        <Tool icon={<Undo2 size={22} strokeWidth={1.75} />} label="戻す" shortcut="⌘Z" onClick={() => dispatch({ type: 'undo' })} disabled={!playing || history.length === 0} />
        <Tool icon={<Eraser size={22} strokeWidth={1.75} />} label="消す" shortcut="Delete" onClick={() => dispatch({ type: 'erase' })} disabled={!playing} />
        <Tool
          icon={<PencilLine size={22} strokeWidth={1.75} />}
          label={notesMode ? 'メモ中' : 'メモ'}
          shortcut="N"
          active={notesMode}
          onClick={() => dispatch({ type: 'toggleNotes' })}
          disabled={!playing}
        />
        <Tool icon={<Lightbulb size={22} strokeWidth={1.75} />} label="ヒント" shortcut="H" onClick={() => dispatch({ type: 'hint' })} disabled={!playing} />
      </div>

      <div className="grid grid-cols-9 gap-1 lg:grid-cols-3 lg:gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
          const done = remaining[n] === 0;
          return (
            <button
              key={n}
              type="button"
              onClick={() => dispatch({ type: 'input', n })}
              disabled={!playing || done}
              aria-label={`${n}を書く（残り${remaining[n]}）`}
              className={`flex aspect-[3/4] flex-col items-center justify-center rounded-md border border-rule bg-white leading-none transition-colors hover:border-pen active:bg-tint disabled:border-transparent disabled:bg-transparent disabled:text-rule lg:aspect-square ${
                notesMode ? 'text-graphite' : 'text-pen'
              }`}
            >
              <span className={`font-hand font-semibold ${notesMode ? 'text-[clamp(1rem,4vw,1.4rem)]' : 'text-[clamp(1.3rem,5.5vw,2rem)]'}`}>{n}</span>
              <span className="mt-1 text-[10px] text-graphite">{done ? '' : remaining[n]}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => dispatch({ type: 'fillNotes' })}
        disabled={!playing}
        className="self-start text-sm text-graphite underline decoration-rule underline-offset-4 hover:text-ink disabled:opacity-40"
      >
        候補をすべてメモする
      </button>
    </div>
  );
}
