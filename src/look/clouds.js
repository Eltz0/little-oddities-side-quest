// Clouds made of small lettered tiles. The page moves them, and saved pictures use the same ones.
const TILE = 12, ROW = 14, LETTERS = ' .:+xoXZ%#';
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const speckle = (a, b, s) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
function makeCloud(seed, wide, lime) { const r = seeded(seed), tall = wide * (.4 + r() * .1), n = 5 + Math.floor(r() * 3), puffs = []; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, size = tall * (.58 - .2 * Math.abs(u)) * (.85 + r() * .35); puffs.push([u * (wide / 2 - size * .7), -size * .55, size]); } puffs.push([(r() - .5) * wide * .26, -tall * .62, tall * .4]); return { seed, wide, tall, lime, puffs }; }
// cx and base say where the middle of its flat bottom sits. Inside a quiet box the tiles go faint, so words stay readable.
function drawCloud(ctx, c, cx, base, t = 0, quiet = [], strength = 1) {
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '500 9px "DM Mono", ui-monospace, monospace';
  for (let y = Math.floor((base - c.tall * 1.3) / ROW); y <= Math.ceil((base + ROW * 2) / ROW); y++) for (let x = Math.floor((cx - c.wide * .62) / TILE); x <= Math.ceil((cx + c.wide * .62) / TILE); x++) {
    const px = (x + .5) * TILE, py = (y + .5) * ROW, a = Math.round((px - cx) / TILE), b = Math.round((py - base) / ROW); let d = 0;
    for (const [ox, oy, size] of c.puffs) { const k = 1 - ((px - cx - ox) ** 2 + (py - base - oy) ** 2 * 1.1) / size ** 2; if (k > 0) d += k; }
    if (d <= 0) continue; if (py > base) d *= Math.max(0, 1 - (py - base) / 24); const h = speckle(a, b, c.seed); d += (h - .55) * .34 + Math.sin(t * 1.5 + h * 40) * .05;
    if (quiet.some(q => px > q[0] && px < q[2] && py > q[1] && py < q[3])) d *= .22; if (d < .08) continue;
    let l = Math.min(9, Math.floor(d * 8.2)); if (l > 7) l -= Math.floor(h * 997) % 4; const lit = c.lime && l > 3 && Math.sin(a * .55 + c.seed) * Math.sin(b * .7 + c.seed * .3) > .5, k = l / 9, low = (base - py) / c.tall < .2;
    ctx.fillStyle = `rgba(${lit ? '208,250,110' : low ? '190,220,250' : '244,250,255'},${(.14 + .72 * k) * strength})`; ctx.fillRect(x * TILE + .5, y * ROW + .5, TILE - 1, ROW - 1);
    if (LETTERS[l] !== ' ') { ctx.fillStyle = `rgba(${lit ? '72,104,10' : '50,112,184'},${(.4 + .5 * k) * strength})`; ctx.fillText(LETTERS[l], px, py + .5); }
  }
  ctx.restore();
}
