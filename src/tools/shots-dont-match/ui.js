function show(list, bad = []) {
  if (list.length < 3) return oops(bad.length ? bad.join('. ') + '.' : 'Add at least three stills, so there is something to compare with.');
  const r = compareShots(list.map(c => c.getContext('2d').getImageData(0, 0, W, H).data)), size = cardSize(r), n = r.odd.length, strip = el('div'); strip.id = 'strip';
  r.shots.forEach((s, i) => { list[i].setAttribute('role', 'img'); list[i].setAttribute('aria-label', `Shot ${i + 1}`); strip.append(el('figure', s.why.length ? 'off' : '', list[i], el('figcaption', '', `Shot ${i + 1}: ${s.why.length ? s.why.join(', ') + ' than the rest' : 'fits'}`))); });
  put(countCard({ num: n, what: `of ${r.shots.length} shots ${n === 1 ? "doesn't" : "don't"} belong`, read: `${headline(r)}.${bad.length ? ' ' + bad.join('. ') + '.' : ''}`, buttons: [picture('shots-dont-match', size, x => drawCard(x, r, list))] }), strip);
}
const blank = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
onDrop($('drop'), $('file'), async files => { const list = [], bad = []; for (const f of files.slice(0, 60)) { try { const c = blank(), x = c.getContext('2d'), i = x.createImageData(W, H); i.data.set(pixelsOf(await openPicture(f), W, H)); x.putImageData(i, 0, 0); list.push(c); } catch (e) { bad.push(e.message); } } show(list, bad); });
onDemo(() => show(Array.from({ length: 6 }, (_, k) => { const c = blank(); drawDemo(c.getContext('2d'), k); return c; })));
