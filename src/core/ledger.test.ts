import { describe, it, expect } from 'vitest';
import {
  createLedger, netWorth, interestFor, applyIncome, applyExpense,
  payInterest, borrow, repay, advanceTurn, isBankrupt,
} from './ledger';

describe('ledger', () => {
  it('creates a default ledger', () => {
    const l = createLedger();
    expect(l.cash).toBe(100);
    expect(l.debt).toBe(0);
    expect(l.turn).toBe(0);
  });

  it('computes net worth', () => {
    const l = createLedger({ cash: 50, debt: 30 });
    expect(netWorth(l)).toBe(20);
  });

  it('computes interest with rounding', () => {
    expect(interestFor(100, 0.12)).toBe(12);
    expect(interestFor(0, 0.12)).toBe(0);
    expect(interestFor(100, 0.1, 3)).toBe(30);
  });

  it('applies income and expenses', () => {
    let l = createLedger({ cash: 10 });
    l = applyIncome(l, 50);
    expect(l.cash).toBe(60);
    expect(l.income).toBe(50);
    l = applyExpense(l, 20);
    expect(l.cash).toBe(40);
    expect(l.expenses).toBe(20);
  });

  it('pays interest from cash, rolling unpaid into debt', () => {
    let l = createLedger({ cash: 5, debt: 100, interestRate: 0.12 });
    l = payInterest(l);
    expect(l.cash).toBe(0);
    expect(l.debt).toBe(107); // 100 + 7 unpaid
    expect(l.interestPaid).toBe(5);
  });

  it('borrows and repays', () => {
    let l = createLedger({ cash: 10, debt: 0 });
    l = borrow(l, 40);
    expect(l.cash).toBe(50);
    expect(l.debt).toBe(40);
    l = repay(l, 100); // capped by debt and cash
    expect(l.debt).toBe(0);
    expect(l.cash).toBe(10);
  });

  it('advances turn and resets per-turn totals', () => {
    let l = createLedger({ cash: 10 });
    l = applyIncome(l, 5);
    l = advanceTurn(l);
    expect(l.turn).toBe(1);
    expect(l.income).toBe(0);
  });

  it('detects bankruptcy', () => {
    expect(isBankrupt(createLedger({ cash: -1, debt: 0 }))).toBe(true);
    expect(isBankrupt(createLedger({ cash: -1, debt: 10 }))).toBe(false);
  });

  it('rejects negative amounts', () => {
    const l = createLedger();
    expect(() => applyIncome(l, -1)).toThrow();
    expect(() => applyExpense(l, -1)).toThrow();
    expect(() => borrow(l, -1)).toThrow();
    expect(() => repay(l, -1)).toThrow();
  });
});
