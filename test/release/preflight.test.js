'use strict';
// The release preflight against a fake network and a checkout under .cache.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { preflight, readmeImages, DISCLAIMER } = require('../../tools/release/preflight');
const { tempDir, cleanup } = require('../helpers');

const MARKETPLACE = 'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery';
const BADGE = 'https://img.shields.io/badge/x-y-green';
const OWN_BADGES = ['https://vsmarketplacebadges.dev/version-short/vibeskoding.familiar-paste.svg', 'https://img.shields.io/open-vsx/v/vibeskoding/familiar-paste'];
const README = `# Familiar Paste\n\n## What it reads\n\n${DISCLAIMER}\n`;
const svg = (text) => ({ status: 200, type: 'image/svg+xml', body: `<svg><text>${text}</text></svg>` });
const listed = (...extensions) => ({ status: 200, type: 'application/json', body: JSON.stringify({ results: [{ extensions }] }) });
const PUBLISHED = listed({ displayName: 'Familiar Paste', versions: [{ version: '0.0.9' }] });

test.after(cleanup);

/** Runs the preflight on a small checkout; `answers` maps URL prefixes to responses or errors. */
async function check({ readme = README, version = '0.1.0', displayName = 'Familiar Paste', changelog = '## [0.1.0] - 2026-12-25\n', answers = {}, ...options } = {}) {
  const root = tempDir('test-release-preflight-');
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ publisher: 'vibeskoding', name: 'familiar-paste', displayName, version }));
  fs.writeFileSync(path.join(root, 'README.md'), readme);
  fs.writeFileSync(path.join(root, 'CHANGELOG.md'), changelog);
  fs.writeFileSync(path.join(root, 'shot.png'), '');
  const table = { [MARKETPLACE]: PUBLISHED, 'https://open-vsx.org/': { status: 404, type: '', body: '' }, [BADGE]: svg('ok'), ...answers };
  const get = async (url) => {
    const key = Object.keys(table).find((prefix) => url.startsWith(prefix));
    assert.ok(key, `unexpected request ${url}`);
    if (table[key] instanceof Error) throw table[key];
    return table[key];
  };
  return preflight({ root, release: false, get, ...options });
}

/** Exactly one problem, which matches `pattern`. */
function oneProblem(result, pattern) {
  assert.equal(result.problems.length, 1, result.problems.join('\n'));
  assert.match(result.problems[0], pattern);
}

test('a good checkout passes in both modes, before and after the first publish', async () => {
  for (const release of [false, true]) {
    for (const answer of [PUBLISHED, listed()]) {
      const result = await check({ release, answers: { [MARKETPLACE]: answer }, readme: `${README}![b](${BADGE}) <img src="shot.png">` });
      assert.deepEqual([result.problems, result.warnings], [[], []]);
    }
  }
});

test('release mode refuses a version that is already published', async () => {
  const same = listed({ displayName: 'Familiar Paste', versions: [{ version: '0.1.0' }] });
  oneProblem(await check({ release: true, answers: { [MARKETPLACE]: same } }), /already on the Marketplace/);
  oneProblem(await check({ release: true, answers: { 'https://open-vsx.org/': { status: 200, type: '', body: '{}' } } }), /already on Open VSX/);
  assert.deepEqual((await check({ answers: { [MARKETPLACE]: same } })).problems, [], 'a CI run between releases');
});

test('release mode needs the CHANGELOG entry and its channel', async () => {
  oneProblem(await check({ release: true, changelog: '# Changelog\n' }), /no dated/);
  oneProblem(await check({ release: true, version: '0.7.0', changelog: '## [0.7.0] - 2026-12-25\n' }), /pre-release range/);
});

