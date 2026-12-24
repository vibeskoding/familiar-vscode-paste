# Familiar Paste — project instructions

Familiar Paste (Marketplace id `vibeskoding.familiar-paste`, repository and folder `familiar-vscode-paste`) gives the VS Code
integrated terminal one paste key: it pastes text, or sends the program's image-paste key when the clipboard holds no text.
It is a small companion to Familiar for Visual Studio Code (`familiar-vscode`) and works without it. Public, open source,
MIT, copyright "Vibeskoding". Repository `https://github.com/vibeskoding/familiar-vscode-paste`.

## Layout
| Path | Holds |
|---|---|
| `src/core/` | Platform-neutral logic, **no `vscode` import**: `paste-key.js` (which key makes the program paste an image), `skip-shell.js` (the new `terminal.integrated.commandsToSkipShell` list). |
| `src/vscode/` | `extension.js`: activation, the command and the settings, thin over `src/core/`. |
| `bridge/` | The optional clipboard bridge for SSH: POSIX `sh` scripts the user installs by hand. Not part of the `.vsix`. |
| `test/` | `node:test` files mirroring `src/` (`test/core/`, `test/vscode/`), plus `test/bridge/`, `test/release/` and `test/smoke/` (the built bundle). |
| `media/` | `icon.png`, the only shipped asset. |
| `docs/` | Product docs, brand sources in `docs/assets/brand/`. |
| `tools/release/` | Release checks and the pinned `vsce` and `ovsx`. |
| `.github/` | Workflows, Dependabot, issue and PR templates, `FUNDING.yml`. |

Never hard-code an absolute path of this checkout in any file; the folder may be renamed.

## Commands
| Task | Command |
|---|---|
| Install | `npm ci` (Node ≥ 22) |
| Test | `npm test` (`node --test`, seconds; `test/smoke/` is skipped until a build exists) |
| Build | `npm run build` (esbuild → `dist/extension.js`, `vscode` external, minified) |
| Package | `npm run package` (= `npx --yes @vscode/vsce@4.1.1 package`; runs the build first) |
| Release checks | `npm run preflight` (needs network; `FAMILIAR_PASTE_PREFLIGHT_RELEASE=1` adds the release-only checks) |
| Debug | F5 with `.vscode/launch.json` (Extension Development Host) |

`.vscodeignore` ships only `dist/extension.js`, `media/icon.png`, `package.json`, `README.md`, `CHANGELOG.md`, `LICENSE`,
`NOTICE.md`. Run heavy jobs (vsce) at `nice -n 10`.

## Rules
- The extension runs on the UI side (`extensionKind` `["ui"]`): it reads the clipboard of the machine in front of the user.
- The only setting it writes is the user-level `terminal.integrated.commandsToSkipShell`, only with
  `familiarPaste.autoConfigure` on and only when the list changes. Every entry that is not ours and the order stay. The old
  entry `smartTerminalPaste.paste` goes only when the old extension is not installed, because that extension adds it again.
- Installed bridge files are found by their `clipbridge` marker: keep that word in every `bridge/` script. Tests check only
  the syntax (`sh -n`) and never touch the real `~/.local/bin`, `~/.ssh` or `~/.config`.
- Never open or read the official Claude Code extension's code (proprietary); rely only on its documented keys.
- State the time and space complexity of non-trivial code; every timer and listener is disposed.
- No runtime dependency without a recorded comparison of at least two candidates; the bundle ships only our code.

## Trademark rules (Anthropic) — must hold everywhere
- No "Claude", "Claude Code" or "Anthropic" in the product name, ids, command or setting prefixes, icon or logo.
  Plain-text references are fine ("works with Claude Code").
