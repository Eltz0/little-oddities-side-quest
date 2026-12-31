function one(r) {
  const size = cardSize(r), real = el('div', 'code');
  for (const p of r.parts) { if (!p.hidden) { real.append(p.text); continue; } const m = el('mark', 'sp', p.glyph.repeat(Math.min(p.count, 24))); m.title = `${p.count} \u00d7 ${p.code}`; real.append(m); if (p.count > 24) real.append(el('mark', '', `\u00d7${p.count}`)); }
  const verdict = el('div', `verdict dark ${r.level}`, el('p', 'where', `${r.name}, from ${r.app}`), el('h2', '', VERDICT[r.level]), el('p', '', r.flags.length ? `${r.flags.length} ${r.flags.length === 1 ? 'thing' : 'things'} to read` : 'It still installs code from a stranger. Look the package up before you trust it.'), row(picture('mcp-link-xray', size, x => drawCard(x, r))));
  const side = el('div', '', r.config.command ? el('h3', '', 'What the install window has room to show') : null, r.config.command ? el('div', 'code dialog', r.seen) : null, el('h3', '', r.config.command ? 'What it would run' : 'What it would connect to'), real, r.flags.length ? listOf(r.flags.map(f => bullet(f.level, f.title, f.why))) : null, el('details', 'small', el('summary', '', 'The whole config'), el('div', 'code', JSON.stringify(r.config, null, 2))));
  return el('div', 'found site', verdict, side);
}
function show() {
  const v = $('in').value; if (!v.trim()) return clear(); $('stage').classList.add('ran'); const found = readInput(v).map(inspect); if (!found.length) return oops("I couldn't find an install link in that. Right-click the button, copy the link address and paste it here."); $('result').replaceChildren(...found.map(one));
}
$('in').oninput = show;
onDemo(() => { $('in').value = EXAMPLES.tail(); show(); });
$('fine').onclick = () => { $('stage').scrollIntoView({ block: 'start' }); $('in').value = EXAMPLES.fine(); show(); };
