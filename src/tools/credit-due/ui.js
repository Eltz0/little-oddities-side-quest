function show() {
  const out = $('out'); out.replaceChildren(); const l = checkCredits($('text').value, { money: $('money').checked, changed: $('changed').checked }); if (!l.length) return; out.append(el('div', 'big', headline(l)));
  for (const c of l) { const d = el('div', 'item'); d.append(el('p', c.level, c.title), el('p', 'soft', [c.creator ? `by ${c.creator}` : 'no name', c.licence || 'no licence', c.has.source ? 'has a link' : 'no link'].join(', '))); [...c.stop.map(t => ['stop', t]), ...c.ask.map(t => ['ask', t])].forEach(([k, t]) => d.append(el('p', k, t))); if (c.level === 'good') d.append(el('p', 'good', 'Complete.')); out.append(d); }
  const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('credit-due', cardSize(l), x => drawCard(x, l)); const row = el('div', 'row'); row.append(b); out.append(row);
}
for (const id of ['text', 'money', 'changed']) $(id).oninput = show;
$('demo').onclick = () => { $('text').value = DEMO; show(); };
