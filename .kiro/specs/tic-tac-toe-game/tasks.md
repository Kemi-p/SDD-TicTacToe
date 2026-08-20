# Implementation Plan: Tic-Tac-Toe Game

## Overview

Implement a polished React + TypeScript + Vite Tic-Tac-Toe web application with a pink primary theme, two game modes (two-player and single-player vs AI), persistent in-session scoreboard, winning animations, and responsive layout. All business logic lives in pure utility functions and custom hooks; components are kept thin.

---

## Tasks

- [x] 1. Scaffold project and configure tooling
  - [x] 1.1 Initialise the Vite + React + TypeScript project
    - Run `npm create vite@latest . -- --template react-ts` in the TicTacToe directory
    - Verify `vite.config.ts` and `src/main.tsx` are present
    - Confirm `tsconfig.json` has `"strict": true` under `compilerOptions`
    - Install dependencies: `npm install`
    - Install dev dependencies: `npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event fast-check`
    - Add `test` script to `package.json`: `"test": "vitest --run"`
    - Add vitest config block to `vite.config.ts` (environment: `jsdom`, globals: `true`, setupFiles pointing to a test setup file)
    - Create `src/tests/setup.ts` that imports `@testing-library/jest-dom`
    - _Requirements: 1.1, 1.2_

  - [x] 1.2 Create core type definitions
    - Create `src/types.ts` with all types: `CellValue`, `Player`, `GameMode`, `GameStatus`, `Scores`, `GameAction` discriminated union
    - Ensure `GameAction` covers all action types: `SELECT_MODE`, `CELL_CLICK`, `AI_MOVE`, `RESTART`, `RESET_SCORES`, `CONFIRM_MODE_CHANGE`
    - _Requirements: 1.2, 1.3_

  - [x] 1.3 Set up global CSS theme tokens
    - Create `src/styles/tokens.css` with all CSS custom properties: `--color-primary`, `--color-primary-light`, `--color-primary-dark`, `--color-surface`, `--color-on-primary`, `--color-text`, `--cell-size-mobile`, `--cell-size-desktop`, `--border-radius-cell`, `--animation-duration`
    - Import `tokens.css` in `src/main.tsx`
    - Apply base body styles referencing `--color-surface` and `--color-text`
    - _Requirements: 1.4, 10.4_

- [x] 2. Implement pure game logic utilities
  - [x] 2.1 Implement `checkWinner`, `checkDraw`, `togglePlayer`, and `WIN_LINES` in `src/utils/gameLogic.ts`
    - Export `WIN_LINES` constant (all 8 winning lines as index triples)
    - Implement `checkWinner(cells)`: returns the three winning indices or `null`
    - Implement `checkDraw(cells)`: returns `true` when all cells filled and no winner
    - Implement `togglePlayer(player)`: returns the opposing player
    - _Requirements: 5.1, 5.2, 5.3, 4.2_

  - [x] 2.2 Write property tests for `checkWinner` and `checkDraw`
    - **Property 6: Win detection covers all 8 lines** — for every WIN_LINE triple, placing three identical marks along it must cause `checkWinner` to return exactly those three indices and `checkDraw` to return false
    - **Property 7: Draw detection requires full board and no winner** — for any full board with no winner, `checkDraw` must return true; if `checkWinner` returns a result, `checkDraw` must return false
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.6**
    - _File: `src/tests/gameLogic.test.ts`_

  - [x] 2.3 Implement `getAIMove` and `minimax` in `src/utils/gameLogic.ts`
    - Implement `minimax(cells, depth, isMaximising, aiPlayer, humanPlayer)`: score = +10−depth (AI win), −10+depth (human win), 0 (draw)
    - Implement `getAIMove(cells, aiPlayer)`: returns optimal empty-cell index via minimax, or `null` if no cells remain
    - _Requirements: 7.1, 7.2, 7.4_

  - [x] 2.4 Write property tests for `getAIMove`
    - **Property 12: AI always selects an empty cell** — for any board with at least one empty cell, the returned index must correspond to a null cell
    - **Property 13: Minimax is deterministic and optimal** — when there is exactly one blocking move available, `getAIMove` must return that index
    - **Validates: Requirements 7.1, 7.2**
    - _File: `src/tests/gameLogic.test.ts`_

