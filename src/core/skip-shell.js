'use strict';
// The user's terminal.integrated.commandsToSkipShell. A keybinding only reaches an extension command while the terminal has
// focus if that command is on this list; otherwise the terminal consumes the key.

const PASTE_COMMAND = 'familiarPaste.paste';
/** Familiar Paste was called Smart Terminal Paste before: another extension id, so its entry can outlive it in the settings. */
const OLD_PASTE_COMMAND = 'smartTerminalPaste.paste';
const OLD_EXTENSION_ID = 'ifundeasy.smart-terminal-paste';

/**
 * The list to write, or null when `current` needs no change. The entry of the old extension goes only when that extension
 * is not installed, because it adds its entry again at every start. Every other entry and the order stay as they are;
 * `current` is not mutated, and anything but an array (unset, or a value VS Code itself ignores) counts as empty.
 * Time and space O(n), n = entries in the user's list.
 */
function nextSkipShell(current, { oldExtensionInstalled }) {
  const entries = Array.isArray(current) ? current : [];
  const kept = oldExtensionInstalled ? entries : entries.filter((entry) => entry !== OLD_PASTE_COMMAND);
  if (!kept.includes(PASTE_COMMAND)) return [...kept, PASTE_COMMAND];
  return kept.length === entries.length ? null : kept;
}

module.exports = { nextSkipShell, PASTE_COMMAND, OLD_PASTE_COMMAND, OLD_EXTENSION_ID };
