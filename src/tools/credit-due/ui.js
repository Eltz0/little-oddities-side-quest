function show() {
  const l = checkCredits($('text').value, { money: $('money').checked, changed: $('changed').checked }); if (!l.length) return clear(); const n = l.filter(c => c.level === 'stop').length;
  put(countCard({ num: n, what: `of ${l.length} ${l.length === 1 ? 'credit needs' : 'credits need'} fixing`, read: n ? null : headline(l) + '.', buttons: [picture('credit-due', cardSize(l), x => drawCard(x, l))] }),
    listOf(l.map(c => bullet({ stop: 'stop', ask: 'look', good: 'good' }[c.level], c.title, el('div', 'soft small', [c.creator ? `by ${c.creator}` : 'no name', c.licence || 'no licence', c.has.source ? 'has a link' : 'no link'].join(', ')), ...[...c.stop, ...c.ask].map(t => el('div', '', t)), c.level === 'good' && 'Complete.'))));
}
for (const id of ['text', 'money', 'changed']) $(id).oninput = show;
onDemo(() => { $('text').value = DEMO; show(); });
