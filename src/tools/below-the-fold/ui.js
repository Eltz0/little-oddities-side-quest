function show() {
  if (!$('text').value.trim()) return clear(); const r = checkDescription($('text').value, $('length').value), size = cardSize(r), n = r.bad.length;
  const seen = el('div', 't', r.shown); if (r.hidden) seen.append(' ', el('b', '', '...more')); const fake = el('div', 'fake', el('b', '', '1.2K views  2 hours ago'), seen);
  const good = r.chapters.length && !r.bad.some(b => /Chapters won't/.test(b.what)) ? `Your ${r.chapters.length} chapters follow YouTube's rules.` : null;
  put(countCard({ num: n, what: n ? `${n === 1 ? 'thing' : 'things'} to fix before you publish` : 'things to fix. It is ready to publish.', read: good, buttons: [picture('below-the-fold', size, x => drawCard(x, r))] }), el('div', '', fake, el('div', 'below', listOf(r.bad.map(b => bullet('stop', b.what, b.why))))));
}
$('text').oninput = $('length').oninput = show;
onDemo(() => { $('text').value = DEMO; $('length').value = '12:34'; show(); });
