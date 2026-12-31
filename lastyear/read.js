// Reads the pages: from a folder, or from a live site the way a visitor would.
'use strict';
const fs = require('fs');
const path = require('path');
const { readHtml, readSource, check, checkSecurityTxt } = require('./lib.js');

const EXT = /\.(html?|mdx?|markdown|txt|jsx?|tsx?|vue|svelte|astro|php|liquid|njk|hbs|ejs|erb)$/i;
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', 'vendor', 'coverage', '.svelte-kit', 'test', 'tests', '__tests__']);

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) yield* walk(path.join(dir, e.name)); }
    else if (EXT.test(e.name) && !/(\.min\.js|\.test\.|\.spec\.|^(LICENSE|CHANGELOG)\b)/i.test(e.name)) yield path.join(dir, e.name);
  }
}

function readFolder(dir, now) {
  const results = [];
  const files = fs.statSync(dir).isFile() ? [dir] : [...walk(dir)];
  for (const f of files) {
    if (fs.statSync(f).size > 2e6) continue;
    const src = fs.readFileSync(f, 'utf8');
    const doc = /\.html?$/i.test(f) ? readHtml(src) : readSource(src);
    results.push({ page: path.relative(dir, f) || path.basename(f), found: check(doc, now) });
  }
  return results;
}

const AGENT = { 'user-agent': 'lastyear/1.0 (stale date checker)' };
async function get(url) {
  const res = await fetch(url, { headers: AGENT, redirect: 'follow', signal: AbortSignal.timeout(15000) });
  return { ok: res.ok, status: res.status, url: res.url, type: res.headers.get('content-type') || '', body: res.ok ? await res.text() : '' };
}

// Only the rules that apply to everyone ("User-agent: *"). Longest match wins.
function robots(text) {
  const rules = [];
  let mine = false, last = '';
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.replace(/#.*/, '').match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === 'user-agent') { mine = (last === 'user-agent' && mine) || m[2] === '*'; }
    else if (mine && (key === 'disallow' || key === 'allow') && m[2]) rules.push({ allow: key === 'allow', path: m[2] });
    last = key;
  }
  const hit = (r, p) => new RegExp('^' + r.path.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')).test(p);
  return p => { const r = rules.filter(x => hit(x, p)).sort((a, b) => b.path.length - a.path.length || b.allow - a.allow)[0]; return !r || r.allow; };
}

// seen(result) is called after each page, so a caller can show how far it is. stop() ends the reading early.
async function readSite(start, now, { pages = 25, seen: tell = () => {}, stop = () => false } = {}) {
  const first = await get(start);
  if (!first.ok) throw new Error(`${start} answered ${first.status}`);
  const origin = new URL(first.url).origin;
  const rob = await get(origin + '/robots.txt').catch(() => null);
  const allowed = robots(rob && rob.ok && /text\/plain/.test(rob.type) ? rob.body : '');
  const queue = [first.url], seen = new Set([first.url.replace(/\/$/, '')]), results = [];
  if (!allowed(new URL(first.url).pathname)) throw new Error('robots.txt asks tools not to read this site');
  while (queue.length && results.length < pages && !stop()) {
    const url = queue.shift();
    let page;
    try { page = url === first.url ? first : await get(url); } catch { continue; }
    if (!page.ok || !/html/.test(page.type) || new URL(page.url).origin !== origin) continue;
    results.push({ page: new URL(page.url).pathname, found: check(readHtml(page.body), now) });
    tell(results.at(-1), results.length);
    for (const m of page.body.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"'#]+)/gi)) {
      let u; try { u = new URL(m[1], page.url); } catch { continue; }
      u.hash = ''; u.search = '';
      const key = u.href.replace(/\/$/, '');
      if (u.origin !== origin || seen.has(key) || !allowed(u.pathname) || /\.(pdf|png|jpe?g|gif|webp|svg|zip|mp4|css|js|xml|json)$/i.test(u.pathname)) continue;
      seen.add(key); queue.push(u.href);
    }
    await new Promise(r => setTimeout(r, 250));
  }
  const sec = await get(origin + '/.well-known/security.txt').catch(() => null);
  if (sec && sec.ok && /text\/plain/.test(sec.type)) { results.push({ page: '/.well-known/security.txt', found: checkSecurityTxt(sec.body, now), extra: true }); tell(results.at(-1), results.length); }
  return results;
}

// "shop.com", "https://shop.com/about" and "localhost:3000" are all fine. Anything else gives null.
function toUrl(target) {
  const t = String(target).trim();
  const web = /^https?:\/\//i.test(t);
  if (!web && !/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/.*)?$/i.test(t) && !/^localhost(:\d+)?(\/.*)?$/i.test(t)) return null;
  try { return new URL(web ? t : (/^localhost|^127\./i.test(t) ? 'http://' : 'https://') + t).href; } catch { return null; }
}

const explain = e => (e.name === 'TimeoutError' ? 'the site took too long to answer' : e.message) + (e.cause && e.cause.code ? ` (${e.cause.code})` : '');

module.exports = { readFolder, readSite, toUrl, explain };
