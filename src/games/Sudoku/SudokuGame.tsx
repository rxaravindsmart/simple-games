import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, RefreshCw, CheckCircle } from 'lucide-react';
import type { RootState } from '../../store';
import { incrementSudokuWins } from '../../store/slices/gameSlice';

// @ts-ignore
import sudokuLib from 'sudoku';

const generateBoard = () => {
  const raw = sudokuLib.makepuzzle();
  return raw.map((val: number | null) => (val !== null ? val + 1 : null));
};

const SudokuGame: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const wins = useSelector((state: RootState) => state.game.sudokuWins);

  const [initialBoard, setInitialBoard] = useState<(number | null)[]>([]);
  const [board, setBoard] = useState<(number | null)[]>([]);
  const [selectedCell, setSelectedCell] = useState<number | null>(null);
  const [isWon, setIsWon] = useState(false);

  const initGame = useCallback(() => {
    const newBoard = generateBoard();
    setInitialBoard([...newBoard]);
    setBoard([...newBoard]);
    setIsWon(false);
    setSelectedCell(null);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const handleCellClick = (index: number) => {
    if (initialBoard[index] !== null || isWon) return; // Prevent editing fixed cells
    setSelectedCell(index);
  };

  const handleNumberInput = (num: number | null) => {
    if (selectedCell === null || isWon) return;
    
    const newBoard = [...board];
    newBoard[selectedCell] = num;
    setBoard(newBoard);

    checkWinProcess(newBoard);
  };

  const checkWinProcess = (currentBoard: (number | null)[]) => {
    if (currentBoard.includes(null)) return;

    // Validate 
    let isValid = true;
    for (let i = 0; i < 81; i++) {
        if (!isValidCell(currentBoard, i)) {
            isValid = false;
            break;
        }
    }

    if (isValid) {
      setIsWon(true);
      dispatch(incrementSudokuWins());
    }
  };

  const isValidCell = (currentBoard: (number | null)[], index: number) => {
    const val = currentBoard[index];
    if (val === null) return true;

    const row = Math.floor(index / 9);
    const col = index % 9;
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    // Check row
    for (let c = 0; c < 9; c++) {
      if (c !== col && currentBoard[row * 9 + c] === val) return false;
    }
    // Check col
    for (let r = 0; r < 9; r++) {
      if (r !== row && currentBoard[r * 9 + col] === val) return false;
    }
    // Check box
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const i = (boxRow + r) * 9 + (boxCol + c);
        if (i !== index && currentBoard[i] === val) return false;
      }
    }
    return true;
  };


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedCell !== null && !isWon) {
        if (e.key >= '1' && e.key <= '9') {
          handleNumberInput(parseInt(e.key));
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
          handleNumberInput(null);
        }
      }
      
      // Arrow navigation
      if (selectedCell !== null) {
        let newSel = selectedCell;
        switch(e.key) {
            case 'ArrowUp': newSel = selectedCell - 9; break;
            case 'ArrowDown': newSel = selectedCell + 9; break;
            case 'ArrowLeft': newSel = selectedCell - 1; break;
            case 'ArrowRight': newSel = selectedCell + 1; break;
        }
        if (newSel >= 0 && newSel < 81) setSelectedCell(newSel);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCell, isWon, board]);

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <button onClick={() => navigate('/')} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={18} /> Back to Hub
        </button>
        <div style={{ fontWeight: 600, fontSize: '1.2rem' }}>
          Wins: <span style={{ color: 'var(--accent-color)' }}>{wins}</span>
        </div>
      </div>

      <div className="glass-panel animate-fade-in" style={{ padding: '2rem', display: 'flex', gap: '3rem', alignItems: 'flex-start' }}>
        <div>
          <div 
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(9, 40px)',
              gridTemplateRows: 'repeat(9, 40px)',
              gap: '1px',
              backgroundColor: 'var(--text-main)',
              border: '2px solid var(--text-main)',
              padding: '1px'
            }}
          >
            {board.map((val, i) => {
              const row = Math.floor(i / 9);
              const col = i % 9;
              const isThickBottom = row === 2 || row === 5;
              const isThickRight = col === 2 || col === 5;
              const isFixed = initialBoard[i] !== null;
              const isSelected = selectedCell === i;
              
              // Validate visual error
              const hasError = val !== null && !isValidCell(board, i);

              let bg = '#fff';
              if (isSelected) bg = '#e2e8f0';
              if (hasError) bg = '#fed7d7';

              return (
                <div
                  key={i}
                  onClick={() => handleCellClick(i)}
                  style={{
                    backgroundColor: bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                    fontWeight: isFixed ? 700 : 500,
                    color: hasError ? 'var(--danger)' : isFixed ? 'var(--text-main)' : 'var(--accent-color)',
                    cursor: isFixed || isWon ? 'default' : 'pointer',
                    marginBottom: isThickBottom ? '2px' : '0',
                    marginRight: isThickRight ? '2px' : '0',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {val !== null ? val : ''}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '200px' }}>
          {isWon && (
            <div className="animate-fade-in" style={{ padding: '1rem', background: 'var(--success)', color: 'white', borderRadius: '8px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <CheckCircle size={32} style={{ marginBottom: '8px' }} />
              <h3 style={{ margin: 0, color: 'white' }}>Puzzle Solved!</h3>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                onClick={() => handleNumberInput(num)}
                disabled={isWon}
                style={{
                  padding: '12px 0',
                  fontSize: '1.2rem',
                  fontWeight: 600,
                  backgroundColor: '#fff',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  cursor: isWon ? 'not-allowed' : 'pointer',
                  color: 'var(--text-main)'
                }}
              >
                {num}
              </button>
            ))}
            <button
                onClick={() => handleNumberInput(null)}
                disabled={isWon}
                style={{
                  gridColumn: 'span 3',
                  padding: '12px 0',
                  fontSize: '1rem',
                  fontWeight: 600,
                  backgroundColor: '#fff',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '6px',
                  cursor: isWon ? 'not-allowed' : 'pointer',
                  color: 'var(--text-muted)'
                }}
              >
                Clear
              </button>
          </div>

          <button className="btn-primary" onClick={initGame} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: 'auto' }}>
            <RefreshCw size={18} /> New Puzzle
          </button>
        </div>
      </div>
    </div>
  );
};

export default SudokuGame;
