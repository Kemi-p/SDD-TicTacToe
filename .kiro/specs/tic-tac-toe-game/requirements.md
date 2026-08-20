# Requirements Document

## Introduction

A polished, modern Tic-Tac-Toe web application built with React, TypeScript, and Vite. The application features a pink primary colour theme, is fully responsive for desktop and mobile viewports, and supports two game modes: two-player local play (X vs O) and single-player play against a basic AI opponent. It maintains a persistent scoreboard across rounds, detects wins and draws, plays a winning animation on game completion, and allows players to restart a round or reset accumulated scores independently.

---

## Glossary

- **App**: The top-level React application component that orchestrates all child components and global state.
- **Board**: The 3×3 grid component on which the game is played.
- **Cell**: A single square within the Board that may hold the value `X`, `O`, or be empty.
- **Player**: Either `X` or `O`, representing the two participants in a game.
- **Current Player**: The Player whose turn it is to place a mark.
- **AI Opponent**: A computer-controlled Player that automatically selects a Cell when it is its turn, using a random-move or minimax strategy.
- **Game Mode**: Either `Two-Player` (local human vs human) or `Single-Player` (human vs AI Opponent).
- **Round**: One complete game session from the first move until a win or draw is reached.
- **Win Condition**: Any of the eight lines (three rows, three columns, two diagonals) where all three Cells are filled by the same Player.
- **Draw Condition**: All nine Cells are filled and no Win Condition has been met.
- **Winning Cells**: The three Cells that form the winning line.
- **Scoreboard**: A persistent record of accumulated X wins, O wins, and draws across all Rounds.
- **Turn Indicator**: A UI element that displays the Current Player's label and the active Game Mode.
- **Winning Animation**: A visual effect applied to the Winning Cells or the Board when a Win Condition is detected.
- **Restart**: An action that clears the Board and starts a new Round without modifying the Scoreboard.
- **Reset Scores**: An action that clears all accumulated Scoreboard values to zero without ending the current Round.

---

## Requirements

### Requirement 1 — Project Setup and Technology Stack

**User Story:** As a developer, I want the project scaffolded with React, TypeScript, and Vite so that the codebase uses modern tooling and strong typing throughout.

#### Acceptance Criteria

1. THE App SHALL be bootstrapped with Vite using the React-TypeScript template such that the root configuration file is a Vite config file and the root HTML entry point loads a TypeScript-based React entry module.
2. THE App SHALL use TypeScript strict mode for all source files such that the TypeScript configuration file includes `"strict": true` under `compilerOptions` and the project compiles with zero type errors.
3. THE App SHALL use a component-based architecture where each logical UI concern (Board, Cell, Scoreboard, Turn Indicator, Mode Selector) is encapsulated in its own component file, with each component file exporting exactly one primary component matching the file name.
4. THE App SHALL apply a pink primary colour theme globally, defined as CSS custom properties or Tailwind configuration tokens, such that all interactive and structural UI elements (buttons, board cells, indicators) reference the pink theme token rather than inline colour values.

---

### Requirement 2 — Game Board Rendering

**User Story:** As a player, I want to see a clear, interactive 3×3 grid so that I can place my mark by clicking the desired Cell.

#### Acceptance Criteria

1. THE Board SHALL render exactly nine Cells arranged in 3 rows and 3 columns.
2. THE Board SHALL display each Cell as empty, `X`, or `O` according to the current game state.
3. WHEN a player clicks an empty Cell during their turn, THE Board SHALL update that Cell with the Current Player's mark and transfer the turn to the opposing Player.
4. WHEN a player clicks an occupied Cell, THE Board SHALL not modify any game state and the Current Player SHALL remain unchanged.
5. IF a Win Condition or Draw Condition has been reached, THEN THE Board SHALL render all nine Cells in a non-interactive state such that no click event on any Cell modifies the game state.
6. IF it is the AI Opponent's turn in Single-Player mode, THEN THE Board SHALL render all nine Cells in a non-interactive state such that no click event on any Cell modifies the game state until the AI Opponent's move is applied.

---

### Requirement 3 — Game Mode Selection

**User Story:** As a player, I want to choose between two-player local play and single-player vs AI so that I can enjoy the game alone or with a friend.

#### Acceptance Criteria

1. THE App SHALL display a Mode Selector that offers `Two-Player` and `Single-Player` options before the first move of a new game and whenever no game is in progress.
2. WHEN the player selects `Two-Player`, THE App SHALL assign human control to both X and O.
3. WHEN the player selects `Single-Player`, THE App SHALL assign human control to X and AI Opponent control to O.
4. WHEN the player selects `Single-Player`, THE App SHALL make the AI Opponent take its turn within 2 seconds of X completing a move.
5. WHEN the Game Mode changes, THE App SHALL clear all cells on the Board, reset the current Round, and preserve all Scoreboard entries accumulated in the session.
6. IF the player attempts to change the Game Mode while a Round is in progress, THEN THE App SHALL display a confirmation prompt indicating that the current Round will be reset before applying the mode change.

---

### Requirement 4 — Turn Management

**User Story:** As a player, I want to always know whose turn it is so that I can follow the game flow without confusion.

#### Acceptance Criteria

