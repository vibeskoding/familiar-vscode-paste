'use strict';
// Bundles src/vscode/extension.js and src/core into dist/extension.js (CommonJS, Node), `vscode` external.
// Usage: node esbuild.js [--production]
const esbuild = require('esbuild');

const production = process.argv.includes('--production');

esbuild.build({
  entryPoints: ['src/vscode/extension.js'],
  bundle: true,
  format: 'cjs',
  platform: 'node',
  target: 'node20',
  outfile: 'dist/extension.js',
  external: ['vscode'],
  logLevel: 'warning',
  minify: production,
  sourcemap: !production,
  sourcesContent: false,
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
