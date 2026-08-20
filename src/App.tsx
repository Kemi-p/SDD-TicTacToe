import type { GameMode } from './types';
import { useGameState } from './hooks/useGameState';
import { useAI } from './hooks/useAI';
import ModeSelector from './components/ModeSelector/ModeSelector';
import TurnIndicator from './components/TurnIndicator/TurnIndicator';
import Board from './components/Board/Board';
import Scoreboard from './components/Scoreboard/Scoreboard';
import Controls from './components/Controls/Controls';
import styles from './App.module.css';

export default function App() {
  const { state, actions } = useGameState();

  useAI(state.isAiTurn, state.cells, actions.dispatch);

  const isLocked = state.gameStatus !== 'playing' || state.isAiTurn;
  const isDraw = state.gameStatus === 'draw';
  const roundInProgress = state.gameStatus !== 'idle';

  const handleModeChange = (mode: GameMode) => {
    if (roundInProgress) {
      const confirmed = window.confirm('Changing mode will reset the current round. Continue?');
      if (confirmed) {
        actions.handleConfirmModeChange(mode);
      }
    } else {
      actions.handleModeChange(mode);
    }
  };

  return (
    <div className={styles.app}>
      <h1 className={styles.title}>Tic-Tac-Toe</h1>
      <p className={styles.subtitle}>Pink Edition</p>
      <div className={styles.card}>
        <ModeSelector
          currentMode={state.gameMode}
          gameStatus={state.gameStatus}
          onSelectMode={handleModeChange}
        />
        <TurnIndicator
          gameStatus={state.gameStatus}
          currentPlayer={state.currentPlayer}
          winner={state.winner}
          gameMode={state.gameMode}
        />
        <Board
          cells={state.cells}
          winningCells={state.winningCells}
          isLocked={isLocked}
          isDraw={isDraw}
          onCellClick={actions.handleCellClick}
        />
        <Scoreboard scores={state.scores} />
        <Controls
          onRestart={actions.handleRestart}
          onResetScores={actions.handleResetScores}
        />
      </div>
    </div>
  );
}
