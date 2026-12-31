const STOP = new Set(`a an and are as at be but by can do does for from get has have how i if in into is it its just me more my no not of on one or our out so than that the their them then there these they this to up us was we what when which who will with you your you're we're it's all any every also about over`.split(' '));
const words = text => [...text.matchAll(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*%?/gu)].map(m => ({ w: m[0].toLowerCase().replace(/’/g, "'"), at: m.index, end: m.index + m[0].length }));
const MAX = 8;

// A phrase has to carry meaning: at least two words, at least one of them not filler,
// and not cut across a sentence.
function phrasesOf(text) {
  const list = words(text), found = new Map();
  for (let i = 0; i < list.length; i++) for (let n = 1; n <= MAX && i + n <= list.length; n++) {
    if (n > 1 && /[.!?:;\n|•]/.test(text.slice(list[i + n - 2].end, list[i + n - 1].at))) break;
    const run = list.slice(i, i + n).map(x => x.w), real = run.filter(w => !STOP.has(w));
    if (n < 2 || !real.length || (n === 2 && real.length < 2 && real[0].length < 6)) continue;
    const key = run.join(' ');
    if (!found.has(key)) found.set(key, []);
    found.get(key).push([i, n]);
  }
  return { list, found };
}

const trim = phrase => { const w = phrase.split(' '); while (w.length && STOP.has(w[w.length - 1])) w.pop(); while (w.length && STOP.has(w[0])) w.shift(); return w.join(' '); };

function compare(you, them) {
  const mine = phrasesOf(you), rivals = them.map(t => ({ name: t.name, ...phrasesOf(t.text) }));
  const crossed = new Array(mine.list.length).fill(0), shared = [];
  // Longest first, so "in one place" is not also listed as "one place".
  const keys = [...mine.found.keys()].sort((a, b) => b.split(' ').length - a.split(' ').length);
  for (const key of keys) {
    const who = rivals.filter(r => r.found.has(key)).map(r => r.name);
    if (!who.length) continue;
    const spots = mine.found.get(key), n = key.split(' ').length;
    const known = shared.find(s => ` ${s.phrase} `.includes(` ${key} `) && s.who.length >= who.length);
    if (!known) shared.push({ phrase: key, who, n });
    for (const [i] of spots) for (let k = 0; k < n; k++) crossed[i + k] = Math.max(crossed[i + k], who.length);
  }
  // Drop a short phrase when a longer one already tells the same story.
  const list = shared.filter(s => !shared.some(o => o !== s && o.n > s.n && o.who.length >= s.who.length && ` ${o.phrase} `.includes(` ${s.phrase} `)))
    // "save time and" says nothing that "save time" doesn't.
    .filter((s, _, all) => !all.some(o => o !== s && o.phrase === trim(s.phrase)))
    .sort((a, b) => b.who.length - a.who.length || b.n - a.n);
  const total = mine.list.length, gone = crossed.filter(Boolean).length;
  const theirs = new Set(rivals.flatMap(r => r.list.map(x => x.w)));
  const only = [...new Set(mine.list.map(x => x.w))].filter(w => !STOP.has(w) && !theirs.has(w) && w.length > 2);
  return { parts: paint(you, mine.list, crossed), shared: list, only, total, gone, percent: total ? Math.round(gone / total * 100) : 0, rivals: rivals.length };
}
// Cuts the text into kept and crossed-out pieces without losing a character.
function paint(text, list, crossed) {
  const parts = []; let at = 0;
  for (let i = 0; i < list.length;) {
    const on = !!crossed[i]; let j = i;
    while (j + 1 < list.length && !!crossed[j + 1] === on && !(on && /[.!?\n]/.test(text.slice(list[j].end, list[j + 1].at)))) j++;
    if (on) { if (list[i].at > at) parts.push({ text: text.slice(at, list[i].at) }); parts.push({ text: text.slice(list[i].at, list[j].end), gone: true }); at = list[j].end; }
    i = j + 1;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}
const headline = r => (r.percent === 0 ? 'Nothing crossed out. These words are yours.' : `${r.percent}% of your page is on a competitor's page too`);

const DEMO = {
  you: `The all-in-one platform for modern teams.\nSave time and close more deals with powerful automation. Get started in minutes, no credit card required.\nWe text your crew the job address at 6am, so nobody calls you from the wrong driveway.\nTrusted by teams of all sizes.`,
  them: [
    `Meet the all-in-one platform for modern teams that want to grow faster. Close more deals. No credit card required.`,
    `Save time with powerful automation. Trusted by teams of all sizes. Get started in minutes with our free plan, no credit card required.`,
    `Everything in one place. Powerful automation for busy teams, so you save time and get back to what matters. Get started in minutes.`,
  ],
};

function flow(ctx, parts, left, top, max, lh) {
  // Lays words out one by one and returns the boxes, so measuring and drawing agree.
  const out = []; let x = left, y = top; const space = ctx.measureText(' ').width;
  for (const p of parts) for (const piece of p.text.split(/(\n|\s+)/)) {
    if (!piece) continue;
    if (piece.includes('\n')) { x = left; y += lh * 1.35; continue; }
    if (/^\s+$/.test(piece)) { x += space; continue; }
    const w = ctx.measureText(piece).width;
    if (x + w > left + max && x > left && !/^[.,!?;:]/.test(piece)) { x = left; y += lh; }
    out.push({ text: piece, x, y, w, gone: p.gone }); x += w;
  }
  return { boxes: out, bottom: y };
}
const CARD = { w: 1200, pad: 64, size: 38, lh: 56 };
function drawCard(ctx, r, height) {
  const serif = TEXT;
  ctx.font = `400 ${CARD.size}px ${serif}`;
  const f = flow(ctx, r.parts, CARD.pad, 210, CARD.w - CARD.pad * 2, CARD.lh), h = Math.min(1500, f.bottom + 70);
  if (!height) return { w: CARD.w, h: Math.ceil(h) };
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, CARD.w, height);
  ctx.fillStyle = '#0b1016'; ctx.font = `600 46px ${serif}`; ctx.fillText(headline(r), CARD.pad, 104);
  ctx.fillStyle = '#dbe6f1'; ctx.fillRect(CARD.pad, 138, CARD.w - CARD.pad * 2, 3);
  ctx.font = `400 ${CARD.size}px ${serif}`; ctx.lineWidth = 4; ctx.strokeStyle = '#e0483c'; ctx.lineCap = 'round';
  const runs = [];
  f.boxes.forEach((b, i) => {
    ctx.fillStyle = b.gone ? '#8a97a5' : '#0b1016'; ctx.fillText(b.text, b.x, b.y);
    // One stroke per run of crossed-out words on a line, like a pen would.
    if (!b.gone || (i && f.boxes[i - 1].gone && f.boxes[i - 1].y === b.y)) return;
    let k = i; while (f.boxes[k + 1] && f.boxes[k + 1].gone && f.boxes[k + 1].y === b.y) k++;
    runs.push([b.x, f.boxes[k].x + f.boxes[k].w, b.y]);
  });
  for (const [x1, x2, y] of runs) { ctx.beginPath(); ctx.moveTo(x1 - 4, y - 10); ctx.lineTo(x2 + 4, y - 15); ctx.stroke(); }
}
