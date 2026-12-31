// The receipt is 44 characters wide.
const receiptSize = lines => ({ w: 896, h: lines.length * 34 + 130 });
function drawReceipt(ctx, lines) {
  const { w, h } = receiptSize(lines), tooth = 16; ctx.fillStyle = '#fdfcf7'; ctx.beginPath(); ctx.moveTo(0, tooth); for (let x = 0; x < w; x += tooth * 2) { ctx.lineTo(x + tooth, 0); ctx.lineTo(x + tooth * 2, tooth); } ctx.lineTo(w, h - tooth); for (let x = w; x > 0; x -= tooth * 2) { ctx.lineTo(x - tooth, h); ctx.lineTo(x - tooth * 2, h - tooth); } ctx.closePath(); ctx.fill();
  const ink = { '': '#0b1016', bold: '#0b1016', dim: '#66727f', red: '#b3261e' }; ctx.font = `500 29px ${CODE}`; const cell = ctx.measureText('0').width, left = (w - cell * 44) / 2;
  lines.forEach((l, i) => { ctx.fillStyle = ink[l.style] || ink['']; if (l.style === 'bold') ctx.fillText(l.text, left + .7, 82 + i * 34); ctx.fillText(l.text, left, 82 + i * 34); });
}
// The saved picture puts the paper on the sky, with room around it.
const cardSize = lines => { const s = receiptSize(lines); return { w: s.w + 160, h: s.h + 170 }; };
function drawCard(ctx, lines) { const { w, h } = cardSize(lines), s = receiptSize(lines); drawSky(ctx, w, h); drawCloud(ctx, makeCloud(97, 300), 160, 90); drawCloud(ctx, makeCloud(388, 260, true), w - 130, 150); drawCloud(ctx, makeCloud(679, 340), w - 180, h - 40, 0, [[0, h - 60, w, h]], .8); ctx.textBaseline = 'alphabetic'; ctx.save(); ctx.translate((w - s.w) / 2, 60); drawReceipt(ctx, lines); ctx.restore(); sign(ctx, w, h, 'yes-receipt'); }
