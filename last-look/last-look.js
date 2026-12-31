#!/usr/bin/env node
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { red, yellow, green, dim, bold, plural, clock, options, fail, run } = require('../cli.js');
const { readInfo, judge, strip } = require('./lib.js');

const HELP = `last-look: watch your export before YouTube does

  last-look video.mp4       check one export
  last-look demo            make a short broken video and check it

  --json    print what it found as JSON
  --ci      exit with 1 if something needs fixing

It needs ffmpeg. The video is only read, and nothing is uploaded.
`;
const o = options(process.argv.slice(2), ['json', 'ci', 'help', 'h']);
if (o.help || o.h || !o._.length) { console.log(HELP); process.exit(o.help || o.h ? 0 : 2); }

function makeDemo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'last-look-')), file = path.join(dir, 'lighthouse_final.mp4');
  const r = run('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=s=1280x720:r=30:d=40', '-f', 'lavfi', '-i', 'sine=f=220:r=48000:d=40', '-filter_complex',
    "[0:v]drawbox=c=black:t=fill:enable='lt(t,0.8)+between(t,14,14.08)+gt(t,36.5)',split[a][b];[b]trim=20:20.03,loop=239:1:0,setpts=N/30/TB+20/TB[f];[a][f]overlay=enable='between(t,20,28)':eof_action=pass[v];[1:a]volume=0:enable='between(t,30,34.5)'[s]",
    '-map', '[v]', '-map', '[s]', '-t', '40', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-y', file]);
  if (!r.ok) fail(`ffmpeg couldn't make the demo video.\n${r.err.trim()}`); return file;
}
const file = path.resolve(o._[0] === 'demo' && !fs.existsSync('demo') ? makeDemo() : o._[0]);
if (!fs.existsSync(file)) fail(`There is no file at ${o._[0]}`);
const probe = run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]); let info = null; try { info = readInfo(JSON.parse(probe.out)); } catch { /* said below */ }
if (!info || !info.length) fail(`${path.basename(file)} doesn't look like a video ffmpeg can read.`);
if (!o.json) process.stderr.write(dim(`Watching ${path.basename(file)}, ${clock(info.length)} long...\n`));
const graph = ['-vf', `blackdetect=d=${(.9 / (info.fps || 30)).toFixed(4)}:pix_th=0.08:pic_th=0.99,freezedetect=n=-60dB:d=2.5`]; if (info.sound) graph.push('-af', 'silencedetect=n=-50dB:d=1.5,ebur128=peak=true:framelog=quiet'); else graph.push('-an');
const seen = run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-map', '0:V:0', ...(info.sound ? ['-map', '0:a:0'] : []), ...graph, '-f', 'null', '-']);
if (!seen.ok) fail(`ffmpeg stopped partway, so this file may be damaged.\n${seen.err.trim().split('\n').slice(-2).join('\n')}`);
const r = judge(info, seen.err);
if (o._[0] === 'demo') fs.rmSync(path.dirname(file), { recursive: true, force: true });
if (o.json) console.log(JSON.stringify({ file: path.basename(file), ...r }, null, 2));
else {
  console.log(`\n${bold(path.basename(file))}  ${dim(`${clock(info.length)}, ${info.w} x ${info.h}, ${Number(info.fps.toFixed(2))} fps`)}\n`);
  for (const [k, c] of [['black', red], ['frozen', yellow], ...(info.sound ? [['silent', yellow]] : [])]) console.log(`  ${k.padEnd(7)} ${strip(r.spans, info.length, k).map(x => (x ? c('█') : dim('·'))).join('')}`);
  const end = clock(info.length); console.log(dim(`          0:00${' '.repeat(56 - end.length)}${end}\n`));
  for (const f of r.found) { console.log(`  ${(f.at === null ? '' : clock(f.at)).padStart(7)}  ${f.level === 'stop' ? red(f.what) : yellow(f.what)}`); if (f.why) console.log(`           ${dim(f.why)}`); }
  console.log(r.bad ? `\n  ${red(`${plural(r.bad, 'thing')} to fix before you upload.`)}\n` : r.found.length ? `\n  ${yellow('Nothing broken. Check the notes above.')}\n` : `  ${green('Looks clean. Go and upload it.')}\n`);
}
process.exitCode = o.ci && r.bad ? 1 : 0;
