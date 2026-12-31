function show() {
  const out = $('out'); out.replaceChildren(); if (!$('text').value.trim()) return;
  const r = checkShots($('text').value, $('names').value); out.append(el('div', 'big', headline(r)));
  if (!r.people.length) { out.append(el('p', '', 'Name your character the same way in every line, or type the name above.')); return; }
  const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('same-jacket', cardSize(r), x => drawCard(x, r)); const row = el('div', 'row'); row.append(b); out.append(row);
  for (const p of r.people) {
    out.append(el('h2', '', p.name)); const wrapper = el('div', 'scroll'), t = el('table'), head = el('tr'); head.append(el('th', '', '')); r.shots.forEach((s, i) => { const th = el('th', '', `Shot ${i + 1}`); th.title = s; head.append(th); }); t.append(head);
    for (const line of p.rows) { const tr = el('tr'); tr.append(el('th', '', line.name)); for (const c of line.cells) tr.append(el('td', c.state === 'changed' ? 'changed' : c.state === 'gone' ? 'gone' : '', c.state === 'gone' ? 'not said' : c.state === 'away' ? '(not in shot)' : c.text)); t.append(tr); }
    wrapper.append(t); out.append(wrapper); if (p.dropped) out.append(el('p', 'soft', '"Not said" means the prompt leaves it out, so the model has to guess.'));
  }
}
$('text').oninput = $('names').oninput = show;
$('demo').onclick = () => { $('text').value = DEMO; show(); };
