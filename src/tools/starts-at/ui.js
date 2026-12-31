function show() {
  const out = $('out'); out.replaceChildren();
  const r = findStart($('text').value, +$('wpm').value || 150);
  if (!r.list.length) return;
  out.append(el('div', 'big', headline(r)));
  const c = el('canvas', 'view'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${headline(r)}. ${Object.entries(r.spent).map(([k, s]) => `${Math.round(s)} seconds of ${LABEL[k] || 'other talk'}`).join(', ')}`);
  paintInto(c, cardSize(), x => drawCard(x, r)); out.append(c);
  const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('starts-at', cardSize(), x => drawCard(x, r)); const row = el('div', 'row'); row.append(b); out.append(row);
  out.append(el('h2', '', 'Why')); const key = el('div', 'key'); for (const k of Object.keys(LABEL)) if (r.list.some(s => s.kind === k)) key.append(el('span', k, LABEL[k])); out.append(key);
  const p = el('p', 'said'); r.list.slice(0, r.at + 6).forEach((s, i) => { const t = el(i === r.at ? 'strong' : 'span', s.kind || '', s.text); t.title = clock(s.from); p.append(t, ' '); }); out.append(p);
  if (!r.timed) out.append(el('p', 'soft', `Times are a guess from ${$('wpm').value} words a minute.`));
}
$('text').oninput = $('wpm').oninput = show;
$('demo').onclick = () => { $('text').value = DEMO; show(); };
