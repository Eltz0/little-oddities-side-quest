function show() {
  const out = $('out'); out.replaceChildren(); if (!$('text').value.trim()) return; const r = checkDescription($('text').value, $('length').value), f = el('div', 'fake'); f.append(el('b', '', '1.2K views  2 hours ago'), el('div', '', r.shown)); if (r.hidden) f.lastChild.append(' ', el('b', '', '...more'));
  out.append(el('h2', '', 'Everyone sees this'), f, el('div', 'big' + (r.bad.length ? ' bad' : ''), headline(r))); const ul = el('ul'); for (const b of r.bad) { const li = el('li'); li.append(el('strong', '', b.what + '. '), b.why); ul.append(li); } out.append(ul); if (r.chapters.length && !r.bad.some(b => /Chapters won't/.test(b.what))) out.append(el('p', '', `Your ${r.chapters.length} chapters follow YouTube's rules.`));
  const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('below-the-fold', cardSize(r), x => drawCard(x, r)); const row = el('div', 'row'); row.append(b); out.append(row);
}
$('text').oninput = $('length').oninput = show;
$('demo').onclick = () => { $('text').value = DEMO; $('length').value = '12:34'; show(); };
