// Headless CLI runner for LedgerQuest.
// Usage: npm run cli -- <seed> [strategy]
//   strategy: 'first' (default) | 'greedy' | 'random'
//   -h, --help: print usage

import { startRun, runToEnd, firstOptionId, getNetWorth } from './core/run.ts';
import { mulberry32, hashSeed } from './core/puzzles.ts';

const STRATEGIES = ['first', 'greedy', 'random'] as const;
type Strategy = typeof STRATEGIES[number];

const USAGE = `LedgerQuest CLI

Usage: npm run cli -- <seed> [strategy]

Arguments:
  <seed>      Run seed (any string, e.g. '42' or 'demo')
  [strategy]  'first' (default) | 'greedy' | 'random'

Options:
  -h, --help  Show this help

Examples:
  npm run cli -- 42
  npm run cli -- 42 greedy
  npm run cli -- 42 random
`;

function fail(msg: string): never {
  console.error(`Error: ${msg}\n`);
  console.error(USAGE);
  process.exit(2);
}

const args = process.argv.slice(2);

if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
  console.log(USAGE);
  process.exit(args.length === 0 ? 2 : 0);
}

const [seed, strategyArg] = args;

if (args.length > 2) fail(`too many arguments (expected <seed> [strategy])`);
if (!seed) fail('missing <seed>');

const strategy = (strategyArg ?? 'first') as Strategy;
if (!STRATEGIES.includes(strategy)) {
  fail(`unknown strategy '${strategyArg}' (expected one of: ${STRATEGIES.join(', ')})`);
}

const rng = mulberry32(hashSeed(seed) ^ 0x51ed);

function pick(state: ReturnType<typeof startRun>): string {
  if (strategy === 'random') {
    const opts = state.puzzle.options;
    return opts[Math.floor(rng() * opts.length)].id;
  }
  if (strategy === 'greedy') {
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
