import * as fc from 'fast-check';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Board from '../../components/Board/Board';
import type { CellValue } from '../../types';

const emptyBoard: CellValue[] = Array(9).fill(null);

describe('Board component', () => {
  // ── Test 1: Renders exactly 9 cells ───────────────────────────────────────
  it('renders exactly 9 cells', () => {
    render(
      <Board
        cells={emptyBoard}
        winningCells={null}
        isLocked={false}
        isDraw={false}
        onCellClick={vi.fn()}
      />
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(9);
  });

  // ── Test 2: Winning cells receive data-winner="true" ──────────────────────
  it('cells at winning indices have data-winner="true", others do not', () => {
    const cells: CellValue[] = ['X', 'X', 'X', null, null, null, null, null, null];

    render(
      <Board
        cells={cells}
        winningCells={[0, 1, 2]}
        isLocked={false}
        isDraw={false}
        onCellClick={vi.fn()}
      />
    );

    const buttons = screen.getAllByRole('button');

    // Winning cells (indices 0, 1, 2) must carry the attribute
    expect(buttons[0]).toHaveAttribute('data-winner', 'true');
    expect(buttons[1]).toHaveAttribute('data-winner', 'true');
    expect(buttons[2]).toHaveAttribute('data-winner', 'true');

    // Non-winning cells must NOT carry the attribute
    for (let i = 3; i < 9; i++) {
      expect(buttons[i]).not.toHaveAttribute('data-winner', 'true');
    }
  });

  // ── Test 3: All cells disabled when isLocked=true ─────────────────────────
  it('disables all cells when isLocked is true', () => {
    render(
      <Board
        cells={emptyBoard}
        winningCells={null}
        isLocked={true}
        isDraw={false}
        onCellClick={vi.fn()}
      />
    );

    const buttons = screen.getAllByRole('button');
    buttons.forEach((btn) => expect(btn).toBeDisabled());
  });

  // ── Test 4: Draw CSS class applied when isDraw=true ───────────────────────
  it('applies draw CSS class to the board container when isDraw is true', () => {
    const { container } = render(
      <Board
        cells={emptyBoard}
        winningCells={null}
        isLocked={false}
        isDraw={true}
        onCellClick={vi.fn()}
      />
    );

    // CSS modules hash the class name, but the original name is preserved as a
    // substring in the generated class string (Vitest's jsdom CSS module proxy).
    expect((container.firstChild as HTMLElement).className).toMatch(/boardDraw/i);
  });

  // ── Test 5 (Property 1): Cell state reflects board array ──────────────────
  /**
   * Property 1: Cell state reflects board array
   *
   * Each rendered Cell must display a value that matches the corresponding
   * entry in the cells array (null → 'empty', 'X' → 'X', 'O' → 'O').
   *
   * **Validates: Requirements 2.2**
   */
  it('each cell aria-label reflects its value in the cells array', () => {
    const cells: CellValue[] = ['X', 'O', null, null, null, null, null, null, null];

    render(
      <Board
        cells={cells}
        winningCells={null}
        isLocked={false}
        isDraw={false}
        onCellClick={vi.fn()}
      />
    );

    const buttons = screen.getAllByRole('button');

    // First cell should display X
    expect(buttons[0]).toHaveAccessibleName(/X/);
    // Second cell should display O
    expect(buttons[1]).toHaveAccessibleName(/O/);
    // Remaining cells should be empty
    for (let i = 2; i < 9; i++) {
      expect(buttons[i]).toHaveAccessibleName(/empty/i);
    }
  });

  // ── Test 6: onCellClick is called with correct index ──────────────────────
  it('calls onCellClick with the correct index when an empty cell is clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Board
        cells={emptyBoard}
        winningCells={null}
        isLocked={false}
        isDraw={false}
        onCellClick={handleClick}
      />
    );

    const buttons = screen.getAllByRole('button');
    await user.click(buttons[4]);

    expect(handleClick).toHaveBeenCalledOnce();
    expect(handleClick).toHaveBeenCalledWith(4);
  });
});

describe('Property 1 — cell state reflects board array (fast-check)', () => {
  /**
   * Property 1: For any array of 9 CellValues, each rendered Cell must display
   * the matching value (null → accessible name contains 'empty', 'X'/'O' → contains the mark).
   * **Validates: Requirements 2.2**
   */
  it('rendered cell aria-labels match the cells array for any valid board', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.constantFrom<CellValue>('X', 'O', null),
          { minLength: 9, maxLength: 9 }
        ),
        (cells) => {
          const { unmount, getAllByRole } = render(
            <Board
              cells={cells as CellValue[]}
              winningCells={null}
              isLocked={false}
              isDraw={false}
              onCellClick={vi.fn()}
            />
          );

          const buttons = getAllByRole('button');
          expect(buttons).toHaveLength(9);

          cells.forEach((cellValue, i) => {
            const label = buttons[i].getAttribute('aria-label') ?? '';
            if (cellValue === null) {
              expect(label).toMatch(/empty/i);
            } else {
              expect(label).toMatch(new RegExp(cellValue, 'i'));
            }
          });

          unmount();
        }
      )
    );
  });
});
