import type { CellValue, Player } from '../types';

/** All 8 winning lines as cell index triples */
export const WIN_LINES: [number, number, number][] = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // middle column
  [2, 5, 8], // right column
  [0, 4, 8], // diagonal top-left → bottom-right
  [2, 4, 6], // diagonal top-right → bottom-left
];

/**
 * Check whether the supplied cells contain a win condition.
 * Returns the three winning indices, or null if no win exists.
 */
export function checkWinner(cells: CellValue[]): [number, number, number] | null {
  for (const [a, b, c] of WIN_LINES) {
    if (cells[a] !== null && cells[a] === cells[b] && cells[a] === cells[c]) {
      return [a, b, c];
    }
  }
  return null;
}

/**
 * Returns true when all nine cells are filled and there is no winner.
 * Should only be called after checkWinner returns null.
 */
export function checkDraw(cells: CellValue[]): boolean {
  return cells.every((cell) => cell !== null) && checkWinner(cells) === null;
}

/**
 * Toggle player: X → O, O → X.
 */
export function togglePlayer(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

/**
 * Minimax algorithm for optimal AI play.
 * Score: +10 − depth for AI win, −10 + depth for human win, 0 for draw.
 */
function minimax(
  cells: CellValue[],
  depth: number,
  isMaximising: boolean,
  aiPlayer: Player,
  humanPlayer: Player
): number {
  const winner = checkWinner(cells);
  if (winner !== null) {
    // Determine which player owns this win
    const winningMark = cells[winner[0]];
    return winningMark === aiPlayer ? 10 - depth : -10 + depth;
  }
  if (cells.every((cell) => cell !== null)) {
    return 0; // draw
  }

  if (isMaximising) {
    let best = -Infinity;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] === null) {
        const next = cells.slice() as CellValue[];
        next[i] = aiPlayer;
        const score = minimax(next, depth + 1, false, aiPlayer, humanPlayer);
        if (score > best) best = score;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < cells.length; i++) {
      if (cells[i] === null) {
        const next = cells.slice() as CellValue[];
        next[i] = humanPlayer;
        const score = minimax(next, depth + 1, true, aiPlayer, humanPlayer);
        if (score < best) best = score;
      }
    }
    return best;
  }
}

/**
 * Returns the index of the optimal empty cell for the AI using minimax.
 * Returns null if no empty cell is available (board full).
 */
export function getAIMove(cells: CellValue[], aiPlayer: Player): number | null {
  const humanPlayer = togglePlayer(aiPlayer);
  let bestScore = -Infinity;
  let bestIndex: number | null = null;

  for (let i = 0; i < cells.length; i++) {
    if (cells[i] === null) {
      const next = cells.slice() as CellValue[];
      next[i] = aiPlayer;
      const score = minimax(next, 0, false, aiPlayer, humanPlayer);
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    }
  }

  return bestIndex;
}
