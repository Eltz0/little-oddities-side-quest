#!/usr/bin/env node
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { findSettings, read, total, redact } = require('./lib.js');

const HELP = `yes-receipt: everything you told Claude Code it never has to ask about again

  yes-receipt                 every project under your home folder
  yes-receipt ~/code          only this folder
  yes-receipt demo            made-up projects, to see what it looks like

  --details          list each risky rule and the file it lives in
  --html FILE        save the receipt as a page with a "save picture" button
  --json             print the numbers as JSON

It only reads. It changes nothing, sends nothing, and never prints a secret.
`;

const argv = process.argv.slice(2);
const flag = n => { const i = argv.indexOf(n); return i < 0 ? false : (argv.splice(i, 1), true); };
const value = n => { const i = argv.indexOf(n); return i < 0 ? undefined : argv.splice(i, 2)[1]; };
const json = flag('--json'), details = flag('--details'), help = flag('--help') || flag('-h'), html = value('--html');
const demo = argv[0] === 'demo';
const root = demo ? path.join(__dirname, 'examples', 'projects') : path.resolve((argv[0] || os.homedir()).replace(/^~(?=$|[\\/])/, os.homedir()));

if (help) { console.log(HELP); process.exit(0); }
if (!fs.existsSync(root)) { console.error(`yes-receipt: no folder at ${root}`); process.exit(2); }

// A settings file that git already tracks goes wherever the repo goes.
function inGit(file) {
  if (demo) return /tideline/.test(file) && /local/.test(file);
  try { execFileSync('git', ['ls-files', '--error-unmatch', path.basename(file)], { cwd: path.dirname(file), stdio: 'ignore' }); return true; } catch { return false; }
}

// The demo keeps its folders under "dot-claude" so no tool takes them for real settings.
const paths = demo
  ? fs.readdirSync(root).flatMap(p => ['settings.json', 'settings.local.json'].map(f => path.join(root, p, 'dot-claude', f))).filter(f => fs.existsSync(f))
  : findSettings(root);
const files = paths.map(p => ({ ...read(p), tracked: inGit(p) }));
const sum = total(files);

if (json) {
  console.log(JSON.stringify({ files: files.length, ...sum }, null, 2));
  process.exit(0);
}
if (!files.length) {
  console.log(`\n  No Claude Code settings under ${root}. Nothing has been waved through here.\n`);
  process.exit(0);
}

const color = process.stdout.isTTY && !process.env.NO_COLOR || process.env.FORCE_COLOR;
const paint = c => s => (color ? `\x1b[${c}m${s}\x1b[0m` : s);
const bold = paint('1'), dim = paint('90'), red = paint('31;1');

const W = 44;
const mid = s => ' '.repeat(Math.max(0, Math.floor((W - s.length) / 2))) + s;
const row = (a, b) => `${a} ${'.'.repeat(Math.max(2, W - a.length - String(b).length - 2))} ${b}`;
const lines = buildLines();

function buildLines() {
  const out = [];
  const put = (text, style = '') => out.push({ text, style });
  const heavy = sum.rows.filter(r => r.heavy).sort((a, b) => b.count - a.count);
  const light = sum.rows.filter(r => !r.heavy).sort((a, b) => b.count - a.count);
  put(mid('THINGS YOU SAID YES TO'), 'bold');
  put(mid('and will not be asked about again'), 'dim');
  put(mid(new Date().toISOString().slice(0, 10)), 'dim');
  put('='.repeat(W), 'dim');
  if (heavy.length) {
    put('HARD TO UNDO', 'bold');
    heavy.forEach(r => put(row(r.label, `x${r.count}`), 'red'));
    put('');
  }
  if (light.length) {
    put('EVERYDAY', 'bold');
    light.forEach(r => put(row(r.label, `x${r.count}`)));
  }
  put('-'.repeat(W), 'dim');
  put(row('STANDING YESES', sum.yes), 'bold');
  put(row('Standing nos', sum.no));
  put(row('Settings files', files.length));
  if (sum.bypass.length) put(row('Set to never ask at all', sum.bypass.length), 'red');
  if (sum.secrets.length) put(row('Passwords and keys saved inside', sum.secrets.length), 'red');
  const leaked = sum.secrets.filter(s => s.tracked).length;
  if (leaked) put(row('  of those, committed to git', leaked), 'red');
  put('='.repeat(W), 'dim');
  put(mid('NO REFUNDS'), 'bold');
  put(mid('(but you can delete the rule)'), 'dim');
  return out;
}

const styles = { bold, dim, red, '': s => s };
console.log('\n' + lines.map(l => '   ' + styles[l.style](l.text)).join('\n') + '\n');

const nice = f => (demo ? path.relative(root, f).replace('dot-claude', '.claude') : f.replace(os.homedir(), '~'));
if (sum.secrets.length) {
  console.log(`  ${bold('Rotate these first.')} A saved approval keeps the whole command, key included.`);
  for (const s of sum.secrets) console.log(`    ${red(s.name)} ${dim(`(${s.length} characters)`)} in ${nice(s.file)}${s.tracked ? red(' and in git') : ''}`);
  console.log();
}
if (details) {
  for (const f of files) {
    const risky = (f.allow || []).filter(a => a.line.heavy || a.secret);
    if (!risky.length && f.mode !== 'bypassPermissions') continue;
    console.log(`  ${bold(nice(f.file))}`);
    if (f.mode === 'bypassPermissions') console.log(`    ${red('never asks')} ${dim('defaultMode: bypassPermissions')}`);
    for (const a of risky) console.log(`    ${redact(a.rule)}\n      ${dim(a.line.label)}`);
    console.log();
  }
} else if (sum.rows.some(r => r.heavy)) console.log(dim('  Run it again with --details to see each rule and where to delete it.\n'));
for (const f of sum.broken) console.log(dim(`  Skipped ${nice(f)}: it isn't valid JSON.`));

if (html) {
  const page = fs.readFileSync(path.join(__dirname, 'receipt.html'), 'utf8');
  fs.writeFileSync(html, page.replace('/*LINES*/[]', () => JSON.stringify(lines).replace(/</g, '\\u003c')));
  console.log(`  Saved to ${html}\n`);
}
