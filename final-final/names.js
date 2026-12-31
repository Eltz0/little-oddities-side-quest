'use strict';
// Reads names, dates and sizes. It never touches a file, so the page and the command share it.
const extOf = n => { const i = n.lastIndexOf('.'); return i > 0 ? n.slice(i) : ''; };
// Words people add to a file name to promise that this is the one. Real words like "new" only count at the end.
const VOW = /(?:^|[\s_.\-(\[]+)(?:final(?:ly|e)?\d*|real(?:ly)?|actual(?:ly)?|true|last|latest|newest|new|old|done|finished|approved|ok|good|best|copy(?: of)?(?:\s*\d+)?|kopya|edit(?:ed)?|fixed|fix|update[d]?|revised|rev\s*\d*|use(?:[\s_-]*this)?(?:[\s_-]*one)?|this(?:[\s_-]*one)?|pls|please|for[\s_-]*real|draft\s*\d*|export(?:ed)?\s*\d*|render(?:ed)?\s*\d*|upload|v(?:er(?:sion)?)?[\s_.-]?\d+(?:\.\d+)*|\(\d+\))[)\]]*$/i;
const FINAL = /final/gi;
function root(name) { const ext = extOf(name); let s = name.slice(0, name.length - ext.length).replace(/^copy of\s+/i, '').replace(/[\s_.\-]*\(\d+\)$/, ''), stripped = 0; for (let i = 0; i < 12; i++) { const t = s.replace(VOW, ''); if (t === s || !t.replace(/[\s_.\-()]/g, '')) break; s = t; stripped++; } return { key: s.toLowerCase().replace(/[\s_.\-()\[\]]+/g, ' ').trim() + ext.toLowerCase(), stripped, ext: ext.toLowerCase() }; }
const SKIP = new Set(['node_modules', '.git', '$RECYCLE.BIN', 'System Volume Information']);
const vows = n => (n.match(FINAL) || []).length;
// found is a list of { rel, dir, name, size, at }. copiesOf says which of them are the same file twice.
function judge(found, copiesOf) {
  const files = found.map(f => ({ ...f, ...root(f.name) })), groups = new Map(); files.forEach(f => { const k = f.dir + '\0' + f.key; (groups.get(k) || groups.set(k, []).get(k)).push(f); });
  const chains = [...groups.values()].filter(g => g.length > 1 && g.some(f => f.stripped || /\(\d+\)|^copy of/i.test(f.name))).map(g => { g.sort((a, b) => b.at - a.at); const newest = g[0], loud = [...g].sort((a, b) => vows(b.name) - vows(a.name) || b.at - a.at)[0]; return { name: g[0].key, files: g, newest, liar: vows(loud.name) && !vows(newest.name) || vows(loud.name) > vows(newest.name) ? loud : null, bytes: g.reduce((s, f) => s + f.size, 0), old: g.slice(1).reduce((s, f) => s + f.size, 0) }; }).sort((a, b) => b.files.length - a.files.length || b.bytes - a.bytes);
  const copies = copiesOf(files), most = [...files].sort((a, b) => vows(b.name) - vows(a.name) || b.name.length - a.name.length)[0];
  return { count: files.length, bytes: files.reduce((s, f) => s + f.size, 0), chains, copies, wasted: copies.reduce((s, g) => s + g[0].size * (g.length - 1), 0), champion: most && vows(most.name) > 1 ? { file: most, finals: vows(most.name) } : null, finals: files.filter(f => vows(f.name)).length };
}
const size = b => { const u = ['bytes', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (b >= 1000 && i < 4) { b /= 1000; i++; } return `${i && b < 10 ? b.toFixed(1) : Math.round(b)} ${u[i]}`; };
module.exports = { judge, root, size, vows, SKIP };
