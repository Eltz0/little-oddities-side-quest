// What the command says about its own made-up export. A test runs the command and checks that this still matches.
const DEMO = { name: 'lighthouse_final.mp4', length: 40, about: '1280 x 720, 30 fps', bad: 3,
  spans: [['black', 0, .8], ['black', 14, 14.1], ['black', 36.6, 40], ['frozen', 20, 28], ['frozen', 36.6, 40], ['silent', 30, 34.5]],
  found: [[0, 'stop', 'It opens on 0.80 seconds of black', 'People decide in the first second.'], [14, 'stop', 'A flash of black, 3 frames long', 'Usually a gap between two clips.'], [20, 'look', "The picture doesn't move for 8.0 seconds", 'Fine for a still or a title card. A problem if a clip froze.'], [30, 'stop', '4.5 seconds of silence', 'Is a clip muted, or is the music missing?'], [36, 'look', 'It ends on 3.4 seconds of black', 'Is the export range too long?']] };
const at = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const cardSize = () => ({ w: 1200, h: 660 });
function drawCard(ctx) {
  const { w, h } = cardSize(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#0b1016'; ctx.font = `600 50px ${TEXT}`; ctx.fillText(`${DEMO.bad} things to fix before you upload`, 50, 92);
  ['black', 'frozen', 'silent'].forEach((k, i) => { const y = 132 + i * 50, x = 160, bw = w - 210; ctx.fillStyle = '#55616f'; ctx.font = `500 20px ${CODE}`; ctx.fillText(k, 50, y + 27); box(ctx, x, y, bw, 40, 10, '#dbe8f5'); for (const [kind, a, b] of DEMO.spans) if (kind === k) { ctx.fillStyle = { black: '#0b1016', frozen: '#2a8fec', silent: '#e8a823' }[k]; ctx.fillRect(x + a / DEMO.length * bw, y, Math.max(5, (b - a) / DEMO.length * bw), 40); } });
  DEMO.found.forEach(([t, level, what], i) => { const y = 306 + i * 66; box(ctx, 50, y, w - 100, 56, 14, level === 'stop' ? '#ffd3cb' : '#fff0c9'); ctx.fillStyle = '#0b1016'; ctx.font = `500 21px ${CODE}`; ctx.fillText(at(t), 74, y + 35); ctx.font = `600 25px ${TEXT}`; ctx.fillText(what, 160, y + 37); });
}
