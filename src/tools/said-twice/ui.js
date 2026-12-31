function show() {
  if (!$('text').value.trim()) return clear(); const r = findRepeats($('text').value, $('how').value / 100), size = cardSize(r), draw = x => drawCard(x, r), top = r.groups[0], many = top && top.times > 2;
  put(countCard({ num: many ? top.times + 'x' : r.pairs.length, what: many ? 'You made the same point' + (r.groups.length > 1 ? `, and ${r.groups.length - 1} more got repeated` : '') : r.pairs.length === 1 ? 'point said twice' : r.pairs.length ? 'points said twice' : 'repeats. You said everything once.', read: r.pairs.length ? `Cutting the repeats saves about ${Math.round(r.wasted)} seconds.` : null, buttons: [picture('said-twice', size, draw)] }), view(size, draw, headline(r)),
    r.groups.length ? listOf(r.groups.map(g => el('li', 'pair', ...g.at.map(i => el('p', '', el('b', '', clock(r.all[i].from)), r.all[i].text))))) : null);
}
$('text').oninput = $('how').oninput = show;
onDemo(() => { $('text').value = DEMO; show(); });
