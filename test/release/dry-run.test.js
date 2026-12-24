'use strict';
// A manual dispatch of release.yml is a dry run: the jobs that can write or publish run on a pushed tag only.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { REPO } = require('../helpers');

const yaml = fs.readFileSync(path.join(REPO, '.github', 'workflows', 'release.yml'), 'utf8');
/** The text of each job, by id: the two-space keys under `jobs:`. */
const jobs = Object.fromEntries(yaml.split(/^jobs:\n/m)[1].split(/^(?= {2}[\w-]+:$)/m).map((text) => [/^ {2}([\w-]+):/.exec(text)?.[1], text]));

test('every job with a write permission is limited to a pushed v* tag', () => {
  const writers = Object.keys(jobs).filter((name) => /^ {6}[\w-]+: write$/m.test(jobs[name]));
  assert.deepEqual(writers, ['publish', 'release']);
  for (const name of writers) assert.match(jobs[name], /^ {4}if: github\.event_name == 'push' && startsWith\(github\.ref, 'refs\/tags\/v'\)$/m, name);
});
