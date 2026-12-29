import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { buildExplainer, buildLibrary } from '../scripts/lib/build.mjs';
import { bootPage } from './page-harness.mjs';
import { EXAMPLES } from './chapters-fixtures.mjs';
import { loadChapters } from './chapters-fake-dom.mjs';

function moduleContext(file) {
  const { ctx } = loadChapters();
  vm.runInContext(readFileSync(new URL(`../template/js/${file}.js`, import.meta.url), 'utf8'), ctx);
  return ctx;
}

test('the top bar names the app once and identifies the current chapter', () => {
  const page = bootPage(buildExplainer(EXAMPLES.taskflow));
  const top = page.document.querySelector('.top');
  assert.equal(top.querySelector('.brand').textContent, 'Concept Explainer');
  page.route('map');
  assert.equal(top.querySelector('.brand').textContent, 'Architecture');
});

test('the map keeps technical details and recency in the selected panel', () => {
  const page = bootPage(buildExplainer(EXAMPLES.taskflow));
  const { section } = page.route('map/api');
  const node = section.querySelectorAll('.node').find((el) => el.dataset.node === 'api');
  assert.equal(node.textContent, 'Tasks API');
  const panel = section.querySelector('.map-detail');
  assert.match(panel.textContent, /Route handlers/);
  assert.match(panel.textContent, /Changed recently/);
});

test('the data model explains keys and describes the selected table in either direction', () => {
  const page = bootPage(buildExplainer(EXAMPLES.taskflow));
  const { section } = page.route('data/User');
  assert.match(section.querySelector('.er-detail').textContent, /User belongs to Team/);
  assert.match(section.textContent, /Primary key/);
  assert.match(section.textContent, /Foreign key/);
  assert.equal(section.querySelectorAll('.entity-frame').length, 3);
});

test('pick all shown respects the search even when no facet is selected', () => {
  const explainers = ['a', 'b'].map((slug) => ({ slug, title: slug }));
  const index = explainers.map(({ slug }) => ({ slug, type: 'explainer', title: slug === 'a' ? 'Payment' : 'House', href: slug }));
  const page = bootPage(buildLibrary({ explainers }, index));
  const { section } = page.route('search/payment');
  const bar = section.querySelector('.pick-bar');
  assert.match(bar.textContent, /Pick all 1 shown/);
  bar.querySelector('button').click();
  assert.match(bar.textContent, /1 explainer picked/);
});

test('changes to quiz answers invalidate saved progress', () => {
  const ctx = moduleContext('lessons');
  const { quiz, meta } = EXAMPLES.concept;
  assert.notEqual(ctx.quizStoreKey(meta, quiz), ctx.quizStoreKey(meta, [{ ...quiz[0], answer: 2 }, ...quiz.slice(1)]));
  assert.equal(ctx.quizStoreKey(meta, quiz), ctx.quizStoreKey(meta, structuredClone(quiz)));
});

test('code references do not send readers to chapters omitted from the lesson', () => {
  const data = structuredClone(EXAMPLES.concept);
  data.meta.chapters = ['code', 'quiz'];
  const page = bootPage(buildExplainer(data));
  assert.equal(page.route('code/middleware/1').section.querySelectorAll('.ch-code-refs').length, 0);
});

test('offline downloads contain only edits and full downloads preserve server settings', () => {
  const ctx = moduleContext('settings-defaults');
  const saved = { language: 'en', instructions: '' };
  const current = { ...saved, language: 'fr' };
  const full = { ...saved, pwa: false, servePort: 43123 };
  assert.deepEqual({ ...ctx.configDownload(null, saved, current) }, { language: 'fr' });
  assert.deepEqual({ ...ctx.configDownload(full, saved, current) }, { ...full, language: 'fr' });
});
