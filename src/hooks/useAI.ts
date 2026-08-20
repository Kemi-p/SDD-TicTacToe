import React from 'react';
import type { CellValue, GameAction } from '../types';
import { getAIMove } from '../utils/gameLogic';

export function useAI(
  isAiTurn: boolean,
  cells: CellValue[],
  dispatch: React.Dispatch<GameAction>
): void {
  React.useEffect(() => {
    if (!isAiTurn) return;

    // Random delay between 300-700ms so the AI move feels natural
    const delay = 300 + Math.random() * 400;
    const timeoutId = setTimeout(() => {
      const index = getAIMove(cells, 'O');
      if (index !== null) {
        dispatch({ type: 'AI_MOVE', index });
      }
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [isAiTurn, cells, dispatch]);
}
