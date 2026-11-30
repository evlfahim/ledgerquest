# LedgerQuest

> A browser roguelike where every run is an economy puzzle: spend, save, borrow, and renegotiate to survive escalating debt.

Task: LedgerQuest: browser roguelike/economy puzzle where you manage a tiny ledger and solve puzzles; better than generic roguelikes by making money the mechanic. #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic roguelikes that treat money as a score instead of the core mechanic
- Pure spreadsheet/economy sims with no roguelike tension or run-based stakes
- Card/deck roguelikes with opaque math, by making every choice show its ledger impact

## Features
- Run-based roguelike loop: rooms, events, and choices that change cash flow
- Live ledger panel: income, expenses, debt, interest, and net worth update every turn
- Economy puzzles: budget, renegotiate, invest, or gamble with visible payoffs
- Escalating debt pressure with a clear lose condition and a win condition
- Deterministic seeded runs for replayability and shareable seeds
- Headless CLI mode for testing and automation
- Local-first save/load via localStorage, no accounts or paid services

## Stack
TypeScript + Vite + Vitest, plain DOM/canvas UI, Node for headless CLI; no paid services

## Becoming a plugin
Core logic (ledger, puzzles, run loop) lives in a pure TypeScript package with no DOM imports; wrap it as a plugin by importing the core and rendering it in any host (browser, Electron, or another game), exposing startRun/applyChoice/getLedger as the plugin API

## Steps
- [x] 1. npm init -y && npm i -D typescript vite vitest && npm test (add a passing smoke test)
- [x] 2. Create src/core/ledger.ts with money/debt/interest functions and unit tests; run npx vitest
- [x] 3. Create src/core/puzzles.ts with a seeded puzzle generator and unit tests; run npx vitest
- [x] 4. Create src/core/run.ts with the turn loop (startRun, applyChoice, getLedger) and unit tests; run npx vitest
- [x] 5. Add src/cli.ts headless runner and npm run cli; verify a seeded run prints a ledger
- [x] 6. Add Vite app shell in index.html and src/main.ts rendering the ledger and current puzzle; run npm run build
- [x] 7. Wire UI to core: render rooms, choices, and live ledger; run npx vitest and npm run build
- [x] 8. Add localStorage save/load with schema versioning and a round-trip test; run npx vitest
- [x] 9. Add seeded RNG and difficulty scaling; verify identical seeds produce identical runs with npm run cli
- [x] 10. Add accessibility and responsive checks (keyboard focus, contrast, mobile layout); run npm run build and manual smoke test
- [x] 11. Add a small balance pass: tune interest/debt/puzzle payoffs and assert no-run-stalls with a 100-seed sweep; run npx vitest
- [x] 12. Write README.md with how to run locally, how to test, and how to wrap src/core as a plugin
- [x] 13. Add 'dev' and 'preview' scripts to package.json so the documented quick start works
- [ ] 14. Remove or fix dead code: isInsolvent/isBankrupt duplication in ledger.ts and run.ts
- [ ] 15. Make CLI validate the strategy argument and print usage/help on unknown input
- [ ] 16. Add a browser-level smoke test (e.g. Playwright or jsdom) covering main.ts rendering, localStorage save/load, and keyboard shortcuts
