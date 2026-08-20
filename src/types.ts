export type CellValue = 'X' | 'O' | null;

export type Player = 'X' | 'O';

export type GameMode = 'two-player' | 'single-player';

export type GameStatus = 'idle' | 'playing' | 'won' | 'draw';

export interface Scores {
  x: number;
  o: number;
  draws: number;
}

export type GameAction =
  | { type: 'SELECT_MODE'; mode: GameMode }
  | { type: 'CELL_CLICK'; index: number }
  | { type: 'AI_MOVE'; index: number }
  | { type: 'RESTART' }
  | { type: 'RESET_SCORES' }
  | { type: 'CONFIRM_MODE_CHANGE'; mode: GameMode };
