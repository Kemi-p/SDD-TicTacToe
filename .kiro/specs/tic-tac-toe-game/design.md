# Design Document — Tic-Tac-Toe Game

## Overview

A polished, fully client-side React + TypeScript + Vite web application implementing Tic-Tac-Toe with two game modes (two-player local and single-player vs AI), persistent in-session score tracking, winning animations, and a responsive pink-themed UI. The application ships as a single-page app with no backend; all state is held in React state hooks and browser `sessionStorage`.

---

## Architecture

### Technology Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + TypeScript (strict) |
| Build tool | Vite 5 |
| Styling | CSS Modules + CSS custom properties (pink theme tokens) |
| State | React `useState` / `useReducer` at App level, passed via props |
| Persistence | `sessionStorage` for scoreboard |
| Testing | Vitest + React Testing Library + `fast-check` (property-based) |

### High-Level Component Tree

```
App
├── ModeSelector          (game mode chooser, shown pre-game or when no round active)
├── TurnIndicator         (whose turn it is, win/draw messages)
├── Board
│   └── Cell × 9         (individual squares)
├── Scoreboard            (X wins / O wins / Draws counters)
└── Controls
    ├── RestartButton
    └── ResetScoresButton
```

All business logic lives in custom hooks and pure utility functions, keeping components thin.

---

## Components

### `App` (`src/App.tsx`)

Orchestrates all global state via `useGameState` hook. Passes derived props down to children. Handles the confirmation dialog when mode is changed mid-round.

**Props:** none  
**State source:** `useGameState` hook

---

### `ModeSelector` (`src/components/ModeSelector.tsx`)

Renders two buttons: "Two Player" and "vs AI". Disabled/hidden once a round is in progress (replaced by an inline chip showing the current mode with a change button that triggers the confirmation flow).

**Props:**
```typescript
interface ModeSelectorProps {
  currentMode: GameMode;
  roundInProgress: boolean;
  onSelectMode: (mode: GameMode) => void;
}
```

---

### `Board` (`src/components/Board.tsx`)

Renders the 3×3 grid. Passes `isLocked` to each cell when the board is non-interactive (game over, AI turn). Applies the draw-state CSS class to the board container when a draw is detected.

**Props:**
```typescript
interface BoardProps {
  cells: CellValue[];          // length 9, index 0–8
  winningCells: number[] | null; // indices of the 3 winning cells, null otherwise
  isLocked: boolean;           // true during AI turn or after game end
  isDraw: boolean;
  onCellClick: (index: number) => void;
}
```

---

### `Cell` (`src/components/Cell.tsx`)

A single square. Applies `data-winner` attribute when it is one of the winning cells, enabling CSS animation via attribute selector. Ignores clicks when `isLocked` or already filled.

**Props:**
```typescript
interface CellProps {
  value: CellValue;           // 'X' | 'O' | null
  index: number;
  isWinner: boolean;
  isLocked: boolean;
  onClick: (index: number) => void;
}
```

---

### `TurnIndicator` (`src/components/TurnIndicator.tsx`)

Displays current player, win message, or draw message based on `gameStatus`.

**Props:**
```typescript
interface TurnIndicatorProps {
  gameStatus: GameStatus;
  currentPlayer: Player;
  winner: Player | null;
  gameMode: GameMode;
}
```

---

### `Scoreboard` (`src/components/Scoreboard.tsx`)

Displays three counters. Reads from the `scores` prop; does not manage its own state.

**Props:**
```typescript
interface ScoreboardProps {
  scores: Scores;
}
```

---

### `Controls` (`src/components/Controls.tsx`)

Wraps the two action buttons. Visually distinct: Restart uses the primary pink fill style, Reset Scores uses an outlined/secondary style.

**Props:**
```typescript
interface ControlsProps {
  onRestart: () => void;
  onResetScores: () => void;
}
```

---

## Custom Hooks

### `useGameState` (`src/hooks/useGameState.ts`)

The single source of truth for all game logic. Returns the full derived state and action dispatchers.

