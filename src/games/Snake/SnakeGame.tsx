import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { RootState } from '../../store';
import { setSnakeHighScore } from '../../store/slices/gameSlice';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const BASE_SPEED = 150;

const SnakeGame: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const highScore = useSelector((state: RootState) => state.game.snakeHighScore);

  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Generate random food position not on snake
  const generateFood = useCallback((currentSnake: {x: number, y: number}[]) => {
    let newFood: {x: number, y: number};
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      // eslint-disable-next-line no-loop-func
      const onSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsPlaying(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }

      setDirection(prev => {
        switch (e.key) {
          case 'ArrowUp':
            return prev.y !== 1 ? { x: 0, y: -1 } : prev;
          case 'ArrowDown':
            return prev.y !== -1 ? { x: 0, y: 1 } : prev;
          case 'ArrowLeft':
            return prev.x !== 1 ? { x: -1, y: 0 } : prev;
          case 'ArrowRight':
            return prev.x !== -1 ? { x: 1, y: 0 } : prev;
          default:
            return prev;
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const currentSpeed = Math.max(50, BASE_SPEED - (score * 2)); // Gets faster!

    const moveSnake = setInterval(() => {
      setSnake(prev => {
        const head = prev[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        // Check walls collision
        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          handleGameOver();
          return prev;
        }

        // Check self collision
        if (prev.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          handleGameOver();
          return prev;
        }

        const newSnake = [newHead, ...prev];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
          // Don't pop to grow
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, currentSpeed);

    return () => clearInterval(moveSnake);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direction, food, gameOver, isPlaying, score]);

  const handleGameOver = useCallback(() => {
    setGameOver(true);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (gameOver) {
      dispatch(setSnakeHighScore(score));
    }
  }, [gameOver, score, dispatch]);


  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <button onClick={() => navigate('/')} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ArrowLeft size={18} /> Back to Hub
        </button>
        <div style={{ display: 'flex', gap: '2rem', fontWeight: 600, fontSize: '1.2rem' }}>
          <div>Score: <span style={{ color: 'var(--accent-color)' }}>{score}</span></div>
          <div>High Score: <span style={{ color: 'var(--text-muted)' }}>{highScore}</span></div>
        </div>
      </div>
      
      <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
            width: '400px', 
            height: '400px', 
            backgroundColor: '#fff',
            border: '2px solid var(--glass-border)',
            borderRadius: '8px',
            overflow: 'hidden',
            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.05)',
            position: 'relative'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(s => s.x === x && s.y === y);
            const isFood = food.x === x && food.y === y;
            const isHead = snake[0].x === x && snake[0].y === y;

            return (
              <div 
                key={i} 
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: isHead ? 'var(--accent-hover)' : isSnake ? 'var(--accent-color)' : isFood ? 'var(--danger)' : 'transparent',
                  borderRadius: isFood ? '50%' : isSnake ? '4px' : '0',
                  transform: isFood ? 'scale(0.8)' : 'scale(1)',
                  transition: isFood ? 'all 0.2s ease' : 'none'
                }}
              />
            );
          })}

          {gameOver && (
            <div style={{ 
              position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.8)', 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(4px)'
            }}>
              <h2 style={{ color: 'var(--danger)', fontSize: '2rem', marginBottom: '1rem' }}>Game Over!</h2>
              <button className="btn-primary" onClick={resetGame} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RotateCcw size={18} /> Play Again
              </button>
            </div>
          )}

          {!isPlaying && !gameOver && (
            <div style={{ 
              position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.8)', 
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(4px)'
            }}>
              <button className="btn-primary" onClick={resetGame} style={{ fontSize: '1.2rem', padding: '12px 32px' }}>
                Start Game
              </button>
              <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Use Arrow Keys to Move</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;
