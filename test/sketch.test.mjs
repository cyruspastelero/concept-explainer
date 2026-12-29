import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadChapters } from './chapters-fake-dom.mjs';

function loadDiagrams() {
  const { ctx } = loadChapters();
  for (const file of ['sketch-icons', 'map', 'flow']) {
    vm.runInContext(readFileSync(new URL(`../template/js/${file}.js`, import.meta.url), 'utf8'), ctx);
  }
  return ctx;
}

test('a long vertical link goes around the intervening map card', () => {
  const { connectorPath } = loadDiagrams();
  const start = { left: 4, right: 304, top: 10, bottom: 60, cx: 154, cy: 35 };
  const end = { ...start, top: 210, bottom: 260, cy: 235 };
  assert.match(connectorPath(start, end), /^M304,35/);
});

test('narrow flow heads keep both words of a short actor name', () => {
  const { sequenceDiagram } = loadDiagrams();
  const nodes = new Map([['api', { kind: 'api', label: 'Payments API' }]]);
  const { heads } = sequenceDiagram({ steps: [{ from: 'api', to: 'app', label: 'Reply' }] }, nodes, 0, () => {}, 300);
  const label = heads.querySelector('.seq-head-label');
  assert.equal(label.querySelectorAll('tspan').map((part) => part.textContent).join(' '), 'Payments API');
});

test('a diagonal map connection stays in the gap between columns', () => {
  const { connectorPath } = loadDiagrams();
  const worker = { left: 4, right: 154, top: 300, bottom: 408, cx: 79, cy: 354 };
  const email = { left: 206, right: 356, top: 20, bottom: 128, cx: 281, cy: 74 };
  assert.match(connectorPath(worker, email), /^M154,354 .*202,74$/);
});
