import type { GameMode, GameStatus } from '../../types';
import styles from './ModeSelector.module.css';

interface ModeSelectorProps {
  currentMode: GameMode;
  gameStatus: GameStatus;
  onSelectMode: (mode: GameMode) => void;
}

export default function ModeSelector({
  currentMode,
  gameStatus,
  onSelectMode,
}: ModeSelectorProps) {
  // When idle, show full mode picker buttons
  if (gameStatus === 'idle') {
    return (
      <div className={styles.modeSelector}>
        <button
          className={`${styles.modeBtn} ${currentMode === 'two-player' ? styles.modeBtnActive : ''}`}
          onClick={() => onSelectMode('two-player')}
        >
          Two Player
        </button>
        <button
          className={`${styles.modeBtn} ${currentMode === 'single-player' ? styles.modeBtnActive : ''}`}
          onClick={() => onSelectMode('single-player')}
        >
          vs AI
        </button>
      </div>
    );
  }

  // When a game is active (playing / won / draw), show compact chip with Change button
  const modeLabel = currentMode === 'two-player' ? 'Two Player' : 'vs AI';
  const nextMode: GameMode = currentMode === 'two-player' ? 'single-player' : 'two-player';

  return (
    <div className={styles.modeSelector}>
      <div className={styles.modeChip}>
        <span>{modeLabel}</span>
        <button
          className={styles.changeBtn}
          onClick={() => onSelectMode(nextMode)}
          aria-label={`Change game mode to ${nextMode === 'two-player' ? 'Two Player' : 'vs AI'}`}
        >
          Change
        </button>
      </div>
    </div>
  );
}
