// Core ledger logic: money, debt, interest. Pure TypeScript, no DOM.

export interface Ledger {
  cash: number;        // liquid cash on hand
  debt: number;        // outstanding debt (>= 0)
  interestRate: number; // annualized rate as decimal, e.g. 0.12
  income: number;      // income this turn
  expenses: number;    // expenses this turn
  interestPaid: number; // interest paid this turn
  turn: number;
}

export function createLedger(opts: { cash?: number; debt?: number; interestRate?: number } = {}): Ledger {
  return {
    cash: opts.cash ?? 100,
    debt: opts.debt ?? 0,
    interestRate: opts.interestRate ?? 0.12,
    income: 0,
    expenses: 0,
    interestPaid: 0,
    turn: 0,
  };
}

export function netWorth(l: Ledger): number {
  return l.cash - l.debt;
}

export function interestFor(debt: number, rate: number, turns = 1): number {
  if (debt <= 0 || rate <= 0 || turns <= 0) return 0;
  return Math.round(debt * rate * turns * 100) / 100;
}

export function applyIncome(l: Ledger, amount: number): Ledger {
  if (amount < 0) throw new Error('income must be >= 0');
  return { ...l, cash: l.cash + amount, income: l.income + amount };
}

export function applyExpense(l: Ledger, amount: number): Ledger {
  if (amount < 0) throw new Error('expense must be >= 0');
  return { ...l, cash: l.cash - amount, expenses: l.expenses + amount };
}

export function payInterest(l: Ledger): Ledger {
  const interest = interestFor(l.debt, l.interestRate);
  const paid = Math.min(interest, Math.max(0, l.cash));
  const unpaid = interest - paid;
  return {
    ...l,
    cash: l.cash - paid,
    debt: l.debt + unpaid,
    interestPaid: l.interestPaid + paid,
    expenses: l.expenses + paid,
  };
}

export function borrow(l: Ledger, amount: number): Ledger {
  if (amount < 0) throw new Error('borrow amount must be >= 0');
  return { ...l, cash: l.cash + amount, debt: l.debt + amount };
}

export function repay(l: Ledger, amount: number): Ledger {
  if (amount < 0) throw new Error('repay amount must be >= 0');
  const paid = Math.min(amount, l.debt, l.cash);
  return { ...l, cash: l.cash - paid, debt: l.debt - paid };
}

export function advanceTurn(l: Ledger): Ledger {
  return { ...l, turn: l.turn + 1, income: 0, expenses: 0, interestPaid: 0 };
}

export function isBankrupt(l: Ledger): boolean {
  return l.cash < 0 && l.debt <= 0;
}

export function isInsolvent(l: Ledger): boolean {
  return l.cash < 0 || netWorth(l) < 0 && l.cash < 0;
}
