function findRepeats(text, least = .45, wpm = 150) {
  const list = sentencesIn(text); let n = 0;
  const all = list.map(s => { const from = n / wpm * 60; n += wordsIn(s).length; return { text: s, from }; });
  const like = alikeness(list), pairs = [];
  // Each sentence points back to the earlier one it is closest to.
  for (let j = 1; j < list.length; j++) { let best = null; for (let i = 0; i < j; i++) { const s = like(i, j); if (s >= least && (!best || s > best.score)) best = { a: i, b: j, score: s }; } if (best) pairs.push(best); }
  // Sentences that lead back to the same place are one point.
  const home = list.map((_, i) => i); pairs.forEach(p => { home[p.b] = home[p.a]; });
  const groups = [...new Set(pairs.map(p => home[p.b]))].map(h => ({ first: h, times: home.filter(x => x === h).length, at: home.flatMap((x, i) => (x === h ? [i] : [])) })).sort((x, y) => y.times - x.times);
  return { all, pairs, groups, length: n / wpm * 60, wasted: pairs.reduce((s, p) => s + wordsIn(list[p.b]).length, 0) / wpm * 60 };
}
const headline = r => (!r.pairs.length ? 'You said everything once.' : r.groups[0].times > 2 ? `You made one point ${r.groups[0].times} times` : `You repeated yourself ${r.pairs.length === 1 ? 'once' : r.pairs.length + ' times'}`);

const DEMO = `Most people think sharks are dangerous. The truth is that a vending machine kills more people than a shark does. Sharks have been around longer than trees. They can smell one drop of blood in a swimming pool. But their eyesight is what makes them hunters. A great white can see ten times better than you in dim water. Vending machines actually kill more people each year than sharks do. So why are we so afraid of them? One film changed everything in the summer of 1975. Beaches were empty for months. Fishermen started hunting them for sport. The number of large sharks fell by more than half. Sharks have been here longer than trees, and they survived five mass extinctions. We nearly finished them in fifty years. And remember, a vending machine is more likely to kill you than a shark. The film's author spent the rest of his life trying to protect them. He said he could never write that book today.`;

function cardSize(r) { return { w: 1200, h: 620 + (r.groups.length ? Math.min(3, r.groups[0].at.length) * 52 : 0) }; }
function drawCard(ctx, r) {
  const { w, h } = cardSize(r); ctx.fillStyle = '#f3f0fa'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#221a38'; ctx.font = `700 58px ${SERIF}`; ctx.fillText(headline(r), 56, 104);
  const base = 520, step = (w - 112) / r.all.length, x = i => 56 + step * (i + .5), hue = ['#d9480f', '#5b3fc4', '#0b7a75', '#b0356b', '#8a6100'];
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  r.pairs.forEach(p => { const g = r.groups.findIndex(y => y.at.includes(p.b)), a = x(p.a), b = x(p.b), rad = (b - a) / 2; ctx.strokeStyle = hue[g % hue.length]; ctx.beginPath(); ctx.ellipse((a + b) / 2, base - 14, rad, Math.min(rad, 350), 0, Math.PI, 0); ctx.stroke(); });
  r.all.forEach((s, i) => { const g = r.groups.findIndex(y => y.at.includes(i)); ctx.fillStyle = g < 0 ? '#b9b0d0' : hue[g % hue.length]; ctx.fillRect(x(i) - Math.min(step * .38, 16), base, Math.min(step * .76, 32), 22); });
  if (r.groups.length) { const g = r.groups[0]; let y = base + 88; g.at.slice(0, 3).forEach(i => { ctx.fillStyle = hue[0]; ctx.font = `700 28px ${SERIF}`; ctx.fillText(clock(r.all[i].from), 56, y); ctx.fillStyle = '#221a38'; ctx.font = `400 28px ${SERIF}`; ctx.fillText(clip(ctx, r.all[i].text, w - 210), 148, y); y += 52; }); }
}
