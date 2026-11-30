import './style.css';
import { startRun, applyChoice, getLedger, getNetWorth } from './core/run.ts';
import type { RunState } from './core/run.ts';
import { roomFor } from './core/rooms.ts';
import { saveRun, loadRun, clearRun } from './core/save.ts';

const storage = window.localStorage;
function persist() { if (state) saveRun(storage, state); }

const fmt = (n: number) => `$${n.toFixed(2)}`;

let state: RunState | null = null;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function renderLedger(s: RunState) {
  const l = getLedger(s);
  const nw = getNetWorth(s);
  $('ledger-panel').innerHTML = `
    <h2>Ledger</h2>
    <dl class="ledger-grid">
      <div><dt>Cash</dt><dd class="${l.cash < 0 ? 'neg' : ''}">${fmt(l.cash)}</dd></div>
      <div><dt>Debt</dt><dd>${fmt(l.debt)}</dd></div>
      <div><dt>Interest rate</dt><dd>${(l.interestRate * 100).toFixed(1)}%</dd></div>
      <div><dt>Net worth</dt><dd class="${nw < 0 ? 'neg' : ''}">${fmt(nw)}</dd></div>
      <div><dt>Income</dt><dd>${fmt(l.income)}</dd></div>
      <div><dt>Expenses</dt><dd>${fmt(l.expenses)}</dd></div>
      <div><dt>Interest paid</dt><dd>${fmt(l.interestPaid)}</dd></div>
      <div><dt>Turn</dt><dd>${l.turn} / ${s.config.maxTurns}</dd></div>
      <div><dt>Target</dt><dd>${fmt(s.config.targetNetWorth)}</dd></div>
    </dl>
    <p class="status status-${s.status}" role="status" aria-live="polite">${s.status === 'active' ? 'In progress' : s.status === 'won' ? '🏆 Won!' : '💀 Lost'}</p>
  `;
}

function renderPuzzle(s: RunState) {
  const panel = $('puzzle-panel');
  if (s.status !== 'active') {
    panel.innerHTML = `<h2>Run over</h2><p>${s.status === 'won' ? 'You reached the target net worth.' : 'The run ended.'}</p>`;
    return;
  }
  const p = s.puzzle;
  const room = roomFor(p);
  panel.innerHTML = `
    <p class="room-tag">${room.icon} ${room.name}</p>
    <h2>${p.title}</h2>
    <p class="puzzle-type">${p.type}</p>
    <p class="flavor">${room.flavor}</p>
    <p>${p.description}</p>
    <div class="choices"></div>
  `;
  const choices = panel.querySelector('.choices')!;
  p.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice';
    btn.innerHTML = `<strong><span class="key">${i + 1}</span> ${opt.label}</strong><span>${opt.detail}</span>`;
    btn.addEventListener('click', () => { state = applyChoice(state!, opt.id); persist(); render(); });
    choices.appendChild(btn);
  });
}

function renderHistory(s: RunState) {
  const panel = $('history-panel');
  const rows = s.history.slice(-10).reverse().map((h) =>
    `<li>T${h.turn} · ${h.puzzleId} · ${h.choiceId} → cash ${fmt(h.cashAfter)}, debt ${fmt(h.debtAfter)}</li>`
  ).join('');
  panel.innerHTML = `<h2>History</h2><ul>${rows || '<li>No turns yet.</li>'}</ul>`;
}

function render() {
  if (!state) return;
  renderLedger(state);
  renderPuzzle(state);
  renderHistory(state);
}

function start() {
  const seed = ($('seed') as HTMLInputElement).value.trim() || 'demo';
  state = startRun({ seed });
  $('setup').hidden = true;
  $('game').hidden = false;
  persist();
  render();
}

function continueRun() {
  const loaded = loadRun(storage);
  if (!loaded) return;
  state = loaded;
  $('setup').hidden = true;
  $('game').hidden = false;
  render();
}

function reset() {
  state = null;
  clearRun(storage);
  $('game').hidden = true;
  $('setup').hidden = false;
  refreshContinue();
  ($('seed') as HTMLInputElement).focus();
}

function refreshContinue() {
  const btn = $('continue') as HTMLButtonElement;
  btn.hidden = !loadRun(storage);
}

$('start').addEventListener('click', start);
$('continue').addEventListener('click', continueRun);
$('save').addEventListener('click', () => { persist(); });
$('clear').addEventListener('click', () => { clearRun(storage); refreshContinue(); });
$('reset').addEventListener('click', reset);
($('seed') as HTMLInputElement).addEventListener('keydown', (e) => {
  if ((e as KeyboardEvent).key === 'Enter') start();
});
document.addEventListener('keydown', (e) => {
  if (!state || state.status !== 'active') return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= state.puzzle.options.length) {
    state = applyChoice(state, state.puzzle.options[n - 1].id);
    persist();
    render();
  }
});

refreshContinue();

(window as unknown as { ledgerquest: unknown }).ledgerquest = { startRun, applyChoice, getLedger, getNetWorth };
