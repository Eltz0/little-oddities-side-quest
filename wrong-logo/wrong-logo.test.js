'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const ctx = vm.createContext({});
vm.runInContext(html.match(/<script id="core">([\s\S]*?)<\/script>/)[1] + ';this.api = { COMPANIES, PER, pick, markEmpty, rebrand, verdict };', ctx);
const { COMPANIES, PER, pick, markEmpty, rebrand, verdict } = ctx.api;
const struck = t => [...markEmpty(t).parts].filter(p => p.empty).map(p => p.text);

test('swaps the brand name, whole words only', () => {
  assert.equal(rebrand('Acme helps. Ask ACME, not Acmeville.', 'acme', 'Haul Yeah'), 'Haul Yeah helps. Ask Haul Yeah, not Acmeville.');
  assert.equal(rebrand('Try A+B (now)', 'A+B', '$& Co'), 'Try $& Co (now)');
  assert.equal(rebrand('Nothing to swap', ' ', 'X'), 'Nothing to swap');
});

test('strikes stock phrases and leaves real ones', () => {
  assert.deepEqual(struck('The all-in-one platform that helps you work smarter'), ['all-in-one platform', 'work smarter']);
  assert.deepEqual(struck('We empty septic tanks in Ohio within 24 hours'), []);
  assert.deepEqual(struck('Breakfast in Fastnet'), []);
  const text = 'Unlock seamless growth, fast.';
  assert.equal([...markEmpty(text).parts].map(p => p.text).join(''), text);
});

test('counts words', () => {
  const m = markEmpty('Save time and work smarter');
  assert.deepEqual([m.empty, m.words], [4, 5]);
});

test('verdicts', () => {
  assert.match(verdict([null, null]), /Tap under each/);
  assert.match(verdict([true, null]), /1 left/);
  assert.match(verdict([true, true]), /works for all 2/);
  assert.match(verdict([true, false]), /1 of 2/);
  assert.match(verdict([false, false]), /yours/);
});

test('every company comes up, six at a time, none twice on one screen', () => {
  const seen = new Set();
  for (let t = 0; t < 4; t++) { const names = [...pick(t)].map(c => c.name); assert.equal(new Set(names).size, PER); names.forEach(n => seen.add(n)); }
  assert.equal(seen.size, COMPANIES.length);
});

test('text on every fake site is readable', () => {
  const lum = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  for (const c of COMPANIES) { assert.ok(ratio(c.bg, c.fg) >= 4.5, c.name); assert.ok(ratio(c.btn, c.on) >= 4.5, c.name + ' button'); }
});

test('the page cannot call home', () => {
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=|fetch\(|XMLHttpRequest|sendBeacon/);
});