- Microsoft brand rules (https://code.visualstudio.com/brand, read 2026-12-21): never "VS Code Familiar Paste" or "Familiar
  Paste for VS Code"; write "Visual Studio Code" at its first mention in user-facing text. The Marketplace display name is
  plain "Familiar Paste".
- No spark, starburst or asterisk shapes, no terracotta `#D97757` or cream palette.
- The disclaimer stays in `README.md`, which is also the Marketplace page (`preflight.js` checks the exact text): "Familiar
  Paste is an independent, unofficial extension. It is not affiliated with, endorsed by, or sponsored by Anthropic. Claude
  and Claude Code are trademarks of Anthropic PBC."
- Sources: https://code.claude.com/docs/en/legal-and-compliance and https://www.anthropic.com/legal/trademark-guidelines.

## Commits and releases
- Small, descriptive commits: an imperative subject, then a body that explains why. No `Co-Authored-By` or any
  Claude/AI attribution trailer.
- Never commit secrets, `.env`, `*.vsix`, `dist/`, `.cache/`, `trash/`, `node_modules/`.
- Never push, publish (Marketplace or Open VSX), tag a release or create a remote repository without the owner's
  explicit go for that action.
- Bump `version` in `package.json` and `package-lock.json` and add a `CHANGELOG.md` entry (Keep a Changelog) in the same
  commit.

## CI and release (GitHub Actions)
- `.github/workflows/ci.yml`: every push and PR to `main` runs `npm ci`, the build, `npm test` and `vsce package` on Ubuntu,
  macOS and Windows with Node 22, the preflight on Ubuntu, and uploads each `.vsix` as an artifact. All three must pass.
- `.github/workflows/release.yml`: a pushed `v*` tag runs `gate` (tag equals the version, commit on `main`, channel, green
  CI; waits up to 20 min), `package` (tests, release preflight, one `.vsix`, notes from CHANGELOG), `publish` (`id-token:
  write`, environment `marketplace`; tokenless trusted publishing, with the `OVSX_PAT` secret as fallback only when the Open
  VSX step fails) and `release` (the GitHub Release). A manual dispatch is a dry run: `gate` and `package` only.
- The decisions live in `tools/release/` (Node, no dependencies, tests in `test/release/`):
  - `ci-gate.js`: the tagged commit needs no unfinished `ci.yml` run, a green `push` run on `main`, and no run that failed
    after it.
  - `channel.js`: the CHANGELOG heading selects the channel. `## [X.Y.Z] - YYYY-MM-DD` is regular; the suffix
    ` - pre-release: <label>` is the pre-release channel, required from 0.7.0 up to 1.0.0 and refused elsewhere. A missing,
    undated or repeated heading is refused.
  - `preflight.js`: README disclaimer, disclosure, images and badges, display name; in release mode also the CHANGELOG entry
    and that the version is not published yet.
- **Left out: the release-candidate-to-1.0.0 guard of `familiar-vscode` (`tools/release/rc-to-final.js`). Add it, with its
  tests and its step in the `gate` job, before releasing 1.0.0.** Nothing here checks that 1.0.0 equals its last candidate.
- One-time setup (owner): Marketplace publisher `vibeskoding` → Trusted Publishing → policy for owner `vibeskoding`,
  repo `familiar-vscode-paste`, workflow `release.yml`, environment `marketplace`; GitHub environment `marketplace` and private
  vulnerability reporting (`SECURITY.md` relies on it); Open VSX
  namespace `vibeskoding` with a token in `OVSX_PAT`, set before the first tag, for the first version only, then a trusted publisher at
  https://open-vsx.org/user-settings/trusted-publishers (same repo, workflow, environment) and delete `OVSX_PAT`.
- Every third-party action is pinned to a full commit SHA with its version in a comment; permissions are least privilege.

Release procedure (only with the owner's go):
0. `FAMILIAR_PASTE_PREFLIGHT_RELEASE=1 npm run preflight` and `npm test` pass, and that exact build is installed and tried in
   the owner's VS Code.
1. One commit: the version bump and the dated CHANGELOG heading. Open a PR to `main`; merge once CI is green.
2. Wait until the `main` push run of `ci.yml` on the merged commit is green, then tag it `vX.Y.Z` and push the tag.
3. Watch the Release run; approve the `marketplace` environment if reviewers are set. Verify the Marketplace, Open VSX and
   the GitHub Release. If only Open VSX failed, fix
   the cause and re-run the single job **Publish to Marketplace and Open VSX** (GitHub then repeats `release` too): "Re-run failed
   jobs" repeats only `release` with the old result, and "Re-run all jobs" stops because the version is already on the
   Marketplace. Never move or reuse a tag.

## Reserved names
| Name | Use |
|---|---|
| `familiarPaste` | Id prefix for the command and settings |
| `familiar` | Prefix of Familiar for Visual Studio Code: never use it here |
| `smartTerminalPaste`, `ifundeasy.smart-terminal-paste` | The old extension: only in the stale-entry handling, its tests and the migration docs |
| `clipbridge` | Marker, config folder and key name of the installed bridge files |
