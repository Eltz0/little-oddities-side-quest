// What every saved picture shares: the sky, rounded boxes and text that never runs over.
const TEXT = '"Plus Jakarta Sans", system-ui, "Segoe UI", sans-serif', CODE = '"DM Mono", ui-monospace, Consolas, monospace';
function box(ctx, x, y, w, h, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function fit(ctx, text, w) { if (ctx.measureText(text).width <= w) return text; let t = text; while (t && ctx.measureText(t.trimEnd() + '...').width > w) t = t.slice(0, -1); return t.trimEnd() + '...'; }
function lines(ctx, text, w, most = 9) { const out = []; let l = ''; for (const word of text.split(/\s+/)) { const n = l ? l + ' ' + word : word; if (l && ctx.measureText(n).width > w) { out.push(l); l = word; } else l = n; } if (l) out.push(l); return out.length <= most ? out.map(x => fit(ctx, x, w)) : [...out.slice(0, most - 1), fit(ctx, out.slice(most - 1).join(' '), w)]; }
function drawSky(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a5cc0'); g.addColorStop(.55, '#2a8fec'); g.addColorStop(1, '#8ccafb'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < w; x += TILE) ctx.fillRect(x, 0, 1, h); for (let y = 0; y < h; y += ROW) ctx.fillRect(0, y, w, 1);
}
function dark(ctx, x, y, w, h, r = 26) { const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#26303b'); g.addColorStop(1, '#0b1016'); box(ctx, x, y, w, h, r, g); }
function sign(ctx, w, h, name) { ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#0b1016'; ctx.font = `600 24px ${TEXT}`; ctx.fillText(name, 48, h - 26); const n = ctx.measureText(name).width; ctx.font = `500 17px ${CODE}`; ctx.fillStyle = '#0b2f5e'; ctx.fillText('free and open source', 48 + n + 16, h - 27); const t = 'little oddities'; ctx.fillText(t, w - 48 - ctx.measureText(t).width, h - 27); }
// A tool draws its own result. The frame puts the sky behind it and the name under it.
const framed = size => ({ w: size.w + 96, h: size.h + 136 });
function drawFramed(ctx, size, name, draw) {
  const { w, h } = framed(size); drawSky(ctx, w, h); drawCloud(ctx, makeCloud(97, 300), 240, 70); drawCloud(ctx, makeCloud(388, 260, true), w - 190, 76); drawCloud(ctx, makeCloud(679, 340), w - 270, h - 36, 0, [[0, h - 54, w, h]], .8);
  ctx.textBaseline = 'alphabetic'; ctx.save(); ctx.beginPath(); ctx.roundRect(48, 56, size.w, size.h, 26); ctx.clip(); ctx.translate(48, 56); draw(ctx); ctx.restore(); sign(ctx, w, h, name);
}
