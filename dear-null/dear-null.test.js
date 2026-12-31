'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const ctx = vm.createContext({ TextDecoder });
vm.runInContext(html.match(/<script id="core">([\s\S]*?)<\/script>/)[1] + ';this.api = { readCsv, writeCsv, judge, review, fixList, holdList, findColumn, DEMO };', ctx);
const { readCsv, writeCsv, judge, review, fixList, holdList, findColumn, DEMO } = ctx.api;
const plain = x => JSON.parse(JSON.stringify(x));
const text = parts => parts.map(p => p.text).join('');

test('csv: quotes, line breaks, semicolons, BOM, round trip', () => {
  const t = readCsv('\uFEFFName;Note\r\n"Ann ""AJ"" Lee";"two\nlines; here"\r\nBo;\r\n\r\n');
  assert.deepEqual(plain(t.columns), ['Name', 'Note']);
  assert.deepEqual(plain(t.rows), [['Ann "AJ" Lee', 'two\nlines; here'], ['Bo', '']]);
  assert.deepEqual(plain(readCsv(writeCsv(t))), plain(t));
  assert.deepEqual(plain(readCsv('a,b\n1\n').rows), [['1', '']]);
});

test('every common tag style finds its column', () => {
  const t = readCsv('First Name,Company Name,Email\nMaya,Harbour,m@a.example\n');
  for (const tag of ['{{first_name}}', '{{ contact.firstname }}', '{{firstName}}', '{first_name}', '*|FNAME|*', '%FIRST_NAME%', '[First Name]', '<<First Name>>', '{{first_name | default: "there"}}', '{{first_name|there}}']) {
    const m = review(t, '', `Hi ${tag},`).mails[0];
    assert.equal(text(m.body), 'Hi Maya,', tag);
    assert.equal(m.problems.length, 0, tag);
  }
  assert.equal(findColumn('company', ['First Name', 'Company Name']), 1);
});

test('fallbacks catch blanks', () => {
  const t = readCsv('first_name,email\n,a@a.example\nnull,b@a.example\n');
  for (const m of review(t, '', 'Hi {{first_name|there}},').mails) { assert.equal(text(m.body), 'Hi there,'); assert.equal(m.problems.length, 0); }
});

test('a tag with no column is the worst kind of email', () => {
  const m = review(readCsv('first_name\nMaya\n'), '', 'Hi {{first_name}}, love {{compnay}}').worst[0];
  assert.match(m.problems[0].why, /no "compnay" column/);
  assert.equal(review(readCsv('first_name\nMaya\n'), '', 'See [Appendix] and {x}').worst.length, 0);
});

test('judges names', () => {
  const why = (v, c = 'first_name') => (judge(v, c) || {}).why;
  const fix = (v, c = 'first_name') => (judge(v, c) || {}).fix;
  for (const ok of ['Maya', "D'Arcy", 'Jean-Luc', 'José', 'Li', 'Nguyễn', '美咲', 'DeShawn', 'Mary Ann', 'Noel']) assert.equal(why(ok), undefined, ok);
  assert.equal(fix('ROBERTO'), 'Roberto');
  assert.equal(fix('MCDONALD', 'last_name'), 'McDonald');
  assert.equal(fix("o'brien", 'last_name'), "O'Brien");
  assert.equal(fix('JosÃ©'), 'José');
  assert.equal(fix('Dr. Lena'), 'Lena');
  assert.equal(fix(' Maya '), 'Maya');
  for (const bad of ['', 'N/A', 'null', 'test', 'info', 'a@b.example', 'Dana (DO NOT CALL)', 'Tom & Sue', 'M.', 'Smith, Ann', 'Ann2']) { assert.ok(why(bad), bad); assert.equal(fix(bad), null, bad); }
  assert.equal(fix('Harbour Bikes, Inc.', 'company'), 'Harbour Bikes');
  assert.equal(fix('NORTH SHORE BAKERY', 'company'), 'North Shore Bakery');
  assert.equal(why('IBM', 'company'), undefined);
});

test('addresses: broken ones and repeats', () => {
  const r = review(readCsv('first_name,email\nA J,a@a.example\nMaya,nope\nMaya,A@A.example\n'), '', 'Hi {{first_name}}');
  assert.deepEqual(plain(r.worst.map(m => m.problems[0].why)), ["that address can't receive mail", 'already on row 2']);
});

test('the fixed list repairs what is certain and leaves out what is not', () => {
  const t = readCsv(DEMO), r = review(t, 'Quick question, {{first_name}}', 'Hi {{first_name}}, about {{company}}');
  const f = fixList(t, r), names = f.table.rows.map(x => x[0]);
  assert.deepEqual(plain(names), ['Maya', 'Roberto', 'José', 'Priya', 'Aiko']);
  assert.equal(f.table.rows[1][1], 'Tidewater Shipping Holdings');
  assert.equal(f.held + f.table.rows.length, t.rows.length);
  assert.equal(review(f.table, 'Quick question, {{first_name}}', 'Hi {{first_name}}, about {{company}}').worst.length, 0);
  assert.equal(holdList(t, r).rows.length, f.held);
  assert.equal(t.rows[4][0], 'ROBERTO');
});

test('columns the template never uses are left alone', () => {
  const t = readCsv('first_name,city,email\nMaya,PARIS  WEST,m@a.example\n'), r = review(t, '', 'Hi {{first_name}}');
  assert.equal(r.worst.length, 0);
  assert.equal(fixList(t, r).table.rows[0][1], 'PARIS  WEST');
});

test('the page cannot call home', () => {
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=|fetch\(|XMLHttpRequest|sendBeacon/);
});
