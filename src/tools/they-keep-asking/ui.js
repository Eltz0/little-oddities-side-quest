function show() {
  const out = $('out'); out.replaceChildren(); if (!$('text').value.trim()) return; const r = findQuestions($('text').value); out.append(el('div', 'big', headline(r))); if (!r.questions) return; out.append(el('p', '', `${r.questions} questions in ${r.comments} comments.`));
  for (const g of r.groups.slice(0, 40)) { const d = el('div', 'q'); d.append(el('strong', '', g.question), el('div', 'soft', g.asked === 1 ? 'asked once' : `asked ${g.asked} times`)); if (g.all.length > 1) { const ul = el('ul'); g.all.slice(1, 9).forEach(q => ul.append(el('li', '', q))); d.append(ul); } out.append(d); }
  if (r.groups[0].asked > 1) { const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('they-keep-asking', cardSize(r), x => drawCard(x, r)); const row = el('div', 'row'); row.append(b); out.append(row); }
}
$('text').oninput = show;
$('demo').onclick = () => { $('text').value = DEMO; show(); };
