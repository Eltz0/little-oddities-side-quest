function grid(p, r) {
  const head = el('tr', '', el('th', '')); r.shots.forEach((s, i) => { const th = el('th', '', `Shot ${i + 1}`); th.title = s; head.append(th); });
  const rows = p.rows.map(l => el('tr', '', el('th', '', l.name), ...l.cells.map(c => el('td', c.state === 'changed' ? 'changed' : c.state === 'gone' || c.state === 'away' ? 'gone' : '', c.state === 'gone' ? 'not said' : c.state === 'away' ? 'not in shot' : c.text || ''))));
  return el('div', 'panel', el('h3', '', p.name), el('div', 'scroll', el('table', '', el('thead', '', head), el('tbody', '', ...rows))), p.dropped ? el('p', 'soft small', '"Not said" means the prompt leaves it out, so the model has to guess.') : null);
}
function show() {
  if (!$('text').value.trim()) return clear(); const r = checkShots($('text').value, $('names').value); if (!r.people.length) { $('stage').classList.add('ran'); return oops("I couldn't find a character. Name them the same way in every line, or type the name above."); }
  const n = r.people.reduce((s, p) => s + p.changes, 0), size = cardSize(r), draw = x => drawCard(x, r); put(countCard({ num: n, what: `${n === 1 ? 'change' : 'changes'} in ${r.shots.length} shots`, read: headline(r) + '.', buttons: [picture('same-jacket', size, draw)] }), el('div', '', ...r.people.map((p, i) => { const g = grid(p, r); if (i) g.classList.add('below'); return g; })));
}
$('text').oninput = $('names').oninput = show;
onDemo(() => { $('text').value = DEMO; show(); });