```typescript
interface GameState {
  cells: CellValue[];
  currentPlayer: Player;
  gameStatus: GameStatus;
  winner: Player | null;
  winningCells: number[] | null;
  scores: Scores;
  gameMode: GameMode;
  isAiTurn: boolean;
}

interface GameActions {
  handleCellClick: (index: number) => void;
  handleRestart: () => void;
  handleResetScores: () => void;
  handleModeChange: (mode: GameMode) => void;
}
```

Internally uses `useReducer` with a `GameAction` discriminated union for predictable state transitions.

---

### `useAI` (`src/hooks/useAI.ts`)

Fires a `setTimeout` of 300–700 ms when `isAiTurn` is `true`, then calls `dispatch({ type: 'AI_MOVE', index })` with a cell index produced by the AI strategy function.

```typescript
function useAI(
  isAiTurn: boolean,
  cells: CellValue[],
  dispatch: React.Dispatch<GameAction>
): void
```

---

## Data Models

### Core Types (`src/types.ts`)

```typescript
export type CellValue = 'X' | 'O' | null;
export type Player = 'X' | 'O';
export type GameMode = 'two-player' | 'single-player';

export type GameStatus =
  | 'idle'       // no round started (mode selector visible)
  | 'playing'    // round in progress
  | 'won'        // win condition detected
  | 'draw';      // draw condition detected

export interface Scores {
  x: number;
  o: number;
  draws: number;
}

export interface GameAction
  | { type: 'SELECT_MODE'; mode: GameMode }
  | { type: 'CELL_CLICK'; index: number }
  | { type: 'AI_MOVE'; index: number }
  | { type: 'RESTART' }
  | { type: 'RESET_SCORES' }
  | { type: 'CONFIRM_MODE_CHANGE'; mode: GameMode };
```

---

## Pure Utility Functions (`src/utils/gameLogic.ts`)

All game-rule functions are pure — no side effects, no React dependencies — making them straightforwardly unit-testable and composable.

```typescript
/** All 8 winning lines as cell index triples */
export const WIN_LINES: [number, number, number][] = [
  [0,1,2],[3,4,5],[6,7,8],   // rows
  [0,3,6],[1,4,7],[2,5,8],   // columns
  [0,4,8],[2,4,6],            // diagonals
];

/**
 * Check whether the supplied cells contain a win condition.
 * Returns the three winning indices, or null if no win exists.
 */
export function checkWinner(cells: CellValue[]): [number, number, number] | null;

/**
 * Returns true when all nine cells are filled (used only after checkWinner returns null).
 */
export function checkDraw(cells: CellValue[]): boolean;

/**
 * Returns the index of an empty cell chosen by the AI.
 * Strategy: minimax for optimal play (depth ≤ 9, always terminates).
 * Falls back to a random empty cell if no cells remain (should not occur in normal play).
 */
export function getAIMove(cells: CellValue[], aiPlayer: Player): number | null;

/**
 * Toggle player: X → O, O → X.
 */
export function togglePlayer(player: Player): Player;
```

### AI Strategy — Minimax

The AI uses a depth-limited minimax (maximum depth 9, tree terminates naturally at leaf nodes). The function is pure and fully deterministic given a board state, making it property-testable.

```typescript
function minimax(
  cells: CellValue[],
  depth: number,
  isMaximising: boolean,
  aiPlayer: Player,
  humanPlayer: Player
): number
```

Score convention: +10 − depth for AI win, −10 + depth for human win, 0 for draw.

---

## State Transitions

```
idle
  → SELECT_MODE                → playing (board cleared)

playing
  → CELL_CLICK / AI_MOVE      → playing (next player)
                               → won    (win condition)
                               → draw   (draw condition)
  → RESTART                   → playing (board cleared, player = X)
  → CONFIRM_MODE_CHANGE        → playing (new mode, board cleared)

won / draw
  → RESTART                   → playing (board cleared, player = X)
  → CONFIRM_MODE_CHANGE        → playing (new mode, board cleared)

any state
  → RESET_SCORES              → (scores zeroed, all else unchanged)
```

Scoreboard is updated **synchronously inside the reducer** when transitioning to `won` or `draw`, ensuring scores are correct before the next render.

---

## Persistence

