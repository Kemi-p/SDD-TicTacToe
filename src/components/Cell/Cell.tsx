import styles from './Cell.module.css';
import type { CellValue } from '../../types';

interface CellProps {
  value: CellValue;
  index: number;
  isWinner: boolean;
  isLocked: boolean;
  onClick: (index: number) => void;
}

export default function Cell({ value, index, isWinner, isLocked, onClick }: CellProps) {
  const handleClick = () => {
    if (!isLocked && value === null) {
      onClick(index);
    }
  };

  const className = [
    styles.cell,
    value === 'X' ? styles.cellX : '',
    value === 'O' ? styles.cellO : '',
    isWinner ? styles.cellWinner : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      className={className}
      onClick={handleClick}
      disabled={isLocked}
      data-winner={isWinner ? 'true' : undefined}
      aria-label={`Cell ${index + 1}: ${value ?? 'empty'}`}
    >
      {value ?? ''}
    </button>
  );
}
