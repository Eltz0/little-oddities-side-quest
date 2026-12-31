function show() {
  const r = findStart($('text').value, +$('wpm').value || 150); if (!r.list.length) return clear(); const draw = x => drawCard(x, r), spent = Object.entries(r.spent).map(([k, s]) => `${Math.max(1, Math.round(s))} seconds of ${LABEL[k] || 'other talk'}`).join(', ');
  const p = el('p', 'said'); r.list.slice(0, r.at + 6).forEach((s, i) => { const t = el(i === r.at && !r.never ? 'strong' : 'span', i < r.at || r.never ? s.kind || '' : '', s.text); t.title = clock(s.from); p.append(t, ' '); });
  const key = el('div', 'key', ...Object.keys(LABEL).filter(k => r.list.some(s => s.kind === k)).map(k => el('span', k, LABEL[k])));
  put(countCard({ num: r.never ? 'Never' : clock(r.start), what: r.never ? 'This never gets to the point.' : r.start < 1 ? 'It starts right away.' : 'is when your video actually starts', read: (r.timed ? '' : `Times are a guess from ${$('wpm').value} words a minute. `) + (spent && r.start >= 1 ? `Before that: ${spent}.` : ''), buttons: [picture('starts-at', cardSize(), draw)] }), view(cardSize(), draw, `${headline(r)}. ${spent}`), el('div', 'panel', key, p));
}
$('text').oninput = $('wpm').oninput = show;
onDemo(() => { $('text').value = DEMO; show(); });
