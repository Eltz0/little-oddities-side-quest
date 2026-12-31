#!/usr/bin/env node
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { red, yellow, green, dim, bold, plural, options, fail } = require('../cli.js');
const { look, size } = require('./lib.js');

const HELP = `final-final: which of your "final" files is the real one?

  final-final ./my-project    look through a folder
  final-final demo            try it on a made-up project

  --json    print what it found as JSON

It only reads. It never renames, moves or deletes anything.
`;
const o = options(process.argv.slice(2), ['json', 'help', 'h']);
if (o.help || o.h || !o._.length) { console.log(HELP); process.exit(o.help || o.h ? 0 : 2); }
function makeDemo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'final-final-')), day = 86400000, now = Date.now(), put = (n, kb, ago, seed = n) => { const p = path.join(dir, n); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, Buffer.alloc(kb * 1000, seed)); const t = new Date(now - ago * day); fs.utimesSync(p, t, t); };
  put('exports/lighthouse.mp4', 2100, 12); put('exports/lighthouse_v2.mp4', 2140, 9); put('exports/lighthouse_final.mp4', 2160, 6); put('exports/lighthouse_FINAL_final_USE THIS ONE.mp4', 2170, 5); put('exports/lighthouse_final_v3 (1).mp4', 2160, 4, 'exports/lighthouse_final.mp4'); put('exports/lighthouse_v2_fixed.mp4', 2210, 1);
  put('thumbs/thumb_final.png', 300, 5); put('thumbs/thumb_final2.png', 310, 4); put('thumbs/thumb_new.png', 330, 2); put('music/tide.wav', 900, 14, 'tide'); put('music/tide copy.wav', 900, 13, 'tide'); put('notes.txt', 2, 10); return dir;
}
const demo = o._[0] === 'demo' && !fs.existsSync('demo'), dir = demo ? makeDemo() : path.resolve(o._[0]); if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) fail(`There is no folder at ${o._[0]}`);
const r = look(dir); if (demo) fs.rmSync(dir, { recursive: true, force: true });
const ago = t => { const d = Math.floor((Date.now() - t) / 86400000); return d < 1 ? 'today' : d < 60 ? `${plural(d, 'day')} ago` : `${plural(Math.floor(d / 30), 'month')} ago`; };
if (o.json) console.log(JSON.stringify({ ...r, chains: r.chains.map(c => ({ name: c.name, newest: c.newest.rel, calledFinal: c.liar && c.liar.rel, files: c.files.map(f => f.rel) })), copies: r.copies.map(g => g.map(f => f.rel)), champion: r.champion && { file: r.champion.file.rel, finals: r.champion.finals } }, null, 2));
else {
  console.log(`\n${bold(plural(r.count, 'file'))}, ${size(r.bytes)}. ${r.finals ? `${yellow(r.finals)} of them say "final".` : 'None of them say "final". Impressive.'}\n`);
  for (const c of r.chains.slice(0, 8)) {
    console.log(`${bold(c.name)}  ${dim(plural(c.files.length, 'version'))}`); for (const f of c.files.slice(0, 8)) console.log(`  ${f === c.newest ? green('newest') : '      '}  ${(f === c.newest ? green : f === c.liar ? red : dim)(f.name)}  ${dim(ago(f.at))}`); if (c.files.length > 8) console.log(dim(`          and ${c.files.length - 8} more`));
    if (c.liar) console.log(`  ${red(`The one that promises to be final is ${Math.max(1, Math.round((c.newest.at - c.liar.at) / 86400000))} ${Math.round((c.newest.at - c.liar.at) / 86400000) > 1 ? 'days' : 'day'} older than the newest.`)}`); console.log('');
  }
  if (r.chains.length > 8) console.log(dim(`And ${r.chains.length - 8} more files with several versions.\n`));
  if (r.copies.length) { console.log(bold('Exact copies')); for (const g of r.copies.slice(0, 6)) console.log(`  ${g.map(f => f.rel).join(dim('  =  '))}`); if (r.copies.length > 6) console.log(dim(`  and ${r.copies.length - 6} more sets`)); console.log(`  ${yellow(`${size(r.wasted)} is the same file saved twice.`)}\n`); }
  if (r.champion) console.log(`Most final file: ${bold(r.champion.file.name)} ${dim(`("final" x ${r.champion.finals})`)}\n`); if (!r.chains.length && !r.copies.length) console.log(green('No rival versions and no copies. Nice folder.\n'));
}
