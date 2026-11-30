// Seeded puzzle generator. Pure TypeScript, no DOM.

export type PuzzleType = 'budget' | 'invest' | 'renegotiate' | 'gamble';

export interface PuzzleOption {
  id: string;
  label: string;
  detail: string;
  // Effects applied to the ledger when chosen.
  cashDelta?: number;
  debtDelta?: number;
  interestRateDelta?: number;
}

export interface Puzzle {
  id: string;
  type: PuzzleType;
  title: string;
  description: string;
  options: PuzzleOption[];
}

export function hashSeed(seed: string | number): number {
  const s = String(seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TYPES: PuzzleType[] = ['budget', 'invest', 'renegotiate', 'gamble'];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function generatePuzzle(seed: string | number, turn = 0): Puzzle {
  const rng = mulberry32(hashSeed(seed) ^ (turn * 0x9e3779b1));
  const type = TYPES[Math.floor(rng() * TYPES.length)];
  const id = `${type}-${hashSeed(seed).toString(36)}-${turn}`;

  switch (type) {
    case 'budget': {
      const cut = 10 + Math.floor(rng() * 40);
      const save = round2(cut * (0.5 + rng() * 0.5));
      return {
        id, type,
        title: 'Cut the fat',
        description: `A discretionary expense is ${cut}. Cut it and keep ${save}.`,
        options: [
          { id: 'cut', label: 'Cut it', detail: `Save ${save}`, cashDelta: save },
          { id: 'keep', label: 'Keep it', detail: `Lose ${cut}`, cashDelta: -cut },
          { id: 'trim', label: 'Trim it', detail: `Save ${Math.floor(cut / 2)}`, cashDelta: Math.floor(cut / 2) },
        ],
      };
    }
    case 'invest': {
      const stake = 20 + Math.floor(rng() * 60);
      const returnRate = 0.1 + rng() * 0.3;
      const gain = round2(stake * returnRate);
      return {
        id, type,
        title: 'Where to park it',
        description: `Invest ${stake} at ~${Math.round(returnRate * 100)}% return?`,
        options: [
          { id: 'invest', label: 'Invest', detail: `+${gain}`, cashDelta: gain },
          { id: 'hold', label: 'Hold cash', detail: 'No gain, no risk', cashDelta: 0 },
          { id: 'all-in', label: 'All-in', detail: `+${round2(gain * 1.6)} risk`, cashDelta: round2(gain * 1.6) },
        ],
      };
    }
    case 'renegotiate': {
      const rateCut = round2(0.01 + rng() * 0.04);
      const fee = 5 + Math.floor(rng() * 15);
      return {
        id, type,
        title: 'Renegotiate terms',
        description: `Lender offers a ${Math.round(rateCut * 100)}pt rate cut for a ${fee} fee.`,
        options: [
          { id: 'accept', label: 'Accept', detail: `-${fee} now, lower rate`, cashDelta: -fee, interestRateDelta: -rateCut },
          { id: 'decline', label: 'Decline', detail: 'Keep current terms', cashDelta: 0 },
        ],
      };
    }
    case 'gamble': {
      const stake = 15 + Math.floor(rng() * 45);
      const win = round2(stake * (1.2 + rng() * 1.2));
      const lose = round2(stake * (0.3 + rng() * 0.5));
      return {
        id, type,
        title: 'High-risk bet',
        description: `Bet ${stake}: win ${win} or lose ${lose}.`,
        options: [
          { id: 'bet', label: 'Bet', detail: `Win ${win} / lose ${lose}`, cashDelta: win },
          { id: 'fold', label: 'Fold', detail: 'Keep cash', cashDelta: 0 },
          { id: 'hedge', label: 'Hedge', detail: `Small gain ${round2(win * 0.3)}`, cashDelta: round2(win * 0.3) },
        ],
      };
    }
  }
}

export function applyPuzzleOption(
  ledger: { cash: number; debt: number; interestRate: number },
  option: PuzzleOption,
): { cash: number; debt: number; interestRate: number } {
  let cash = ledger.cash;
  let debt = ledger.debt;
  let interestRate = ledger.interestRate;
  if (option.cashDelta) cash += option.cashDelta;
  if (option.debtDelta) debt += option.debtDelta;
  if (option.interestRateDelta) interestRate = Math.max(0, interestRate + option.interestRateDelta);
  return { cash, debt, interestRate };
}
