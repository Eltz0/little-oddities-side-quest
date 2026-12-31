// One picture for one question. r is what compare() gives back.
const cardSize = r => ({ w: 1200, h: 246 + r.rows.length * 112 });
function drawCard(ctx, r) {
  const { w, h } = cardSize(r); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); dark(ctx, 0, 0, w, 164, 0); ctx.fillStyle = '#fff'; ctx.font = `600 44px ${TEXT}`; ctx.fillText(fit(ctx, r.question, w - 100), 50, 78); ctx.fillStyle = '#c8f751'; ctx.font = `500 29px ${TEXT}`; ctx.fillText(fit(ctx, `${r.expected ? 'Should say' : 'Usually says'} ${r.usual}`, w - 100), 50, 126);
  r.rows.forEach((x, i) => { const y = 188 + i * 112; ctx.fillStyle = x.off ? '#a5241b' : '#55616f'; ctx.font = `600 25px ${TEXT}`; ctx.fillText(fit(ctx, x.label, 280), 50, y + 56); box(ctx, 350, y, w - 400, 96, [6, 24, 24, 24], x.off ? '#ffd3cb' : '#eaf2fb'); ctx.fillStyle = x.off ? '#651410' : '#0b1016'; ctx.font = `500 26px ${TEXT}`; const l = lines(ctx, x.answer.replace(/\s+/g, ' ') || 'No answer', w - 450, 2); l.forEach((t, k) => ctx.fillText(t, 376, y + (l.length === 1 ? 57 : 41) + k * 35)); });
  const off = r.rows.filter(x => x.off).length; ctx.fillStyle = off ? '#a5241b' : '#17683f'; ctx.font = `600 29px ${TEXT}`; ctx.fillText(off ? `${off} of ${r.rows.length} answers told a different story` : 'Every answer told the same story', 50, h - 22);
}
