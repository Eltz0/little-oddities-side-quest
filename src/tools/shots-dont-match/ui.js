function show(list) {
  const out = $('out'); out.replaceChildren(); if (list.length < 3) { out.append(el('p', '', 'Add at least three stills, so there is something to compare with.')); return; }
  const r = compareShots(list.map(c => c.getContext('2d').getImageData(0, 0, W, H).data)); out.append(el('div', 'big', headline(r)));
  const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('shots-dont-match', cardSize(r), x => drawCard(x, r, list)); const row = el('div', 'row'); row.append(b); out.append(row);
  const strip = el('div'); strip.id = 'strip'; r.shots.forEach((s, i) => { const f = el('figure', s.why.length ? 'off' : ''); list[i].setAttribute('role', 'img'); list[i].setAttribute('aria-label', `Shot ${i + 1}`); f.append(list[i], el('figcaption', '', `Shot ${i + 1}: ${s.why.length ? s.why.join(', ') + ' than the rest' : 'fits'}`)); strip.append(f); }); out.append(strip);
}
const blank = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
onDrop($('drop'), $('file'), async files => { const list = [], bad = []; for (const f of files.slice(0, 60)) { try { const c = blank(), x = c.getContext('2d'), i = x.createImageData(W, H); i.data.set(pixelsOf(await openPicture(f), W, H)); x.putImageData(i, 0, 0); list.push(c); } catch (e) { bad.push(e.message); } } show(list); if (bad.length) $('out').prepend(el('p', '', bad.join('. '))); });
$('demo').onclick = () => show(Array.from({ length: 6 }, (_, k) => { const c = blank(); drawDemo(c.getContext('2d'), k); return c; }));
