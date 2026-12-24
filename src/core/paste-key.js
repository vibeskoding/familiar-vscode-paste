'use strict';
// Which keystroke makes the program in the terminal paste an image.
//
// Claude Code binds image paste to Ctrl+V on Linux and macOS, and to Alt+V on Windows
// (WSL accepts both). What matters is the OS the program runs on, not the OS of the
// VS Code window:
//   - remote window (Remote-SSH, WSL, dev container): the program runs on the remote,
//     which is Linux in practice, so Ctrl+V;
//   - local window: the program runs on this machine, so Alt+V on Windows, else Ctrl+V.
// The setting familiarPaste.imagePasteKey overrides the automatic choice.

const SEQUENCES = Object.freeze({
  'ctrl+v': '\u0016',
  'alt+v': '\u001bv',
});

function imagePasteSequence({ platform, remoteName, override } = {}) {
  if (Object.prototype.hasOwnProperty.call(SEQUENCES, override)) {
    return SEQUENCES[override];
  }
  if (remoteName) {
    return SEQUENCES['ctrl+v'];
  }
  return platform === 'win32' ? SEQUENCES['alt+v'] : SEQUENCES['ctrl+v'];
}

module.exports = { imagePasteSequence, SEQUENCES };
