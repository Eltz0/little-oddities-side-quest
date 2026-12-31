'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { compareShots, headline, W, H } = load(__dirname, 'compareShots', 'headline', 'W', 'H');
const flat = (r, g, b) => { const d = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < d.length; i += 4) { const n = (i / 4 % 7) - 3; d[i] = r + n; d[i + 1] = g + n; d[i + 2] = b + n; d[i + 3] = 255; } return d; };
const why = (r, i) => [...r.shots[i].why].join();

test('matching shots all belong', () => assert.equal(headline(compareShots([flat(150, 110, 80), flat(154, 112, 82), flat(147, 108, 80), flat(151, 111, 78)])), 'These all belong together'));
test('names the odd shot and says what is wrong with it', () => {
  const r = compareShots([flat(150, 110, 80), flat(154, 112, 82), flat(90, 110, 150), flat(151, 111, 78)]); assert.equal(headline(r), "Shot 3 doesn't belong"); assert.match(why(r, 2), /cooler/);
  assert.match(why(compareShots([flat(150, 110, 80), flat(154, 112, 82), flat(60, 40, 28), flat(151, 111, 78)]), 2), /darker/);
  assert.match(why(compareShots([flat(150, 110, 80), flat(154, 112, 82), flat(113, 110, 107), flat(151, 111, 78)]), 2), /washed out/);
  assert.match(why(compareShots([flat(120, 118, 118), flat(122, 120, 120), flat(110, 140, 110), flat(121, 119, 119)]), 2), /greener/);
});
test('two odd shots', () => assert.equal(headline(compareShots([flat(150, 110, 80), flat(20, 10, 5), flat(154, 112, 82), flat(151, 111, 78), flat(250, 240, 235), flat(149, 110, 79)])), "Shots 2 and 5 don't belong"));
