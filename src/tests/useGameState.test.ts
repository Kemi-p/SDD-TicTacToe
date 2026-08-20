/**
 * Property tests for score persistence helpers in useGameState.
 *
 * **Validates: Requirements 8.2, 8.6**
 */

import * as fc from 'fast-check';
import { describe, it, expect, beforeEach } from 'vitest';
import { loadScores, saveScores } from '../hooks/useGameState';

// jsdom provides sessionStorage; clear it between tests to avoid state bleed.
beforeEach(() => sessionStorage.clear());

describe('scores persistence round-trip', () => {
  /**
   * Property 15: Scores serialisation round-trip
   *
   * For any valid Scores object, saveScores then loadScores must return an
   * object with identical x, o, and draws values.
   *
   * **Validates: Requirements 8.2, 8.6**
   */
  it('serialises and deserialises any valid Scores object', () => {
    fc.assert(
      fc.property(
        fc.record({
          x: fc.integer({ min: 0, max: 1000 }),
          o: fc.integer({ min: 0, max: 1000 }),
          draws: fc.integer({ min: 0, max: 1000 }),
        }),
        (scores) => {
          saveScores(scores);
          const loaded = loadScores();
          expect(loaded).toEqual(scores);
        }
      )
    );
  });

  it('returns default scores when sessionStorage is empty', () => {
    const scores = loadScores();
    expect(scores).toEqual({ x: 0, o: 0, draws: 0 });
  });

  it('returns default scores when sessionStorage contains invalid JSON', () => {
    sessionStorage.setItem('ttt-scores', 'not-json{{{');
    const scores = loadScores();
    expect(scores).toEqual({ x: 0, o: 0, draws: 0 });
  });
});

/**
 * Property tests for the game reducer.
 *
 * **Validates: Requirements 2.3, 2.4, 4.2, 5.4, 5.5, 8.1, 8.4, 9.2, 9.3, 9.5**
 */

import { gameReducer, initialState } from '../hooks/useGameState';
import type { GameState } from '../hooks/useGameState';
import { WIN_LINES } from '../utils/gameLogic';
import type { CellValue, GameAction, Player } from '../types';

// ─── Shared arbitraries ───────────────────────────────────────────────────────

/** Generates an arbitrary valid Scores object with non-negative values. */
const arbScores = fc.record({
  x: fc.integer({ min: 0, max: 100 }),
  o: fc.integer({ min: 0, max: 100 }),
  draws: fc.integer({ min: 0, max: 100 }),
});

/** Generates a fresh 'playing' state with all cells null and current player X. */
const arbPlayingState = (): GameState => ({
  ...initialState,
  gameStatus: 'playing',
});

/** Produces a playing state with a specific cell index filled by 'current player'. */
function stateWithCellFilled(index: number, player: Player): GameState {
  const cells = Array(9).fill(null) as CellValue[];
  cells[index] = player;
  return {
    ...initialState,
    gameStatus: 'playing',
    cells,
    currentPlayer: player === 'X' ? 'O' : 'X',
  };
}

