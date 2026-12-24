'use strict';
// The built dist/extension.js, the file that ships, activates and pastes against the fake editor. CI builds first; without
// a build the test is skipped.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { REPO } = require('../helpers');
const { createFake, loadWithVscode } = require('../vscode/fake-vscode');

const BUNDLE = path.join(REPO, 'dist', 'extension.js');
const skip = !fs.existsSync(BUNDLE) && 'dist/extension.js is missing: run `npm run build`';

test('the bundle activates and its command pastes text', { skip }, async () => {
  const { vscode, registered, executed } = createFake({ clipboard: 'text' });
  loadWithVscode(BUNDLE, vscode).activate({ subscriptions: [] });
  await registered.get('familiarPaste.paste')();
  assert.deepEqual(executed, [['workbench.action.terminal.paste']]);
});
