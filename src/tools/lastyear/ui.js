const live = typeof readLive === 'function', sites = []; let turn = 0;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const day = () => $('on').value || today();
$('on').value = today();
function reading(name) {
  const num = el('div', 'num', '0'), what = el('p', '', 'pages read'), list = el('ol'); let stale = 0;
  $('result').replaceChildren(el('div', 'reading dark', el('p', 'where', `Reading ${name}`), num, what, list)); $('stage').classList.add('ran'); $('stage').scrollIntoView({ block: 'start' });
  return (r, n) => { stale += r.found.length; num.textContent = n; what.textContent = `${n === 1 ? 'page' : 'pages'} read, ${stale} stale so far`; list.append(el('li', r.found.length ? 'hit' : '', r.page)); };
}
function show(entry) {
  const { name, s } = entry, out = $('result'); $('stage').classList.add('ran');
  $('done').hidden = sites.length < 2; $('done').replaceChildren(...sites.map(x => { const b = el('button', '', el('span', '', x.name), el('b', '', String(x.s.things))); b.setAttribute('aria-current', x === entry); b.onclick = () => show(x); return b; }));
  const pic = el('button', 'btn', 'Save picture'), copy = el('button', 'btn plain', 'Copy as reply'); pic.onclick = () => savePicture(`lastyear-${name.replace(/[^\w.-]+/g, '-')}`, cardSize(), x => drawCard(x, name, s)); copy.onclick = () => copyText(copy, replyText(name, s)); const row = el('div', 'row', pic, copy), read = `${s.read} ${s.read === 1 ? 'page' : 'pages'} read`;
  if (!s.things) { const box = el('div', 'nothing', el('p', 'where', name), el('h2', '', 'Up to date.'), el('p', '', `Nothing here is stale on ${entry.on}. ${read}. If a site draws its text with scripts, there may be words this can't see.`), row); row.className = 'cta'; row.style.justifyContent = 'flex-start'; return out.replaceChildren(box); }
  const num = el('div', 'num', String(s.things)), list = el('ol', 'list');
  flat(s).forEach((f, i) => { const li = el('li', '', el('q', '', f.quote.length > 140 ? f.quote.slice(0, 137) + '...' : f.quote), el('p', '', f.what[0].toUpperCase() + f.what.slice(1), el('span', 'tag', f.place + (f.line ? `, line ${f.line}` : '')))); li.style.animationDelay = `${Math.min(i, 12) * 110}ms`; list.append(li); });
  out.replaceChildren(el('div', 'found', el('div', 'count dark', el('p', 'where', name), num, el('p', 'what', phrase(s.things)), el('p', 'read', `${read}, as of ${entry.on}`), row), list));
}
function finish(name, on, results) { const entry = { name, on, s: summarize(results) }, i = sites.findIndex(x => x.name === name); if (i >= 0) sites.splice(i, 1); sites.unshift(entry); sites.length = Math.min(sites.length, 12); show(entry); }
const oops = text => $('result').replaceChildren(el('p', 'oops', text));
// Files and pasted pages are checked at once. The short steps in between only let you follow along.
async function run(name, pages, on, slow = 0) {
  const mine = ++turn, results = checkPages(pages, dayFrom(on)); if (slow) { const tell = reading(name); for (let i = 0; i < results.length; i++) { await wait(slow); if (mine !== turn) return; tell(results[i], i + 1); } await wait(500); if (mine !== turn) return; } finish(name, on, results);
}
$('demo').onclick = () => { $('on').value = '2027-01-01'; run('marlowcandle.example', SHOP, '2027-01-01', 330); };
const paste = () => { const t = $('text').value; if (!t.trim()) { turn++; $('stage').classList.remove('ran'); return $('result').replaceChildren(); } const title = t.match(/<title[^>]*>([^<]{1,80})/i); run(title ? squash(title[1]) : 'Pasted page', { 'pasted page': t }, day()); };
$('text').oninput = paste;
let dropped = null; const many = () => dropped && run(dropped.name, dropped.pages, day(), Math.min(120, 900 / Object.keys(dropped.pages).length));
onDrop($('drop'), $('file'), async files => { const pages = {}; for (const f of files.slice(0, 300)) if (f.size < 2e6 && !/\.(png|jpe?g|gif|webp|pdf|zip|mp4|woff2?)$/i.test(f.name)) pages[f.webkitRelativePath || f.name] = await f.text(); const n = Object.keys(pages).length; if (!n) return oops('None of those are text files. Try HTML or Markdown files.'); dropped = { name: n === 1 ? Object.keys(pages)[0] : `${n} files`, pages }; many(); });
async function readSiteNow() {
  const site = $('site').value.trim().replace(/^https?:\/\//i, '').replace(/\/$/, ''); if (!site) return $('site').focus(); const mine = ++turn, on = day(), tell = reading(site); $('go').disabled = true;
  try { const results = await readLive(site, on, (r, all) => { if (mine === turn) tell(r, all.length); }); if (mine === turn) { finish(site, on, results); $('site').select(); } } catch (e) { if (mine === turn) oops(`I couldn't read ${site}: ${e.message}.`); } finally { $('go').disabled = false; }
}
$('live').onsubmit = e => { e.preventDefault(); readSiteNow(); };
$('on').onchange = () => { if (!$('on').value) $('on').value = today(); if (live && !$('pane-live').hidden && $('site').value) readSiteNow(); else if (!$('pane-files').hidden) many(); else if ($('text').value.trim()) paste(); };
document.querySelectorAll('[data-copy]').forEach(b => { b.onclick = () => copyText(b, $(b.dataset.copy).textContent); });
if (live) { document.querySelectorAll('a[href="../"]').forEach(a => { a.href = 'https://github.com/Eltz0/little-oddities-side-quest'; }); $('live').hidden = false; $('how').hidden = true; openTab('tab-live'); }
