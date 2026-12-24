'use strict';
// Syntax check only: every script in bridge/ parses with this machine's `sh`. Nothing runs and nothing is installed.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { REPO } = require('../helpers');

const BRIDGE = path.join(REPO, 'bridge');
const NOT_SCRIPTS = ['config.example'];
const scripts = fs.readdirSync(BRIDGE).filter((name) => !NOT_SCRIPTS.includes(name));
const skip = process.platform === 'win32' && 'the bridge needs Linux, and Windows has no sh';

test('bridge/ scripts are found and start with #!/bin/sh', () => {
  assert.ok(scripts.includes('install.sh') && scripts.includes('xclip'));
  for (const name of scripts) assert.match(fs.readFileSync(path.join(BRIDGE, name), 'utf8'), /^#!\/bin\/sh\n/, name);
});

for (const name of scripts) {
  test(`sh -n bridge/${name}`, { skip }, () => {
    const { status, stderr } = spawnSync('sh', ['-n', path.join(BRIDGE, name)], { encoding: 'utf8', timeout: 10000 });
    assert.equal(status, 0, stderr);
  });
}
