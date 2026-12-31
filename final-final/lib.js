'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
// Words people add to a file name to promise that this is the one. Real words like "new" only count at the end.
const VOW = /(?:^|[\s_.\-(\[]+)(?:final(?:ly|e)?\d*|real(?:ly)?|actual(?:ly)?|true|last|latest|newest|new|old|done|finished|approved|ok|good|best|copy(?: of)?(?:\s*\d+)?|kopya|edit(?:ed)?|fixed|fix|update[d]?|revised|rev\s*\d*|use(?:[\s_-]*this)?(?:[\s_-]*one)?|this(?:[\s_-]*one)?|pls|please|for[\s_-]*real|draft\s*\d*|export(?:ed)?\s*\d*|render(?:ed)?\s*\d*|upload|v(?:er(?:sion)?)?[\s_.-]?\d+(?:\.\d+)*|\(\d+\))[)\]]*$/i;
const FINAL = /final/gi;
function root(name) { const ext = path.extname(name); let s = name.slice(0, name.length - ext.length).replace(/^copy of\s+/i, '').replace(/[\s_.\-]*\(\d+\)$/, ''), stripped = 0; for (let i = 0; i < 12; i++) { const t = s.replace(VOW, ''); if (t === s || !t.replace(/[\s_.\-()]/g, '')) break; s = t; stripped++; } return { key: s.toLowerCase().replace(/[\s_.\-()\[\]]+/g, ' ').trim() + ext.toLowerCase(), stripped, ext: ext.toLowerCase() }; }
const SKIP = new Set(['node_modules', '.git', '$RECYCLE.BIN', 'System Volume Information']);
function* walk(dir) { let list; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; } for (const e of list) { if (e.name.startsWith('.') || SKIP.has(e.name) || e.isSymbolicLink()) continue; const p = path.join(dir, e.name); if (e.isDirectory()) yield* walk(p); else if (e.isFile()) { try { const s = fs.statSync(p); yield { path: p, name: e.name, size: s.size, at: s.mtimeMs }; } catch { /* it went away */ } } } }
function hash(file) { const h = crypto.createHash('sha256'), fd = fs.openSync(file, 'r'), b = Buffer.alloc(1 << 20); try { let n; while ((n = fs.readSync(fd, b, 0, b.length, null)) > 0) h.update(b.subarray(0, n)); } finally { fs.closeSync(fd); } return h.digest('hex'); }
function sameFiles(files) {
  const by = (l, k) => { const m = new Map(); l.forEach(f => { const key = k(f); (m.get(key) || m.set(key, []).get(key)).push(f); }); return [...m.values()].filter(g => g.length > 1); };
  // Only files with exactly the same size are worth reading.
  return by(files.filter(f => f.size > 0), f => f.size).flatMap(g => by(g.filter(f => { try { f.hash = hash(f.path); return true; } catch { return false; } }), f => f.hash)).map(g => g.sort((a, b) => a.at - b.at)).sort((a, b) => b[0].size * (b.length - 1) - a[0].size * (a.length - 1));
}
const vows = n => (n.match(FINAL) || []).length;
function look(dir) {
  const files = [...walk(dir)].map(f => ({ ...f, rel: path.relative(dir, f.path), ...root(f.name) })), groups = new Map(); files.forEach(f => { const k = path.dirname(f.path) + '\0' + f.key; (groups.get(k) || groups.set(k, []).get(k)).push(f); });
  const chains = [...groups.values()].filter(g => g.length > 1 && g.some(f => f.stripped || /\(\d+\)|^copy of/i.test(f.name))).map(g => { g.sort((a, b) => b.at - a.at); const newest = g[0], loud = [...g].sort((a, b) => vows(b.name) - vows(a.name) || b.at - a.at)[0]; return { name: g[0].key, files: g, newest, liar: vows(loud.name) && !vows(newest.name) || vows(loud.name) > vows(newest.name) ? loud : null, bytes: g.reduce((s, f) => s + f.size, 0), old: g.slice(1).reduce((s, f) => s + f.size, 0) }; }).sort((a, b) => b.files.length - a.files.length || b.bytes - a.bytes);
  const copies = sameFiles(files), most = [...files].sort((a, b) => vows(b.name) - vows(a.name) || b.name.length - a.name.length)[0];
  return { count: files.length, bytes: files.reduce((s, f) => s + f.size, 0), chains, copies, wasted: copies.reduce((s, g) => s + g[0].size * (g.length - 1), 0), champion: most && vows(most.name) > 1 ? { file: most, finals: vows(most.name) } : null, finals: files.filter(f => vows(f.name)).length };
}
const size = b => { const u = ['bytes', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (b >= 1000 && i < 4) { b /= 1000; i++; } return `${i && b < 10 ? b.toFixed(1) : Math.round(b)} ${u[i]}`; };
module.exports = { look, root, size, vows };
