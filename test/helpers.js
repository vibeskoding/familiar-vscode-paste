'use strict';
// Shared by the tests: the repository root and fresh folders under `<repo>/.cache`, the only place tests may create files.
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..');
const CACHE = path.join(REPO, '.cache');
const created = [];

/** A fresh empty folder under `<repo>/.cache`; remove it with `cleanup`. */
function tempDir(prefix) {
  fs.mkdirSync(CACHE, { recursive: true });
  const dir = fs.mkdtempSync(path.join(CACHE, prefix));
  created.push(dir);
  return dir;
}

/** Removes the folders this test file created (and only those). */
function cleanup() {
  while (created.length) fs.rmSync(created.pop(), { recursive: true, force: true });
}

module.exports = { REPO, tempDir, cleanup };
