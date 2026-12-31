let turn = 0, votes = Array(PER).fill(null);
const copy = () => ({ headline: $('headline').value.trim() || 'Your headline goes here', sub: $('sub').value.trim(), cta: $('cta').value.trim(), brand: $('brand').value });
function draw() {
  const c = copy();
  $('grid').replaceChildren(...pick(turn).map((co, i) => {
    const s = el('div', 'site', el('div', 'logo', co.name), el('div', 'what', co.what), el('h2', '', rebrand(c.headline, c.brand, co.name)), el('p', '', rebrand(c.sub, c.brand, co.name))); Object.assign(s.style, { background: co.bg, color: co.fg, fontFamily: co.font });
    if (c.cta) { const b = el('span', 'cta', c.cta); Object.assign(b.style, { background: co.btn, color: co.on, borderRadius: co.round + 'px' }); s.append(b); }
    const cap = el('figcaption'); for (const [t, v] of [['Works for them', true], ["Doesn't", false]]) { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', votes[i] === v); b.setAttribute('aria-label', `${t}: ${co.name}`); b.onclick = () => { votes[i] = votes[i] === v ? null : v; [...cap.children].forEach((x, k) => x.setAttribute('aria-pressed', votes[i] === (k === 0))); $('score').textContent = verdict(votes); }; cap.append(b); }
    return el('figure', '', s, cap);
  }));
  $('score').textContent = verdict(votes); const m = markEmpty([c.headline, c.sub].filter(Boolean).join(' '));
  $('words').replaceChildren(...m.parts.map(p => (p.empty ? el('s', '', p.text) : p.text)), el('p', 'soft', m.empty ? `${m.empty} of ${m.words} words could be on any site. Try a number, a name, or the exact job you do.` : 'No stock phrases in there.'));
}
const again = () => { votes.fill(null); draw(); };
for (const id of ['headline', 'sub', 'cta', 'brand']) $(id).oninput = again;
$('shuffle').onclick = () => { turn++; again(); $('grid').scrollIntoView({ block: 'start' }); };
$('pic').onclick = () => { const now = pick(turn), c = copy(), v = [...votes]; savePicture('wrong-logo', framed(cardSize()), x => drawFramed(x, cardSize(), 'wrong-logo', y => drawCard(y, now, c, v))); };
$('demo').onclick = () => { for (const id of ['headline', 'sub', 'cta', 'brand']) $(id).value = $(id).defaultValue; again(); $('grid').scrollIntoView({ block: 'start' }); };
draw();
