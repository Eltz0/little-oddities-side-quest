const W = 96, H = 96;
// How different two frames look, 0 to 100.
function gap(a, b) { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) * .3 + Math.abs(a[i + 1] - b[i + 1]) * .59 + Math.abs(a[i + 2] - b[i + 2]) * .11; return s / (a.length / 4) / 2.55; }
const middle = l => { const s = [...l].sort((a, b) => a - b); return s[s.length >> 1] || 0; };
// frames: [{ t, d }] in order. The jump is measured in "normal steps", so a busy clip is allowed a bigger one.
function findLoop(frames) {
  const steps = frames.slice(1).map((f, i) => gap(frames[i].d, f.d)), usual = Math.max(.4, middle(steps)), n = frames.length;
  const jump = gap(frames[n - 1].d, frames[0].d), first = Math.max(1, Math.floor(n * .15)), last = Math.max(1, Math.floor(n * .4));
  // Try ending a little earlier, or starting a little later, and keep most of the clip.
  let best = { a: 0, b: n - 1, size: jump };
  for (let a = 0; a < first; a++) for (let b = n - last; b < n; b++) if (b > a + 1) { const size = gap(frames[b].d, frames[a].d), cost = size + (a + (n - 1 - b)) / n * usual * 1.5; if (cost < best.size + (best.a + (n - 1 - best.b)) / n * usual * 1.5) best = { a, b, size }; }
  return { usual, jump, times: jump / usual, best: { from: frames[best.a].t, to: frames[best.b].t, a: best.a, b: best.b, times: best.size / usual }, still: middle(steps) < .15 };
}
const headline = r => (r.times <= 2 ? 'It loops. The jump is close to a normal frame.' : `It jumps ${Math.round(r.times)} times harder than a normal frame`);
const advice = r => (r.times <= 2 ? 'Watch it once, then leave it as it is.' : r.best.times <= 2 ? `Cut it from ${r.best.from.toFixed(2)} to ${r.best.to.toFixed(2)} seconds and it loops.` : r.best.times < r.times * .7 ? `The best cut is ${r.best.from.toFixed(2)} to ${r.best.to.toFixed(2)} seconds. It still jumps, but ${Math.round(r.best.times)} times instead of ${Math.round(r.times)}.` : 'No cut fixes it. Try a short crossfade, or generate the clip with the same first and last frame.');

// A made-up clip: a boat bobs past a moon. It drifts on after the loop point, so the end doesn't meet the start.
function drawDemo(ctx, t, s = W) {
  const k = s / 96, p = t / 3 * Math.PI * 2; ctx.fillStyle = '#1b2452'; ctx.fillRect(0, 0, s, s); ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(70 * k, 24 * k, 9 * k, 0, 7); ctx.fill();
  const x = (48 + Math.sin(p) * 22) * k, y = (62 + Math.cos(p * 2) * 2) * k; ctx.fillStyle = '#e9573f'; ctx.beginPath(); ctx.moveTo(x - 14 * k, y); ctx.lineTo(x + 14 * k, y); ctx.lineTo(x + 9 * k, y + 8 * k); ctx.lineTo(x - 9 * k, y + 8 * k); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - 2 * k); ctx.lineTo(x, y - 24 * k); ctx.lineTo(x + 12 * k, y - 2 * k); ctx.fill();
  ctx.fillStyle = '#2f7fb0'; ctx.beginPath(); ctx.moveTo(0, s); for (let i = 0; i <= 24; i++) ctx.lineTo(i / 24 * s, (70 + Math.sin(i / 24 * Math.PI * 4 + p) * 2.5) * k); ctx.lineTo(s, s); ctx.fill();
}
function cardSize() { return { w: 1200, h: 720 }; }
function drawCard(ctx, r, pics) {
  const { w, h } = cardSize(); ctx.fillStyle = '#0b1016'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffffff'; ctx.font = `700 46px ${SANS}`; ctx.fillText(clip(ctx, headline(r), w - 100), 50, 86);
  const bw = 352, names = ['Last frame', 'First frame', 'Both at once'];
  pics.forEach((p, i) => { const x = 50 + i * (bw + 22), pw = p.naturalWidth || p.width, ph = p.naturalHeight || p.height, z = Math.max(bw / pw, 420 / ph); ctx.save(); ctx.beginPath(); ctx.rect(x, 130, bw, 420); ctx.clip(); ctx.drawImage(p, x + (bw - pw * z) / 2, 130 + (420 - ph * z) / 2, pw * z, ph * z); ctx.restore(); });
  const x = 50 + 2 * (bw + 22), z = p => Math.max(bw / p.width, 420 / p.height); ctx.save(); ctx.beginPath(); ctx.rect(x, 130, bw, 420); ctx.clip(); pics.forEach((p, i) => { ctx.globalAlpha = i ? .5 : 1; ctx.drawImage(p, x + (bw - p.width * z(p)) / 2, 130 + (420 - p.height * z(p)) / 2, p.width * z(p), p.height * z(p)); }); ctx.restore();
  ctx.fillStyle = '#aebccb'; ctx.font = `500 26px ${SANS}`; names.forEach((n, i) => ctx.fillText(n, 50 + i * (bw + 22), 590)); ctx.fillStyle = '#c8f751'; ctx.font = `600 32px ${SANS}`; wrap(ctx, advice(r), w - 100).slice(0, 2).forEach((l, i) => ctx.fillText(l, 50, 648 + i * 40));
}
