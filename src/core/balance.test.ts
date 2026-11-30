import { describe, it, expect } from 'vitest';
import { startRun, runToEnd, firstOptionId } from './run.ts';
import { mulberry32, hashSeed } from './rng.ts';

describe('balance sweep (100 seeds)', () => {
  it('no run stalls and a healthy win rate with first-option strategy', () => {
    let won = 0, lost = 0;
    for (let i = 0; i < 100; i++) {
      const s = runToEnd(startRun({ seed: `balance-${i}` }), (st) => firstOptionId(st));
      expect(s.status).not.toBe('active');
      expect(s.ledger.turn).toBeLessThanOrEqual(s.config.maxTurns);
      if (s.status === 'won') won++; else lost++;
    }
    expect(won).toBeGreaterThan(80);
    expect(lost).toBeLessThan(20);
  });

  it('random strategy: no stalls, win rate in a sane band', () => {
    let won = 0, lost = 0;
    for (let i = 0; i < 100; i++) {
      const seed = `balance-${i}`;
      const rng = mulberry32(hashSeed(seed + '-pick'));
      const s = runToEnd(startRun({ seed }), (st) =>
        st.puzzle.options[Math.floor(rng() * st.puzzle.options.length)].id
      );
      expect(s.status).not.toBe('active');
      if (s.status === 'won') won++; else lost++;
    }
    expect(won).toBeGreaterThan(50);
    expect(won).toBeLessThan(100);
  });
});
