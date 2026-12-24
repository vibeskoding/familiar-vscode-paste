'use strict';
// Familiar Paste: one paste key for the integrated terminal.
//
// Runs on the UI side (extensionKind "ui"), so it reads the clipboard of the machine
// the VS Code window is on, also in Remote-SSH / container windows.
//
// Bound to Ctrl+V on Linux and Windows, Cmd+V on macOS:
//   clipboard has text    -> normal terminal paste (bracketed paste)
//   clipboard has no text -> send the program's image-paste key (Ctrl+V, or Alt+V for a
//                            local window on Windows; see ../core/paste-key.js), so a program
//                            that binds it to image paste (e.g. Claude Code) handles it
const vscode = require('vscode');
const { imagePasteSequence } = require('../core/paste-key');
const { nextSkipShell, PASTE_COMMAND, OLD_EXTENSION_ID } = require('../core/skip-shell');

const settings = () => vscode.workspace.getConfiguration('familiarPaste');

async function paste() {
  const text = await vscode.env.clipboard.readText();
  if (text) {
    await vscode.commands.executeCommand('workbench.action.terminal.paste');
    return;
  }
  const sequence = imagePasteSequence({
    platform: process.platform,
    remoteName: vscode.env.remoteName,
    override: settings().get('imagePasteKey', 'auto'),
  });
  await vscode.commands.executeCommand('workbench.action.terminal.sendSequence', { text: sequence });
}

/** Keeps the paste command in the user's terminal.integrated.commandsToSkipShell, unless the user opted out. */
async function ensureSkipShell() {
  if (!settings().get('autoConfigure', true)) return;
  const terminal = vscode.workspace.getConfiguration('terminal.integrated');
  const next = nextSkipShell(terminal.inspect('commandsToSkipShell')?.globalValue, {
    oldExtensionInstalled: vscode.extensions.getExtension(OLD_EXTENSION_ID) !== undefined,
  });
  if (next) await terminal.update('commandsToSkipShell', next, vscode.ConfigurationTarget.Global);
}

function activate(context) {
  context.subscriptions.push(vscode.commands.registerCommand(PASTE_COMMAND, paste));
  ensureSkipShell().catch((err) => {
    console.error('familiar-paste: could not update terminal.integrated.commandsToSkipShell', err);
  });
}

module.exports = { activate };
