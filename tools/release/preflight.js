'use strict';
// Release preflight: the checks that only the Marketplace or a reader would otherwise catch after a tag. CI runs it on
// every push (`npm run preflight`); the release workflow runs it with FAMILIAR_PASTE_PREFLIGHT_RELEASE=1 before it
// publishes, which also requires a valid CHANGELOG entry for this version and that the version is not on the Marketplace
// or Open VSX yet. It exits 1 and lists every problem.
// Network: the Marketplace query API, Open VSX, and each README image or badge (15 s timeout each).
// Time O(images) requests, space O(README).
const fs = require('fs');
const path = require('path');
const { channelFor, checkChannel } = require('./channel');

const TIMEOUT_MS = 15000;
// https://code.visualstudio.com/api/references/extension-manifest#approved-badges (read 2026-12-21).
const APPROVED_BADGE_HOSTS = ['api.travis-ci.com', 'app.fossa.io', 'badge.buildkite.com', 'badge.fury.io', 'badgen.net', 'badges.frapsoft.com',
  'badges.gitter.im', 'cdn.travis-ci.com', 'ci.appveyor.com', 'circleci.com', 'cla.opensource.microsoft.com', 'codacy.com', 'codeclimate.com',
  'codecov.io', 'coveralls.io', 'david-dm.org', 'deepscan.io', 'dev.azure.com', 'docs.rs', 'flat.badgen.net', 'github.com', 'gitlab.com',
  'godoc.org', 'goreportcard.com', 'img.shields.io', 'isitmaintained.com', 'marketplace.visualstudio.com', 'nodesecurity.io',
  'opencollective.com', 'snyk.io', 'travis-ci.com', 'visualstudio.com', 'vsmarketplacebadges.dev'];
// Words a badge service draws when it no longer serves or cannot find what was asked.
const BROKEN_BADGE = /retired|deprecated|not found|invalid|inaccessible|no longer/i;
const THIRD_PARTY_NAME = /\b(VS ?Code|Visual Studio|Claude|Anthropic)\b/i;
const DISCLAIMER = 'Familiar Paste is an independent, unofficial extension. It is not affiliated with, endorsed by, or sponsored by Anthropic. Claude and Claude Code are trademarks of Anthropic PBC.';

async function httpGet(url, options = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
  return { status: res.status, type: res.headers.get('content-type') || '', body: await res.text() };
}

/** Collects problems and warnings. `unreachable` is a network failure: fatal in release mode, where nothing may ship unchecked. */
function createReport(release) {
  const problems = [];
  const warnings = [];
  const fail = (msg) => problems.push(msg);
  const warn = (msg) => warnings.push(msg);
  return { problems, warnings, fail, warn, unreachable: release ? fail : warn };
}

/** The extension as the Marketplace lists it now, `{ displayName, versions }`, or null before its first publish. */
async function marketplace(id, get) {
  const res = await get('https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json;api-version=7.2-preview.1' },
    body: JSON.stringify({ filters: [{ criteria: [{ filterType: 7, value: id }] }], flags: 1 }),
  });
  if (res.status !== 200) throw new Error(`the Marketplace answers ${res.status}`);
  const [ext] = JSON.parse(res.body).results[0].extensions;
  return ext ? { displayName: ext.displayName, versions: ext.versions.map((v) => v.version) } : null;
}

/** True when Open VSX lists `item`: "publisher/name" for the extension, "publisher/name/version" for one version. */
async function onOpenVsx(item, get) {
  const { status } = await get(`https://open-vsx.org/api/${item}`);
  if (status !== 200 && status !== 404) throw new Error(`Open VSX answers ${status}`);
  return status === 200;
}

/** A display name that differs from the published one is a release decision: the Marketplace may refuse it, and only at publish. */
function checkDisplayName(displayName, published, allowed, report) {
  if (THIRD_PARTY_NAME.test(displayName)) report.fail(`displayName "${displayName}" holds a third-party product name`);
  if (!published || displayName === published.displayName || displayName === allowed) return;
  report.fail(`displayName "${displayName}" differs from the published "${published.displayName}"; the Marketplace may refuse it at publish. Keep the published name, or set FAMILIAR_PASTE_ALLOW_DISPLAY_NAME to the new name after checking it`);
}

/** Every image source of the README text, Markdown and <img>. */
const readmeImages = (readme) => [...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g), ...readme.matchAll(/<img[^>]+src=["']([^"']+)["']/g)].map((m) => m[1]);

