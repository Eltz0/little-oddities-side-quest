'use strict';
// The bits every command line tool in this repo needs: colours, options, and talking to ffmpeg.
const { spawnSync } = require('child_process');
const color = (process.stdout.isTTY && !process.env.NO_COLOR) || process.env.FORCE_COLOR;
const paint = c => s => (color ? `\x1b[${c}m${s}\x1b[0m` : String(s));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const clock = s => { const t = Math.floor(s + 1e-6), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p = n => String(n).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(t % 60)}` : `${m}:${p(t % 60)}`; };
function options(argv, flags = [], values = []) {
  const out = { _: [] }; for (let i = 0; i < argv.length; i++) { const a = argv[i], n = a.replace(/^--?/, ''); if (/^--?\w/.test(a) && flags.includes(n)) out[n] = true; else if (/^--?\w/.test(a) && values.includes(n)) out[n] = argv[++i]; else if (/^--\w/.test(a)) fail(`I don't know the option ${a}. Try --help.`); else out._.push(a); } return out;
}
function fail(message) { console.error(message); process.exit(2); }
// Files go in as plain arguments, never through a shell, so odd file names are safe.
function run(bin, args) {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
  if (r.error && r.error.code === 'ENOENT') fail(`This needs ${bin}, which comes with ffmpeg. Get it from https://ffmpeg.org/download.html, then open a new terminal.`);
  return { ok: r.status === 0, out: r.stdout || '', err: r.stderr || '' };
}
module.exports = { red: paint('31;1'), yellow: paint('33;1'), green: paint('32;1'), dim: paint('90'), bold: paint('1'), plural, clock, options, fail, run };
