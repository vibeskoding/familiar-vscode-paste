<img src="media/icon.png" alt="Familiar Paste icon: a black cat with green eyes in front of an amber clipboard" width="96" height="96">

# Familiar Paste

**One paste key for the terminal in Visual Studio Code. Text pastes, and so do screenshots.**

[![Marketplace version](https://vsmarketplacebadges.dev/version-short/vibeskoding.familiar-paste.svg)](https://marketplace.visualstudio.com/items?itemName=vibeskoding.familiar-paste)
[![Marketplace installs](https://vsmarketplacebadges.dev/installs-short/vibeskoding.familiar-paste.svg)](https://marketplace.visualstudio.com/items?itemName=vibeskoding.familiar-paste)
[![Open VSX](https://img.shields.io/open-vsx/v/vibeskoding/familiar-paste?label=Open%20VSX)](https://open-vsx.org/extension/vibeskoding/familiar-paste)
[![License: MIT](https://img.shields.io/github/license/vibeskoding/familiar-vscode-paste?label=License)](LICENSE)
[![Sponsor](https://img.shields.io/github/sponsors/ifundeasy?label=Sponsor)](https://github.com/sponsors/ifundeasy)

## What the paste key does

Some terminal programs, such as [Claude Code](https://code.claude.com/docs/en/interactive-mode), paste images with a key of their own. Familiar Paste lets you use one key for both.

| Your clipboard holds | When you press the paste key in the terminal |
|---|---|
| Text | It is pasted, as with the normal terminal paste. |
| No text, for example a screenshot | The program gets its image-paste key, so it pastes the image. |

The paste key is **Ctrl+V** on Linux and Windows and **Cmd+V** on macOS.

## Try it in 3 steps

1. Install Familiar Paste from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=vibeskoding.familiar-paste) or [Open VSX](https://open-vsx.org/extension/vibeskoding/familiar-paste).
2. Start your program in the integrated terminal.
3. Copy some text or take a screenshot to the clipboard, then press the paste key.

You need Visual Studio Code 1.94 or newer. On first start the extension adds its command to the user setting `terminal.integrated.commandsToSkipShell`, so that the key reaches it instead of the shell; you can [turn that off](https://github.com/vibeskoding/familiar-vscode-paste/blob/main/docs/guide.md#the-terminal-setting-it-changes).

Coming from Smart Terminal Paste? [Uninstall it and rename your settings](https://github.com/vibeskoding/familiar-vscode-paste/blob/main/docs/guide.md#move-from-smart-terminal-paste).

## Works where you do

Linux, macOS and Windows, also in remote windows such as Remote-SSH. A person has used it on Linux over Remote-SSH. **macOS and Windows are covered by unit tests only, not yet by a person on a real machine**, so [test reports are welcome](https://github.com/vibeskoding/familiar-vscode-paste/issues/new?template=platform-test-report.yml).

Over SSH, a program on the server cannot see the image on your machine. An optional [clipboard bridge](https://github.com/vibeskoding/familiar-vscode-paste/blob/main/docs/remote-clipboard.md) solves that; it needs a Linux server and a Linux desktop.

## Privacy

| | |
|---|---|
| **What it reads** | The text of your clipboard, only when the paste command runs: you press the paste key or pick it in the Command Palette. |
| **What it sends** | Nothing over the network. No telemetry and no network calls of its own. |
| **What it changes** | One entry in your `terminal.integrated.commandsToSkipShell` user setting. |

The optional clipboard bridge is a separate set of scripts that you install yourself; it moves clipboard data between your machine and your server over SSH.

## Familiar family

[Familiar](https://github.com/vibeskoding/familiar-vscode) is a chat panel and session sidebar for Claude Code: close the tab, and the work goes on. Get it on the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=vibeskoding.familiar). Each extension works without the other.

## Learn more

- [Guide](https://github.com/vibeskoding/familiar-vscode-paste/blob/main/docs/guide.md): keys per operating system, [settings](https://github.com/vibeskoding/familiar-vscode-paste/blob/main/docs/guide.md#settings), limitations and troubleshooting
- [Clipboard bridge for SSH](https://github.com/vibeskoding/familiar-vscode-paste/blob/main/docs/remote-clipboard.md) and the [changelog](CHANGELOG.md)
- [Support](SUPPORT.md), [security](SECURITY.md), [contributing](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md). Bugs and ideas: [GitHub issues](https://github.com/vibeskoding/familiar-vscode-paste/issues)

Free and [MIT](LICENSE) licensed, copyright Vibeskoding. Sponsoring is optional: [GitHub Sponsors](https://github.com/sponsors/ifundeasy) or [Saweria](https://saweria.co/ifundeasy).

## Disclaimer

Familiar Paste is an independent, unofficial extension. It is not affiliated with, endorsed by, or sponsored by Anthropic. Claude and Claude Code are trademarks of Anthropic PBC.
