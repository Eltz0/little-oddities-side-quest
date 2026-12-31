'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { findLoop, headline, advice, gap, W, H } = load(__dirname, 'findLoop', 'headline', 'advice', 'gap', 'W', 'H');
// A bright bar that travels around in a circle every "period" frames.
const frame = x => { const d = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const k = (y * W + i) * 4, near = Math.min(Math.abs(i - x), W - Math.abs(i - x)), v = Math.max(0, 255 - near * 14); d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; } return d; };
const clip = (n, period) => Array.from({ length: n }, (_, i) => ({ t: i / 12, d: frame((i / period * W) % W) }));

test('black against white is as different as it gets', () => { const a = new Uint8ClampedArray(16), b = new Uint8ClampedArray(16).fill(255); assert.ok(Math.abs(gap(a, b) - 100) < .01); assert.equal(gap(a, a), 0); });
test('a full circle loops', () => { const r = findLoop(clip(36, 36)); assert.ok(r.times <= 2, String(r.times)); assert.match(headline(r), /^It loops/); });
test('a clip that runs on too long gets a cut that loops', () => {
  const r = findLoop(clip(44, 36)); assert.ok(r.times > 2); assert.ok(r.best.times <= 2); const kept = Math.round((r.best.to - r.best.from) * 12) + 1; assert.ok(kept >= 35 && kept <= 38, String(kept)); assert.match(advice(r), /and it loops/);
});
test('a clip that never comes back says so', () => { const r = findLoop(Array.from({ length: 30 }, (_, i) => ({ t: i / 12, d: new Uint8ClampedArray(W * H * 4).fill(i * 8) }))); assert.ok(r.best.times > 2); assert.match(advice(r), /still jumps|No cut/); });
