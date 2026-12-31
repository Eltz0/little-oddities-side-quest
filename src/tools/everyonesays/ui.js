let count = 0;
function addBox(text = '') { count++; const id = 'c' + count, l = el('label', '', `Competitor ${count}`), t = el('textarea'); l.htmlFor = id; t.id = id; t.value = text; t.oninput = show; $('them').append(el('div', '', l, t)); }
function show() {
  const them = [...document.querySelectorAll('#them textarea')].map((t, i) => ({ name: `Competitor ${i + 1}`, text: t.value })).filter(t => t.text.trim()); if (!$('you').value.trim() || !them.length) return clear();
  const r = compare($('you').value, them), size = drawCard(el('canvas').getContext('2d'), r), lists = el('div', 'halves');
  if (r.shared.length) lists.append(el('div', '', el('h3', '', 'Everyone says'), el('ol', 'said-by', ...r.shared.slice(0, 40).map(s => el('li', '', el('span', '', s.phrase), el('span', '', s.who.length === r.rivals && r.rivals > 1 ? `all ${r.rivals} of them` : s.who.join(', ')))))));
  if (r.only.length) lists.append(el('div', '', el('h3', '', 'Only you say'), el('div', 'mine', ...r.only.slice(0, 60).map(w => el('span', '', w)))));
  put(countCard({ num: r.percent + '%', what: r.percent ? "of your page is on a competitor's page too" : 'crossed out. These words are yours.', buttons: [picture('everyonesays', size, x => drawCard(x, r, size.h))] }), el('div', 'panel copy', ...r.parts.map(p => (p.gone ? el('s', '', p.text) : p.text))), lists);
}
$('you').oninput = show; $('more').onclick = () => addBox();
onDemo(() => { $('you').value = DEMO.you; $('them').replaceChildren(); count = 0; DEMO.them.forEach(addBox); show(); });
addBox(); addBox();
