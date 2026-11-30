import { describe, it, expect } from 'vitest';
import { hashSeed, mulberry32, generatePuzzle, applyPuzzleOption } from './puzzles';

describe('puzzles', () => {
  it('hashSeed is deterministic', () => {
    expect(hashSeed('abc')).toBe(hashSeed('abc'));
    expect(hashSeed('abc')).not.toBe(hashSeed('abd'));
  });

  it('mulberry32 produces values in [0,1)', () => {
    const rng = mulberry32(42);
    for (let i = 0; i < 100; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('generatePuzzle is deterministic for same seed+turn', () => {
    const a = generatePuzzle('seed-1', 3);
    const b = generatePuzzle('seed-1', 3);
    expect(a).toEqual(b);
  });

  it('different seeds/turns produce different puzzles', () => {
    const a = generatePuzzle('seed-1', 0);
    const b = generatePuzzle('seed-2', 0);
    const c = generatePuzzle('seed-1', 1);
    expect(a.id).not.toBe(b.id);
    expect(a.id).not.toBe(c.id);
  });

  it('every puzzle has at least 2 options with unique ids', () => {
    for (let t = 0; t < 20; t++) {
      const p = generatePuzzle('sweep', t);
      expect(p.options.length).toBeGreaterThanOrEqual(2);
      const ids = p.options.map(o => o.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('applyPuzzleOption applies cashDelta and interestRateDelta', () => {
    const r = applyPuzzleOption({ cash: 100, debt: 50, interestRate: 0.12 }, { id: 'x', label: 'x', detail: '', cashDelta: -10, interestRateDelta: -0.02 });
    expect(r.cash).toBe(90);
    expect(r.interestRate).toBeCloseTo(0.10);
  });

  it('interestRateDelta cannot push rate below zero', () => {
    const r = applyPuzzleOption({ cash: 0, debt: 0, interestRate: 0.01 }, { id: 'x', label: 'x', detail: '', interestRateDelta: -0.05 });
    expect(r.interestRate).toBe(0);
  });
});
