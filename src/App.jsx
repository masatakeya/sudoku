import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Eraser, Pencil, Trophy, AlertCircle, Play } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- SUDOKU LOGIC ---

const BLANK = 0;

function isValid(board, row, col, num) {
  for (let x = 0; x < 9; x++) if (board[row][x] === num) return false;
  for (let x = 0; x < 9; x++) if (board[x][col] === num) return false;
  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[startRow + i][startCol + j] === num) return false;
    }
  }
  return true;
}

function solveSudoku(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === BLANK) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = BLANK;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function countSolutions(board) {
  let count = 0;
  function solve(b) {
    if (count > 1) return;
    let row = -1, col = -1;
    let isEmpty = false;
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (b[i][j] === BLANK) {
          row = i; col = j;
          isEmpty = true;
          break;
        }
      }
      if (isEmpty) break;
    }
    if (!isEmpty) {
      count++;
      return;
    }
    for (let num = 1; num <= 9; num++) {
      if (isValid(b, row, col, num)) {
        b[row][col] = num;
        solve(b);
        b[row][col] = BLANK;
      }
    }
  }
  solve(board.map(r => [...r]));
  return count;
}

function fillBox(board, row, col) {
  let num;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      do {
        num = Math.floor(Math.random() * 9) + 1;
      } while (!isSafeInBox(board, row, col, num));
      board[row + i][col + j] = num;
    }
  }
}

function isSafeInBox(board, row, col, num) {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[row + i][col + j] === num) return false;
    }
  }
  return true;
}

// --- COMPONENTS ---

const DIFFICULTIES = {
  Easy: 30,
  Medium: 40,
  Hard: 50,
};

