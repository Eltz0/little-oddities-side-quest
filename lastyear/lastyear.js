#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const { summarize } = require('./lib.js');
const { readFolder, readSite, toUrl, explain } = require('./read.js');

const HELP = `lastyear: find what your site still says from last year

  lastyear yoursite.com          read the live site, up to 25 pages
  lastyear ./my-site             read a folder of html, md, jsx, vue and so on
  lastyear demo                  try it on a made-up shop
  lastyear ui                    open a page where you type one site after another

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

function report(name, results, now) {
  const { groups, things, read, places } = summarize(results);
  const day = now.toISOString().slice(0, 10);
  console.log();
  if (!things) {
    console.log(`  ${green('Up to date.')} Nothing stale on ${name} as of ${day}. ${dim(`(${plural(read, 'page')} read)`)}\n`);
    return;
  }
  console.log(`  ${bold(name)} on ${bold(day)}\n`);
  for (const g of groups) {
    console.log(`  ${dim(g.pages ? `on ${g.pages} pages` : g.page)}`);
    for (const f of g.list) {
      const q = f.quote.length > 64 ? f.quote.slice(0, 61) + '...' : f.quote;
      console.log(`    ${yellow('"' + q + '"')}${f.line ? dim(` line ${f.line}`) : ''}\n      ${f.what}`);
    }
    console.log();
  }
  console.log(`  ${red(`${plural(things, 'thing')} still living in the past`)} ${dim(`(${plural(read, 'page')} read, ${places} affected)`)}\n`);
}

(async () => {
  if (help || !target) { console.log(HELP); return; }
  if (on !== undefined && !/^\d{4}-\d\d-\d\d$/.test(on)) throw new Error('--on needs a day like 2027-01-01');
  if (!(pages > 0)) throw new Error('--pages needs a number');
  if (target === 'ui') { require('./ui.js').start({ pages }); return; }
  const demo = target === 'demo';
  const t = new Date();
  // "Today" is the reader's own calendar day, not the day in London.
  const now = on || demo ? new Date((on || '2027-01-01') + 'T00:00:00Z') : new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()));
  const dir = demo ? path.join(__dirname, 'examples', 'site') : target;
  const local = demo || fs.existsSync(dir);
  const url = local ? null : toUrl(target);
  if (!local && !url) throw new Error(`no folder or site called ${target}`);
  const tty = !json && process.stderr.isTTY;
  const seen = (_, n) => { if (tty) process.stderr.write(`\r  read ${plural(n, 'page')} `); };
  const results = local ? readFolder(dir, now) : await readSite(url, now, { pages, seen });
  if (tty) process.stderr.write('\r' + ' '.repeat(30) + '\r');
  if (json) console.log(JSON.stringify(results.filter(r => r.found.length), null, 2));
  else report(demo ? 'Marlow Candle Co. (made up)' : target, results, now);
  if (ci && results.some(r => r.found.length)) process.exitCode = 1;
})().catch(e => {
  console.error(`lastyear: ${explain(e)}`);
  process.exitCode = 2;
});