function checkLocalImage(src, root, report) {
  if (!fs.existsSync(path.join(root, src))) report.fail(`README image ${src} does not exist`);
  if (/\.svg$/i.test(src)) report.fail(`README image ${src} is an SVG file; the Marketplace refuses SVG images that are not badges`);
}

/** A remote image: an approved host, and it must draw. An image whose URL holds one of `pending` (see preflight) only warns. */
async function checkRemoteImage(src, { pending, get, report }) {
  const host = new URL(src).hostname;
  if (!APPROVED_BADGE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) report.fail(`README image host ${host} is not an approved badge provider (${src})`);
  let res;
  try {
    res = await get(src);
  } catch (e) {
    report.unreachable(`README image ${src} cannot be fetched: ${e.message}`);
    return;
  }
  if (res.status >= 500) {
    report.unreachable(`README image ${src} answers ${res.status}`);
    return;
  }
  const drawn = /svg/.test(res.type) ? BROKEN_BADGE.exec(res.body.replace(/<[^>]+>/g, ' ')) : null;
  const ok = res.status === 200 && /^image\//.test(res.type);
  if (ok && !drawn) return;
  const tell = pending.some((name) => src.includes(name)) ? report.warn : report.fail;
  tell(ok ? `README badge ${src} draws "${drawn[0]}"` : `README image ${src} answers ${res.status} ${res.type}`);
}

/** The README the Marketplace shows: disclaimer, data disclosure and images. */
async function checkReadme(readme, { root, ...context }) {
  const { report } = context;
  if (!readme.includes(DISCLAIMER)) report.fail('README.md lacks the trademark disclaimer');
  if (!/What it reads|What it sends/.test(readme)) report.fail('README.md lacks the data disclosures the Marketplace agreement asks for');
  for (const src of readmeImages(readme)) {
    if (/^https?:\/\//.test(src)) await checkRemoteImage(src, context);
    else checkLocalImage(src, root, report);
  }
}

/** All checks for the checkout at `root`: `{ id, version, problems, warnings }`. `get(url, options)` is injectable. */
async function preflight({ root, release, allowedDisplayName, get = httpGet }) {
  const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');
  const manifest = JSON.parse(read('package.json'));
  const id = `${manifest.publisher}.${manifest.name}`;
  const report = createReport(release);
  const slug = `${manifest.publisher}/${manifest.name}`;
  // Names in the badge URLs that may have nothing to draw yet; each registry has its own first publish and its own spelling.
  const pending = [];
  let published;
  try {
    published = await marketplace(id, get);
    if (!published) pending.push(id);
    if (!await onOpenVsx(slug, get)) pending.push(slug);
    if (release && published?.versions.includes(manifest.version)) report.fail(`version ${manifest.version} is already on the Marketplace`);
    if (release && await onOpenVsx(`${slug}/${manifest.version}`, get)) report.fail(`version ${manifest.version} is already on Open VSX`);
  } catch (e) {
    report.unreachable(`the Marketplace or Open VSX could not be asked: ${e.message}`);
  }
  checkDisplayName(manifest.displayName, published, allowedDisplayName, report);
  if (release) {
    try {
      checkChannel(manifest.version, channelFor(read('CHANGELOG.md'), manifest.version).preRelease);
    } catch (e) {
      report.fail(e.message);
    }
  }
  await checkReadme(read('README.md'), { root, pending, get, report });
  return { id, version: manifest.version, problems: report.problems, warnings: report.warnings };
}

async function main(env) {
  const release = env.FAMILIAR_PASTE_PREFLIGHT_RELEASE === '1';
  const { id, version, problems, warnings } = await preflight({
    root: path.resolve(__dirname, '..', '..'), release, allowedDisplayName: env.FAMILIAR_PASTE_ALLOW_DISPLAY_NAME,
  });
  const title = `Release preflight${release ? ' (release)' : ''} for ${id} ${version}`;
  for (const w of warnings) console.log(`::warning::Release preflight: ${w}`);
  if (problems.length === 0) {
    console.log(`${title}: OK`);
    return;
  }
  console.error(`${title}: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`- ${p}`);
  process.exitCode = 1;
}

module.exports = { preflight, readmeImages, DISCLAIMER };

if (require.main === module) {
  main(process.env).catch((e) => {
    console.error(`Release preflight could not run: ${e.message}`);
    process.exit(1);
  });
}
