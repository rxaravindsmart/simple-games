import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import type { RootState } from '../../store';
import { incrementChessWins } from '../../store/slices/gameSlice';

const ChessGame: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const chessWins = useSelector((state: RootState) => state.game.chessWins);

  const [game, setGame] = useState(new Chess());
  const [boardWidth, setBoardWidth] = useState(400);

  // Auto-resize
  useEffect(() => {
    const handleResize = () => {
      setBoardWidth(Math.min(window.innerWidth - 80, 500));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  function makeRandomMove() {
    const possibleMoves = game.moves();
    if (game.isGameOver() || game.isDraw() || possibleMoves.length === 0) {
      checkEndGame();
      return;
    }
    const randomIndex = Math.floor(Math.random() * possibleMoves.length);
    game.move(possibleMoves[randomIndex]);
    setGame(new Chess(game.fen()));
    checkEndGame();
  }

  function checkEndGame() {
    if (game.isCheckmate()) {
        if (game.turn() === 'b') dispatch(incrementChessWins());
    }
  }

  function onDrop({ sourceSquare, targetSquare }: { sourceSquare: string | null, targetSquare: string | null }) {
    if (!sourceSquare || !targetSquare) return false;
    try {
      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q', // Always promote to queen for simplicity
      });

      // Illegal move
      if (move === null) return false;

      // Update state
      setGame(new Chess(game.fen()));

      checkEndGame();

      // Bot move timeout
      if (!game.isGameOver()) {
        setTimeout(makeRandomMove, 300);
      }
      return true;
    } catch {
      return false;
    }
  }

  const resetGame = () => {
    setGame(new Chess());
  };


  let gameStatus = 'Your Turn - White';
  if (game.isCheckmate()) {
      gameStatus = `Checkmate! ${game.turn() === 'b' ? 'You Win!' : 'You Lose!'}`;
  } else if (game.isDraw()) {
      gameStatus = 'Draw!';
  } else if (game.turn() === 'b') {
      gameStatus = 'Bot Thinking...';
  } else if (game.inCheck()){
      gameStatus = 'Check!';
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <button onClick={() => navigate('/')} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={18} /> Back to Hub
        </button>
        <div style={{ fontWeight: 600, fontSize: '1.2rem' }}>
          Wins against Bot: <span style={{ color: 'var(--accent-color)' }}>{chessWins}</span>
        </div>
      </div>
      
      <div className="glass-panel animate-fade-in" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2 style={{ marginBottom: '1rem', color: game.isCheckmate() || game.inCheck() ? 'var(--danger)' : 'var(--text-main)' }}>
            {gameStatus}
        </h2>
        
        <div style={{ 
            boxShadow: '0 8px 24px rgba(0,0,0,0.1)', 
            borderRadius: '4px', 
            overflow: 'hidden',
            pointerEvents: game.turn() === 'b' || game.isGameOver() ? 'none' : 'auto',
            marginBottom: '1rem'
        }}>
            <div style={{ width: boardWidth }}>
                <Chessboard 
                    options={{
                        position: game.fen(),
                        onPieceDrop: onDrop,
                        darkSquareStyle: { backgroundColor: '#667eea' },
                        lightSquareStyle: { backgroundColor: '#f0f4ff' },
                        animationDurationInMs: 200
                    }}
                />
            </div>
        </div>

        {game.isGameOver() && (
            <button className="btn-primary" onClick={resetGame} style={{ display: 'flex', alignItems: 'center', gap: '8px', animation: 'fadeIn 0.3s' }}>
                <RotateCcw size={18} /> Play Again
            </button>
        )}
      </div>
    </div>
  );
};

export default ChessGame;
