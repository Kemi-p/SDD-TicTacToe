import Cell from '../Cell/Cell';
import type { CellValue } from '../../types';
import styles from './Board.module.css';

interface BoardProps {
  cells: CellValue[];
  winningCells: [number, number, number] | null;
  isLocked: boolean;
  isDraw: boolean;
  onCellClick: (index: number) => void;
}

export default function Board({ cells, winningCells, isLocked, isDraw, onCellClick }: BoardProps) {
  const className = [
    styles.board,
    isDraw ? styles.boardDraw : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className}>
      {Array.from({ length: 9 }, (_, index) => {
        const isWinner =
          winningCells !== null &&
          winningCells.includes(index as 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8);

        return (
          <Cell
            key={index}
            value={cells[index]}
            index={index}
            isWinner={isWinner}
            isLocked={isLocked}
            onClick={onCellClick}
          />
        );
      })}
    </div>
  );
}
