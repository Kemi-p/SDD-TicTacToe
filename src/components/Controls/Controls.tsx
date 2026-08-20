import styles from './Controls.module.css';

interface ControlsProps {
  onRestart: () => void;
  onResetScores: () => void;
}

export default function Controls({ onRestart, onResetScores }: ControlsProps) {
  return (
    <div className={styles.controls}>
      <button className={styles.btnRestart} onClick={onRestart}>
        New Game
      </button>
      <button className={styles.btnReset} onClick={onResetScores}>
        Reset Scores
      </button>
    </div>
  );
}
