import React from 'react';
import type { CellValue, Player, GameStatus, GameMode, Scores, GameAction } from '../types';
import { checkWinner, checkDraw, togglePlayer } from '../utils/gameLogic';

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'ttt-scores';

const defaultScores: Scores = { x: 0, o: 0, draws: 0 };

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Type-guard: verifies that `parsed` is an object containing numeric,
 * non-negative `x`, `o`, and `draws` properties.
 */
export function isValidScores(parsed: unknown): parsed is Scores {
  if (typeof parsed !== 'object' || parsed === null) return false;
  const obj = parsed as Record<string, unknown>;
  return (
    typeof obj.x === 'number' && obj.x >= 0 &&
    typeof obj.o === 'number' && obj.o >= 0 &&
    typeof obj.draws === 'number' && obj.draws >= 0
  );
}

/**
 * Reads `"ttt-scores"` from `sessionStorage`, parses the JSON, and validates
 * the result with `isValidScores`. Falls back to `{ x: 0, o: 0, draws: 0 }`
 * on any error or when the key is missing.
 */
export function loadScores(): Scores {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultScores };
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidScores(parsed)) return { ...defaultScores };
    return parsed;
  } catch {
    return { ...defaultScores };
  }
}

/**
 * Serialises `scores` to JSON and writes it to `sessionStorage` under
 * `"ttt-scores"`. Any write error is silently ignored.
 */
export function saveScores(scores: Scores): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Silently ignore write failures (e.g. storage quota exceeded)
  }
}

// ─── State Shape ──────────────────────────────────────────────────────────────

export interface GameState {
  cells: CellValue[];
  currentPlayer: Player;
  gameStatus: GameStatus;
  winner: Player | null;
  winningCells: [number, number, number] | null;
  scores: Scores;
  gameMode: GameMode;
  isAiTurn: boolean;
}

export const initialState: GameState = {
  cells: Array(9).fill(null) as CellValue[],
  currentPlayer: 'X',
  gameStatus: 'idle',
  winner: null,
  winningCells: null,
  scores: loadScores(),
  gameMode: 'two-player',
  isAiTurn: false,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function deriveIsAiTurn(
  gameMode: GameMode,
  currentPlayer: Player,
  gameStatus: GameStatus,
): boolean {
  return gameMode === 'single-player' && currentPlayer === 'O' && gameStatus === 'playing';
}

// ─── Reducer ──────────────────────────────────────────────────────────────────

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SELECT_MODE':
    case 'CONFIRM_MODE_CHANGE': {
      const gameMode = action.mode;
      const currentPlayer: Player = 'X';
      const gameStatus: GameStatus = 'playing';
      return {
        ...state,
        cells: Array(9).fill(null) as CellValue[],
        currentPlayer,
        gameStatus,
        winner: null,
        winningCells: null,
        gameMode,
        isAiTurn: deriveIsAiTurn(gameMode, currentPlayer, gameStatus),
      };
    }

    case 'CELL_CLICK':
    case 'AI_MOVE': {
      const { index } = action;
      // Guard: must be playing, valid index, and target cell must be empty
      if (
        state.gameStatus !== 'playing' ||
        index < 0 ||
        index > 8 ||
        state.cells[index] !== null
      ) {
        return state;
      }

      const newCells = state.cells.slice() as CellValue[];
      newCells[index] = state.currentPlayer;

      const winningLine = checkWinner(newCells);
      if (winningLine !== null) {
        // The current player won — increment their score
        const scoreKey = state.currentPlayer === 'X' ? 'x' : 'o';
        const newScores = { ...state.scores, [scoreKey]: state.scores[scoreKey] + 1 };
        return {
          ...state,
          cells: newCells,
          gameStatus: 'won',
          winner: state.currentPlayer,
          winningCells: winningLine,
          scores: newScores,
          isAiTurn: false,
        };
      }

      if (checkDraw(newCells)) {
        const newScores = { ...state.scores, draws: state.scores.draws + 1 };
        return {
          ...state,
          cells: newCells,
          gameStatus: 'draw',
          scores: newScores,
          isAiTurn: false,
        };
      }

      // Game continues — toggle player
      const nextPlayer = togglePlayer(state.currentPlayer);
      const nextStatus: GameStatus = 'playing';
      return {
        ...state,
        cells: newCells,
        currentPlayer: nextPlayer,
        gameStatus: nextStatus,
        isAiTurn: deriveIsAiTurn(state.gameMode, nextPlayer, nextStatus),
      };
    }

    case 'RESTART': {
      // X is always the human, so isAiTurn is false at the start of a restarted round
      return {
        ...state,
        cells: Array(9).fill(null) as CellValue[],
        currentPlayer: 'X',
        gameStatus: 'playing',
        winner: null,
        winningCells: null,
        isAiTurn: false,
      };
    }

    case 'RESET_SCORES': {
      return {
        ...state,
        scores: { x: 0, o: 0, draws: 0 },
      };
    }

    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface GameActions {
  handleCellClick: (index: number) => void;
  handleRestart: () => void;
  handleResetScores: () => void;
  handleModeChange: (mode: GameMode) => void;
  handleConfirmModeChange: (mode: GameMode) => void;
  dispatch: React.Dispatch<GameAction>;
}

export function useGameState(): { state: GameState; actions: GameActions } {
  const [state, dispatch] = React.useReducer(gameReducer, initialState);

  // Persist scores to sessionStorage whenever they change
  React.useEffect(() => {
    saveScores(state.scores);
  }, [state.scores]);

  const actions: GameActions = React.useMemo(
    () => ({
      handleCellClick: (index: number) => dispatch({ type: 'CELL_CLICK', index }),
      handleRestart: () => dispatch({ type: 'RESTART' }),
      handleResetScores: () => dispatch({ type: 'RESET_SCORES' }),
      handleModeChange: (mode: GameMode) => dispatch({ type: 'SELECT_MODE', mode }),
      handleConfirmModeChange: (mode: GameMode) => dispatch({ type: 'CONFIRM_MODE_CHANGE', mode }),
      dispatch,
    }),
    []
  );

  return { state, actions };
}
