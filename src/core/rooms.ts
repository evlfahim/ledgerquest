// Rooms: thematic labels for each puzzle type. Pure TypeScript, no DOM.

import type { Puzzle, PuzzleType } from './puzzles.ts';

export interface Room {
  name: string;
  flavor: string;
  icon: string;
}

const ROOMS: Record<PuzzleType, Room> = {
  budget: { name: 'The Tight Squeeze', flavor: 'Every dollar has to earn its keep.', icon: '✂️' },
  invest: { name: 'The Vault', flavor: 'Where idle cash goes to grow — or stagnate.', icon: '🏦' },
  renegotiate: { name: 'The Negotiation Table', flavor: 'Terms are never set in stone.', icon: '🤝' },
  gamble: { name: 'The Casino Floor', flavor: 'Risk is a choice, not a fate.', icon: '🎲' },
};

export function roomFor(puzzle: Puzzle): Room {
  return ROOMS[puzzle.type];
}
