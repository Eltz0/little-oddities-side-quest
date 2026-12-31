const count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const ago = (t, now) => { const d = Math.floor((now - t) / 86400000); return d < 1 ? 'today' : d < 60 ? `${count(d, 'day')} ago` : `${count(Math.floor(d / 30), 'month')} ago`; };
const behind = c => { const d = Math.max(1, Math.round((c.newest.at - c.liar.at) / 86400000)); return `The one that promises to be final is ${count(d, 'day')} older than the newest.`; };
// A made-up project. "same" says which files hold the same thing.
function demoFiles(now) {
  const f = (rel, kb, days, same = rel) => ({ rel, dir: rel.slice(0, rel.lastIndexOf('/')), name: rel.slice(rel.lastIndexOf('/') + 1), size: kb * 1000, at: now - days * 86400000, same });
  return [f('exports/lighthouse.mp4', 2100, 12), f('exports/lighthouse_v2.mp4', 2140, 9), f('exports/lighthouse_final.mp4', 2160, 6), f('exports/lighthouse_FINAL_final_USE THIS ONE.mp4', 2170, 5), f('exports/lighthouse_final_v3 (1).mp4', 2160, 4, 'exports/lighthouse_final.mp4'), f('exports/lighthouse_v2_fixed.mp4', 2210, 1),
    f('thumbs/thumb_final.png', 300, 5), f('thumbs/thumb_final2.png', 310, 4), f('thumbs/thumb_new.png', 330, 2), f('music/tide.wav', 900, 14, 'tide'), f('music/tide copy.wav', 900, 13, 'tide'), f('./notes.txt', 2, 10)];
}
const grouped = (files, key) => { const m = new Map(); files.forEach(f => { const k = key(f); (m.get(k) || m.set(k, []).get(k)).push(f); }); return [...m.values()].filter(g => g.length > 1).map(g => g.sort((a, b) => a.at - b.at)); };
function cardSize(r) { const c = r.chains[0]; return { w: 1100, h: 250 + (c ? Math.min(6, c.files.length) * 62 + (c.liar ? 60 : 0) : 60) }; }
function drawCard(ctx, r, now) {
  const { w, h } = cardSize(r), c = r.chains[0]; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#0b1016'; ctx.font = `600 50px ${TEXT}`; ctx.fillText(r.finals ? `${r.finals} of ${r.count} files say "final"` : `${count(r.count, 'file')}, none called "final"`, 50, 92); if (!c) return;
  ctx.font = `500 26px ${TEXT}`; ctx.fillStyle = '#55616f'; ctx.fillText(fit(ctx, `${count(c.files.length, 'version')} of ${c.name}`, w - 100), 50, 138);
  c.files.slice(0, 6).forEach((f, i) => { const y = 176 + i * 62, on = f === c.newest; box(ctx, 50, y, w - 100, 54, 14, on ? '#c8f751' : f === c.liar ? '#ffd3cb' : '#f1f6fc'); ctx.fillStyle = f === c.liar ? '#7a1a14' : '#0b1016'; ctx.font = `${on ? 600 : 500} 25px ${TEXT}`; ctx.fillText(fit(ctx, f.name, w - 420), 72, y + 36); ctx.font = `500 19px ${CODE}`; const t = on ? 'newest, ' + ago(f.at, now) : ago(f.at, now); ctx.fillText(t, w - 72 - ctx.measureText(t).width, y + 34); });
  if (c.liar) { ctx.fillStyle = '#a5241b'; ctx.font = `600 27px ${TEXT}`; ctx.fillText(behind(c), 50, 176 + Math.min(6, c.files.length) * 62 + 46); }
}
