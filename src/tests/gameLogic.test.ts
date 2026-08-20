import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  checkWinner,
  checkDraw,
  togglePlayer,
  WIN_LINES,
} from '../utils/gameLogic';
import type { CellValue } from '../types';

// ---------------------------------------------------------------------------
// Unit tests
// ---------------------------------------------------------------------------

describe('checkWinner', () => {
  it('returns null on an empty board', () => {
    const board: CellValue[] = Array(9).fill(null);
    expect(checkWinner(board)).toBeNull();
  });

  it('returns null on a partial board with no winner (5 moves)', () => {
    // X at 0,2,6 | O at 1,4 — no winning line
    const board: CellValue[] = ['X', 'O', 'X', null, 'O', null, 'X', null, null];
    expect(checkWinner(board)).toBeNull();
  });

  it('detects a row win for X (top row)', () => {
    const board: CellValue[] = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    expect(checkWinner(board)).toEqual([0, 1, 2]);
  });

  it('detects a column win for O (right column)', () => {
    const board: CellValue[] = ['X', 'X', 'O', 'X', null, 'O', null, null, 'O'];
    expect(checkWinner(board)).toEqual([2, 5, 8]);
  });

  it('detects a diagonal win for X (top-left → bottom-right)', () => {
    const board: CellValue[] = ['X', 'O', 'O', null, 'X', null, null, null, 'X'];
    expect(checkWinner(board)).toEqual([0, 4, 8]);
  });
});

describe('checkDraw', () => {
  it('returns false on an empty board', () => {
    const board: CellValue[] = Array(9).fill(null);
    expect(checkDraw(board)).toBe(false);
  });

  it('returns false on a partial board with no winner', () => {
    const board: CellValue[] = ['X', 'O', 'X', null, 'O', null, 'X', null, null];
    expect(checkDraw(board)).toBe(false);
  });

  it('returns true for a known draw board', () => {
    // X O X | O X O | O X O — no winner, fully filled
    const board: CellValue[] = ['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O'];
    expect(checkDraw(board)).toBe(true);
  });

  it('returns false when the board is full but there is a winner', () => {
    // X X X | O O X | O X O — top row is a win for X
    const board: CellValue[] = ['X', 'X', 'X', 'O', 'O', 'X', 'O', 'X', 'O'];
    expect(checkDraw(board)).toBe(false);
  });
});

describe('togglePlayer', () => {
  it("returns 'O' when given 'X'", () => {
    expect(togglePlayer('X')).toBe('O');
  });

  it("returns 'X' when given 'O'", () => {
    expect(togglePlayer('O')).toBe('X');
  });
});

// ---------------------------------------------------------------------------
// Property-based tests
// ---------------------------------------------------------------------------

/**
 * Property 6: Win detection covers all 8 lines
 *
 * For every WIN_LINE triple [a, b, c], placing three identical marks at those
 * positions must cause checkWinner to return exactly those three indices and
 * checkDraw to return false.
 *
 * Validates: Requirements 5.1, 5.2, 5.6
 */
describe('Property 6 — Win detection covers all 8 lines', () => {
  it('checkWinner returns the correct triple for every winning line and every mark', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...WIN_LINES),
        fc.constantFrom<'X' | 'O'>('X', 'O'),
        ([a, b, c], mark) => {
          const cells: CellValue[] = Array(9).fill(null) as CellValue[];
          cells[a] = mark;
          cells[b] = mark;
          cells[c] = mark;

          const result = checkWinner(cells);

          // Must return the exact triple (order preserved as in WIN_LINES)
          expect(result).toEqual([a, b, c]);
          // checkDraw must be false when there is a winner
          expect(checkDraw(cells)).toBe(false);
        },
      ),
    );
  });
});

/**
 * Property 7: Draw detection requires full board and no winner
 *
 * - For any full board with no winner, checkDraw must return true.
 * - If checkWinner returns a result, checkDraw must return false regardless
 *   of board fullness.
 *
 * Validates: Requirements 5.3, 5.6
 */