describe('gameReducer — property-based tests', () => {

  // ── Property 2: Valid move updates cell and toggles player ─────────────────
  /**
   * Property 2: Valid move updates cell and toggles player
   *
   * For any empty cell index in a 'playing' state, CELL_CLICK must set that
   * cell to the current player and switch the current player.
   *
   * **Validates: Requirements 2.3, 4.2**
   */
  it('Property 2 — valid move updates cell and toggles player', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 8 }),
        (index) => {
          const state = arbPlayingState();
          // All cells are null so every index is valid
          const next = gameReducer(state, { type: 'CELL_CLICK', index });

          expect(next.cells[index]).toBe(state.currentPlayer);
          expect(next.currentPlayer).not.toBe(state.currentPlayer);
        }
      )
    );
  });

  // ── Property 3: Occupied cell click is a no-op ────────────────────────────
  /**
   * Property 3: Occupied cell click is a no-op
   *
   * Clicking a cell whose value is already 'X' or 'O' must leave the entire
   * game state unchanged.
   *
   * **Validates: Requirements 2.4**
   */
  it('Property 3 — occupied cell click is a no-op', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 8 }),
        fc.constantFrom<Player>('X', 'O'),
        (index, filledBy) => {
          const state = stateWithCellFilled(index, filledBy);
          const next = gameReducer(state, { type: 'CELL_CLICK', index });
          expect(next).toEqual(state);
        }
      )
    );
  });

  // ── Property 4: Locked board rejects all clicks ───────────────────────────
  /**
   * Property 4: Locked board rejects all clicks
   *
   * Dispatching CELL_CLICK when gameStatus is 'won' or 'draw' must return
   * the state unchanged.
   *
   * **Validates: Requirements 2.5**
   */
  it('Property 4 — locked board (won) rejects all clicks', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 8 }),
        arbScores,
        (index, scores) => {
          // Build a 'won' state: X wins on top row
          const cells = Array(9).fill(null) as CellValue[];
          cells[0] = 'X'; cells[1] = 'X'; cells[2] = 'X';
          const state: GameState = {
            ...initialState,
            gameStatus: 'won',
            cells,
            winner: 'X',
            winningCells: [0, 1, 2],
            scores,
          };
          const next = gameReducer(state, { type: 'CELL_CLICK', index });
          expect(next).toEqual(state);
        }
      )
    );
  });

  it('Property 4 — locked board (draw) rejects all clicks', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 8 }),
        arbScores,
        (index, scores) => {
          // A canonical drawn board: X O X / O X X / O X O (no winner)
          const cells: CellValue[] = ['X', 'O', 'X', 'O', 'X', 'X', 'O', 'X', 'O'];
          const state: GameState = {
            ...initialState,
            gameStatus: 'draw',
            cells,
            scores,
          };
          const next = gameReducer(state, { type: 'CELL_CLICK', index });
          expect(next).toEqual(state);
        }
      )
    );
  });

  // ── Property 8: Round end increments score exactly once ───────────────────
  /**
   * Property 8: Round end increments score exactly once
   *
   * When the current player ('X') completes a winning line, scores.x must
   * increase by exactly 1, and scores.o and scores.draws must be unchanged.
   *
   * **Validates: Requirements 5.4, 5.5, 8.1**
   */
  it('Property 8 — winning move increments score exactly once', () => {
    fc.assert(
      fc.property(
        // Pick one of the 8 winning lines
        fc.integer({ min: 0, max: 7 }),
        // Pick which of the 3 cells in the line is the winning move
        fc.integer({ min: 0, max: 2 }),
        arbScores,
        (lineIndex, winCellOffset, scores) => {
          const line = WIN_LINES[lineIndex];
          const winIndex = line[winCellOffset];
          // Fill the other two cells with X, leave winIndex empty
          const cells = Array(9).fill(null) as CellValue[];
          for (const idx of line) {
            if (idx !== winIndex) cells[idx] = 'X';
          }

          const state: GameState = {
            ...initialState,
            gameStatus: 'playing',
            currentPlayer: 'X',
            cells,
            scores,
          };

          const next = gameReducer(state, { type: 'CELL_CLICK', index: winIndex });

          expect(next.gameStatus).toBe('won');
          expect(next.winner).toBe('X');
          expect(next.scores.x).toBe(scores.x + 1);
          expect(next.scores.o).toBe(scores.o);
          expect(next.scores.draws).toBe(scores.draws);
        }
      )
    );
  });

  // ── Property 9: Scores non-negative after any sequence ────────────────────
  /**
   * Property 9: Scores non-negative after any sequence of actions
   *
   * After any sequence of valid game actions applied from initial state, all
   * score values must remain ≥ 0.
   *
   * **Validates: Requirements 8.1**
   */
  it('Property 9 — scores are always non-negative after any sequence of actions', () => {
    // Arbitraries for action types that can be legally generated without
    // knowing the board state in advance (reducer guards invalid moves itself).
    const arbAction = fc.oneof(
      fc.record({ type: fc.constant('CELL_CLICK' as const), index: fc.integer({ min: 0, max: 8 }) }),
      fc.record({ type: fc.constant('RESTART' as const) }),
      fc.record({ type: fc.constant('RESET_SCORES' as const) }),
      fc.record({ type: fc.constant('SELECT_MODE' as const), mode: fc.constantFrom('two-player' as const, 'single-player' as const) }),
    ) as fc.Arbitrary<GameAction>;

    fc.assert(
      fc.property(
        fc.array(arbAction, { minLength: 1, maxLength: 30 }),
        (actions) => {
          // Start from a playing state so CELL_CLICKs are valid
          let state: GameState = gameReducer(initialState, { type: 'SELECT_MODE', mode: 'two-player' });
          for (const action of actions) {
            state = gameReducer(state, action);
            expect(state.scores.x).toBeGreaterThanOrEqual(0);
            expect(state.scores.o).toBeGreaterThanOrEqual(0);
            expect(state.scores.draws).toBeGreaterThanOrEqual(0);
          }
        }
      )
    );
  });

  // ── Property 10: Reset scores zeroes all counters ─────────────────────────
  /**
   * Property 10: Reset scores zeroes all counters
   *
   * For any state with arbitrary accumulated scores, dispatching RESET_SCORES
   * must produce scores = { x: 0, o: 0, draws: 0 }.
   *
   * **Validates: Requirements 8.4, 9.5**
   */
  it('Property 10 — RESET_SCORES zeroes all counters', () => {
    fc.assert(
      fc.property(
        arbScores,
        (scores) => {
          const state: GameState = { ...initialState, scores };
          const next = gameReducer(state, { type: 'RESET_SCORES' });
          expect(next.scores).toEqual({ x: 0, o: 0, draws: 0 });
        }
      )
    );
  });

  // ── Property 11: Restart invariant ────────────────────────────────────────
  /**
   * Property 11: Restart invariant
   *
   * After RESTART, all cells must be null, currentPlayer must be 'X', and
   * the scores object must be identical to the scores before the restart.
   *
   * **Validates: Requirements 9.2, 9.3**
   */
  it('Property 11 — RESTART clears board and preserves scores', () => {
    fc.assert(
      fc.property(
        arbScores,
        (scores) => {
          // Simulate a mid-game state so RESTART is meaningful
          const cells = Array(9).fill(null) as CellValue[];
          cells[0] = 'X'; cells[4] = 'O'; cells[1] = 'X';
          const state: GameState = {
            ...initialState,
            gameStatus: 'playing',
            cells,
            currentPlayer: 'O',
            scores,
          };

          const next = gameReducer(state, { type: 'RESTART' });

          expect(next.cells.every((c) => c === null)).toBe(true);
          expect(next.currentPlayer).toBe('X');
          expect(next.scores).toEqual(scores);
        }
      )
    );
  });

});

