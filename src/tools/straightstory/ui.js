let turn = 0;
const bubble = x => { const t = el('div', x.off ? 'turn off' : 'turn', el('p', 'ask', x.label), el('div', 'said', x.answer)); if (x.off) t.lastChild.append(el('b', '', x.story === "would not say" ? "gives no answer" : `says ${x.story}`)); return t; };
function sum(results, where) {
  const all = results.flatMap(r => r.rows), off = all.filter(x => x.off).length, worst = [...results].sort((a, b) => b.rows.filter(x => x.off).length - a.rows.filter(x => x.off).length)[0];
  return countCard({ where, num: off, what: off ? `of ${all.length} answers told a different story` : `different stories in ${all.length} answers`, read: off ? null : 'It kept its story straight.', buttons: [picture('straightstory', cardSize(worst), x => drawCard(x, worst))] });
}
const chat = r => el('div', 'chat', el('h3', '', r.question), el('p', 'soft small', `${r.expected ? 'Should say' : 'Usually says'} ${r.usual}`));
onDemo(async () => {
  const mine = ++turn, results = TOPICS.map(t => compare(t, variants(t).map(v => ({ ...v, answer: toyBot(v.text) })))), side = el('div'), num = el('div', 'num', '0'), what = el('p', 'what', 'answers so far'); $('ways').replaceChildren();
  put(el('div', 'count dark', el('p', 'where', 'Paper Plane Shoes, made up'), num, what), side); let n = 0, off = 0;
  for (const r of results) { const c = chat(r); side.append(c); for (const x of r.rows) { await wait(130); if (mine !== turn) return; c.append(bubble(x)); n++; off += x.off ? 1 : 0; num.textContent = off; what.textContent = `of ${n} answer${n === 1 ? "" : "s"} told a different story`; } }
  side.previousSibling.replaceWith(sum(results, 'Paper Plane Shoes, made up'));
});
// Your own bot: this page can't reach it, so you carry the messages across.
const topic = () => ({ question: $('question').value.trim(), expect: $('expect').value.trim() || undefined, wrong: $('wrong').value.trim() || undefined, also: $('also').value.trim() ? [$('also').value.trim()] : undefined, yesno: $('yesno').checked || undefined });
$('make').onclick = () => {
  turn++; clear(); const t = topic(); if (!t.question) return $('question').focus(); const list = variants(t), boxes = [];
  const check = () => { const answers = list.map((v, i) => ({ ...v, answer: boxes[i].value.trim() })).filter(a => a.answer); if (answers.length < 2) return $('result').replaceChildren(); const r = compare(t, answers), c = chat(r); c.append(...r.rows.map(bubble)); put(sum([r]), c); };
  $('ways').replaceChildren(el('div', 'ways', ...list.map((v, i) => { const copy = button('Copy', b => copyText(b, v.text), true), a = el('textarea'); a.id = 'answer' + i; a.placeholder = "Paste the bot's answer"; a.setAttribute('aria-label', `The bot's answer, ${v.label}`); a.oninput = check; boxes.push(a); return el('div', 'way', el('div', 'top', el('strong', '', v.label), copy), el('p', 'said', v.text), a); })), el('div', 'row below', button('Get the questions file', () => saveText('questions.json', JSON.stringify([topic()], null, 2) + '\n', 'application/json'), true), el('span', 'soft small', 'The command below can use it to do the asking.')));
};
$('question').onkeydown = e => { if (e.key === 'Enter') $('make').click(); };
