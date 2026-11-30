import { describe, it, expect } from 'vitest';
import { startRun, applyChoice } from './run.ts';
import { serializeRun, deserializeRun, saveRun, loadRun, clearRun, SAVE_KEY, SAVE_VERSION } from './save.ts';

function memStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => { m.set(k, v); },
    removeItem: (k: string) => { m.delete(k); },
    _map: m,
  };
}

describe('save/load', () => {
  it('round-trips a run state', () => {
    let s = startRun({ seed: 'roundtrip' });
    s = applyChoice(s, s.puzzle.options[0].id);
    const raw = serializeRun(s);
    const loaded = deserializeRun(raw);
    expect(loaded).toEqual(s);
  });

  it('saves and loads via storage', () => {
    const storage = memStorage();
    const s = startRun({ seed: 'storage' });
    saveRun(storage, s);
    const loaded = loadRun(storage);
    expect(loaded).toEqual(s);
  });

  it('returns null for missing or corrupt saves', () => {
    const storage = memStorage();
    expect(loadRun(storage)).toBeNull();
    storage.setItem(SAVE_KEY, 'not json');
    expect(loadRun(storage)).toBeNull();
    storage.setItem(SAVE_KEY, JSON.stringify({ version: 999, state: {} }));
    expect(loadRun(storage)).toBeNull();
  });

  it('rejects wrong schema version', () => {
    const s = startRun({ seed: 'v' });
    const raw = JSON.stringify({ version: SAVE_VERSION + 1, savedAt: '', state: s });
    expect(() => deserializeRun(raw)).toThrow(/version/);
  });

  it('clearRun removes the save', () => {
    const storage = memStorage();
    saveRun(storage, startRun({ seed: 'c' }));
    clearRun(storage);
    expect(loadRun(storage)).toBeNull();
  });
});
