import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import SnakeGame from './games/Snake/SnakeGame';
import SudokuGame from './games/Sudoku/SudokuGame';
import ChessGame from './games/Chess/ChessGame';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/snake" element={<SnakeGame />} />
        <Route path="/sudoku" element={<SudokuGame />} />
        <Route path="/chess" element={<ChessGame />} />
      </Routes>
    </Router>
  );
}

export default App;
