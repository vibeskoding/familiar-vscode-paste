# Familiar Paste guide

Applies to Familiar Paste 0.1.0 and Visual Studio Code 1.94 or newer. Last reviewed 2026-12-25.

## What the paste key does

| Clipboard holds | What happens in the focused terminal |
|---|---|
| Text | VS Code's normal terminal paste |
| No text (a screenshot, or an empty clipboard) | The image-paste key is sent to the program |

The command is **Familiar Paste: Paste** (`familiarPaste.paste`). Its key binding applies only while the terminal has focus.

The extension runs on the UI side (`extensionKind: ui`), so it reads the clipboard of the machine in front of you, also in remote windows.

## Keys per operating system

| VS Code window | Paste key | Image-paste key sent |
|---|---|---|
| Linux, local | Ctrl+V | Ctrl+V |
| macOS, local | Cmd+V | Ctrl+V |
| Windows, local | Ctrl+V | Alt+V |
| Any system, remote window (Remote-SSH, WSL, dev container) | Ctrl+V (Cmd+V on macOS) | Ctrl+V |

The image-paste key follows where the program runs. [Claude Code](https://code.claude.com/docs/en/interactive-mode) pastes images with Ctrl+V, and with Alt+V on Windows (WSL accepts both). A remote window is assumed to run the program on Linux. To force one key, set `familiarPaste.imagePasteKey`.

## Settings

| Setting | Default | What it does |
|---|---|---|
| `familiarPaste.imagePasteKey` | `auto` | Key sent when the clipboard holds no text: `auto` (the table above), `ctrl+v` or `alt+v` |
| `familiarPaste.autoConfigure` | `true` | Keep the command listed in `terminal.integrated.commandsToSkipShell` on startup |

## The terminal setting it changes

While the terminal has focus, VS Code gives a key to an extension command only if the command is listed in `terminal.integrated.commandsToSkipShell`. Otherwise the shell receives the key.

With `familiarPaste.autoConfigure` on, the extension updates your **user** setting when it starts:

- It adds `familiarPaste.paste` if it is missing.
- It removes the old entry `smartTerminalPaste.paste`, but only when the old extension is not installed or is disabled.
- It keeps every other entry and their order, and writes nothing when nothing changes.

To manage the setting yourself, turn `familiarPaste.autoConfigure` off and add the entry:

```json
"familiarPaste.autoConfigure": false,
"terminal.integrated.commandsToSkipShell": ["familiarPaste.paste"]
```

If the list already has entries, add `familiarPaste.paste` to it. Uninstalling the extension leaves the entry in your settings; you can delete it.

## Images in remote windows

- **Text** is pasted into the remote terminal directly.
- **Images** reach the remote program only as the image-paste keystroke. The program then reads the clipboard of the machine it runs on, which is the remote host, not yours.

For image paste and selection copy across SSH, install the [clipboard bridge](remote-clipboard.md). It needs a Linux server and a Linux desktop as the client; macOS and Windows clients are not supported.

## Limitations

- **macOS and Windows** are covered by unit tests of the key choice only. No person has tried them on a real machine yet.
- A remote window is assumed to run the program on Linux. For a remote Windows host, set `familiarPaste.imagePasteKey` to `alt+v`.
- A **local** Windows window sends Alt+V. If you run `ssh linux-host` inside that terminal and start Claude Code there, set `familiarPaste.imagePasteKey` to `ctrl+v`.
- When the clipboard holds both text and an image (for example an image copied from a browser together with its alt text), the text is pasted.
- In a plain shell, an image in the clipboard sends the image-paste key to the shell: Ctrl+V is "quoted insert" in bash and zsh (also after Cmd+V on macOS), and on Windows Alt+V reaches a program such as vim as Esc followed by `v`.

## Troubleshooting

| Symptom | What to check |
|---|---|
| The paste key behaves as if the extension were not there | `familiarPaste.paste` must be in `terminal.integrated.commandsToSkipShell`. If your workspace settings set that list, it replaces the user list, so add the entry there too. Then run **Developer: Reload Window**. |
| Still not working | `terminal.integrated.sendKeybindingsToShell` must be off: when on, keys go to the shell. |
| Another command runs on the paste key | Search for your paste key in **Preferences: Open Keyboard Shortcuts**. Uninstall Smart Terminal Paste if it is still there. |
| An image does not paste in a local window | Your program may use a different image-paste key. Set `familiarPaste.imagePasteKey` to `ctrl+v` or `alt+v`. |
| An image does not paste over SSH | The program reads the server's clipboard. Install the [clipboard bridge](remote-clipboard.md). |

Still stuck? See [SUPPORT.md](../SUPPORT.md).

## Move from Smart Terminal Paste

Familiar Paste is a new extension (`vibeskoding.familiar-paste`), so VS Code does not update the old one (`ifundeasy.smart-terminal-paste`) to it. With both installed, both bind the paste key.

1. Uninstall Smart Terminal Paste in the Extensions view, or run:

   ```sh
   code --uninstall-extension ifundeasy.smart-terminal-paste
   ```

2. Rename your settings in `settings.json`. They are not migrated for you, and the values stay the same.

   | Old | New |
   |---|---|
   | `smartTerminalPaste.imagePasteKey` | `familiarPaste.imagePasteKey` |
   | `smartTerminalPaste.autoConfigure` | `familiarPaste.autoConfigure` |

   If you had `autoConfigure` set to `false`, rename it **before** you install Familiar Paste, and add `familiarPaste.paste` to the skip list yourself.

3. If you bound your own key to `smartTerminalPaste.paste`, change the binding to `familiarPaste.paste`.
4. Install Familiar Paste and run **Developer: Reload Window**.

The clipboard bridge is unchanged: an installed bridge keeps working.
