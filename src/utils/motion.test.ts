import test from 'node:test';
import assert from 'node:assert/strict';
import { getStaggerDelay, getTabDirection } from './motion';

test('getTabDirection returns forward, backward, or 0 for tabs', () => {
  assert.equal(getTabDirection('quest', 'timer'), 1);
  assert.equal(getTabDirection('quest', 'bucket'), 1);
  assert.equal(getTabDirection('bucket', 'quest'), -1);
  assert.equal(getTabDirection('scrapbook', 'timer'), -1);
  assert.equal(getTabDirection('timer', 'timer'), 0);
});

test('getStaggerDelay steps by 30ms and caps cleanly', () => {
  assert.equal(getStaggerDelay(0), 0);
  assert.equal(getStaggerDelay(1), 0.03);
  assert.equal(getStaggerDelay(4), 0.12);
  assert.equal(getStaggerDelay(50), 0.36);
});
