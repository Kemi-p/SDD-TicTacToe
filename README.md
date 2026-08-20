# Tic-Tac-Toe — Pink Edition

A polished, modern Tic-Tac-Toe web app built with React, TypeScript, and Vite.

## Features

- **Two game modes** — local two-player (X vs O) or single-player vs a minimax AI
- **Smart AI opponent** — uses the minimax algorithm and never misses a winning or blocking move
- **Winning animation** — the three winning cells pulse with a pink scale effect on game end
- **Draw animation** — the board border shifts on a drawn game
- **Persistent scoreboard** — X wins, O wins, and draws are tracked across rounds in the session
- **Independent controls** — restart a round without resetting scores, or reset scores without touching the board
- **Pink primary theme** — consistent across all components via CSS custom properties
- **Fully responsive** — works from 320 px mobile up to 1920 px desktop with 44 px touch targets

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + TypeScript (strict) |
| Build tool | Vite 5 |
| Styling | CSS Modules + CSS custom properties |
| State | `useReducer` hook |
| Persistence | `sessionStorage` |
| Testing | Vitest + React Testing Library + fast-check |

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

```bash
npm test        # run all tests once
npm run build   # production build
```

## Project Structure

```
src/
├── components/
│   ├── Board/          # 3×3 grid
│   ├── Cell/           # individual square with win animation
│   ├── Controls/       # New Game + Reset Scores buttons
│   ├── ModeSelector/   # Two Player / vs AI toggle
│   ├── Scoreboard/     # X / Draw / O counters
│   └── TurnIndicator/  # current turn, win, and draw messages
├── hooks/
│   ├── useGameState.ts # all game logic via useReducer
│   └── useAI.ts        # timed AI move trigger
├── utils/
│   └── gameLogic.ts    # pure functions: checkWinner, checkDraw, minimax, getAIMove
├── styles/
│   └── tokens.css      # pink theme CSS custom properties
└── types.ts            # shared TypeScript types
```

## Test Suite

52 tests across 5 files, including property-based tests written with fast-check that verify formal correctness properties:

- Win detection covers all 8 winning lines (rows, columns, diagonals)
- AI always selects an empty cell; minimax blocks opponent wins
- Occupied cell clicks are no-ops; locked board rejects all input
- Score increments are exact (never double-counts)
- Restart preserves scores; Reset Scores does not affect the board
- Scores serialisation round-trip via sessionStorage

---

## Built with Spec-Driven Development

This project was built end-to-end using **Spec-Driven Development (SDD)** inside [Kiro](https://kiro.dev), an AI-powered development environment.

SDD is a methodology where requirements, design, and implementation tasks are formalised into structured spec documents before any code is written. The workflow followed three phases:

1. **Requirements** (`requirements.md`) — 10 user stories with EARS-format acceptance criteria covering game modes, AI behaviour, animations, scoring, controls, and responsive layout.
2. **Design** (`design.md`) — component tree, data models, state machine, pure utility functions, AI strategy, CSS architecture, and 15 formally stated correctness properties.
3. **Tasks** (`tasks.md`) — a dependency-ordered implementation plan with traceability back to requirements, including property-based test tasks generated alongside feature tasks.

The spec documents live in `.kiro/specs/tic-tac-toe-game/` and serve as the single source of truth that guided every implementation decision — from the `useReducer` shape to the 500 ms animation cycle bound.