/**
 * Property tests for mode change preserving scores.
 *
 * **Validates: Requirements 3.5**
 */

import type { GameMode } from '../types';

describe('Property 5 — mode change preserves scores', () => {
  /**
   * Property 5: Mode change preserves scores
   *
   * For any scoreboard state, dispatching SELECT_MODE (switching game mode) must:
   * 1. Clear all cells (all 9 cells must be null)
   * 2. Leave all score counters unchanged from before the dispatch
   *
   * **Validates: Requirements 3.5**
   */
  it('SELECT_MODE clears the board and preserves all score counters', () => {
    fc.assert(
      fc.property(
        fc.record({
          x: fc.integer({ min: 0, max: 100 }),
          o: fc.integer({ min: 0, max: 100 }),
          draws: fc.integer({ min: 0, max: 100 }),
        }),
        fc.constantFrom<GameMode>('two-player', 'single-player'),
        (scores, mode) => {
          const state: GameState = {
            ...initialState,
            scores,
            // Set some cells to simulate a round in progress
            cells: ['X', 'O', null, null, 'X', null, null, null, null] as CellValue[],
            gameStatus: 'playing',
          };

          const next = gameReducer(state, { type: 'SELECT_MODE', mode });

          // Board must be cleared
          expect(next.cells.every((c) => c === null)).toBe(true);
          // Scores must be preserved
          expect(next.scores).toEqual(scores);
        }
      )
    );
  });
});
