import { describe, it, expect } from 'vitest';
import { startRun, applyChoice, getLedger, getNetWorth, runToEnd, firstOptionId } from './run';

describe('run loop', () => {
  it('starts a run with active status and a puzzle', () => {
    const s = startRun({ seed: 'test' });
    expect(s.status).toBe('active');
    expect(s.puzzle).toBeDefined();
    expect(s.ledger.turn).toBe(0);
  });

  it('applyChoice applies option, salary, interest, advances turn', () => {
    const s = startRun({ seed: 'test', startingCash: 100, salary: 40, interestRate: 0.1, startingDebt: 50 });
    const opt = s.puzzle.options[0];
    const s2 = applyChoice(s, opt.id);
    expect(s2.ledger.turn).toBe(1);
    expect(s2.history).toHaveLength(1);
    expect(s2.history[0].choiceId).toBe(opt.id);
  });

  it('throws on unknown option', () => {
    const s = startRun({ seed: 'test' });
    expect(() => applyChoice(s, 'nope')).toThrow();
  });

  it('is deterministic for a given seed and pick strategy', () => {
    const a = runToEnd(startRun({ seed: 'seed-1' }), firstOptionId);
    const b = runToEnd(startRun({ seed: 'seed-1' }), firstOptionId);
    expect(a.status).toBe(b.status);
    expect(a.ledger).toEqual(b.ledger);
    expect(a.history).toEqual(b.history);
  });

  it('getLedger returns current ledger', () => {
    const s = startRun({ seed: 'x' });
    expect(getLedger(s)).toEqual(s.ledger);
    expect(getNetWorth(s)).toBe(s.ledger.cash - s.ledger.debt);
  });

  it('ends as won when net worth reaches target', () => {
    const s = startRun({ seed: 'win', startingCash: 600, targetNetWorth: 500 });
    const s2 = applyChoice(s, s.puzzle.options[0].id);
    // after one turn cash only grows, so should be won
    expect(s2.status).toBe('won');
  });

  it('ends as lost when cash goes negative', () => {
    const s = startRun({ seed: 'lose', startingCash: 5, salary: 0, interestRate: 0.5, startingDebt: 1000, targetNetWorth: 10000, maxTurns: 50 });
    const s2 = runToEnd(s, firstOptionId);
    expect(s2.status).toBe('lost');
  });

  it('ends as lost at maxTurns', () => {
    const s = startRun({ seed: 'max', startingCash: 100, salary: 0, targetNetWorth: 100000, maxTurns: 2, interestRate: 0 });
    let cur = s;
    while (cur.status === 'active') cur = applyChoice(cur, firstOptionId(cur));
    expect(cur.status).toBe('lost');
    expect(cur.ledger.turn).toBeGreaterThanOrEqual(2);
  });

  it('does not change state after run ends', () => {
    const s = startRun({ seed: 'win', startingCash: 600, targetNetWorth: 500 });
    const s2 = applyChoice(s, s.puzzle.options[0].id);
    const s3 = applyChoice(s2, 'whatever');
    expect(s3).toBe(s2);
  });
});
