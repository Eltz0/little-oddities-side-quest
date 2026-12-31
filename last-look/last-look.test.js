'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { judge, readInfo, strip } = require('./lib.js');
const info = { w: 1920, h: 1080, fps: 30, length: 100, sound: true, vEnd: 100, aEnd: 100 }, says = (log, more) => judge({ ...info, ...more }, log).found.map(f => `${f.level} ${f.what}`).join(' | ');

test('black at the start, the end and in between', () => {
  assert.match(says('black_start:0 black_end:0.8 black_duration:0.8'), /^stop It opens on 0.80/); assert.match(says('black_start:40 black_end:40.0667 x'), /^stop A flash of black, 2 frames/);
  assert.equal(says('black_start:98.5 black_end:100 x'), ''); assert.match(says('black_start:92 black_end:100 x'), /^stop It ends on 8.0/); assert.equal(says('black_start:0 black_end:100 x'), 'stop The whole video is black');
});
test('frozen picture, but not when it is just black', () => { assert.match(says('freeze_start: 20\nfreeze_end: 30'), /^stop The picture doesn't move for 10/); assert.doesNotMatch(says('black_start:50 black_end:55 x\nfreeze_start: 50\nfreeze_end: 55'), /doesn't move/); assert.match(says('freeze_start: 90'), /10.0 seconds/); });
test('sound', () => {
  assert.match(says('', { sound: false }), /no sound at all/); assert.match(says('silence_start: 30\nsilence_end: 36 | silence_duration: 6'), /^stop 6.0 seconds of silence/); assert.match(says('silence_start: -0.01\nsilence_end: 100'), /whole video is silent/);
  assert.match(says('', { aEnd: 103 }), /goes on 3.0 seconds after the picture/); assert.match(says('Integrated loudness:\n I: -30.1 LUFS\nTrue peak:\n Peak: 0.7 dBFS'), /over the limit, at \+0.7.*quiet, at -30/); assert.equal(says('Integrated loudness:\n I: -14.0 LUFS\nTrue peak:\n Peak: -1.0 dBFS'), '');
});
test('a phone video that is turned reads the right way up', () => { const i = readInfo({ streams: [{ codec_type: 'video', width: 1920, height: 1080, avg_frame_rate: '30000/1001', side_data_list: [{ rotation: -90 }] }], format: { duration: '5' } }); assert.deepEqual([i.w, i.h, i.sound], [1080, 1920, false]); });
test('the strip marks even one frame', () => assert.equal(strip([{ kind: 'black', from: 50, to: 50.03 }], 100, 'black', 60).filter(Boolean).length, 1));
const skip = spawnSync('ffmpeg', ['-version']).error ? 'ffmpeg is not installed' : false;
test('finds everything wrong with a real video', { skip }, () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'last-look.js'), 'demo', '--json', '--ci'], { encoding: 'utf8' }); assert.equal(r.status, 1, r.stderr); const f = JSON.parse(r.stdout).found, all = f.map(x => x.what).join(' | ');
  assert.match(all, /opens on 0\.\d+ seconds of black/); assert.match(all, /flash of black, [23] frames/); assert.match(all, /doesn't move for [78]\.\d/); assert.match(all, /4\.\d seconds of silence/); assert.match(all, /ends on 3\.\d seconds of black/); assert.equal(f.length, 5, all);
});
test("the page's made-up export matches what the command says", { skip }, () => {
  const { DEMO } = require('../load.js')(__dirname, 'DEMO'), r = JSON.parse(spawnSync(process.execPath, [path.join(__dirname, 'last-look.js'), 'demo', '--json'], { encoding: 'utf8' }).stdout), bare = t => t.replace(/[\d.]+/g, '#').replace('frames', 'frame');
  assert.equal(JSON.stringify(DEMO.found.map(f => [f[1], bare(f[2]), f[3]])), JSON.stringify(r.found.map(f => [f.level, bare(f.what), f.why]))); assert.equal(DEMO.bad, r.bad); DEMO.found.forEach((f, i) => assert.ok(Math.abs(f[0] - r.found[i].at) < 1)); assert.equal(DEMO.spans.length, r.spans.length);
});
