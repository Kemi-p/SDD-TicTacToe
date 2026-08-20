import type { Scores } from '../../types';
import styles from './Scoreboard.module.css';

interface ScoreboardProps {
  scores: Scores;
}

export default function Scoreboard({ scores }: ScoreboardProps) {
  return (
    <div className={styles.scoreboard} role="region" aria-label="Scoreboard">
      <div className={styles.scoreItem}>
        <span className={`${styles.scoreLabel} ${styles.xLabel}`}>X</span>
        <span className={styles.scoreValue} aria-label={`X wins: ${scores.x}`}>
          {scores.x}
        </span>
      </div>
      <div className={styles.scoreItem}>
        <span className={`${styles.scoreLabel} ${styles.drawLabel}`}>Draw</span>
        <span className={styles.scoreValue} aria-label={`Draws: ${scores.draws}`}>
          {scores.draws}
        </span>
      </div>
      <div className={styles.scoreItem}>
        <span className={`${styles.scoreLabel} ${styles.oLabel}`}>O</span>
        <span className={styles.scoreValue} aria-label={`O wins: ${scores.o}`}>
          {scores.o}
        </span>
      </div>
    </div>
  );
}
