import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, formatText, formatJson } from '../src/core.js';

const EXAMPLE = "-MODE=debug\n+MODE=release\n+API_KEY=sk-proj-abcdefghijklmnopqrstuvwx\n-OLD_FLAG=1\n";
test('analyzes the bundled example', () => {
  const r = analyze(EXAMPLE);
  assert.ok(r && typeof r.summary === 'string');
  assert.ok(Array.isArray(r.items));
  const check = function(r, assert) {
      assert.equal(r.metrics.changed, 1);
      assert.ok(r.items.some(x => x.id === "KEY_REMOVED"));
      assert.ok(!r.items.some(x => /abcdefghijklmnop/.test(x.message)));
    };
  check(r, assert);
});
test('formats text and JSON reports', () => {
  const r = analyze(EXAMPLE);
  assert.match(formatText(r), /Config Diff/);
  assert.equal(JSON.parse(formatJson(r)).items.length, r.items.length);
});
test('handles empty input without throwing', () => {
  const r = analyze('');
  assert.ok(Array.isArray(r.items));
});