- [x] 3. Checkpoint — core logic verified
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement `useGameState` hook and persistence
  - [x] 4.1 Implement score persistence helpers in `src/hooks/useGameState.ts`
    - Implement `isValidScores(parsed)` type-guard
    - Implement `loadScores()`: reads `"ttt-scores"` from `sessionStorage`, validates, falls back to `{ x: 0, o: 0, draws: 0 }` on any error
    - Implement `saveScores(scores)`: serialises to `sessionStorage`, silently ignores write errors
    - _Requirements: 8.2, 8.6_

  - [x] 4.2 Write property test for scores serialisation round-trip
    - **Property 15: Scores serialisation round-trip** — for any valid `Scores` object, `saveScores` then `loadScores` must return an object with identical `x`, `o`, and `draws` values
    - **Validates: Requirements 8.2, 8.6**
    - _File: `src/tests/useGameState.test.ts`_

  - [x] 4.3 Implement the game reducer in `src/hooks/useGameState.ts`
    - Handle `SELECT_MODE`: set mode, clear board, set status to `playing`, preserve scores
    - Handle `CELL_CLICK` and `AI_MOVE`: validate index (0–8, null cell, status=playing), place mark, run `checkWinner`/`checkDraw`, update scores synchronously when transitioning to `won` or `draw`, toggle player
    - Handle `RESTART`: clear board, set currentPlayer to `X`, set status to `playing`, preserve scores
    - Handle `RESET_SCORES`: zero all score counters, leave all else unchanged
    - Handle `CONFIRM_MODE_CHANGE`: same as `SELECT_MODE` but accepts a new mode mid-round
    - _Requirements: 2.3, 2.4, 2.5, 4.1, 4.2, 5.1–5.6, 8.3, 9.2, 9.3, 9.5, 9.6_

  - [x] 4.4 Write property tests for the game reducer
    - **Property 2: Valid move updates cell and toggles player** — clicking an empty cell in `playing` state must set that cell to the current player and switch the current player
    - **Property 3: Occupied cell click is a no-op** — clicking an occupied cell must leave the full game state unchanged
    - **Property 4: Locked board rejects all clicks** — dispatching CELL_CLICK when status is `won` or `draw` must not change state
    - **Property 8: Round end increments score exactly once** — winning/draw transition increments exactly the correct counter by 1
    - **Property 9: Scores non-negative after any sequence** — after any sequence of actions, all score values must be ≥ 0
    - **Property 10: Reset scores zeroes all counters** — after RESET_SCORES, all counters equal 0
    - **Property 11: Restart invariant** — after RESTART, all cells are null, currentPlayer is 'X', scores are unchanged
    - **Validates: Requirements 2.3, 2.4, 4.2, 5.4, 5.5, 8.1, 8.4, 9.2, 9.3, 9.5**
    - _File: `src/tests/useGameState.test.ts`_

  - [x] 4.5 Assemble `useGameState` hook
    - Use `useReducer` with the game reducer; initialise `cells`, `currentPlayer`, `gameStatus`, `winner`, `winningCells`, `gameMode`, `isAiTurn`
    - Derive `isAiTurn` as `true` when `gameMode === 'single-player'` and `currentPlayer === 'O'` and `gameStatus === 'playing'`
    - Call `saveScores` inside a `useEffect` whenever `state.scores` changes
    - Expose `GameState` and `GameActions` objects
    - _Requirements: 3.2, 3.3, 7.1_

- [x] 5. Implement `useAI` hook
  - [x] 5.1 Implement `useAI` in `src/hooks/useAI.ts`
    - When `isAiTurn` is true, schedule a `setTimeout` of 300–700 ms
    - On timeout, call `getAIMove(cells, 'O')` and dispatch `{ type: 'AI_MOVE', index }` if a valid index is returned
    - Clear the timeout on cleanup to prevent stale dispatches
    - _Requirements: 7.1, 7.3, 7.4_

