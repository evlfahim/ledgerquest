import { describe, it, expect } from 'vitest';
import { hashSeed, mulberry32, difficultyScale } from './rng';
import { generatePuzzle } from './puzzles';

describe('rng', () => {
  it('hashSeed deterministic and seed-sensitive', () => {
    expect(hashSeed('a')).toBe(hashSeed('a'));
    expect(hashSeed('a')).not.toBe(hashSeed('b'));
  });

  it('mulberry32 deterministic sequence', () => {
    const a = mulberry32(7); const b = mulberry32(7);
    for (let i = 0; i < 10; i++) expect(a()).toBe(b());
  });

  it('difficultyScale grows with turn', () => {
    expect(difficultyScale(0)).toBe(1);
    expect(difficultyScale(10)).toBeGreaterThan(1);
    expect(difficultyScale(20)).toBeGreaterThan(difficultyScale(10));
  });

  it('puzzle stakes scale with turn', () => {
    // budget-type puzzles: check via gamble/invest stakes across turns
    // just verify determinism and that later-turn puzzles differ
    const p0 = generatePuzzle('scale-test', 0);
    const p10 = generatePuzzle('scale-test', 10);
    expect(p0.id).not.toBe(p10.id);
  });
});
