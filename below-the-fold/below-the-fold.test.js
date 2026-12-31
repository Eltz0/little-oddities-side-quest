'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { checkDescription, headline, DEMO } = load(__dirname, 'checkDescription', 'headline', 'DEMO');
const why = (t, len) => [...checkDescription(t, len).bad].map(b => `${b.what}: ${b.why}`).join(' | ');
const good = 'We climb a lighthouse whose keeper vanished in 1912.\n\n0:00 The ladder\n2:10 The lamp room\n5:00 The log book\n\nMap: https://maps.example/harbour';

test('a good description passes', () => { assert.equal(headline(checkDescription(good, '9:00')), 'Ready to publish'); });
test('chapter rules', () => {
  assert.match(why(good.replace('0:00', '0:05')), /start at 0:00/); assert.match(why('A\n0:00 One\n1:00 Two'), /at least three/); assert.match(why(good.replace('5:00', '1:00')), /out of order/);
  assert.match(why(good.replace('5:00', '2:15')), /shorter than 10/); assert.match(why(good, '5:04'), /shorter than 10/); assert.match(why(good, '4:00'), /past the end/); assert.match(why('A film\n0:00 One\n1:00\n2:00 Three'), /no name/); assert.equal(why('A film\n00:00 One\n01:00 Two\n1:02:00 Three'), '');
});
test('times inside a sentence are not chapters', () => assert.equal(checkDescription('At 2:10 the lamp goes out. See 3:00 too.').chapters.length, 0));
test('links and hashtags', () => {
  assert.match(why('Buy at www.shop.com/x now'), /www\.shop\.com\/x has no https/); assert.equal(why('Buy at https://shop.com/x or mail me@shop.com now'), ''); const tags = n => 'A film ' + Array.from({ length: n }, (_, i) => '#t' + i).join(' '); assert.equal(why(tags(60)), ''); assert.match(why(tags(61)), /ignore every hashtag/);
});
test('the visible part is short, whole words, and judged', () => { const r = checkDescription('word '.repeat(60)); assert.ok(r.shown.length <= 100 && /word$/.test(r.shown) && r.hidden); assert.match(why(DEMO, '12:34'), /mostly a link/); assert.match(why('Hey guys, welcome back'), /warm-up/); });
test('things YouTube refuses', () => { assert.match(why('a < b'), /won't save/); assert.match(why('x'.repeat(5001)), /too long/); });
