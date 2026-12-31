'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { findStart, headline, DEMO } = load(__dirname, 'findStart', 'headline', 'DEMO');

test('the demo starts with the watch', () => {
  const r = findStart(DEMO);
  assert.match(r.list[r.at].text, /^This watch cost four dollars/);
  assert.ok(r.start > 25 && r.start < 45, String(r.start));
});
test('a video that opens on its point starts right away', () => {
  assert.equal(headline(findStart('This bridge fell down twice. The second time, someone filmed it. Subscribe for more.')), 'It starts right away.');
});
test('uses the times in captions', () => {
  const srt = '1\n00:00:00,000 --> 00:00:04,000\nHey guys, welcome\n\n2\n00:00:04,000 --> 00:00:08,000\nback to the channel.\n\n3\n00:00:20,000 --> 00:00:24,000\nThe lock opens in one second.\n\n4\n00:00:24,000 --> 00:00:26,000\nWatch.';
  const r = findStart(srt);
  assert.equal(r.timed, true); assert.equal(Math.round(r.start), 20);
});
test("uses the times in YouTube's transcript", () => {
  const r = findStart('0:00\nWhat is up everybody\n0:05\nDrop a like\n0:12\nThe lock opens in one second.\n0:15\nIt should take ten.');
  assert.equal(r.start, 12);
});
test('all talk and no start', () => {
  assert.equal(headline(findStart('Hey guys. Make sure to subscribe. Without further ado.')), 'This never gets to the point.');
  assert.equal(findStart('').list.length, 0);
});
test('one stray sentence between two plugs is not the start', () => {
  const r = findStart('Hey guys. It is raining. Hit the like button. Subscribe too, on this channel. The dam broke at noon. Nobody was told.');
  assert.match(r.list[r.at].text, /dam broke/);
});
