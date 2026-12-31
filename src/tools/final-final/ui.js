let job = 0;
function show(r, now, where) {
  const draw = x => drawCard(x, r, now), list = r.chains.slice(0, 30).map(c => el('div', 'chain', el('h3', '', c.name), el('ol', '', ...c.files.slice(0, 12).map(f => el('li', f === c.newest ? 'new' : f === c.liar ? 'liar' : '', el('span', '', f.name, f === c.newest ? el('b', '', 'newest') : null), el('span', 'when', ago(f.at, now))))), c.liar ? el('p', 'note', behind(c)) : null));
  const copies = r.copies.length ? el('div', 'panel copies', el('h3', '', `${size(r.wasted)} is the same file saved twice`), ...r.copies.slice(0, 30).map(g => el('div', '', g.map(f => f.rel.replace(/^\.\//, '')).join('  =  ')))) : null;
  put(countCard({ where, num: r.chains.length ? r.finals : r.count, what: r.chains.length ? `of ${count(r.count, 'file')} ${r.finals === 1 ? 'says' : 'say'} "final"` : 'files, and no two are versions of the same thing', read: r.champion ? `Most final file: ${r.champion.file.name}` : null, buttons: [picture('final-final', cardSize(r), draw)] }), el('div', '', ...list, copies));
}
// Files of exactly the same size are read side by side, a piece at a time, until they differ.
async function sameBytes(a, b, mine) { for (let at = 0; at < a.size; at += 4e6) { const [x, y] = await Promise.all([a, b].map(f => f.slice(at, at + 4e6).arrayBuffer())); if (mine !== job) return false; const p = new Uint8Array(x), q = new Uint8Array(y); for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) return false; } return true; }
async function read(picked) {
  const mine = ++job, now = Date.now(), files = picked.map(f => { const rel = f.webkitRelativePath || f.where || f.name; return { file: f, rel, dir: rel.slice(0, Math.max(0, rel.lastIndexOf('/'))), name: f.name, size: f.size, at: f.lastModified, same: rel }; }).filter(f => !f.rel.split('/').some(p => p.startsWith('.') || SKIP.has(p)));
  if (!files.length) return oops('That folder has no files in it that I can look at.'); $('result').replaceChildren(el('p', 'soft', `Looking at ${count(files.length, 'file')}...`));
  try { for (const g of grouped(files.filter(f => f.size), f => f.size)) for (let i = 1; i < g.length; i++) for (let k = 0; k < i; k++) { if (g[k].same !== g[k].rel) continue; if (await sameBytes(g[i].file, g[k].file, mine)) { g[i].same = g[k].rel; break; } if (mine !== job) return; } } catch { if (mine === job) oops('A file changed while I was reading it. Pick the folder again.'); return; }
  const first = files[0].rel.split('/'); show(judge(files, l => grouped(l.filter(f => f.size), f => f.same).sort((a, b) => b[0].size * (b.length - 1) - a[0].size * (a.length - 1))), now, first.length > 1 ? first[0] : null);
}
// A folder can be dropped too. The browser hands it over one level at a time.
async function walk(entry, where, out) { if (out.length > 50000 || entry.name.startsWith('.') || SKIP.has(entry.name)) return; if (entry.isFile) { const f = await new Promise(ok => entry.file(ok, () => ok(null))); if (f) { f.where = where + entry.name; out.push(f); } return; } const r = entry.createReader(); for (;;) { const some = await new Promise(ok => r.readEntries(ok, () => ok([]))); if (!some.length) return; for (const e of some) await walk(e, `${where}${entry.name}/`, out); } }
for (const n of ['dragenter', 'dragover']) $('drop').addEventListener(n, e => { e.preventDefault(); $('drop').classList.add('over'); });
for (const n of ['dragleave', 'drop']) $('drop').addEventListener(n, () => $('drop').classList.remove('over'));
$('drop').addEventListener('drop', async e => { e.preventDefault(); const top = [...e.dataTransfer.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean), out = []; $('result').replaceChildren(el('p', 'soft', 'Looking through the folder...')); for (const t of top) await walk(t, '', out); read(out); });
$('file').onchange = () => { if ($('file').files.length) read([...$('file').files]); $('file').value = ''; };
onDemo(() => { job++; const now = Date.now(); show(judge(demoFiles(now), l => grouped(l, f => f.same)), now, 'made-up project'); });
