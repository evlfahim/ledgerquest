# Changelog

## 0.1.0

Initial release.

- Run-based roguelike loop with rooms, events, and choices that change cash flow
- Live ledger panel: income, expenses, debt, interest, and net worth every turn
- Economy puzzles (budget / invest / renegotiate / gamble) with visible payoffs
- Escalating debt pressure; win at target net worth, lose on bankruptcy / negative cash / max turns
- Deterministic seeded runs (hashSeed + mulberry32) for replayability and shareable seeds
- Headless CLI (`npm run cli -- <seed> [strategy]`) with strategy validation and usage output
- Local-first save/load via localStorage with schema versioning
- Browser UI (Vite) with keyboard shortcuts, responsive layout, and accessibility checks
- Pure `src/core` plugin API (`startRun` / `applyChoice` / `getLedger`) — no DOM imports
- Test suite: core unit tests, balance sweep, save round-trip, jsdom browser smoke test
