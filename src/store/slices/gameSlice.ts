import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface GameState {
  snakeHighScore: number;
  sudokuWins: number;
  chessWins: number;
}

const initialState: GameState = {
  snakeHighScore: 0,
  sudokuWins: 0,
  chessWins: 0,
};

export const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setSnakeHighScore: (state, action: PayloadAction<number>) => {
      if (action.payload > state.snakeHighScore) {
        state.snakeHighScore = action.payload;
      }
    },
    incrementSudokuWins: (state) => {
      state.sudokuWins += 1;
    },
    incrementChessWins: (state) => {
      state.chessWins += 1;
    },
  },
});

export const { setSnakeHighScore, incrementSudokuWins, incrementChessWins } = gameSlice.actions;

export default gameSlice.reducer;
