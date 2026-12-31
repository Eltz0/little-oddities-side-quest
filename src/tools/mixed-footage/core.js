const shown = c => [['size', c.size], ['fps', `${c.uneven ? '~' : ''}${c.fps} fps`], ['color', c.color === 'normal' ? 'normal color' : c.color], ['sound', c.sound === 'none' ? 'no sound' : c.sound + 'Hz']];
const timeline = r => `${r.common.size}, ${r.common.fps} fps, ${r.common.color} color${r.common.sound === 'none' ? '' : `, ${r.common.sound}Hz sound`}`;
const american = t => t.replace(/olour/g, 'olor');
const cardSize = r => ({ w: 1200, h: 190 + Math.min(7, r.list.length) * 86 + 20 });
function drawCard(ctx, r) {
  const { w, h } = cardSize(r); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#0b1016'; ctx.font = `600 48px ${TEXT}`; ctx.fillText(r.trouble ? `${r.trouble} of ${r.list.length} clips need converting` : 'These clips go together', 50, 90); ctx.fillStyle = '#55616f'; ctx.font = `500 26px ${TEXT}`; ctx.fillText(`Most of it is ${timeline(r)}`, 50, 136);
  [...r.list].sort((a, b) => (a.level === 'stop' ? 0 : a.level === 'look' ? 1 : 2) - (b.level === 'stop' ? 0 : b.level === 'look' ? 1 : 2)).slice(0, 7).forEach((c, i) => { const y = 170 + i * 86; box(ctx, 50, y, w - 100, 76, 16, c.level === 'stop' ? '#ffd3cb' : c.level === 'look' ? '#fff0c9' : '#f1f6fc'); ctx.fillStyle = '#0b1016'; ctx.font = `600 24px ${TEXT}`; ctx.fillText(fit(ctx, c.name, 340), 72, y + 46); ctx.font = `500 21px ${TEXT}`; ctx.fillStyle = '#3b4652'; const l = lines(ctx, american(c.why.map(x => x[1])[0] || 'Fits.'), w - 540, 2); l.forEach((t, k) => ctx.fillText(t, 440, y + (l.length === 1 ? 45 : 33) + k * 27)); });
}
