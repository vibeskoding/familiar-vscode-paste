'use strict';
// A small stand-in for the `vscode` module, enough to load and drive the extension without an editor.
const Module = require('module');

/** Loads `file` afresh with `vscode` resolved to `fake`. */
function loadWithVscode(file, fake) {
  const original = Module._load;
  Module._load = function load(request, ...rest) {
    return request === 'vscode' ? fake : original.call(this, request, ...rest);
  };
  try {
    delete require.cache[require.resolve(file)];
    return require(file);
  } finally {
    Module._load = original;
  }
}

/**
 * The fake and what the extension did to it. `settings` maps full setting names to user-level values; `installed` holds
 * extension ids; `updateError` makes every settings write fail.
 */
function createFake({ clipboard = '', remoteName, settings = {}, installed = [], updateError } = {}) {
  const registered = new Map();
  const executed = [];
  const writes = [];
  const vscode = {
    ConfigurationTarget: { Global: 1, Workspace: 2, WorkspaceFolder: 3 },
    env: { remoteName, clipboard: { readText: async () => clipboard } },
    extensions: { getExtension: (id) => (installed.includes(id) ? { id } : undefined) },
    commands: {
      registerCommand(id, handler) {
        registered.set(id, handler);
        return { dispose: () => registered.delete(id) };
      },
      executeCommand: async (id, ...args) => { executed.push([id, ...args]); },
    },
    workspace: {
      getConfiguration: (section) => ({
        get: (name, fallback) => settings[`${section}.${name}`] ?? fallback,
        inspect: (name) => ({ key: `${section}.${name}`, globalValue: settings[`${section}.${name}`] }),
        update: async (name, value, target) => {
          if (updateError) throw updateError;
          writes.push({ key: `${section}.${name}`, value, target });
          settings[`${section}.${name}`] = value;
        },
      }),
    },
  };
  return { vscode, registered, executed, writes };
}

module.exports = { createFake, loadWithVscode };
