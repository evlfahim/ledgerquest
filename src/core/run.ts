// Run loop: ties ledger + puzzles together. Pure TypeScript, no DOM.

import type { Ledger } from './ledger.ts';
import {
  createLedger, applyIncome, applyExpense, payInterest, advanceTurn,
  isBankrupt, netWorth,
} from './ledger.ts';
import type { Puzzle, PuzzleOption } from './puzzles.ts';
import { generatePuzzle, applyPuzzleOption } from './puzzles.ts';

export type RunStatus = 'active' | 'won' | 'lost';

export interface RunConfig {
  seed: string | number;
  startingCash?: number;
  startingDebt?: number;
  interestRate?: number;
  targetNetWorth?: number;
  maxTurns?: number;
  salary?: number;
}

export interface RunState {
  seed: string | number;
  config: Required<RunConfig>;
  ledger: Ledger;
  puzzle: Puzzle;
  status: RunStatus;
  history: Array<{ turn: number; puzzleId: string; choiceId: string; cashAfter: number; debtAfter: number }>;
}

export function startRun(config: RunConfig): RunState {
  const cfg: Required<RunConfig> = {
    seed: config.seed,
    startingCash: config.startingCash ?? 100,
    startingDebt: config.startingDebt ?? 0,
    interestRate: config.interestRate ?? 0.15,
    targetNetWorth: config.targetNetWorth ?? 1500,
    maxTurns: config.maxTurns ?? 30,
    salary: config.salary ?? 35,
  };
  const ledger = createLedger({ cash: cfg.startingCash, debt: cfg.startingDebt, interestRate: cfg.interestRate });
  const puzzle = generatePuzzle(cfg.seed, 0);
  return { seed: cfg.seed, config: cfg, ledger, puzzle, status: 'active', history: [] };
}

export function getLedger(state: RunState): Ledger {
  return state.ledger;
}

export function getNetWorth(state: RunState): number {
  return netWorth(state.ledger);
}

export function applyChoice(state: RunState, optionId: string): RunState {
  if (state.status !== 'active') return state;
  const option = state.puzzle.options.find((o) => o.id === optionId);
  if (!option) throw new Error(`unknown option: ${optionId}`);

  // 1. Apply puzzle option
  const applied = applyPuzzleOption(state.ledger, option);
  let ledger: Ledger = { ...state.ledger, cash: applied.cash, debt: applied.debt, interestRate: applied.interestRate };

  // 2. Salary income for the turn
  ledger = applyIncome(ledger, state.config.salary);

  // 3. Interest on debt
  ledger = payInterest(ledger);

  // 4. Record history
  const history = [
    ...state.history,
    { turn: state.ledger.turn, puzzleId: state.puzzle.id, choiceId: optionId, cashAfter: ledger.cash, debtAfter: ledger.debt },
  ];

  // 5. Advance turn
  ledger = advanceTurn(ledger);

  // 6. Check end conditions
  const nw = netWorth(ledger);
  let status: RunStatus = 'active';
  if (nw >= state.config.targetNetWorth) status = 'won';
  else if (isBankrupt(ledger) || ledger.cash < 0) status = 'lost';
  else if (ledger.turn >= state.config.maxTurns) status = 'lost';

  const nextPuzzle = status === 'active' ? generatePuzzle(state.seed, ledger.turn) : state.puzzle;

  return { ...state, ledger, puzzle: nextPuzzle, status, history };
}

export function runToEnd(state: RunState, pick: (state: RunState) => string): RunState {
  let s = state;
  let guard = 0;
  while (s.status === 'active' && guard < 1000) {
    s = applyChoice(s, pick(s));
    guard++;
  }
  return s;
}

export function firstOptionId(state: RunState): string {
  return state.puzzle.options[0].id;
}

export type { Puzzle, PuzzleOption };
