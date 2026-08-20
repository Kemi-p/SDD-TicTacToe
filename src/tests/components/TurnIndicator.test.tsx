import { render, screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { describe, it, expect } from 'vitest';
import TurnIndicator from '../../components/TurnIndicator/TurnIndicator';
import type { GameStatus, Player, GameMode } from '../../types';

describe('TurnIndicator — property-based tests', () => {
  /**
   * Property 14: Turn indicator reflects game status
   * Validates: Requirements 4.3, 4.4, 4.5, 4.6
   */
  it('displays "X wins!" or "O wins!" when gameStatus is won', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<Player>('X', 'O'),
        fc.constantFrom<GameMode>('two-player', 'single-player'),
        (winner, gameMode) => {
          const { unmount } = render(
            <TurnIndicator
              gameStatus="won"
              currentPlayer={winner}
              winner={winner}
              gameMode={gameMode}
            />
          );
          expect(screen.getByText(new RegExp(`${winner}.*wins`, 'i'))).toBeInTheDocument();
          unmount();
        }
      )
    );
  });

  it("displays a draw message when gameStatus is 'draw'", () => {
    render(
      <TurnIndicator
        gameStatus="draw"
        currentPlayer="X"
        winner={null}
        gameMode="two-player"
      />
    );
    expect(screen.getByText(/draw/i)).toBeInTheDocument();
  });

  it("displays the current player's turn when gameStatus is 'playing'", () => {
    fc.assert(
      fc.property(
        fc.constantFrom<Player>('X', 'O'),
        (player) => {
          const { unmount } = render(
            <TurnIndicator
              gameStatus="playing"
              currentPlayer={player}
              winner={null}
              gameMode="two-player"
            />
          );
          expect(screen.getByText(new RegExp(`Player ${player}`, 'i'))).toBeInTheDocument();
          unmount();
        }
      )
    );
  });

  it("displays an idle message when gameStatus is 'idle'", () => {
    render(
      <TurnIndicator
        gameStatus="idle"
        currentPlayer="X"
        winner={null}
        gameMode="two-player"
      />
    );
    expect(screen.getByText(/choose|start/i)).toBeInTheDocument();
  });
});
