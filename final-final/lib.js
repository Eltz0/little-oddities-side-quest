'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { judge, root, size, vows, SKIP } = require('./names.js');
function* walk(dir) { let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; } for (const e of list) { if (e.name.startsWith('.') || SKIP.has(e.name) || e.isSymbolicLink()) continue; const p = path.join(dir, e.name); if (e.isDirectory()) yield* walk(p); else if (e.isFile()) { try { const s = fs.statSync(p); yield { path: p, name: e.name, size: s.size, at: s.mtimeMs }; } catch { /* it went away */ } } } }
function hash(file) { const h = crypto.createHash('sha256'), fd = fs.openSync(file, 'r'), b = Buffer.alloc(1 << 20); try { let n; while ((n = fs.readSync(fd, b, 0, b.length, null)) > 0) h.update(b.subarray(0, n)); } finally { fs.closeSync(fd); } return h.digest('hex'); }
function sameFiles(files) {
  const by = (l, k) => { const m = new Map(); l.forEach(f => { const key = k(f); (m.get(key) || m.set(key, []).get(key)).push(f); }); return [...m.values()].filter(g => g.length > 1); };
  // Only files with exactly the same size are worth reading.
  return by(files.filter(f => f.size > 0), f => f.size).flatMap(g => by(g.filter(f => { try { f.hash = hash(f.path); return true; } catch { return false; } }), f => f.hash)).map(g => g.sort((a, b) => a.at - b.at)).sort((a, b) => b[0].size * (b.length - 1) - a[0].size * (a.length - 1));
}
const look = dir => judge([...walk(dir)].map(f => ({ ...f, rel: path.relative(dir, f.path), dir: path.dirname(f.path) })), sameFiles);
module.exports = { look, root, size, vows };
