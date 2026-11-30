// Headless CLI runner for LedgerQuest.
// Usage: npm run cli -- <seed> [strategy]
//   strategy: 'first' (default) | 'greedy' | 'random'

import { startRun, runToEnd, firstOptionId, getNetWorth } from './core/run.ts';
import { mulberry32, hashSeed } from './core/puzzles.ts';

const args = process.argv.slice(2);
const seed = args[0] ?? 'demo';
const strategy = args[1] ?? 'first';

const rng = mulberry32(hashSeed(seed) ^ 0x51ed);

function pick(state: ReturnType<typeof startRun>): string {
  if (strategy === 'random') {
    const opts = state.puzzle.options;
    return opts[Math.floor(rng() * opts.length)].id;
  }
  if (strategy === 'greedy') {
    // pick option with best immediate cash+debt impact
    let best = state.puzzle.options[0];
    let bestScore = -Infinity;
    for (const o of state.puzzle.options) {
      const score = (o.cashDelta ?? 0) - (o.debtDelta ?? 0) * 0.5 - (o.interestRateDelta ?? 0) * 1000;
      if (score > bestScore) { bestScore = score; best = o; }
    }
    return best.id;
  }
  return firstOptionId(state);
}

const state = startRun({ seed });
const final = runToEnd(state, pick);

console.log(`LedgerQuest run — seed: ${seed} (strategy: ${strategy})`);
console.log(`Status: ${final.status.toUpperCase()} after ${final.ledger.turn} turns`);
console.log('');
console.log('Turn-by-turn:');
for (const h of final.history) {
  console.log(`  turn ${String(h.turn).padStart(2)}  ${h.puzzleId.padEnd(28)} ${h.choiceId.padEnd(12)} cash=${h.cashAfter.toFixed(2)} debt=${h.debtAfter.toFixed(2)}`);
}
console.log('');
console.log('Final ledger:');
console.log(`  cash:          ${final.ledger.cash.toFixed(2)}`);
console.log(`  debt:          ${final.ledger.debt.toFixed(2)}`);
console.log(`  interest rate: ${(final.ledger.interestRate * 100).toFixed(1)}%`);
console.log(`  net worth:     ${getNetWorth(final).toFixed(2)}`);
console.log(`  target:        ${final.config.targetNetWorth.toFixed(2)}`);