On every state change that affects `scores`, the `useGameState` hook serialises the `Scores` object to `sessionStorage` under the key `"ttt-scores"`. On initialisation, the hook attempts to parse this value; any parse error resets scores to `{ x: 0, o: 0, draws: 0 }`.

```typescript
function loadScores(): Scores {
  try {
    const raw = sessionStorage.getItem('ttt-scores');
    if (!raw) return defaultScores;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidScores(parsed)) return defaultScores;
    return parsed;
  } catch {
    return defaultScores;
  }
}
```

---

## Styling Architecture

### CSS Custom Properties (pink theme)

```css
/* src/styles/tokens.css */
:root {
  --color-primary:        #e91e8c;
  --color-primary-light:  #f48fb1;
  --color-primary-dark:   #ad1457;
  --color-surface:        #fff0f6;
  --color-on-primary:     #ffffff;
  --color-text:           #1a1a2e;
  --cell-size-mobile:     min(28vw, 110px);
  --cell-size-desktop:    120px;
  --border-radius-cell:   12px;
  --animation-duration:   500ms;
}
```

All component stylesheets reference these tokens exclusively — no hardcoded colour values.

### Winning Cell Animation

```css
/* Applied via [data-winner="true"] attribute selector */
[data-winner="true"] {
  animation: winPulse var(--animation-duration) ease-in-out infinite;
}

@keyframes winPulse {
  0%   { background-color: var(--color-primary-light); transform: scale(1);   }
  50%  { background-color: var(--color-primary);       transform: scale(1.12);}
  100% { background-color: var(--color-primary-light); transform: scale(1);   }
}
```

Each cycle completes in 500 ms (< 600 ms per requirement 6.3), loops continuously.

### Draw State Animation

```css
.board--draw {
  animation: drawPulse 800ms ease-in-out forwards;
}

@keyframes drawPulse {
  0%   { border-color: var(--color-primary-light); }
  100% { border-color: var(--color-primary-dark);  opacity: 0.75; }
}
```

### Responsive Layout

```css
/* Mobile-first: 320px base */
.board { grid-template-columns: repeat(3, var(--cell-size-mobile)); }

/* Desktop: 768px+ */
@media (min-width: 768px) {
  .board { grid-template-columns: repeat(3, var(--cell-size-desktop)); }
}
```

Cell touch targets are sized to ≥ 44 × 44 px on mobile via `--cell-size-mobile: min(28vw, 110px)`, which at 320 px viewport yields `0.28 × 320 = 89.6 px`.

---

## Error Handling

| Scenario | Handling |
|---|---|
| `sessionStorage` parse error on load | Silently resets scores to `{ x: 0, o: 0, draws: 0 }` |
| `sessionStorage` write failure | Silently ignored (scores remain in React state for the session) |
| AI receives fully-occupied board | `getAIMove` returns `null`; reducer detects draw without placing a mark |
| Invalid cell index in action | Reducer guards: index 0–8, cell must be `null`, game must be `playing` |
| Minimax exceeds expected depth | Terminal condition always reached within 9 plies; no guard needed |

---

## File Structure

