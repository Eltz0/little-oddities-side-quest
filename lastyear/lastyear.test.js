'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { parseDate, readHtml, readSource, check, checkLine, checkSecurityTxt } = require('./lib.js');

const NY = new Date('2027-01-01T00:00:00Z');
const kinds = (line, now = NY) => checkLine(line, now).map(f => f.kind);
const run = (...args) => new Promise(done => execFile(process.execPath, [path.join(__dirname, 'lastyear.js'), ...args], { env: { ...process.env, FORCE_COLOR: '' } }, (e, out, err) => done({ code: e ? e.code : 0, out, err })));

test('reads dates the ways people write them', () => {
  const iso = s => parseDate(s).toISOString().slice(0, 10);
  assert.equal(iso('December 26, 2026'), '2026-12-26');
  assert.equal(iso('5th Dec 2026'), '2026-12-05');
  assert.equal(iso('2026-02-03'), '2026-02-03');
  assert.equal(iso('February 2028'), '2028-02-29');
  assert.equal(iso('Q3 2026'), '2026-09-30');
  assert.equal(iso('2026'), '2026-12-31');
});

test('footer years', () => {
  assert.deepEqual(kinds('© 2026 Marlow'), ['footer']);
  assert.deepEqual(kinds('Copyright 2019-2026 Marlow'), ['footer']);
  assert.deepEqual(kinds('© 2019-2027 Marlow'), []);
  assert.deepEqual(kinds('© 2019 - present Marlow'), []);
  assert.deepEqual(kinds('© 2027 Marlow'), []);
});

test('deadlines count only once the day is over', () => {
  assert.deepEqual(kinds('Offer ends December 31, 2026'), ['deadline']);
  assert.deepEqual(kinds('Offer ends January 1, 2027'), []);
  assert.deepEqual(kinds('Register by Friday, 5 December 2026'), ['deadline']);
  assert.deepEqual(kinds('The early bird ended December 1, 2026'), []);
});

test('promises', () => {
  assert.deepEqual(kinds('Android app coming Q4 2026'), ['promise']);
  assert.deepEqual(kinds('Shipping in March 2026'), ['promise']);
  assert.deepEqual(kinds('Android app coming Q1 2027'), []);
  assert.deepEqual(kinds('Published in March 2024, available since 2023'), []);
});

test('seasonal offers', () => {
  assert.deepEqual(kinds('Black Friday: 30% off'), ['season']);
  assert.deepEqual(kinds('Black Friday: 30% off', new Date('2026-11-20T00:00:00Z')), []);
  assert.deepEqual(kinds('New Year sale, 20% off'), []);
  assert.deepEqual(kinds('How Black Friday began'), []);
});

test('titles: last year is stale, an old archive page is not', () => {
  const page = t => check(readHtml(`<title>${t}</title>`), NY).map(f => f.kind);
  assert.deepEqual(page('Best CRMs of 2026'), ['title']);
  assert.deepEqual(page('Best CRMs of 2027'), []);
  assert.deepEqual(page('Conference recap 2019'), []);
  assert.deepEqual(page('2025 vs 2027'), []);
});

test('structured data, scripts, comments and post dates', () => {
  const html = `<!-- offer ends May 1, 2020 --><script>var x = "offer ends May 1, 2020"</script><time>ends May 1, 2020</time>
    <script type="application/ld+json">{"offers":[{"priceValidUntil":"2026-12-31"},{"priceValidUntil":"2027-06-30"}]}</script>`;
  const found = check(readHtml(html), NY);
  assert.equal(found.length, 1);
  assert.equal(found[0].kind, 'search data');
});

test('source files report the line', () => {
  const found = check(readSource('---\ntitle: "Pricing 2026"\n---\n\nSale ends June 1, 2026\n'), NY);
  assert.deepEqual(found.map(f => [f.kind, f.line]), [['title', undefined], ['deadline', 5]]);
});

test('security.txt', () => {
  assert.equal(checkSecurityTxt('Contact: x\nExpires: 2026-06-01T00:00:00Z', NY).length, 1);
  assert.equal(checkSecurityTxt('Expires: 2027-06-01T00:00:00Z', NY).length, 0);
});

test('demo, ci exit code and errors', async () => {
  const demo = await run('demo');
  assert.equal(demo.code, 0);
  assert.match(demo.out, /7 things still living in the past/);
  assert.equal((await run('demo', '--ci')).code, 1);
  assert.equal((await run('demo', '--ci', '--on', '2026-11-20')).code, 0);
  assert.equal((await run('nothing-here')).code, 2);
  assert.equal((await run('demo', '--on', 'soon')).code, 2);
});

test('live site: follows links, stays on the site, respects robots.txt', async () => {
  const asked = [];
  const pages = {
    '/': '<a href="/a">a</a><a href="/private/x">x</a><a href="https://elsewhere.example/">out</a><footer>© 2026 Me</footer>',
    '/a': '<p>Sale ends December 1, 2026</p><footer>© 2026 Me</footer>',
    '/private/x': '<p>Sale ends December 1, 2020</p>',
  };
  const server = http.createServer((q, s) => {
    asked.push(q.url);
    if (q.url === '/robots.txt') return s.writeHead(200, { 'content-type': 'text/plain' }).end('User-agent: *\nDisallow: /private/\n');
    if (!pages[q.url]) return s.writeHead(404).end();
    s.writeHead(200, { 'content-type': 'text/html' }).end(pages[q.url]);
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const got = await run(`127.0.0.1:${server.address().port}`, '--on', '2027-01-01', '--json');
  server.close();
  const res = JSON.parse(got.out);
  assert.deepEqual(res.map(r => r.page), ['/', '/a']);
  assert.ok(!asked.includes('/private/x'));
});
