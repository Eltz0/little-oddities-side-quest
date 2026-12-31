let turn = 0;
onDemo(async () => {
  const mine = ++turn, bars = ['black', 'frozen', 'silent'].map(k => { const head = el('span', 'head'), strip = el('div', `strip ${k}`, ...DEMO.spans.filter(s => s[0] === k).map(([, a, b]) => { const i = el('i'); i.style.left = `${a / DEMO.length * 100}%`; i.style.width = `${(b - a) / DEMO.length * 100}%`; i.hidden = true; i.from = a; i.to = b; return i; }), head); return el('div', 'track', el('span', '', k), strip); });
  const tracks = el('div', 'tracks', ...bars, el('div', 'ends', el('span', '', '0:00'), el('span', '', at(DEMO.length)))), num = el('div', 'num long', '0:00'), list = el('ol', 'list below');
  put(el('div', 'count dark', el('p', 'where', DEMO.name), num, el('p', 'what', 'watching every frame')), el('div', '', tracks, list)); const left = [...DEMO.found];
  for (let s = 0; s <= DEMO.length; s += .5) {
    for (const h of tracks.querySelectorAll('.head')) h.style.left = `${s / DEMO.length * 100}%`;
    for (const i of tracks.querySelectorAll('i')) { i.hidden = s < i.from; i.style.setProperty('--seen', `${Math.min(100, Math.max(0, (s - i.from) / (i.to - i.from) * 100))}%`); }
    num.textContent = at(s); while (left.length && left[0][0] <= s) { const [t, level, what, why] = left.shift(); list.append(bullet(level, what, el('div', 'at', at(t)), why)); } await wait(45); if (mine !== turn) return;
  }
  tracks.querySelectorAll('.head').forEach(h => h.remove()); $('result').querySelector('.count').replaceWith(countCard({ where: DEMO.name, num: DEMO.bad, what: 'things to fix before you upload', read: `${at(DEMO.length)} long, ${DEMO.about}.`, buttons: [picture('last-look', cardSize(), drawCard)] }));
});
