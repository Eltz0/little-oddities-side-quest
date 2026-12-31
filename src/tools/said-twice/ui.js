function show() {
  const out = $('out'); out.replaceChildren(); if (!$('text').value.trim()) return;
  const r = findRepeats($('text').value, $('how').value / 100);
  out.append(el('div', 'big', headline(r)));
  const c = el('canvas', 'view'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', headline(r)); paintInto(c, cardSize(r), x => drawCard(x, r)); out.append(c);
  const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('said-twice', cardSize(r), x => drawCard(x, r)); const row = el('div', 'row'); row.append(b); out.append(row);
  if (r.groups.length) out.append(el('h2', '', 'The repeats'), el('p', 'soft', `Cutting them saves about ${Math.round(r.wasted)} seconds.`));
  for (const g of r.groups) { const d = el('div', 'pair'); for (const i of g.at) { const p = el('p'); p.append(el('b', '', clock(r.all[i].from)), r.all[i].text); d.append(p); } out.append(d); }
}
$('text').oninput = $('how').oninput = show;
$('demo').onclick = () => { $('text').value = DEMO; show(); };