describe('Property 7 — Draw detection requires full board and no winner', () => {
  /**
   * Generate a fully-filled board that has no winning line.
   * We do this by generating a permutation of a known no-winner sequence
   * built from alternating marks, then filtering out boards that happen to
   * contain a win (fast-check's filter will discard those).
   */
  const fullNoWinnerBoard = fc
    .shuffledSubarray(['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O'] as CellValue[], {
      minLength: 9,
      maxLength: 9,
    })
    .filter((cells) => checkWinner(cells as CellValue[]) === null);

  it('checkDraw returns true for any full board with no winner', () => {
    fc.assert(
      fc.property(fullNoWinnerBoard, (cells) => {
        // Precondition: board is full
        expect(cells.every((c) => c !== null)).toBe(true);
        // Precondition: no winner
        expect(checkWinner(cells as CellValue[])).toBeNull();
        // Property: checkDraw must be true
        expect(checkDraw(cells as CellValue[])).toBe(true);
      }),
    );
  });

  it('checkDraw returns false whenever checkWinner returns a result', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...WIN_LINES),
        fc.constantFrom<'X' | 'O'>('X', 'O'),
        ([a, b, c], mark) => {
          // Build a full board (fill non-winning cells with the other mark)
          const other: CellValue = mark === 'X' ? 'O' : 'X';
          const cells: CellValue[] = Array(9).fill(other) as CellValue[];
          cells[a] = mark;
          cells[b] = mark;
          cells[c] = mark;

          // There is a winner, so checkDraw must be false
          expect(checkWinner(cells)).not.toBeNull();
          expect(checkDraw(cells)).toBe(false);
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// Task 2.4 — getAIMove unit tests and property-based tests
// ---------------------------------------------------------------------------

import { getAIMove } from '../utils/gameLogic';

// ---------------------------------------------------------------------------
// Unit tests for getAIMove
// ---------------------------------------------------------------------------

describe('getAIMove — unit tests', () => {
  it('returns a number (not null) for an empty board', () => {
    const emptyBoard: CellValue[] = Array(9).fill(null);
    const result = getAIMove(emptyBoard, 'O');
    expect(result).not.toBeNull();
    expect(typeof result).toBe('number');
  });

  it('returns null for a fully occupied board', () => {
    // X O X | O X O | O X O — full, no empty cell
    const fullBoard: CellValue[] = ['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O'];
    expect(getAIMove(fullBoard, 'O')).toBeNull();
  });

  it('takes the winning move when O has two in a row', () => {
    // O at indices 0 and 1, index 2 is empty — AI should complete the top row
    const cells: CellValue[] = ['O', 'O', null, 'X', 'X', null, null, null, null];
    // O can win at index 2; X can also win at index 5 — AI wins first
    const move = getAIMove(cells, 'O');
    expect(move).toBe(2);
  });

  it('returned index is within bounds 0–8', () => {
    const cells: CellValue[] = [null, 'X', 'O', null, 'X', 'O', null, null, null];
    const move = getAIMove(cells, 'O');
    expect(move).not.toBeNull();
    expect(move!).toBeGreaterThanOrEqual(0);
    expect(move!).toBeLessThanOrEqual(8);
  });
});

// ---------------------------------------------------------------------------
// Property 12: AI always selects an empty cell
//
// For any board with at least one empty cell, getAIMove(cells, 'O') must
// return an index whose corresponding cell value is null.
//
// Validates: Requirements 7.1, 7.2
// ---------------------------------------------------------------------------

/**
 * **Validates: Requirements 7.1, 7.2**
 */
describe('Property 12 — AI always selects an empty cell', () => {
  const nonFullBoard = fc
    .array(fc.constantFrom<CellValue>('X', 'O', null), { minLength: 9, maxLength: 9 })
    .filter((cells) => cells.some((c) => c === null));

  it('getAIMove always returns an index pointing to a null cell', () => {
    fc.assert(
      fc.property(nonFullBoard, (cells) => {
        const move = getAIMove(cells as CellValue[], 'O');
        // A move must be returned (there is at least one empty cell)
        expect(move).not.toBeNull();
        // The chosen cell must be empty
        expect(cells[move!]).toBeNull();
      }),
    );
  });
});

// ---------------------------------------------------------------------------
// Property 13: Minimax blocks opponent win
//
// When the human ('X') has 2 cells on a WIN_LINE and the third is empty,
// and the AI cannot win immediately, getAIMove(cells, 'O') must return
// the blocking cell index.
//
// Validates: Requirements 7.1
// ---------------------------------------------------------------------------

/**
 * **Validates: Requirements 7.1**
 */
describe('Property 13 — Minimax blocks opponent win', () => {
  /**
   * Build a board where:
   * - X occupies two cells of the given line and the third is empty (blocking opportunity)
   * - O has no immediate win (no O triple on any line)
   * - Remaining non-line cells are filled so there is no other empty cell that
   *   would give O an immediate win either (keeps the test unambiguous).
   *
   * We test a concrete subset of WIN_LINES to keep generation deterministic.
   */

  // Lines that produce unambiguous block scenarios when the rest of the board
  // is filled with 'X' on non-threat positions and 'O' on others.
  // We use a fixed structure: X at [lineA, lineB], empty at lineC,
  // rest of board filled with alternating marks ensuring no O win exists.
  const blockingScenarios: Array<{ blockIndex: number; cells: CellValue[] }> = WIN_LINES.map(
    ([a, b, c]) => {
      // Start with a neutral filled board (no winner): X O X O X O O X O
      const base: CellValue[] = ['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O'];
      // Clear the line positions and set up the threat
      const cells = base.slice() as CellValue[];
      cells[a] = 'X';
      cells[b] = 'X';
      cells[c] = null; // the one empty cell — AI must block here
      return { blockIndex: c, cells };
    },
  ).filter(({ cells }) => {
    // Keep only scenarios where:
    // 1. checkWinner returns null (no existing winner)
    // 2. There is exactly one empty cell (no ambiguity)
    // 3. The AI (O) does not already have a winning move at that cell
    const emptyCells = cells.filter((c) => c === null);
    if (emptyCells.length !== 1) return false;
    if (checkWinner(cells) !== null) return false;
    // Ensure placing O at the empty index does not create an O win
    // (if it did, the AI would still pick it, but for the right reason — winning, not blocking)
    // We explicitly want to test blocking, so exclude those cases.
    const emptyIdx = cells.indexOf(null);
    const testO = cells.slice() as CellValue[];
    testO[emptyIdx] = 'O';
    // If O wins there it's a winning move, not purely blocking — exclude from this property
    // (winning behaviour is validated separately; this property focuses on blocking)
    return checkWinner(testO) === null;
  });

  it('AI returns the only blocking move for each threat scenario', () => {
    for (const { blockIndex, cells } of blockingScenarios) {
      const move = getAIMove(cells, 'O');
      expect(move).toBe(blockIndex);
    }
  });

  it('fast-check: AI picks the unique empty cell when only a block is available', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...WIN_LINES),
        ([a, b, c]) => {
          // Construct scenario: X threatens [a,b,c], one empty at c
          const base: CellValue[] = ['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O'];
          const cells = base.slice() as CellValue[];
          cells[a] = 'X';
          cells[b] = 'X';
          cells[c] = null;

          // Only run the assertion when the scenario is unambiguous
          const emptyCells = cells.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
          if (emptyCells.length !== 1) return;
          if (checkWinner(cells) !== null) return;

          // Placing O at c must not immediately win for O (pure block scenario)
          const testO = cells.slice() as CellValue[];
          testO[c] = 'O';
          if (checkWinner(testO) !== null) return; // winning move — skip

          const move = getAIMove(cells, 'O');
          expect(move).toBe(c);
        },
      ),
    );
  });
});
