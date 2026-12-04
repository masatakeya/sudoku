import { boxOf, colOf, rowOf, bit } from '../lib/sudoku.js';

function Cell({ index, state, dispatch }) {
  const { puzzle, solution, values, notes, selected } = state;
  const value = values[index];
  const given = puzzle[index] !== 0;
  const wrong = value !== 0 && value !== solution[index];
  const selValue = selected >= 0 ? values[selected] : 0;

  const isSelected = index === selected;
  const sameNumber = !isSelected && value !== 0 && value === selValue;
  const related =
    selected >= 0 &&
    !isSelected &&
    (rowOf(index) === rowOf(selected) || colOf(index) === colOf(selected) || boxOf(index) === boxOf(selected));

  const bg = isSelected ? 'bg-marker' : sameNumber ? 'bg-marker/45' : related ? 'bg-tint' : 'bg-white';

  let content = null;
  if (value !== 0) {
    content = given ? (
      <span className="font-sans font-bold">{value}</span>
    ) : (
      <span key={value} className={`ink-in font-hand font-semibold ${wrong ? 'text-redpen line-through decoration-2' : 'text-pen'}`}>
        {value}
      </span>
    );
  } else if (notes[index]) {
    content = (
      <span className="grid h-full w-full grid-cols-3 grid-rows-3 p-[6%]">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span
            key={n}
            className={`flex items-center justify-center font-hand text-[0.42em] leading-none ${
              n === selValue ? 'font-semibold text-ink' : 'text-graphite'
            }`}
          >
            {notes[index] & bit(n) ? n : ''}
          </span>
        ))}
      </span>
    );
  }

  const label = `${rowOf(index) + 1}行${colOf(index) + 1}列 ${value ? value : '空き'}${wrong ? '（間違い）' : ''}`;

  return (
    <button
      type="button"
      role="gridcell"
      aria-label={label}
      aria-selected={isSelected}
      tabIndex={isSelected ? 0 : -1}
      onClick={() => dispatch({ type: 'select', index })}
      className={`relative flex aspect-square items-center justify-center text-[clamp(1.1rem,5.2vw,1.9rem)] transition-colors duration-100 ${bg}`}
    >
      {content}
    </button>
  );
}

export default function Board({ state, dispatch, children }) {
  return (
    <div className="relative w-full">
      <div
        role="grid"
        aria-label="数独の盤面"
        className="grid grid-cols-3 gap-[2px] rounded-[3px] border-2 border-ink bg-ink shadow-[0_1px_0_#23395B,0_10px_24px_-12px_rgb(35_57_91/0.45)]"
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((box) => (
          <div key={box} className="grid grid-cols-3 gap-px bg-rule">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
              const r = Math.floor(box / 3) * 3 + Math.floor(k / 3);
              const c = (box % 3) * 3 + (k % 3);
              const index = r * 9 + c;
              return <Cell key={index} index={index} state={state} dispatch={dispatch} />;
            })}
          </div>
        ))}
      </div>
      {children}
    </div>
  );
}
