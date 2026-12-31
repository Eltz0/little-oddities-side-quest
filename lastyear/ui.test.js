'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const load = require('../load.js');
const { serve } = require('./ui.js');
const { toUrl } = require('./read.js');
const page = load(__dirname, 'checkPages', 'dayFrom', 'summarize', 'replyText', 'SHOP', 'readAny', 'place');
const NY = page.dayFrom('2027-01-01');

test('the page finds the same things in the made-up shop as the terminal', () => { const s = page.summarize(page.checkPages(page.SHOP, NY)); assert.equal(s.things, 7); assert.equal(s.read, 4); assert.equal(s.groups.at(-1).pages, 4); });
test('pasted code and pasted words both work', () => { const of = t => page.summarize(page.checkPages({ 'pasted page': t }, NY)).things; assert.equal(of('<footer>&copy; 2026 Shop</footer>'), 1); assert.equal(of('Offer ends December 5, 2026'), 1); assert.equal(of('<p>&copy; 2027 Shop</p>'), 0); });
test('a reply fits in a post', () => {
  const s = page.summarize(page.checkPages(page.SHOP, NY)), t = page.replyText('marlowcandle.example', s); assert.ok(t.length <= 280, String(t.length)); assert.match(t, /^ran lastyear on marlowcandle\.example, found 7 things/); assert.match(t, /and \d more$/);
  assert.equal(page.replyText('a.example', page.summarize([{ page: '/', found: [] }])), 'ran lastyear on a.example and found nothing stale. nice');
});
test('reads addresses the way people type them', () => { assert.equal(toUrl('shop.example'), 'https://shop.example/'); assert.equal(toUrl(' https://shop.example/a '), 'https://shop.example/a'); assert.equal(toUrl('localhost:3000'), 'http://localhost:3000/'); for (const bad of ['', 'hello', 'file:///etc/passwd', 'ftp://x.example', 'a b.example']) assert.equal(toUrl(bad), null, bad); });

const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(s.address().port)));
const get = (port, path, headers = {}) => new Promise((ok, no) => http.get({ port, path, host: '127.0.0.1', headers }, res => { let b = ''; res.on('data', d => { b += d; }); res.on('end', () => ok({ status: res.statusCode, body: b, headers: res.headers })); }).on('error', no));
test('on your computer: reads a live site page by page, and answers nobody but its own page', async () => {
  const shop = http.createServer((q, r) => { if (q.url === '/robots.txt') { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': 'text/html' }); r.end(q.url === '/' ? '<a href="/b">b</a><footer>&copy; 2026 Shop</footer>' : '<p>Offer ends December 5, 2026</p>'); }), ui = serve();
  const at = await listen(shop), port = await listen(ui);
  try {
    const home = await get(port, '/'); assert.equal(home.status, 200); assert.match(home.body, /default-src 'none'; connect-src 'self'/); assert.equal(home.headers['x-frame-options'], 'DENY'); const key = home.body.match(/'x-lastyear': '([0-9a-f]{32})'/)[1], ask = `/read?site=localhost:${at}&on=2027-01-01`;
    const good = await get(port, ask, { 'x-lastyear': key }), rows = good.body.trim().split('\n').map(l => JSON.parse(l)); assert.deepEqual(rows.map(r => r.page || r.done), ['/', '/b', true]); assert.equal(rows[0].found[0].kind, 'footer');
    assert.equal((await get(port, ask)).status, 403); assert.equal((await get(port, ask, { 'x-lastyear': 'x' })).status, 403); assert.equal((await get(port, '/', { host: 'evil.example' })).status, 403); assert.equal((await get(port, '/../lib.js', { 'x-lastyear': key })).status, 404); assert.equal((await get(port, '/read?site=file:///etc&on=2027-01-01', { 'x-lastyear': key })).status, 400);
    const gone = await get(port, '/read?site=localhost:1&on=2027-01-01', { 'x-lastyear': key }); assert.match(gone.body, /"error"/);
  } finally { shop.close(); ui.close(); shop.closeAllConnections(); ui.closeAllConnections(); }
});
