// "lastyear ui": the same page as on the web, opened from your own computer, where it is allowed to read live sites.
'use strict';
const fs = require('fs');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { readSite, toUrl, explain } = require('./read.js');

// Runs in the page. It asks this server for a site and hears back after every page.
const LIVE = key => `<script>
async function readLive(site, on, seen) {
  const res = await fetch('/read?' + new URLSearchParams({ site, on }), { headers: { 'x-lastyear': '${key}' } });
  if (!res.ok) throw new Error(await res.text());
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader(), results = []; let rest = '';
  for (;;) {
    const { value, done } = await reader.read(); if (done) break;
    const parts = (rest + value).split('\\n'); rest = parts.pop();
    for (const p of parts.filter(Boolean)) { const m = JSON.parse(p); if (m.error) throw new Error(m.error); if (m.done) return results; results.push(m); seen(m, results); }
  }
  throw new Error('the reading stopped halfway');
}
</script>
`;

function serve({ pages = 25 } = {}) {
  const key = crypto.randomBytes(16).toString('hex');
  const server = http.createServer(async (req, res) => {
    const say = (code, text, type = 'text/plain') => { res.writeHead(code, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY' }); res.end(text); };
    // Only this page, on this computer, may ask. Another website open in the same browser can't.
    const port = server.address().port;
    if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) return say(403, 'Not from here.');
    const url = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET') return say(405, 'Only GET.');
    if (url.pathname === '/') {
      const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').replace("default-src 'none'", "default-src 'none'; connect-src 'self'").replace('<script id="ui">', () => LIVE(key) + '<script id="ui">');
      return say(200, page, 'text/html');
    }
    if (url.pathname !== '/read') return say(404, 'Nothing here.');
    if (req.headers['x-lastyear'] !== key) return say(403, 'Not from here.');
    const site = toUrl(url.searchParams.get('site') || ''), on = url.searchParams.get('on') || '';
    if (!site) return say(400, "that doesn't look like a site address");
    if (!/^\d{4}-\d\d-\d\d$/.test(on)) return say(400, 'the day should look like 2027-01-01');
    let gone = false; res.on('close', () => { gone = true; });
    res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' });
    const send = o => { if (!gone) res.write(JSON.stringify(o) + '\n'); };
    try { await readSite(site, new Date(on + 'T00:00:00Z'), { pages, seen: send, stop: () => gone }); send({ done: true }); } catch (e) { send({ error: explain(e) }); }
    res.end();
  });
  return server;
}

function start({ pages }) {
  const server = serve({ pages });
  server.listen(0, '127.0.0.1', () => {
    const at = `http://127.0.0.1:${server.address().port}`;
    console.log(`\n  lastyear is open at ${at}\n\n  Leave this window open while you use it. Press Ctrl+C to stop.\n`);
    if (process.env.LASTYEAR_NO_OPEN) return;
    const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', at]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [at]];
    spawn(cmd, args, { stdio: 'ignore', detached: true, windowsHide: true }).on('error', () => {}).unref();
  });
}

module.exports = { serve, start };
