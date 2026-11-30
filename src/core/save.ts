// Save/load with schema versioning. Pure TypeScript, no DOM (storage injected).

import type { RunState } from './run.ts';

export const SAVE_VERSION = 1;
export const SAVE_KEY = 'ledgerquest.save';

export interface SaveEnvelope {
  version: number;
  savedAt: string;
  state: RunState;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function serializeRun(state: RunState): string {
  const envelope: SaveEnvelope = {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(envelope);
}

export function deserializeRun(raw: string): RunState {
  const parsed = JSON.parse(raw) as SaveEnvelope;
  if (!parsed || typeof parsed !== 'object') throw new Error('invalid save: not an object');
  if (parsed.version !== SAVE_VERSION) throw new Error(`unsupported save version: ${parsed.version}`);
  if (!parsed.state || typeof parsed.state !== 'object') throw new Error('invalid save: missing state');
  const s = parsed.state;
  if (!s.ledger || !s.config || !s.puzzle) throw new Error('invalid save: missing fields');
  return s;
}

export function saveRun(storage: StorageLike, state: RunState, key: string = SAVE_KEY): void {
  storage.setItem(key, serializeRun(state));
}

export function loadRun(storage: StorageLike, key: string = SAVE_KEY): RunState | null {
  const raw = storage.getItem(key);
  if (!raw) return null;
  try {
    return deserializeRun(raw);
  } catch {
    return null;
  }
}

export function clearRun(storage: StorageLike, key: string = SAVE_KEY): void {
  storage.removeItem(key);
}
