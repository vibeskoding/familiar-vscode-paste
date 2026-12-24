# Contributing to Familiar Paste

Bug reports, platform test results and pull requests are welcome. Please read the [Code of Conduct](CODE_OF_CONDUCT.md) first. For a question, see [SUPPORT.md](SUPPORT.md). For a security problem, see [SECURITY.md](SECURITY.md); do not open a public issue.

## Set up

You need Node 22 or newer and Visual Studio Code 1.94 or newer.

```sh
git clone https://github.com/vibeskoding/familiar-vscode-paste.git
cd familiar-vscode-paste
npm install
npm run build
npm test
```

`npm run build` bundles the source into `dist/extension.js` with esbuild. `npm test` runs the tests with the Node test runner; the test of the built bundle is skipped when there is no build.

## Debug

Open the folder in VS Code and press **F5** to start an Extension Development Host with Familiar Paste loaded.

## Package

```sh
npm run package
```

This builds and writes `familiar-paste-<version>.vsix`, which you can install with `code --install-extension <file>.vsix`.

## Layout

| Path | Contents |
|---|---|
| `src/core/` | Logic without `vscode` imports, so it is testable without VS Code |
| `src/vscode/` | The extension code that uses the VS Code API |
| `test/` | Tests, run with the Node test runner |
| `bridge/` | The clipboard bridge for SSH (shell scripts) |
| `tools/release/` | Release checks used by the workflows |
| `media/` | Icon |
| `docs/` | User documentation |

## Change guidelines

- Change behaviour, tests and docs in the same pull request.
- Add or update tests for what you change, including empty input and boundaries.
- Keep a setting, command or id in sync across `package.json`, the code, the README and the docs.
- Add a line under `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md).

## Commit style

Short imperative subject, 72 characters or fewer, then a body that explains why. One logical change per commit.

## Trademarks

Familiar Paste is independent and unofficial. Claude and Claude Code are trademarks of Anthropic PBC.

- Never use "Claude", "Claude Code" or "Anthropic" as part of the product name, the icon or any new identifier.
- Plain factual references ("works with Claude Code") are fine.
- Do not imply endorsement. Keep the disclaimer in the README and docs.
- Do not copy Anthropic logos, artwork or product text.

## Releasing

Maintainers only. GitHub Actions publishes from a `v*` tag (`.github/workflows/release.yml`) with trusted publishing: each registry verifies the workflow run's identity (OIDC).

### One-time setup

1. Visual Studio Marketplace: on [the publisher management page](https://marketplace.visualstudio.com/manage), choose the publisher `vibeskoding`, select **Trusted Publishing** and create a policy: repository owner `vibeskoding`, repository `familiar-vscode-paste`, workflow `release.yml`, environment `marketplace`.
2. Open VSX: the first version needs an access token, stored as the secret `OVSX_PAT` before the first tag is pushed. After it is live, add a trusted publisher for the same repository, workflow and environment at [Trusted Publishers](https://open-vsx.org/user-settings/trusted-publishers), then delete the secret.
3. GitHub: make the repository public (the README badges are checked in CI), create the environment `marketplace` and turn on private vulnerability reporting, which [SECURITY.md](SECURITY.md) relies on.

### Each release

1. In one commit, bump `version` in `package.json` and `package-lock.json` and add the dated section to `CHANGELOG.md` with its link reference. `## [X.Y.Z] - YYYY-MM-DD` is a regular release; a version from `0.7.0` up to `1.0.0` marked `## [0.9.N] - YYYY-MM-DD - pre-release: <stage label>` is a pre-release.
2. Run `FAMILIAR_PASTE_PREFLIGHT_RELEASE=1 npm run preflight` (it needs network access). It also checks the CHANGELOG heading and that the version is not published yet.
3. Merge to `main` and wait for the CI run on the merged commit (Ubuntu, macOS and Windows, Node 22) to be green.
4. Tag and push: `git tag vX.Y.Z && git push origin vX.Y.Z`.
5. The workflow runs `gate`, `package`, `publish` and `release`. If Open VSX trusted publishing fails, `publish` falls back to `OVSX_PAT` when that secret exists.
6. Verify the Marketplace page, the Open VSX page and the GitHub Release. If only Open VSX failed, fix the cause, open the run and re-run the single job **Publish to Marketplace and Open VSX**; GitHub then repeats the release job too. Do not use "Re-run failed jobs" (it repeats only the release job, with the old result) or "Re-run all jobs" (it stops because the version is already on the Marketplace).

To rehearse without a tag, run the **Release** workflow by hand on a branch: a manual run never publishes.

## Pull requests

Fill in the template. Keep a pull request to one topic, and reply to review comments in the thread.
