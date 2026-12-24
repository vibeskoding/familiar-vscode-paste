# Security policy

Your clipboard can hold private things, and reports that protect it are welcome.

## Reporting a vulnerability

Please do not open a public issue for a security problem.

1. **Preferred:** use GitHub private vulnerability reporting. Open the repository's **Security** tab, choose **Report a vulnerability**, and fill in the form: https://github.com/vibeskoding/familiar-vscode-paste/security/advisories/new
2. **Fallback:** email ifundeasy@gmail.com with "Familiar Paste security" in the subject.

Include the Familiar Paste version, Visual Studio Code version, OS, steps to reproduce and the impact. Do not include real clipboard contents, keys or credentials; redact them.

We aim to acknowledge a report within 7 days and to tell you the plan within 30 days. These are goals, not guarantees.

## Supported versions

Only the latest release is supported, and fixes are not backported.

| Version | Supported |
|---|---|
| The latest release (see the [GitHub releases](https://github.com/vibeskoding/familiar-vscode-paste/releases)) | Yes |
| Any earlier release | No: update to the latest |

## Scope

In scope:

- The extension code in this repository: how it reads the clipboard, what it sends to the terminal and how it edits your settings.
- The clipboard bridge in `bridge/`: the dedicated SSH key and its restrictions, request validation in `clipbridge-serve`, the routing rules, and the install and uninstall scripts. Its intended limits are described in [the security notes](docs/remote-clipboard.md#security-notes).

Out of scope:

- Vulnerabilities in Claude Code, VS Code, OpenSSH, clipboard tools or other extensions; report those to their owners.
- Anything that needs prior full control of the user's account or machine. A compromised server reaching your clipboard through an installed bridge is documented behaviour; reaching anything beyond your clipboard is in scope.
- Social engineering and physical attacks.

The extension makes no network calls of its own and sends no telemetry. The bridge, which you install separately, uses SSH between your machine and your server.