- [x] 6. Implement UI components
  - [x] 6.1 Implement `Cell` component (`src/components/Cell/Cell.tsx` + `Cell.module.css`)
    - Render a `<button>` displaying the cell value or empty string
    - Accept `value`, `index`, `isWinner`, `isLocked`, `onClick` props
    - Set `data-winner="true"` attribute when `isWinner` is true (enables CSS animation)
    - Ignore clicks when `isLocked` or `value !== null`
    - Apply `--cell-size-mobile` / `--cell-size-desktop` via CSS module
    - Enforce minimum tap target of 44 × 44 px on mobile
    - Add `[data-winner="true"]` animation rule: `winPulse` keyframe cycling background and scale (1.0 → 1.12 → 1.0), duration `var(--animation-duration)`, loop infinite
    - _Requirements: 2.2, 2.3, 2.4, 6.1, 6.2, 6.3, 10.3_

  - [x] 6.2 Write unit tests for `Cell`
    - Test: clicking an empty, unlocked cell fires `onClick` with the correct index
    - Test: clicking a filled cell does not fire `onClick`
    - Test: clicking when `isLocked` does not fire `onClick`
    - Test: `data-winner` attribute is present when `isWinner` is true
    - **Validates: Requirements 2.3, 2.4, 2.5, 2.6**
    - _File: `src/tests/components/Cell.test.tsx`_

  - [x] 6.3 Implement `Board` component (`src/components/Board/Board.tsx` + `Board.module.css`)
    - Render a CSS grid of 9 `Cell` components
    - Accept `cells`, `winningCells`, `isLocked`, `isDraw`, `onCellClick` props
    - Derive `isWinner` per cell from `winningCells`
    - Apply `.board--draw` CSS class when `isDraw` is true (triggers `drawPulse` animation)
    - Add `drawPulse` keyframe in CSS: border-color transitions, persists via `forwards` fill mode
    - Responsive grid: mobile uses `var(--cell-size-mobile)`, desktop uses `var(--cell-size-desktop)` at ≥ 768 px breakpoint
    - _Requirements: 2.1, 2.2, 2.5, 2.6, 6.4, 10.1, 10.2_

  - [x] 6.4 Write unit tests for `Board`
    - Test: renders exactly 9 cells
    - Test: cells with indices in `winningCells` receive `isWinner=true`
    - Test: all cells receive `isLocked=true` when board `isLocked` prop is true
    - **Validates: Requirements 2.1, 2.5, 6.1**
    - _File: `src/tests/components/Board.test.tsx`_

  - [x] 6.5 Implement `TurnIndicator` component (`src/components/TurnIndicator/TurnIndicator.tsx` + `.module.css`)
    - Display current player label when `gameStatus === 'playing'`
    - Display `"X wins!"` or `"O wins!"` when `gameStatus === 'won'`
    - Display `"It's a draw!"` when `gameStatus === 'draw'`
    - Display nothing (or idle state) when `gameStatus === 'idle'`
    - _Requirements: 4.3, 4.4, 4.5, 4.6_

  - [x] 6.6 Implement `Scoreboard` component (`src/components/Scoreboard/Scoreboard.tsx` + `.module.css`)
    - Display three counters: X wins, O wins, draws
    - Read from `scores` prop only — no internal state
    - _Requirements: 8.1, 8.3_

  - [x] 6.7 Implement `ModeSelector` component (`src/components/ModeSelector/ModeSelector.tsx` + `.module.css`)
    - Render "Two Player" and "vs AI" buttons when `roundInProgress` is false or `gameStatus === 'idle'`
    - When `roundInProgress` is true, show an inline chip with the current mode and a "Change" button
    - Clicking "Change" triggers `onSelectMode`; the App layer shows the confirmation prompt
    - _Requirements: 3.1, 3.2, 3.3, 3.6_

  - [x] 6.8 Implement `Controls` component (`src/components/Controls/Controls.tsx` + `.module.css`)
    - Render two visually distinct buttons: "Restart" (primary pink fill) and "Reset Scores" (outlined/secondary)
    - Both buttons accessible at all times
    - Wire `onRestart` and `onResetScores` props
    - _Requirements: 9.1, 9.4_

- [x] 7. Checkpoint — components built
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Assemble `App` and wire everything together
  - [x] 8.1 Implement `App.tsx`
    - Import and invoke `useGameState` to get `state` and `actions`
    - Invoke `useAI(state.isAiTurn, state.cells, dispatch)` — expose `dispatch` from the hook or pass `actions.handleAiMove`
    - Render component tree: `ModeSelector`, `TurnIndicator`, `Board`, `Scoreboard`, `Controls`
    - Implement `roundInProgress` derived value: `gameStatus === 'playing'`
    - Implement confirmation prompt (native `window.confirm` or a simple inline modal) shown when mode is changed mid-round; dispatch `CONFIRM_MODE_CHANGE` only on confirmation
    - Pass correct props to every child component
    - _Requirements: 3.5, 3.6, 1.3_

  - [x] 8.2 Write property test for mode change preserving scores
    - **Property 5: Mode change preserves scores** — for any scoreboard state, switching mode must clear the board (all cells null) and leave all score counters unchanged
    - **Validates: Requirements 3.5**
    - _File: `src/tests/useGameState.test.ts`_

  - [x] 8.3 Write property test for `TurnIndicator` output
    - **Property 14: Turn indicator reflects game status** — for any game state, the rendered TurnIndicator text must match the expected string for each `gameStatus` value
    - **Validates: Requirements 4.3, 4.4, 4.5, 4.6**

  - [x] 8.4 Write property test for cell-state rendering
    - **Property 1: Cell state reflects board array** — for any array of 9 CellValues, each rendered Cell must display the matching value
    - **Validates: Requirements 2.2**
    - _File: `src/tests/components/Board.test.tsx`_

- [x] 9. Final checkpoint — full integration verified
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints (tasks 3, 7, 9) enforce incremental validation
- Property tests use `fast-check` and validate universal correctness properties defined in the design document
- Unit tests validate specific examples and edge cases
- The AI uses minimax (depth ≤ 9); the tree always terminates naturally — no depth guard is required
- `sessionStorage` is used (not `localStorage`) so scores reset on a new browser session

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "4.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "4.2", "4.3"] },
    { "id": 3, "tasks": ["2.4", "4.4", "4.5"] },
    { "id": 4, "tasks": ["5.1", "6.1", "6.3", "6.5", "6.6", "6.7", "6.8"] },
    { "id": 5, "tasks": ["6.2", "6.4", "8.1"] },
    { "id": 6, "tasks": ["8.2", "8.3", "8.4"] }
  ]
}
```
