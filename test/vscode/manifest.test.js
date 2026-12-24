'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { REPO } = require('../helpers');
const { SEQUENCES } = require('../../src/core/paste-key');
const { PASTE_COMMAND } = require('../../src/core/skip-shell');
const { channelFor, checkChannel } = require('../../tools/release/channel');

const MANIFEST = require('../../package.json');
const { commands, keybindings, configuration } = MANIFEST.contributes;
const read = (name) => fs.readFileSync(path.join(REPO, name), 'utf8');

test('identity: id, display name, engine and UI side', () => {
  assert.equal(`${MANIFEST.publisher}.${MANIFEST.name}`, 'vibeskoding.familiar-paste');
  assert.equal(MANIFEST.displayName, 'Familiar Paste');
  assert.equal(MANIFEST.engines.vscode, '^1.94.0');
  assert.deepEqual(MANIFEST.extensionKind, ['ui']);
  assert.deepEqual(MANIFEST.activationEvents, ['onStartupFinished'], 'the terminal setting must be written before the first key press');
  assert.equal(MANIFEST.capabilities.untrustedWorkspaces.supported, true, 'the paste key works in Restricted Mode');
  assert.equal(MANIFEST.dependencies, undefined, 'no runtime dependencies');
});

test('no third-party product name in the names, ids and settings', () => {
  const names = [MANIFEST.name, MANIFEST.displayName, configuration.title, ...Object.keys(configuration.properties), ...commands.flatMap((c) => [c.command, c.title, c.category])];
  for (const name of names) assert.doesNotMatch(name, /claude|anthropic|vs ?code|visual studio/i);
});

test('the one command is the one the extension registers', () => {
  assert.deepEqual(commands, [{ command: PASTE_COMMAND, title: 'Paste', category: 'Familiar Paste' }]);
});

test('the paste key is Ctrl+V, Cmd+V on macOS, in the terminal only', () => {
  assert.deepEqual(keybindings, [{ command: PASTE_COMMAND, key: 'ctrl+v', mac: 'cmd+v', when: 'terminalFocus' }]);
});

test('settings: names, defaults, and the choices match the sequences paste-key.js knows', () => {
  assert.deepEqual(Object.keys(configuration.properties).sort(), ['familiarPaste.autoConfigure', 'familiarPaste.imagePasteKey']);
  assert.equal(configuration.properties['familiarPaste.autoConfigure'].default, true);
  const key = configuration.properties['familiarPaste.imagePasteKey'];
  assert.equal(key.default, 'auto');
  assert.deepEqual(key.enum, ['auto', ...Object.keys(SEQUENCES)]);
  assert.equal(key.enum.length, key.enumDescriptions.length);
});

test('the icon is a PNG of at least 128 x 128 px', () => {
  const png = fs.readFileSync(path.join(REPO, MANIFEST.icon));
  assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG');
  assert.ok(png.readUInt32BE(16) >= 128 && png.readUInt32BE(20) >= 128);
});

test('the version has one dated CHANGELOG heading that fits its channel, and the lockfile agrees', () => {
  assert.doesNotThrow(() => checkChannel(MANIFEST.version, channelFor(read('CHANGELOG.md'), MANIFEST.version).preRelease));
  const lock = JSON.parse(read('package-lock.json'));
  assert.deepEqual([lock.version, lock.packages[''].version], [MANIFEST.version, MANIFEST.version]);
});

test('.vscodeignore ships only the bundle, the icon and the documents', () => {
  const rules = read('.vscodeignore').split('\n').filter((line) => line && !line.startsWith('#'));
  assert.deepEqual(rules, ['**', '!dist/extension.js', '!media/icon.png', '!package.json', '!README.md', '!CHANGELOG.md', '!LICENSE', '!NOTICE.md']);
});