1. THE App SHALL initialise each Round with X as the first Current Player.
2. WHEN a valid move is made, THE App SHALL toggle the Current Player from X to O or O to X.
3. WHILE a Round is active, THE Turn Indicator SHALL display the Current Player's label (`X` or `O`).
4. WHEN a Win Condition is detected, THE Turn Indicator SHALL display the winning Player's label along with a victory indication (e.g., "X wins!" or "O wins!").
5. WHEN a Draw Condition is detected, THE Turn Indicator SHALL display a draw indication (e.g., "It's a draw!") in place of the Current Player's label.
6. WHEN a new Round begins, THE Turn Indicator SHALL reset to display `X` as the Current Player.

---

### Requirement 5 — Win and Draw Detection

**User Story:** As a player, I want the game to automatically detect wins and draws so that the round ends correctly and scores are recorded.

#### Acceptance Criteria

1. WHEN all three Cells in any row, column, or diagonal contain the same Player's mark, THE App SHALL detect a Win Condition for that Player.
2. WHEN a Win Condition is detected, THE App SHALL identify exactly three Winning Cells that form the winning line.
3. WHEN all nine Cells are filled and no Win Condition has been met, THE App SHALL detect a Draw Condition.
4. WHEN a Win Condition is detected, THE App SHALL increment the winning Player's score in the Scoreboard by exactly one.
5. WHEN a Draw Condition is detected, THE App SHALL increment the draws count in the Scoreboard by exactly one.
6. IF the final move simultaneously fills all nine Cells and creates a Win Condition, THEN THE App SHALL apply the Win Condition outcome and SHALL NOT apply the Draw Condition outcome.

---

### Requirement 6 — Winning Animation

**User Story:** As a player, I want a visual animation when a win occurs so that the victory moment feels satisfying and clear.

#### Acceptance Criteria

1. WHEN a Win Condition is detected, THE App SHALL apply a Winning Animation to the exactly three Winning Cells.
2. THE Winning Animation SHALL change at least one of the following CSS properties on each Winning Cell relative to its normal appearance: background colour, border style or colour, transform scale (minimum 1.1), or opacity cycling.
3. WHILE the Win Condition state is active and no Restart has been initiated, THE Winning Animation SHALL loop continuously with each animation cycle completing within 600 ms.
4. WHEN a Draw Condition is detected, THE App SHALL change at least one CSS property of the Board container (background, border, or opacity) to a value distinct from its normal appearance, and this change SHALL persist until a Restart is initiated.

---

### Requirement 7 — AI Opponent

**User Story:** As a solo player, I want to play against a computer opponent so that I can enjoy the game without a second human player.

#### Acceptance Criteria

1. WHEN Single-Player mode is active and the Current Player becomes the AI Opponent, THE App SHALL automatically select an empty Cell and place the AI Opponent's mark without any human input.
2. THE AI Opponent SHALL never select an occupied Cell; every Cell selected by the AI Opponent SHALL have been empty at the time of selection.
3. WHEN the AI Opponent selects a Cell, THE App SHALL apply a delay of at least 300 ms and at most 1000 ms before placing the mark so that the move is perceptible to the human player.
4. IF no empty Cell is available when the AI Opponent's turn begins, THEN THE App SHALL detect a Draw Condition without placing a mark.

---

### Requirement 8 — Scoreboard

**User Story:** As a player, I want a persistent scoreboard that tracks wins and draws across rounds so that I can see cumulative performance over multiple games.

#### Acceptance Criteria

1. THE Scoreboard SHALL display the count of X wins, O wins, and draws as non-negative integers starting from 0.
2. THE Scoreboard SHALL persist score values across Rounds within the same browser session, so that navigating between rounds does not reset the counts.
3. WHEN a Round ends due to a Win Condition or Draw Condition, THE App SHALL update the Scoreboard before rendering the outcome state.
4. WHEN the player activates the Reset Scores action, THE App SHALL reset X wins, O wins, and draws counts to zero.
5. THE Reset Scores action SHALL NOT end the current Round or clear the Board.
6. IF the Scoreboard data is unavailable or corrupted within the session, THEN THE App SHALL reset X wins, O wins, and draws to zero and continue the session.

---

### Requirement 9 — Restart and Reset Controls

**User Story:** As a player, I want clear controls to restart a round or reset scores so that I can manage game flow without refreshing the page.

#### Acceptance Criteria

1. THE App SHALL display a Restart button that is accessible at all times during gameplay, including during an active Round and after a Round ends.
2. WHEN the player activates the Restart button, THE App SHALL clear all Cell values, reset the Current Player to X, and begin a new Round.
3. THE Restart button SHALL NOT modify the Scoreboard.
4. THE App SHALL display a Reset Scores button that is separate and visually distinct from the Restart button, with each button uniquely labelled and no shared visual styling that would cause confusion between the two.
5. WHEN the player activates the Reset Scores button, THE App SHALL set X wins, O wins, and draws to zero.
6. THE Reset Scores button SHALL NOT clear the Board or change the Current Player.

---

### Requirement 10 — Responsive Layout

**User Story:** As a player using any device, I want the game to look and function correctly on both desktop and mobile screens so that I can play anywhere.

#### Acceptance Criteria

1. THE App SHALL render a usable layout on viewport widths from 320 px to 1920 px, with no content clipped, overlapping, or requiring horizontal scrolling at any width within that range.
2. THE Board SHALL scale so that all nine Cells are fully visible and tappable on viewport widths from 320 px to 767 px without horizontal scrolling.
3. THE App SHALL apply touch-friendly Cell tap targets with a minimum size of 44 × 44 CSS pixels on viewport widths from 320 px to 767 px.
4. THE App SHALL apply the pink primary colour theme consistently across all viewport sizes, so that no component renders with a different primary colour at any supported viewport width.
