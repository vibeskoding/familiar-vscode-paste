# Notice

Familiar Paste (extension id `vibeskoding.familiar-paste`, repository `familiar-vscode-paste`).

## Copyright and licence

Copyright (c) 2026 Vibeskoding.

Familiar Paste is open-source software released under the MIT License. The full licence text is in the
[`LICENSE`](LICENSE) file, which ships with every copy of the extension (as `LICENSE.txt` inside the package).

## Trademarks

Familiar Paste is an independent, unofficial extension. It is not affiliated with, endorsed by, or sponsored by
Anthropic. Claude and Claude Code are trademarks of Anthropic PBC.

Familiar Paste is not affiliated with, endorsed by, or sponsored by Microsoft. Visual Studio Code, Open VSX, and other
product names belong to their respective owners and are used only to describe compatibility.

## Interoperability

Familiar Paste works with any program in the integrated terminal that binds Ctrl+V or Alt+V to image paste, for
example Claude Code. It uses only the clipboard API, terminal commands and the
`terminal.integrated.commandsToSkipShell` setting of Visual Studio Code, and sends the program a keystroke. It contains
no code, images or other material from Anthropic.

The optional clipboard bridge (`bridge/`) installs scripts named `xclip`, `wl-paste` and `wl-copy` that stand in front
of the tools of those names and call them. It contains none of their code.

## Third-party software

### Shipped in the extension package

None. The bundle (`dist/extension.js`) contains only Familiar Paste's own code; the `vscode` API is provided by the
editor at run time.

### Used to build and publish, not shipped

| Tool | Version | Licence | Used for |
|---|---|---|---|
| [esbuild](https://github.com/evanw/esbuild) | 0.28.2 | MIT | Bundling the source into `dist/extension.js` |
| [@vscode/vsce](https://github.com/microsoft/vscode-vsce) | 4.1.1 | MIT | Packaging the extension and publishing it to the Visual Studio Marketplace |
| [ovsx](https://github.com/eclipse-openvsx/openvsx) | 1.5.0 | EPL-2.0 | Publishing to Open VSX, in CI only |
| [actions/checkout](https://github.com/actions/checkout) | as pinned in `.github/workflows/` | MIT | CI only |
| [actions/setup-node](https://github.com/actions/setup-node) | as pinned in `.github/workflows/` | MIT | CI only |
| [actions/upload-artifact](https://github.com/actions/upload-artifact) | as pinned in `.github/workflows/` | MIT | CI only |
| [actions/download-artifact](https://github.com/actions/download-artifact) | as pinned in `.github/workflows/` | MIT | CI only (release workflow) |

These tools run on the developer's machine or in CI. None of their code is included in the extension package, so their
licence notices are not reproduced here.

## Privacy

Familiar Paste has no telemetry and makes no network connections of its own. It reads the text of the clipboard only
when the paste command runs, and does not store or log it. The optional bridge, installed separately, sends clipboard
data between your machine and your server over SSH.
