const W = 160, H = 90;
// Four numbers per still: how light, how warm, how green, how colorful.
function read(d) {
  let l = 0, warm = 0, tint = 0, sat = 0; const n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; l += Math.sqrt(light(d, i)) * 100; warm += (r - b) / 2.55; tint += (g - (r + b) / 2) / 2.55; sat += (Math.max(r, g, b) - Math.min(r, g, b)) / 2.55; }
  return { light: l / n, warm: warm / n, tint: tint / n, sat: sat / n };
}
const mid = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// The smallest difference a person would notice between two cuts, for each number.
const NOTICE = { light: 9, warm: 9, tint: 6, sat: 12 };
const SAYS = { light: ['darker', 'brighter'], warm: ['cooler', 'warmer'], tint: ['more magenta', 'greener'], sat: ['more washed out', 'more colorful'] };
function compareShots(list) {
  const all = list.map(read), base = {}, spread = {};
  for (const k of Object.keys(NOTICE)) { base[k] = mid(all.map(a => a[k])); spread[k] = Math.max(NOTICE[k], mid(all.map(a => Math.abs(a[k] - base[k]))) * 2.5); }
  const shots = all.map(a => { const why = Object.keys(NOTICE).map(k => ({ k, by: (a[k] - base[k]) / spread[k] })).filter(x => Math.abs(x.by) > 1).sort((x, y) => Math.abs(y.by) - Math.abs(x.by)); return { ...a, why: why.map(x => (Math.abs(x.by) > 2 ? 'much ' : '') + SAYS[x.k][x.by > 0 ? 1 : 0]), off: why.length ? Math.abs(why[0].by) : 0 }; });
  return { shots, base, odd: shots.map((s, i) => [s.off, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]) };
}
const list = l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0]);
const headline = r => (!r.odd.length ? 'These all belong together' : r.odd.length === 1 ? `Shot ${r.odd[0] + 1} doesn't belong` : r.odd.length > r.shots.length / 2 ? 'These look like different videos' : `Shots ${list([...r.odd].sort((a, b) => a - b).map(i => i + 1))} don't belong`);

function drawDemo(ctx, k) {
  // The same evening beach six times. Shot 4 came back too blue, shot 6 too bright.
  const a = ['#f0a36b', '#eea06c', '#f2a970', '#7fa3cf', '#ec9d66', '#ffe3c4'][k], b = ['#8a4a55', '#874a57', '#8f4d55', '#3b5580', '#824653', '#d9a598'][k], sea = ['#4b3a55', '#493a56', '#4f3d57', '#22395f', '#473653', '#a78a9c'][k];
  const g = ctx.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, b); g.addColorStop(1, a); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = sea; ctx.fillRect(0, 56, W, 34); ctx.fillStyle = '#ffe2a8'; ctx.beginPath(); ctx.arc(20 + k * 22, 50 - k % 3 * 6, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#1f1720'; if (k % 2) { ctx.fillRect(100 - k * 8, 40, 5, 34); ctx.beginPath(); ctx.arc(102 - k * 8, 37, 4, 0, 7); ctx.fill(); } else { ctx.beginPath(); ctx.moveTo(60 + k * 10, 66); ctx.lineTo(100 + k * 10, 66); ctx.lineTo(92 + k * 10, 74); ctx.lineTo(68 + k * 10, 74); ctx.fill(); }
}
function cardSize(r) { const n = Math.min(6, r.shots.length), rows = Math.ceil(n / 3); return { w: 1200, h: 150 + rows * 304 }; }
function drawCard(ctx, r, pics) {
  const { w, h } = cardSize(r); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#0b1016'; ctx.font = `600 52px ${SANS}`; ctx.fillText(headline(r), 45, 90);
  pics.slice(0, 6).forEach((p, i) => { const x = 45 + (i % 3) * 377, y = 130 + Math.floor(i / 3) * 304, s = r.shots[i]; ctx.drawImage(p, x, y, 356, 200); if (s.why.length) { ctx.strokeStyle = '#c2371c'; ctx.lineWidth = 8; ctx.strokeRect(x, y, 356, 200); } ctx.fillStyle = s.why.length ? '#c2371c' : '#55616f'; ctx.font = `${s.why.length ? 600 : 500} 25px ${SANS}`; ctx.fillText(clip(ctx, `${i + 1}  ${s.why.length ? s.why.slice(0, 2).join(', ') : 'fits'}`, 352), x, y + 244); });
}
