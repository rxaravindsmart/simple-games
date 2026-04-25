import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Grid3X3, Castle, ArrowRight } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { snakeHighScore, sudokuWins, chessWins } = useSelector((state: RootState) => state.game);

  const games = [
    {
      id: 'snake',
      title: 'Snake',
      description: 'The classic retro snake game. Eat food, grow longer, avoid walls!',
      icon: <Gamepad2 size={40} className="text-accent" color="#667eea" />,
      path: '/snake',
      statLabel: 'High Score',
      statValue: snakeHighScore,
    },
    {
      id: 'sudoku',
      title: 'Sudoku',
      description: 'Challenge your brain with number puzzles of varying difficulties.',
      icon: <Grid3X3 size={40} className="text-accent" color="#667eea" />,
      path: '/sudoku',
      statLabel: 'Puzzles Solved',
      statValue: sudokuWins,
    },
    {
      id: 'chess',
      title: 'Chess',
      description: 'Play a game of strategy against a friend or practice your openings.',
      icon: <Castle size={40} className="text-accent" color="#667eea" />,
      path: '/chess',
      statLabel: 'Matches Won',
      statValue: chessWins,
    },
  ];

  return (
    <div className="dashboard-container" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <header style={{ marginBottom: '3rem', textAlign: 'center' }} className="animate-fade-in">
        <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-1px' }}>
          Game <span style={{ color: 'var(--accent-color)' }}>Hub</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginTop: '0.5rem' }}>
          Choose your next challenge
        </p>
      </header>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {games.map((game, index) => (
          <div 
            key={game.id} 
            className="glass-panel animate-fade-in" 
            style={{ 
              padding: '2rem', 
              display: 'flex', 
              flexDirection: 'column',
              animationDelay: `${index * 0.1}s`,
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              cursor: 'pointer'
            }}
            onClick={() => navigate(game.path)}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 12px 40px 0 rgba(31, 38, 135, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--glass-shadow)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div style={{ background: '#f0f4ff', padding: '1rem', borderRadius: '12px' }}>
                {game.icon}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  {game.statLabel}
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-color)' }}>
                  {game.statValue}
                </div>
              </div>
            </div>
            
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.5rem' }}>{game.title}</h2>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, flex: 1, marginBottom: '2rem' }}>
              {game.description}
            </p>
            
            <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}>
              Play Now <ArrowRight size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
