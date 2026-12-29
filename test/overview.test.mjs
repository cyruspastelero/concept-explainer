import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExplainer } from '../scripts/lib/build.mjs';
import { bootPage } from './page-harness.mjs';
import { EXAMPLES } from './chapters-fixtures.mjs';

test('the demo offers one first action and keeps the full outline available', () => {
  const page = bootPage(buildExplainer(EXAMPLES.taskflow));
  const home = page.route('').section;
  assert.equal(home.querySelectorAll('.primary').length, 1);
  const start = home.querySelector('.primary');
  assert.equal(start.getAttribute('href'), '#flows');
  assert.match(start.textContent, /Start/);
  assert.equal(home.querySelector('.ov-preview').querySelectorAll('svg').length, 3);
  const outline = home.querySelector('details');
  assert.equal(outline.hasAttribute('open'), false);
  assert.equal(outline.querySelectorAll('.card').length, 10);
  assert.ok(outline.querySelector('.glance'));
  page.route('flows');
  assert.equal(page.route('overview').section.querySelector('.primary').getAttribute('href'), '#map');
});

test('a one-chapter lesson respects the chosen chapter and offers a replay', () => {
  const data = structuredClone(EXAMPLES.concept);
  data.meta.chapters = ['concepts'];
  const page = bootPage(buildExplainer(data));
  const home = page.route('').section;
  assert.equal(home.querySelector('.primary').getAttribute('href'), '#concepts');
  assert.doesNotMatch(home.textContent, /Repository/);
  assert.equal(home.querySelector('.ov-preview'), null);
  page.route('concepts');
  assert.equal(page.route('').section.querySelector('.primary').textContent, 'Start again');
});

test('the first flow starts immediately and other flows stay behind one switch', () => {
  const page = bootPage(buildExplainer(EXAMPLES.taskflow));
  const { section } = page.route('flows');
  const picker = section.querySelector('.flow-switch');
  assert.ok(picker);
  assert.match(picker.querySelector('summary').textContent, /Create a task/);
  assert.equal(picker.hasAttribute('open'), false);
  picker.open = true;
  picker.querySelectorAll('.flow-pick')[1].click();
  assert.equal(picker.open, false);
  assert.match(picker.querySelector('summary').textContent, /Upgrade to Pro/);
});
