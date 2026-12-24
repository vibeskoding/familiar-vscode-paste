'use strict';
// What keeps the server out of the user's machine: the forced command refuses everything but clipboard requests, and the
// key is installed locked to it. Runs in a temporary HOME; the display names point nowhere, so no real clipboard is reached.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { REPO, tempDir, cleanup } = require('../helpers');

const BRIDGE = path.join(REPO, 'bridge');
const KEY = 'ssh-ed25519 AAAATESTKEY clipbridge@server';
const skip = process.platform === 'win32' && 'the bridge needs Linux, and Windows has no sh';
const read = (name) => fs.readFileSync(path.join(BRIDGE, name), 'utf8');

function run(script, args, env = {}) {
  const home = env.HOME || tempDir('test-bridge-');
  return spawnSync('sh', [path.join(BRIDGE, script), ...args], {
    encoding: 'utf8', timeout: 10000, input: '', env: { PATH: '/usr/bin:/bin', HOME: home, CLIPBRIDGE_DISPLAY: ':none', CLIPBRIDGE_WAYLAND_DISPLAY: 'none', ...env },
  });
}

test.after(cleanup);

test('every installed bridge file carries the clipbridge marker', () => {
  for (const name of ['clip-route', 'clipbridge-ssh', 'clipbridge-serve', 'xclip', 'wl-paste', 'wl-copy']) assert.match(read(name).split('\n')[1], /^# clipbridge: /, name);
});

test('clipbridge-serve answers ping and refuses everything that is not a clipboard request', { skip }, () => {
  assert.equal(run('clipbridge-serve', [], { SSH_ORIGINAL_COMMAND: 'ping' }).stdout, 'clipbridge-serve ok\n');
  const refused = [undefined, '', 'id', 'sh -c id', 'ping x', 'targets', 'targets secondary', 'get clipboard', 'get clipboard ../../etc/passwd',
    'get clipboard image/png|id', 'get clipboard $(id)', 'get clipboard image/png extra', 'set', 'set clipboard extra', 'PING'];
  for (const request of refused) {
    const { status, stdout, stderr } = run('clipbridge-serve', [], request === undefined ? {} : { SSH_ORIGINAL_COMMAND: request });
    assert.deepEqual([status, stdout], [1, ''], String(request));
    assert.match(stderr, /^clipbridge-serve: denied: /, String(request));
  }
});

test('install-client.sh locks the key to clipbridge-serve, keeps other keys, and --uninstall removes only its own', { skip }, () => {
  const HOME = tempDir('test-bridge-');
  const file = path.join(HOME, '.ssh', 'authorized_keys');
  fs.mkdirSync(path.dirname(file));
  fs.writeFileSync(file, 'ssh-ed25519 AAAAOTHER me@home\n');
  assert.equal(run('install-client.sh', ['--pubkey', KEY, '--from', '192.0.2.1'], { HOME }).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), `ssh-ed25519 AAAAOTHER me@home\nrestrict,command="${HOME}/.local/bin/clipbridge-serve",from="192.0.2.1" ${KEY}\n`);
  assert.equal(run('install-client.sh', ['--uninstall'], { HOME }).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), 'ssh-ed25519 AAAAOTHER me@home\n');
});

test('install.sh --setup-client writes the same locked entry', () => {
  assert.ok(read('install.sh').includes('line="restrict,command=\\"$chome/.local/bin/clipbridge-serve\\",from=\\"$seen\\" $PUB"'));
});
