'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const ctx = vm.createContext({});
vm.runInContext(html.match(/<script id="core">([\s\S]*?)<\/script>/)[1] + ';this.api = { compare, headline, DEMO };', ctx);
const { compare, headline, DEMO } = ctx.api;
const run = (you, ...them) => JSON.parse(JSON.stringify(compare(you, them.map((text, i) => ({ name: 'c' + (i + 1), text })))));
const gone = r => r.parts.filter(p => p.gone).map(p => p.text);

test('crosses out shared phrases, keeps the rest', () => {
  const r = run('Save time today. We mend violins in Cork.', 'You will save time.');
  assert.deepEqual(gone(r), ['Save time']);
  assert.deepEqual([r.gone, r.total, r.percent], [2, 8, 25]);
  assert.ok(r.only.includes('violins') && !r.only.includes('save'));
});

test('never loses a character of your text', () => {
  for (const t of [DEMO.you, 'One.\n\n  Two, three four!  ', 'no match']) assert.equal(run(t, ...DEMO.them, 'two, three four').parts.map(p => p.text).join(''), t);
});

test('case, curly quotes and commas do not hide a match', () => {
  assert.equal(run('Don’t miss out', "DON'T MISS OUT").percent, 100);
  assert.deepEqual(gone(run('fast, friendly service', 'Fast friendly service')), ['fast, friendly service']);
});

test('filler words alone do not count', () => {
  assert.equal(run('It is what you do with it', 'this is what you do with it').gone, 0);
  assert.equal(run('of the best', 'of the rest').gone, 0);
});

test('phrases do not run across sentences', () => {
  assert.equal(run('We fix boats. Lunch is free', 'boats lunch').gone, 0);
});

test('lists the longest phrase once, most common first', () => {
  const r = run('no credit card required. close more deals', 'no credit card required', 'no credit card required, close more deals');
  assert.deepEqual(r.shared.map(s => s.phrase), ['no credit card required', 'close more deals']);
  assert.deepEqual(r.shared[0].who, ['c1', 'c2']);
});

test('other alphabets', () => {
  assert.equal(run('Быстрая доставка цветов', 'быстрая доставка пиццы').gone, 2);
});

test('empty and unique pages', () => {
  assert.equal(run('', 'x y').percent, 0);
  assert.match(headline(run('We mend violins', 'Save time')), /yours/);
});

test('demo', () => {
  const r = run(DEMO.you, ...DEMO.them);
  assert.ok(r.percent > 40 && r.percent < 70, String(r.percent));
  assert.ok(r.only.includes('driveway'));
});

test('long pages stay quick', () => {
  const page = Array.from({ length: 6000 }, (_, i) => 'word' + (i * 7919 % 900)).join(' ');
  const t = Date.now(); run(page, page.slice(500), page.slice(900)); assert.ok(Date.now() - t < 8000, `${Date.now() - t} ms`);
});

test('the page cannot call home', () => {
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=|fetch\(|XMLHttpRequest|sendBeacon/);
});
