function show() {
  if (!$('text').value.trim()) return clear(); const r = findQuestions($('text').value), top = r.groups[0]; if (!r.questions) { $('stage').classList.add('ran'); return oops('No questions in there.'); }
  const again = top.asked > 1; put(countCard({ num: again ? top.asked + 'x' : r.questions, what: again ? `"${top.question}"` : 'questions, and nobody asked the same thing twice', read: `${r.questions} questions in ${r.comments} comments.`, buttons: again ? [picture('they-keep-asking', cardSize(r), x => drawCard(x, r))] : [] }),
    listOf(r.groups.slice(0, 40).map(g => el('li', '', el('div', 'times', String(g.asked)), el('div', '', el('h3', '', g.question), g.all.length > 1 ? el('ul', '', ...g.all.slice(1, 9).map(q => el('li', '', q))) : null)))));
}
$('text').oninput = show;
onDemo(() => { $('text').value = DEMO; show(); });
