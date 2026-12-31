#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const { readHtml, readSource, check, checkSecurityTxt } = require('./lib.js');

const HELP = `lastyear: find what your site still says from last year

  lastyear yoursite.com          read the live site, up to 25 pages
  lastyear ./my-site             read a folder of html, md, jsx, vue and so on
  lastyear demo                  try it on a made-up shop

  --on 2027-01-01   pretend it is this day (see what goes stale next)
  --pages 60        read more pages of a live site
  --json            print the findings as JSON
  --ci              exit with 1 if anything is stale
`;

const argv = process.argv.slice(2);
const flag = n => { const i = argv.indexOf(n); return i < 0 ? false : (argv.splice(i, 1), true); };
const value = n => { const i = argv.indexOf(n); return i < 0 ? undefined : argv.splice(i, 2)[1]; };
const json = flag('--json'), ci = flag('--ci'), help = flag('--help') || flag('-h');
const on = value('--on'), pages = Number(value('--pages') || 25);
const target = argv[0];

const color = process.stdout.isTTY && !process.env.NO_COLOR || process.env.FORCE_COLOR;
const paint = c => s => (color ? `\x1b[${c}m${s}\x1b[0m` : s);
const red = paint('31;1'), dim = paint('90'), bold = paint('1'), yellow = paint('33'), green = paint('32;1');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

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

async function readSite(start, now) {
  const first = await get(start);
  if (!first.ok) throw new Error(`${start} answered ${first.status}`);
  const origin = new URL(first.url).origin;
  const rob = await get(origin + '/robots.txt').catch(() => null);
  const allowed = robots(rob && rob.ok && /text\/plain/.test(rob.type) ? rob.body : '');
  const queue = [first.url], seen = new Set([first.url.replace(/\/$/, '')]), results = [];
  if (!allowed(new URL(first.url).pathname)) throw new Error('robots.txt asks tools not to read this site');
  while (queue.length && results.length < pages) {
    const url = queue.shift();
    let page;
    try { page = url === first.url ? first : await get(url); } catch { continue; }
    if (!page.ok || !/html/.test(page.type) || new URL(page.url).origin !== origin) continue;
    results.push({ page: new URL(page.url).pathname, found: check(readHtml(page.body), now) });
    if (!json && process.stderr.isTTY) process.stderr.write(`\r  read ${plural(results.length, 'page')} `);
    for (const m of page.body.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"'#]+)/gi)) {
      let u; try { u = new URL(m[1], page.url); } catch { continue; }
      u.hash = ''; u.search = '';
      const key = u.href.replace(/\/$/, '');
      if (u.origin !== origin || seen.has(key) || !allowed(u.pathname) || /\.(pdf|png|jpe?g|gif|webp|svg|zip|mp4|css|js|xml|json)$/i.test(u.pathname)) continue;
      seen.add(key); queue.push(u.href);
    }
    await new Promise(r => setTimeout(r, 250));
  }
  if (!json && process.stderr.isTTY) process.stderr.write('\r' + ' '.repeat(30) + '\r');
  const sec = await get(origin + '/.well-known/security.txt').catch(() => null);
  if (sec && sec.ok && /text\/plain/.test(sec.type)) results.push({ page: '/.well-known/security.txt', found: checkSecurityTxt(sec.body, now), extra: true });
  return results;
}

function report(name, results, now) {
  const total = results.reduce((n, r) => n + r.found.length, 0);
  const read = results.filter(r => !r.extra).length;
  const day = now.toISOString().slice(0, 10);
  console.log();
  if (!total) {
    console.log(`  ${green('Up to date.')} Nothing stale on ${name} as of ${day}. ${dim(`(${plural(read, 'page')} read)`)}\n`);
    return;
  }
  console.log(`  ${bold(name)} on ${bold(day)}\n`);
  // The same footer on every page is one problem, not twenty-five.
  const everywhere = new Map();
  for (const r of results) for (const f of r.found) if (f.kind === 'footer') everywhere.set(f.quote, (everywhere.get(f.quote) || 0) + 1);
  const shown = new Set();
  for (const r of results) {
    const list = r.found.filter(f => !(f.kind === 'footer' && everywhere.get(f.quote) > 1));
    if (!list.length) continue;
    console.log(`  ${dim(r.page)}`);
    for (const f of list) print(f);
    console.log();
  }
  for (const [quote, n] of everywhere) if (n > 1 && !shown.has(quote)) {
    shown.add(quote);
    const f = results.flatMap(r => r.found).find(x => x.quote === quote);
    console.log(`  ${dim(`on ${n} pages`)}`); print(f); console.log();
  }
  const places = results.filter(r => r.found.length).length;
  const things = results.flatMap(r => r.found).length - [...everywhere.values()].reduce((a, n) => a + (n > 1 ? n - 1 : 0), 0);
  console.log(`  ${red(`${plural(things, 'thing')} still living in the past`)} ${dim(`(${plural(read, 'page')} read, ${places} affected)`)}\n`);

  function print(f) {
    const q = f.quote.length > 64 ? f.quote.slice(0, 61) + '...' : f.quote;
    console.log(`    ${yellow('"' + q + '"')}${f.line ? dim(` line ${f.line}`) : ''}\n      ${f.what}`);
  }
}

(async () => {
  if (help || !target) { console.log(HELP); return; }
  if (on !== undefined && !/^\d{4}-\d\d-\d\d$/.test(on)) throw new Error('--on needs a day like 2027-01-01');
  if (!(pages > 0)) throw new Error('--pages needs a number');
  const demo = target === 'demo';
  const t = new Date();
  // "Today" is the reader's own calendar day, not the day in London.
  const now = on || demo ? new Date((on || '2027-01-01') + 'T00:00:00Z') : new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()));
  const dir = demo ? path.join(__dirname, 'examples', 'site') : target;
  const local = demo || fs.existsSync(dir);
  const looksLikeSite = /^https?:\/\//i.test(target) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/.*)?$/i.test(target) || /^localhost(:\d+)?/i.test(target);
  if (!local && !looksLikeSite) throw new Error(`no folder or site called ${target}`);
  const url = /^https?:\/\//i.test(target) ? target : (/^localhost|^127\./.test(target) ? 'http://' : 'https://') + target;
  const results = local ? readFolder(dir, now) : await readSite(url, now);
  if (json) console.log(JSON.stringify(results.filter(r => r.found.length), null, 2));
  else report(demo ? 'Marlow Candle Co. (made up)' : target, results, now);
  if (ci && results.some(r => r.found.length)) process.exitCode = 1;
})().catch(e => {
  const why = e.cause && e.cause.code ? ` (${e.cause.code})` : '';
  console.error(`lastyear: ${e.name === 'TimeoutError' ? 'the site took too long to answer' : e.message}${why}`);
  process.exitCode = 2;
});
