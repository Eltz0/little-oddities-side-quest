'use strict';
// Makes real files with ffmpeg and checks that reading them without it gives the same answer.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { readMp4 } = require('./mp4.js');
const { readClip } = require('./lib.js');
const have = spawnSync('ffmpeg', ['-version']).status === 0 && spawnSync('ffprobe', ['-version']).status === 0;
const from = b => [async (at, n) => new Uint8Array(b.subarray(at, at + n)), b.length];

test('the same answer as ffprobe', { skip: !have && 'ffmpeg is not here' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp4-')), src = (r, s = '320x180') => ['-f', 'lavfi', '-i', `testsrc2=s=${s}:r=${r}:d=2`], tone = hz => ['-f', 'lavfi', '-i', `sine=r=${hz}:d=2`], x = ['-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p'];
  const make = { 'film.mov': [...src('24000/1001'), ...tone(48000), ...x], 'pal.mp4': [...src(25), ...x], 'ntsc.mp4': [...src('30000/1001'), ...tone(44100), ...x, '-movflags', '+faststart'], 'fast.mp4': [...src('60000/1001'), ...x], 'tall.mp4': [...src(30, '180x320'), ...x], 'slow_scale.mov': [...src('30000/1001'), ...x, '-video_track_timescale', '600'],
    'uneven.mp4': [...src(30), '-vf', "setpts='if(gt(mod(N,7),3),PTS+0.02/TB,PTS)'", '-fps_mode', 'vfr', ...x, '-video_track_timescale', '90000'], 'hlg.mp4': [...src(30), ...x, '-color_primaries', 'bt2020', '-color_trc', 'arib-std-b67', '-colorspace', 'bt2020nc'], 'pcm.mov': [...src(24), ...tone(96000), ...x, '-c:a', 'pcm_s16le'] };
  try {
    for (const [name, args] of Object.entries(make)) {
      const f = path.join(dir, name), made = spawnSync('ffmpeg', ['-v', 'error', ...args, '-y', f]); assert.equal(made.status, 0, String(made.stderr));
      const probe = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]).stdout), theirs = readClip(name, probe), ours = readClip(name, await readMp4(...from(fs.readFileSync(f))));
      for (const k of ['size', 'shape', 'fps', 'uneven', 'color', 'sound', 'interlaced']) if (k !== 'fps') assert.equal(ours[k], theirs[k], `${name}: ${k}`); if (!theirs.uneven) assert.ok(Math.abs(ours.fps - theirs.fps) < .02, `${name}: ${ours.fps} fps, not ${theirs.fps}`); assert.ok(Math.abs(ours.length - theirs.length) < .2, name);
    }
    const turned = path.join(dir, 'turned.mp4'); spawnSync('ffmpeg', ['-v', 'error', '-display_rotation', '90', '-i', path.join(dir, 'pal.mp4'), '-c', 'copy', '-y', turned]); if (fs.existsSync(turned)) assert.equal(readClip('t', await readMp4(...from(fs.readFileSync(turned)))).shape, 'tall');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
test('anything else comes back empty, not broken', async () => {
  for (const b of [Buffer.from('hello there, not a video'), Buffer.alloc(0), Buffer.from('0000001866747970', 'hex'), Buffer.concat([Buffer.from('0000000866747970', 'hex'), Buffer.from('00000010', 'hex'), Buffer.from('moovxxxxxxxx')])]) assert.equal(await readMp4(...from(b)), null);
});
