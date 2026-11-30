# LedgerQuest

A browser roguelike where every run is an economy puzzle: spend, save, borrow, and renegotiate to survive escalating debt. Money is the mechanic — every choice shows its ledger impact.

## Quick start

```bash
npm install
npm run dev      # Vite dev server (open the printed URL)
```

Build for production:

```bash
npm run build    # outputs to dist/
```

## How to test

```bash
npm test         # vitest run — full suite (core logic, balance sweep, save round-trip)
```

## Headless CLI

Run a seeded run to completion and print the turn-by-turn history and final ledger:

```bash
npm run cli -- <seed> [strategy]
# strategy: 'first' (default) | 'greedy' | 'random'

npm run cli -- 42 greedy
```

Identical seeds produce identical runs (deterministic seeded RNG), so runs are shareable and reproducible.

## How it works

- **Run loop** (`src/core/run.ts`): `startRun(config)` → `applyChoice(state, optionId)` → `getLedger(state)`. Each turn: apply the chosen puzzle option, collect salary, pay interest, advance the turn, check win/loss.
- **Ledger** (`src/core/ledger.ts`): cash, debt, interest rate, income/expenses/interest, net worth, bankruptcy.
- **Puzzles** (`src/core/puzzles.ts`): seeded generator for budget / invest / renegotiate / gamble puzzles with visible payoffs; stakes scale with `difficultyScale(turn)`.
- **Rooms** (`src/core/rooms.ts`): thematic room label per puzzle type.
- **Save/load** (`src/core/save.ts`): versioned envelope (`SAVE_VERSION = 1`), injected `StorageLike` (localStorage in the UI, in-memory in tests).
- **RNG** (`src/core/rng.ts`): `hashSeed` + `mulberry32`, deterministic per seed.

Win condition: reach the target net worth (default 1500). Lose: bankruptcy, negative cash, or exceeding `maxTurns` (default 30).

## Wrapping `src/core` as a plugin

`src/core` is pure TypeScript with no DOM imports — it runs in the browser, Node, Electron, or any host. The plugin API is:

```ts
import { startRun, applyChoice, getLedger, getNetWorth, runToEnd } from './src/core/run.ts';
import { roomFor } from './src/core/rooms.ts';
import { serializeRun, deserializeRun, saveRun, loadRun, clearRun } from './src/core/save.ts';

// 1. Start a run
let state = startRun({ seed: 'my-seed', targetNetWorth: 1500 });

// 2. Render the current puzzle (state.puzzle) and ledger (getLedger(state))

// 3. Apply a choice
state = applyChoice(state, state.puzzle.options[0].id);

// 4. Persist (inject any StorageLike)
saveRun(myStorage, state);
const restored = loadRun(myStorage);
```

To package it as a plugin: copy `src/core/` into your host (or import it as a workspace package), keep the `.ts` files as-is (Node 22+ strips types; browsers/bundlers handle them via Vite/esbuild), and render `state.puzzle` + `getLedger(state)` in your UI. No DOM, no accounts, no paid services.

## Project layout

```
src/core/    pure logic (ledger, puzzles, run, rooms, save, rng) + unit tests
src/cli.ts   headless runner
src/main.ts  browser UI (Vite)
index.html   app shell
```

## Tech

TypeScript + Vite + Vitest. Plain DOM UI. Node for the headless CLI. Local-first save/load via localStorage.
