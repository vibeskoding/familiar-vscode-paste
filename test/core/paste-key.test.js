'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { imagePasteSequence, SEQUENCES } = require('../../src/core/paste-key');

const CTRL_V = '\u0016';
const ALT_V = '\u001bv';

test('local window: Linux and macOS send Ctrl+V', () => {
  assert.equal(imagePasteSequence({ platform: 'linux' }), CTRL_V);
  assert.equal(imagePasteSequence({ platform: 'darwin' }), CTRL_V);
});

test('local window: Windows sends Alt+V', () => {
  assert.equal(imagePasteSequence({ platform: 'win32' }), ALT_V);
});

test('remote window sends Ctrl+V whatever the UI OS', () => {
  for (const platform of ['win32', 'darwin', 'linux']) {
    for (const remoteName of ['ssh-remote', 'wsl', 'dev-container']) {
      assert.equal(imagePasteSequence({ platform, remoteName }), CTRL_V, `${platform} + ${remoteName}`);
    }
  }
});

test('empty or missing remoteName counts as a local window', () => {
  assert.equal(imagePasteSequence({ platform: 'win32', remoteName: '' }), ALT_V);
  assert.equal(imagePasteSequence({ platform: 'win32', remoteName: undefined }), ALT_V);
  assert.equal(imagePasteSequence({ platform: 'linux', remoteName: '' }), CTRL_V);
});

test('override wins over the automatic choice', () => {
  assert.equal(imagePasteSequence({ platform: 'win32', override: 'ctrl+v' }), CTRL_V);
  assert.equal(imagePasteSequence({ platform: 'linux', override: 'alt+v' }), ALT_V);
  assert.equal(imagePasteSequence({ platform: 'darwin', remoteName: 'ssh-remote', override: 'alt+v' }), ALT_V);
});

test('auto, unknown or prototype-named override falls back to the automatic choice', () => {
  for (const override of ['auto', 'cmd+v', '', undefined, null, 'toString', '__proto__']) {
    assert.equal(imagePasteSequence({ platform: 'win32', override }), ALT_V, String(override));
    assert.equal(imagePasteSequence({ platform: 'linux', override }), CTRL_V, String(override));
  }
});

test('no arguments at all behaves like a local non-Windows window', () => {
  assert.equal(imagePasteSequence(), CTRL_V);
});
