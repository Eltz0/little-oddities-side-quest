// Test helper: runs the "core" script of a tool's page without a browser.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

module.exports = (dir, ...names) => {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  // Every page promises that it sends nothing. Its own content policy has to say so.
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=|\bfetch\(|XMLHttpRequest|sendBeacon|connect-src/);
  const ctx = vm.createContext({ atob, btoa, TextDecoder, TextEncoder, URL, Uint8Array, Float32Array, Uint8ClampedArray, Int32Array });
  vm.runInContext(html.match(/<script id="core">([\s\S]*?)<\/script>/)[1] + `;this.api = { ${names.join(', ')} };`, ctx);
  return ctx.api;
};
// Values made inside the page's world compare cleanly after a trip through JSON.
module.exports.plain = x => JSON.parse(JSON.stringify(x));
