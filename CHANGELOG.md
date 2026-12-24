# Changelog

All notable changes to Familiar Paste are documented in this file.

The format is based on [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-25

The first release of Familiar Paste (`vibeskoding.familiar-paste`). It is Smart Terminal Paste under a new name and publisher; what the paste key does is unchanged.

### Changed: action needed if you used Smart Terminal Paste

- Uninstall `ifundeasy.smart-terminal-paste`: with both installed, both bind the paste key.
- Rename `smartTerminalPaste.imagePasteKey` to `familiarPaste.imagePasteKey` and `smartTerminalPaste.autoConfigure` to `familiarPaste.autoConfigure`. Values and defaults are the same; old settings are not migrated.
- The command is now `familiarPaste.paste` (**Familiar Paste: Paste**). Rebind any key you had bound to the old command.
- Visual Studio Code 1.94 or newer is required (was 1.80).

Steps: [Move from Smart Terminal Paste](https://github.com/vibeskoding/familiar-vscode-paste/blob/main/docs/guide.md#move-from-smart-terminal-paste).

### Added

- An icon.
- Works in Restricted Mode: the extension reads nothing from the workspace folder.
- With `familiarPaste.autoConfigure` on, the old `smartTerminalPaste.paste` entry is removed from `terminal.integrated.commandsToSkipShell` once the old extension is no longer installed or is disabled.

### Unchanged

- The clipboard bridge behaves as before, and an installed bridge keeps working.
- macOS and Windows are covered by unit tests only, not yet by a person on a real machine.

## Before Familiar Paste

Smart Terminal Paste (`ifundeasy.smart-terminal-paste`) shipped versions 0.1.0 to 0.3.0:

- One Ctrl+V in the terminal for text and images, and automatic setup of `terminal.integrated.commandsToSkipShell`.
- macOS (Cmd+V) and Windows (Alt+V as the image-paste key) support, and the setting to force the image-paste key.
- A clipboard bridge for SSH, later hardened with a dedicated key locked to a forced command, and desktop-idle routing made opt-in. If you set up the bridge with 0.1.0, run its installer again.

[Unreleased]: https://github.com/vibeskoding/familiar-vscode-paste/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/vibeskoding/familiar-vscode-paste/releases/tag/v0.1.0
