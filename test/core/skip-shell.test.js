'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { nextSkipShell, PASTE_COMMAND, OLD_PASTE_COMMAND } = require('../../src/core/skip-shell');

const NEW = 'familiarPaste.paste';
const OLD = 'smartTerminalPaste.paste';
const gone = { oldExtensionInstalled: false };
const installed = { oldExtensionInstalled: true };

test('the command names are the ones in the manifest and in the old settings', () => {
  assert.equal(PASTE_COMMAND, NEW);
  assert.equal(OLD_PASTE_COMMAND, OLD);
});

test('an unset, empty or malformed value becomes a list with the command only', () => {
  for (const current of [undefined, null, [], 'workbench.action.quickOpen', {}, 7]) {
    assert.deepEqual(nextSkipShell(current, gone), [NEW], JSON.stringify(current));
    assert.deepEqual(nextSkipShell(current, installed), [NEW], JSON.stringify(current));
  }
});

test('the command is appended after the user entries, in their order', () => {
  assert.deepEqual(nextSkipShell(['b', '-a', 'c'], gone), ['b', '-a', 'c', NEW]);
});

test('nothing to write when the command is already there', () => {
  assert.equal(nextSkipShell([NEW], gone), null);
  assert.equal(nextSkipShell(['b', NEW, 'a'], gone), null);
  assert.equal(nextSkipShell(['b', NEW, 'a'], installed), null);
});

test('the entry of the old extension goes when that extension is not installed', () => {
  assert.deepEqual(nextSkipShell([OLD], gone), [NEW]);
  assert.deepEqual(nextSkipShell(['a', OLD, 'b'], gone), ['a', 'b', NEW]);
  assert.deepEqual(nextSkipShell([NEW, 'a', OLD, 'b'], gone), [NEW, 'a', 'b'], 'the new entry keeps its place');
});

test('the entry of the old extension stays while that extension is installed', () => {
  assert.deepEqual(nextSkipShell(['a', OLD, 'b'], installed), ['a', OLD, 'b', NEW]);
  assert.equal(nextSkipShell([OLD, NEW], installed), null);
});

test('duplicates: every old entry goes, repeated user entries stay', () => {
  assert.deepEqual(nextSkipShell([OLD, 'a', OLD, 'a'], gone), ['a', 'a', NEW]);
  assert.equal(nextSkipShell([NEW, 'a', NEW, 'a'], gone), null);
});

test('look-alike entries are not the command and not the old entry', () => {
  const lookAlikes = [`-${OLD}`, `-${NEW}`, `${OLD}2`, OLD.toLowerCase(), ` ${OLD}`];
  assert.deepEqual(nextSkipShell(lookAlikes, gone), [...lookAlikes, NEW]);
});

test('the input is never mutated', () => {
  for (const list of [['a', OLD, 'b'], [], [NEW], [OLD, NEW]]) {
    const frozen = Object.freeze([...list]);
    nextSkipShell(frozen, gone);
    nextSkipShell(frozen, installed);
    assert.deepEqual(frozen, list);
  }
});

test('a second run after a write has nothing left to do', () => {
  for (const list of [[], ['a', OLD, 'b'], [OLD, NEW, OLD]]) {
    for (const options of [gone, installed]) assert.equal(nextSkipShell(nextSkipShell(list, options) ?? list, options), null);
  }
});