```
TicTacToe/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── types.ts
│   ├── styles/
│   │   └── tokens.css
│   ├── components/
│   │   ├── Board/
│   │   │   ├── Board.tsx
│   │   │   └── Board.module.css
│   │   ├── Cell/
│   │   │   ├── Cell.tsx
│   │   │   └── Cell.module.css
│   │   ├── TurnIndicator/
│   │   │   ├── TurnIndicator.tsx
│   │   │   └── TurnIndicator.module.css
│   │   ├── Scoreboard/
│   │   │   ├── Scoreboard.tsx
│   │   │   └── Scoreboard.module.css
│   │   ├── ModeSelector/
│   │   │   ├── ModeSelector.tsx
│   │   │   └── ModeSelector.module.css
│   │   └── Controls/
│   │       ├── Controls.tsx
│   │       └── Controls.module.css
│   ├── hooks/
│   │   ├── useGameState.ts
│   │   └── useAI.ts
│   └── utils/
│       └── gameLogic.ts
└── src/tests/
    ├── gameLogic.test.ts     (unit + property-based tests)
    ├── useGameState.test.ts
    └── components/
        ├── Board.test.tsx
        └── Cell.test.tsx
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Cell state reflects board array

*For any* array of 9 `CellValue` entries, each rendered `Cell` component SHALL display a value that exactly matches the corresponding entry in the cells array (null → empty, 'X' → 'X', 'O' → 'O').

**Validates: Requirements 2.2**

---

### Property 2: Valid move updates cell and toggles player

*For any* game in `playing` status, when a cell at an empty index is clicked, the cell at that index SHALL become the current player's mark, and the current player SHALL switch to the opposing player.

**Validates: Requirements 2.3, 4.2**

---

### Property 3: Occupied cell click is a no-op

*For any* board state, clicking a cell whose value is `'X'` or `'O'` SHALL leave the entire game state (cells, current player, scores, status) identical to the state before the click.

**Validates: Requirements 2.4**

---

### Property 4: Locked board rejects all clicks

*For any* game state where `isLocked` is true (status is `won`, `draw`, or it is the AI's turn), clicking any cell at any index SHALL not modify the game state.

**Validates: Requirements 2.5, 2.6**

---

### Property 5: Mode change preserves scores

*For any* scoreboard state and any game state, switching the game mode SHALL produce a board with all nine cells null and SHALL leave the X wins, O wins, and draws counts unchanged.

**Validates: Requirements 3.5**

---

### Property 6: Win detection covers all 8 lines

*For any* placement of three identical marks along any of the 8 winning lines (3 rows, 3 columns, 2 diagonals), `checkWinner` SHALL return exactly the three indices forming that line, and `checkDraw` SHALL return false.

**Validates: Requirements 5.1, 5.2, 5.6**

---

### Property 7: Draw detection requires full board and no winner

*For any* board state where all nine cells are filled and `checkWinner` returns null, `checkDraw` SHALL return true. Conversely, if `checkWinner` returns a result, `checkDraw` SHALL return false regardless of board fullness.

**Validates: Requirements 5.3, 5.6**

---

### Property 8: Round end increments score exactly once

*For any* round that ends with a win or draw, the winning player's score (or draws count) SHALL increase by exactly 1, and all other score counters SHALL remain unchanged.

**Validates: Requirements 5.4, 5.5, 8.1, 8.2**

---

### Property 9: Scores non-negative after any sequence of actions

*For any* sequence of rounds, restarts, and resets, the X wins, O wins, and draws values in the scoreboard SHALL always be non-negative integers (≥ 0).

**Validates: Requirements 8.1**

---

### Property 10: Reset scores zeroes all counters

*For any* scoreboard state (including arbitrary accumulated values), invoking the Reset Scores action SHALL set X wins, O wins, and draws all to exactly 0.

**Validates: Requirements 8.4, 9.5**

---

### Property 11: Restart invariant

*For any* game state, invoking Restart SHALL produce a board where all nine cells are null, the current player is 'X', and the scores object is bitwise-equal to the scores before the restart.

**Validates: Requirements 9.2, 9.3**

---

### Property 12: AI always selects an empty cell

*For any* board in `single-player` mode where at least one empty cell exists, the AI's chosen index SHALL always correspond to a cell whose current value is null.

**Validates: Requirements 7.1, 7.2**

---

### Property 13: Minimax is deterministic and optimal

*For any* board state with exactly one move that prevents an immediate human win, `getAIMove` SHALL return that blocking move (i.e., the AI never allows a winnable position to go unblocked when a block is available).

**Validates: Requirements 7.1**

---

### Property 14: Turn indicator reflects game status

*For any* game state, the TurnIndicator SHALL display 'X' or 'O' when `gameStatus` is `playing`, the winner's label + victory text when `gameStatus` is `won`, and a draw message when `gameStatus` is `draw`.

**Validates: Requirements 4.3, 4.4, 4.5, 4.6**

---

### Property 15: Scores serialisation round-trip

*For any* valid `Scores` object, serialising it to `sessionStorage` and then deserialising it SHALL produce an object with identical `x`, `o`, and `draws` values.

**Validates: Requirements 8.2, 8.6**
