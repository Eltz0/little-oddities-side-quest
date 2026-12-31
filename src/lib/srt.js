const toSeconds = t => t.replace(',', '.').split(':').reduce((s, x) => s * 60 + parseFloat(x), 0);
function readSrt(text) {
  const cues = [];
  for (const block of text.replace(/^\uFEFF/, '').replace(/\r/g, '').split(/\n{2,}/)) {
    const m = block.match(/((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d+:)?\d{1,2}:\d{2}[.,]\d{1,3})[^\n]*\n?([\s\S]*)/);
    if (m) cues.push({ from: toSeconds(m[1]), to: toSeconds(m[2]), text: m[3].replace(/<[^>]+>/g, '').trim() });
  }
  return cues;
}
const stamp = s => { const ms = Math.round(s * 1000), p = (n, k = 2) => String(n).padStart(k, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
const writeSrt = cues => cues.map((c, i) => `${i + 1}\n${stamp(c.from)} --> ${stamp(c.to)}\n${c.text}\n`).join('\n');