test('a registry that cannot be asked is a warning in CI and a problem in a release', async () => {
  for (const answer of [new TypeError('fetch failed'), { status: 503, type: 'text/html', body: '' }, { status: 200, type: '', body: '{}' }]) {
    const answers = { [MARKETPLACE]: answer };
    const ci = await check({ answers });
    assert.deepEqual([ci.problems.length, ci.warnings.length], [0, 1]);
    oneProblem(await check({ release: true, answers }), /could not be asked/);
  }
  oneProblem(await check({ release: true, answers: { 'https://open-vsx.org/': { status: 500, type: '', body: '' } } }), /Open VSX answers 500/);
});

test('the display name: a change needs the override, a third-party name is refused', async () => {
  oneProblem(await check({ displayName: 'Paste Familiar' }), /differs from the published/);
  assert.deepEqual((await check({ displayName: 'Paste Familiar', allowedDisplayName: 'Paste Familiar' })).problems, []);
  oneProblem(await check({ displayName: 'Paste for Claude', answers: { [MARKETPLACE]: listed() } }), /third-party/);
});

test('the README needs the disclaimer and the data disclosure', async () => {
  oneProblem(await check({ readme: '## What it reads' }), /disclaimer/);
  oneProblem(await check({ readme: DISCLAIMER }), /data disclosures/);
});

test('README images: missing files, SVG files, other hosts and broken badges are refused', async () => {
  const cases = [
    ['![a](nope.png)', /does not exist/],
    [`![a](${BADGE})`, /answers 404/, { [BADGE]: { status: 404, type: 'text/html', body: '' } }],
    [`![a](${BADGE})`, /draws "retired"/, { [BADGE]: svg('retired badge') }],
    ['![a](https://example.invalid/a.png)', /not an approved badge provider/, { 'https://example.invalid/': { status: 200, type: 'image/png', body: '' } }],
    ['![a](https://notgithub.com/a.png)', /not an approved badge provider/, { 'https://notgithub.com/': { status: 200, type: 'image/png', body: '' } }],
  ];
  for (const [image, pattern, answers] of cases) oneProblem(await check({ readme: README + image, answers }), pattern);
  assert.equal((await check({ readme: `${README}![a](nope.svg)` })).problems.length, 2);
});

test("before the first publish the extension's own badge may not draw yet; afterwards it must", async () => {
  for (const badge of OWN_BADGES) {
    const readme = `${README}![v](${badge})`;
    const broken = { [badge]: svg('extension not found') };
    const onBoth = { [MARKETPLACE]: PUBLISHED, 'https://open-vsx.org/': { status: 200, type: '', body: '{}' } };
    const before = await check({ release: true, readme, answers: { ...broken, [MARKETPLACE]: listed() } });
    assert.deepEqual([before.problems.length, before.warnings.length], [0, 1], badge);
    oneProblem(await check({ readme, answers: { ...broken, ...onBoth } }), /draws "not found"/);
  }
  const readme = `${README}![v](${OWN_BADGES[1]})`;
  const onlyMarketplace = await check({ readme, answers: { [OWN_BADGES[1]]: svg('not found') } });
  assert.deepEqual([onlyMarketplace.problems.length, onlyMarketplace.warnings.length], [0, 1], 'Open VSX still has its first publish ahead');
  const other = await check({ readme: `${README}![b](${BADGE})`, answers: { [BADGE]: svg('not found'), [MARKETPLACE]: listed() } });
  oneProblem(other, /draws "not found"/);
});

test('a badge service that is down is a warning in CI and a problem in a release', async () => {
  const readme = `${README}![b](${BADGE})`;
  for (const answer of [new TypeError('fetch failed'), { status: 502, type: '', body: '' }]) {
    assert.equal((await check({ readme, answers: { [BADGE]: answer } })).warnings.length, 1);
    assert.equal((await check({ release: true, readme, answers: { [BADGE]: answer } })).problems.length, 1);
  }
});

test('readmeImages finds Markdown and HTML images, not links', () => {
  assert.deepEqual(readmeImages('[![a](one.png)](https://x.invalid) [link](two.png) <img width="1" src="three.png">'), ['one.png', 'three.png']);
  assert.deepEqual(readmeImages(''), []);
});