export default function App() {
  const [board, setBoard] = useState(Array(9).fill().map(() => Array(9).fill(BLANK)));
  const [initialBoard, setInitialBoard] = useState(Array(9).fill().map(() => Array(9).fill(BLANK)));
  const [solution, setSolution] = useState(Array(9).fill().map(() => Array(9).fill(BLANK)));
  const [notes, setNotes] = useState(Array(9).fill().map(() => Array(9).fill().map(() => new Set())));
  const [selected, setSelected] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [difficulty, setDifficulty] = useState('Easy');
  const [isMemoMode, setIsMemoMode] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const startNewGame = useCallback((diff = difficulty) => {
    // 1. Generate Full Solution
    const newFullBoard = Array(9).fill().map(() => Array(9).fill(BLANK));
    for (let i = 0; i < 9; i += 3) fillBox(newFullBoard, i, i);
    solveSudoku(newFullBoard);

    const solvedGrid = newFullBoard.map(row => [...row]);

    // 2. Remove Cells
    const holes = DIFFICULTIES[diff];
    const playableBoard = newFullBoard.map(row => [...row]);

    let attempts = holes;
    let tried = 0;
    while (attempts > 0 && tried < 2000) {
      let r = Math.floor(Math.random() * 9);
      let c = Math.floor(Math.random() * 9);
      if (playableBoard[r][c] !== BLANK) {
        let backup = playableBoard[r][c];
        playableBoard[r][c] = BLANK;

        let copy = playableBoard.map(row => [...row]);
        if (countSolutions(copy) !== 1) {
          playableBoard[r][c] = backup;
        } else {
          attempts--;
        }
      }
      tried++;
    }

    // Auto-Memo Initialization
    const initialNotes = Array(9).fill().map(() => Array(9).fill().map(() => new Set()));
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (playableBoard[r][c] === BLANK) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(playableBoard, r, c, num)) {
              initialNotes[r][c].add(num);
            }
          }
        }
      }
    }

    setInitialBoard(playableBoard.map(r => [...r]));
    setBoard(playableBoard.map(r => [...r]));
    setSolution(solvedGrid);
    setNotes(initialNotes);
    setMistakes(0);
    setTimer(0);
    setIsGameOver(false);
    setGameWon(false);
    setDifficulty(diff);
    setSelected(null);
  }, [difficulty]);

  useEffect(() => {
    startNewGame('Easy');
  }, []);

  useEffect(() => {
    if (gameWon || isGameOver) return;
    const interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [gameWon, isGameOver]);

  const handleCellClick = (r, c) => {
    if (isGameOver || gameWon) return;
    setSelected({ r, c });
  };

  const handleInput = (num) => {
    if (isGameOver || gameWon || !selected) return;
    const { r, c } = selected;

    if (initialBoard[r][c] !== BLANK) return;

    if (isMemoMode) {
      const newNotes = notes.map(row => [...row]);
      const cellNotes = new Set(newNotes[r][c]);
      if (cellNotes.has(num)) cellNotes.delete(num);
      else cellNotes.add(num);
      newNotes[r][c] = cellNotes;
      setNotes(newNotes);
    } else {
      // Check against Solution
      if (solution[r][c] === num) {
        const newBoard = board.map(row => [...row]);
        newBoard[r][c] = num;
        setBoard(newBoard);

        // Remove from notes in relevant areas
        const newNotes = notes.map(row => [...row]);
        // Row, Col, Box cleanup
        for (let i = 0; i < 9; i++) {
          if (newNotes[r][i].has(num)) newNotes[r][i].delete(num);
          if (newNotes[i][c].has(num)) newNotes[i][c].delete(num);
        }
        const startRow = Math.floor(r / 3) * 3;
        const startCol = Math.floor(c / 3) * 3;
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            if (newNotes[startRow + i][startCol + j].has(num)) newNotes[startRow + i][startCol + j].delete(num);
          }
        }
        setNotes(newNotes);

        // Check Win
        let isFull = true;
        for (let i = 0; i < 9; i++) {
          for (let j = 0; j < 9; j++) {
            if (newBoard[i][j] === BLANK) {
              isFull = false;
              break;
            }
          }
        }
        if (isFull) {
          setGameWon(true);
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } else {
        setMistakes(m => {
          const newM = m + 1;
          if (newM >= 3) setIsGameOver(true);
          return newM;
        });
      }
    }
  };

  const handleDelete = () => {
    if (!selected || isGameOver || gameWon) return;
    const { r, c } = selected;
    if (initialBoard[r][c] !== BLANK) return;

    if (!isMemoMode && board[r][c] !== BLANK) {
      // Clearing a filled cell? 
      // If it was correct, usually you can't clear it? 
      // Or if it was wrong? 
      // In this implementation, we only allow Correct moves to be placed on the board!
      // Incorrect moves increment mistake and don't get placed.
      // So board[r][c] is always correct or blank. 
      // Usually you can't clear correct cells in Sudoku apps.
      // But if I want to support "Erase" maybe I shouldn't?
      // Let's assume you cannot erase correct numbers.
      return;
    }

    // So Delete is mainly for Memos?
    if (isMemoMode || board[r][c] === BLANK) {
      // Clear memos?
      const newNotes = notes.map(row => [...row]);
      newNotes[r][c] = new Set();
      setNotes(newNotes);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4 font-sans text-slate-800 select-none">

      <div className="w-full max-w-md flex flex-col gap-4 mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-blue-900 tracking-tight">Sudoku</h1>
          <div className="flex gap-2">
            <select
              className="bg-white/80 backdrop-blur border-none rounded-lg px-3 py-1 text-sm font-semibold text-blue-900 shadow-sm cursor-pointer outline-none hover:bg-white transition"
              value={difficulty}
              onChange={(e) => startNewGame(e.target.value)}
            >
              {Object.keys(DIFFICULTIES).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <div className="flex justify-between text-slate-700 font-semibold text-sm">
          <div className={`flex items-center gap-1.5 transition-colors ${mistakes >= 3 ? "text-red-500" : ""}`}>
            <AlertCircle size={18} />
            <span>Mistakes: {mistakes}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            {/* Creating a simple timer icon or text */}
            <span className="font-mono text-base">{formatTime(timer)}</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-900 p-1 rounded-xl shadow-2xl relative overflow-hidden">
        <div className="bg-slate-300 grid grid-cols-9 gap-[1px] border-[2px] border-blue-900 rounded-lg overflow-hidden">
          {board.map((row, r) => (
            row.map((cell, c) => {
              const isInitial = initialBoard[r][c] !== BLANK;
              const isSelected = selected?.r === r && selected?.c === c;

              const isRelated = selected && !isSelected && (selected.r === r || selected.c === c || (Math.floor(selected.r / 3) === Math.floor(r / 3) && Math.floor(selected.c / 3) === Math.floor(c / 3)));
              const isSameNum = selected && board[selected.r][selected.c] !== BLANK && board[selected.r][selected.c] === cell;

              // Check if specific incorrect placement logic (not used here since we block invalid)
              // But we might want to show error animation?

              const borderRight = (c + 1) % 3 === 0 && c !== 8 ? 'border-r-[#1e3a8a] border-r-2' : '';
              const borderBottom = (r + 1) % 3 === 0 && r !== 8 ? 'border-b-[#1e3a8a] border-b-2' : '';

              return (
                <div
                  key={`${r}-${c}`}
                  onClick={() => handleCellClick(r, c)}
                  className={`
                                    w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 flex items-center justify-center text-lg sm:text-2xl cursor-pointer transition-all duration-75
                                    ${borderRight} ${borderBottom}
                                    ${isSelected ? 'bg-blue-600/90 text-white scale-105 z-10 shadow-lg rounded-sm' :
                      isSameNum ? 'bg-blue-200' :
                        isRelated ? 'bg-blue-50' : 'bg-white hover:bg-slate-50'}
                                    ${isInitial ? 'text-blue-900 font-bold' : isSelected ? 'text-white' : 'text-blue-600 font-medium'}
                                `}
                >
                  {cell !== BLANK ? (
                    <span className={isInitial ? "" : "animate-fade-in"}>{cell}</span>
                  ) : (
                    <div className="grid grid-cols-3 w-full h-full p-0.5 pointer-events-none">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                        <div key={n} className="flex items-center justify-center leading-none">
                          {notes[r][c].has(n) && <span className="text-[7px] sm:text-[9px] text-slate-500 font-semibold">{n}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          ))}
        </div>

        {/* Game Over / Win Overlay */}
        {(isGameOver || gameWon) && (
          <div className="absolute inset-0 bg-blue-900/80 backdrop-blur-sm flex flex-col items-center justify-center text-white z-20 animate-fade-in">
            {gameWon ? <Trophy size={48} className="mb-2 text-yellow-400 animate-bounce" /> : <AlertCircle size={48} className="mb-2 text-red-400" />}
            <h2 className="text-3xl font-bold mb-4">{gameWon ? "Solved!" : "Game Over"}</h2>
            <div className="text-blue-200 mb-6 font-medium">
              {gameWon ? `Time: ${formatTime(timer)}` : "Don't give up!"}
            </div>
            <button onClick={() => startNewGame(difficulty)} className="bg-white text-blue-900 hover:bg-blue-50 px-8 py-3 rounded-full font-bold shadow-lg transform transition hover:-translate-y-1 active:translate-y-0">
              New Game
            </button>
          </div>
        )}
      </div>

      {/* Numpad */}
      <div className="w-full max-w-md mt-8 flex flex-col gap-5">
        {/* Tools */}
        <div className="flex justify-between gap-4">
          <button className="flex-1 py-3 bg-white text-slate-700 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 font-semibold" onClick={() => startNewGame(difficulty)}>
            <RefreshCw size={18} /> New
          </button>
          <button
            className={`flex-1 py-3 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 font-semibold ${isMemoMode ? 'bg-blue-600 text-white ring-2 ring-blue-300 ring-offset-2' : 'bg-white text-slate-700'}`}
            onClick={() => setIsMemoMode(!isMemoMode)}
          >
            <Pencil size={18} /> {isMemoMode ? 'Memo On' : 'Memo'}
          </button>
          <button className="flex-1 py-3 bg-white text-slate-700 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 font-semibold" onClick={handleDelete}>
            <Eraser size={18} /> Erase
          </button>
        </div>

        {/* Digits */}
        <div className="grid grid-cols-9 gap-1 sm:gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              onClick={() => handleInput(num)}
              className="aspect-square bg-white text-blue-600 text-2xl font-semibold rounded-lg shadow-sm hover:bg-blue-50 active:bg-blue-100 transition-colors border-b-4 border-blue-100 active:border-b-0 active:translate-y-1"
            >
              {num}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}
