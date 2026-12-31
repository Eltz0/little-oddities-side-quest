'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { findRepeats, headline, DEMO } = load(__dirname, 'findRepeats', 'headline', 'DEMO');

test('the demo makes the vending machine point three times and the tree point twice', () => {
  const r = findRepeats(DEMO);
  assert.equal(r.groups.length, 2); assert.equal(headline(r), 'You made one point 3 times');
  assert.ok([...r.groups[0].at].every(i => /vending machine/i.test(r.all[i].text)));
  assert.ok([...r.groups[1].at].every(i => /trees/.test(r.all[i].text)));
});
test('sentences that share one word are not repeats', () => {
  assert.equal(findRepeats('The dog ran home. The dog ate dinner. A cat sat outside. Rain fell on the roof.').pairs.length, 0);
});
test('a stricter setting finds fewer', () => assert.ok(findRepeats(DEMO, .85).pairs.length < findRepeats(DEMO, .45).pairs.length));
test('word endings do not hide a repeat', () => assert.equal(findRepeats('The company fired its best engineers. Prices rose. Later the company was firing its best engineer.').pairs.length, 1));
test('nothing repeated, and nothing at all', () => { assert.equal(headline(findRepeats('One thing. Another matter entirely.')), 'You said everything once.'); assert.equal(findRepeats('').all.length, 0); });
