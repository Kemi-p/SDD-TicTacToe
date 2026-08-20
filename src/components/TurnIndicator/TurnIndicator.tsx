import type { GameStatus, Player, GameMode } from '../../types';
import styles from './TurnIndicator.module.css';

interface TurnIndicatorProps {
  gameStatus: GameStatus;
  currentPlayer: Player;
  winner: Player | null;
  gameMode: GameMode;
}

export default function TurnIndicator({
  gameStatus,
  currentPlayer,
  winner,
  gameMode,
}: TurnIndicatorProps) {
  if (gameStatus === 'idle') {
    return (
      <div className={`${styles.indicator} ${styles.idle}`}>
        Choose a game mode to start
      </div>
    );
  }

  if (gameStatus === 'won') {
    return (
      <div className={`${styles.indicator} ${styles.won}`}>
        {winner} wins! 🎉
      </div>
    );
  }

  if (gameStatus === 'draw') {
    return (
      <div className={`${styles.indicator} ${styles.draw}`}>
        It&apos;s a draw! 🤝
      </div>
    );
  }

  // gameStatus === 'playing'
  const isAiTurn = gameMode === 'single-player' && currentPlayer === 'O';

  return (
    <div className={`${styles.indicator} ${styles.playing}`}>
      Player {currentPlayer}&apos;s turn
      {isAiTurn && <span className={styles.aiNote}> (vs AI)</span>}
    </div>
  );
}
