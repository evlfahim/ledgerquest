import { describe, it, expect } from 'vitest';
import { roomFor } from './rooms';
import { generatePuzzle } from './puzzles';

describe('rooms', () => {
  it('maps every puzzle type to a room', () => {
    for (let t = 0; t < 20; t++) {
      const p = generatePuzzle('rooms-test', t);
      const r = roomFor(p);
      expect(r.name.length).toBeGreaterThan(0);
      expect(r.flavor.length).toBeGreaterThan(0);
    }
  });
});
