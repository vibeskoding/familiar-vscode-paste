'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { setImmediate: settle } = require('node:timers/promises');
const { createFake, loadWithVscode } = require('./fake-vscode');

const EXTENSION = require.resolve('../../src/vscode/extension');
const PASTE = 'familiarPaste.paste';
const OLD = 'smartTerminalPaste.paste';
const OLD_ID = 'ifundeasy.smart-terminal-paste';
const SKIP_SHELL = 'terminal.integrated.commandsToSkipShell';
const CTRL_V = '\u0016';
const ALT_V = '\u001bv';

/** Activates the extension against a fake editor and waits for its settings check. */
async function activate(options) {
  const fake = createFake(options);
  const context = { subscriptions: [] };
  loadWithVscode(EXTENSION, fake.vscode).activate(context);
  await settle();
  return { ...fake, context, paste: () => fake.registered.get(PASTE)() };
}

/** Runs `fn` with process.platform set to `platform`. */
async function onPlatform(platform, fn) {
  const real = Object.getOwnPropertyDescriptor(process, 'platform');
  Object.defineProperty(process, 'platform', { ...real, value: platform });
  try {
    return await fn();
  } finally {
    Object.defineProperty(process, 'platform', real);
  }
}

const sendsKey = (text) => [['workbench.action.terminal.sendSequence', { text }]];

test('text in the clipboard is pasted by the terminal itself, whitespace and Unicode included', async () => {
  for (const clipboard of ['ls -la', ' ', '\n', 'Ünïcödé 日本語']) {
    const { executed, paste } = await activate({ clipboard });
    await paste();
    assert.deepEqual(executed, [['workbench.action.terminal.paste']], JSON.stringify(clipboard));
  }
});

test('no text in the clipboard sends the image-paste key of the platform', async () => {
  for (const [platform, key] of [['linux', CTRL_V], ['darwin', CTRL_V], ['win32', ALT_V]]) {
    const { executed, paste } = await activate();
    await onPlatform(platform, paste);
    assert.deepEqual(executed, sendsKey(key), platform);
  }
});

test('a remote window sends Ctrl+V from Windows too', async () => {
  const { executed, paste } = await activate({ remoteName: 'ssh-remote' });
  await onPlatform('win32', paste);
  assert.deepEqual(executed, sendsKey(CTRL_V));
});

test('imagePasteKey forces the key', async () => {
  const { executed, paste } = await activate({ settings: { 'familiarPaste.imagePasteKey': 'alt+v' } });
  await onPlatform('linux', paste);
  assert.deepEqual(executed, sendsKey(ALT_V));
});

test('activation adds the command to the user-level list once and keeps the other entries', async () => {
  const { writes } = await activate({ settings: { [SKIP_SHELL]: ['b', 'a'] } });
  assert.deepEqual(writes, [{ key: SKIP_SHELL, value: ['b', 'a', PASTE], target: 1 }]);
});

test('activation writes nothing when the command is already listed', async () => {
  const { writes } = await activate({ settings: { [SKIP_SHELL]: ['a', PASTE] } });
  assert.deepEqual(writes, []);
});

test('the old entry is removed only when the old extension is not installed', async () => {
  const listed = () => ({ [SKIP_SHELL]: [OLD, 'a'] });
  assert.deepEqual((await activate({ settings: listed() })).writes.map((w) => w.value), [['a', PASTE]]);
  assert.deepEqual((await activate({ settings: listed(), installed: [OLD_ID] })).writes.map((w) => w.value), [[OLD, 'a', PASTE]]);
});

test('autoConfigure off writes nothing, and the command still works', async () => {
  const { writes, executed, paste } = await activate({ clipboard: 'x', settings: { 'familiarPaste.autoConfigure': false, [SKIP_SHELL]: [OLD] } });
  assert.deepEqual(writes, []);
  await paste();
  assert.equal(executed.length, 1);
});

test('a failed settings write is logged and does not break activation or the command', async (t) => {
  const logged = t.mock.method(console, 'error', () => {});
  const { executed, paste } = await activate({ clipboard: 'x', updateError: new Error('settings.json is read-only') });
  assert.equal(logged.mock.callCount(), 1);
  assert.match(logged.mock.calls[0].arguments[0], /^familiar-paste: .*commandsToSkipShell/);
  await paste();
  assert.deepEqual(executed, [['workbench.action.terminal.paste']]);
});

test('the command is unregistered with the extension', async () => {
  const { context, registered } = await activate();
  assert.equal(registered.size, 1);
  for (const item of context.subscriptions) item.dispose();
  assert.equal(registered.size, 0);
});
