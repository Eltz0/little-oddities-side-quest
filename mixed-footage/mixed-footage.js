#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const { red, yellow, green, dim, bold, plural, options, fail, run } = require('../cli.js');
const { readClip, compare, DEMO } = require('./lib.js');

const HELP = `mixed-footage: find the clips that won't match before you start editing

  mixed-footage ./footage    check every video in a folder and the folders in it
  mixed-footage demo         try it on a made-up shoot

  --json    print the table as JSON
  --ci      exit with 1 if a clip needs converting

It needs ffprobe, which comes with ffmpeg. Your files are only read.
`;
const o = options(process.argv.slice(2), ['json', 'ci', 'help', 'h']);
if (o.help || o.h || !o._.length) { console.log(HELP); process.exit(o.help || o.h ? 0 : 2); }
const VIDEO = /\.(mp4|mov|m4v|mkv|webm|avi|mts|m2ts|mxf|mpg|mpeg|wmv|3gp)$/i;
function* walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.')) continue; const p = path.join(d, e.name); if (e.isDirectory()) yield* walk(p); else if (e.isFile() && VIDEO.test(e.name)) yield p; } }
let clips = [], unread = [];
if (o._[0] === 'demo' && !fs.existsSync('demo')) clips = DEMO.map(([n, j]) => readClip(n, j));
else {
  const dir = path.resolve(o._[0]); if (!fs.existsSync(dir)) fail(`There is no folder at ${o._[0]}`); const files = fs.statSync(dir).isDirectory() ? [...walk(dir)] : fail('Give it a folder, not one file.');
  for (const f of files) { const r = run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]); let c = null; try { c = readClip(path.relative(dir, f), JSON.parse(r.out)); } catch { /* listed below */ } if (c) clips.push(c); else unread.push(path.relative(dir, f)); }
}
if (!clips.length) fail(`I found no videos I can read in ${o._[0]}.`);
const r = compare(clips);
if (o.json) console.log(JSON.stringify({ ...r, unread }, null, 2));
else {
  const c = r.common, wide = Math.min(34, Math.max(...clips.map(x => x.name.length))), fit = s => (s.length > wide ? '…' + s.slice(1 - wide) : s.padEnd(wide));
  console.log(`\n${bold('Most of your footage is')} ${c.size}, ${c.fps} fps, ${c.color} colour, ${c.sound === 'none' ? 'no sound' : c.sound + 'Hz sound'}.\n`);
  for (const x of r.list) { const col = (k, t, n) => (x.odd.includes(k) ? (x.level === 'stop' ? red : yellow)(t.padEnd(n)) : dim(t.padEnd(n))); console.log(`  ${x.level === 'good' ? green('ok') : x.level === 'stop' ? red('!!') : yellow(' ?')}  ${fit(x.name)}  ${col('size', x.size, 10)} ${col('fps', x.uneven ? `~${x.fps}` : x.fps, 7)} ${col('color', x.color, 7)} ${col('sound', x.sound, 6)}`); for (const [, w] of x.why) console.log(`        ${dim(w)}`); }
  if (unread.length) console.log(`\n  ${yellow(`Couldn't read ${plural(unread.length, 'file')}:`)} ${unread.slice(0, 5).join(', ')}${unread.length > 5 ? ' and more' : ''}`);
  console.log(r.trouble ? `\n  ${red(`Convert ${plural(r.trouble, 'clip')} before you start cutting.`)}\n` : `\n  ${green('Everything will sit on one timeline.')}\n`);
}
process.exitCode = o.ci && r.trouble ? 1 : 0;
