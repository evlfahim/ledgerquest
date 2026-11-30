// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function loadDom() {
  const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
  const body = html.match(/<body>([\s\S]*?)<\/body>/)![1].replace(/<script[\s\S]*?<\/script>/g, '');
  document.body.innerHTML = body;
}

async function freshMain() {
  vi.resetModules();
  return await import('./main.ts');
}

describe('main.ts browser smoke', () => {
  beforeEach(() => {
    window.localStorage.clear();
    loadDom();
  });

  it('renders setup screen and starts a run', async () => {
    await freshMain();
    expect(document.getElementById('setup')!.hidden).toBe(false);
    (document.getElementById('start') as HTMLButtonElement).click();
    expect(document.getElementById('setup')!.hidden).toBe(true);
    expect(document.getElementById('game')!.hidden).toBe(false);
    expect(document.getElementById('ledger-panel')!.textContent).toContain('Cash');
    expect(document.getElementById('puzzle-panel')!.querySelectorAll('.choice').length).toBeGreaterThan(0);
  });

  it('responds to keyboard shortcuts 1..n', async () => {
    await freshMain();
    (document.getElementById('start') as HTMLButtonElement).click();
    const before = document.getElementById('ledger-panel')!.textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
    const after = document.getElementById('ledger-panel')!.textContent;
    expect(after).not.toBe(before);
  });

  it('persists to localStorage and continues a saved run', async () => {
    await freshMain();
    (document.getElementById('start') as HTMLButtonElement).click();
    expect(window.localStorage.getItem('ledgerquest.save')).toBeTruthy();
    // re-import main.ts fresh (as on page load) — continue button should appear
    await freshMain();
    const cont = document.getElementById('continue') as HTMLButtonElement;
    expect(cont.hidden).toBe(false);
    cont.click();
    expect(document.getElementById('game')!.hidden).toBe(false);
    expect(document.getElementById('ledger-panel')!.textContent).toContain('Cash');
  });
});
