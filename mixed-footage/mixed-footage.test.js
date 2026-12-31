'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { readClip, compare, DEMO } = require('./lib.js');
const clip = (name, v = {}, sr = '48000', d = 60) => readClip(name, { streams: [{ codec_type: 'video', width: 1920, height: 1080, r_frame_rate: '24/1', avg_frame_rate: '24/1', ...v }, { codec_type: 'audio', sample_rate: sr }], format: { duration: String(d) } }), rates = f => ({ r_frame_rate: f, avg_frame_rate: f });
const why = c => compare([clip('a', {}, '48000', 600), c]).list[1].why.map(w => w.join(' ')).join(' | ');

test('demo', () => { const r = compare(DEMO.map(([n, j]) => readClip(n, j))); assert.deepEqual(r.list.map(c => c.level), ['good', 'good', 'stop', 'look', 'stop', 'stop', 'stop']); assert.equal(r.common.fps, '23.98'); });
test('frame rates', () => { assert.match(why(clip('b', rates('30/1'))), /stop 30 fps on a 24 timeline/); assert.match(why(clip('b', rates('48/1'))), /look Exactly 2 times/); assert.match(why(clip('b', rates('24000/1001'))), /look 23.98 against 24/); assert.match(why(clip('b', { r_frame_rate: '30/1', avg_frame_rate: '2873/100' })), /[Uu]neven/); assert.equal(why(clip('b')), ''); });
test('interlaced files report double the rate, which is not uneven', () => assert.doesNotMatch(why(clip('b', { r_frame_rate: '48/1', avg_frame_rate: '24/1', field_order: 'tt' })), /[Uu]neven/));
test('colour, shape, size and sound', () => { assert.match(why(clip('b', { color_transfer: 'smpte2084' })), /HDR10/); assert.match(why(clip('b', { side_data_list: [{ rotation: 90 }] })), /tall and the rest are wide/); assert.match(why(clip('b', { width: 1280, height: 720 })), /stretched 1.5/); assert.match(why(clip('b', {}, '44100')), /44.1kHz/); });
test('minutes count more than clips', () => assert.equal(compare([clip('long', {}, '48000', 900), clip('x', rates('30/1'), '48000', 5), clip('y', rates('30/1'), '48000', 5)]).common.fps, '24'));
const skip = spawnSync('ffprobe', ['-version']).error ? 'ffmpeg is not installed' : false;
test('reads real files, and says which it could not', { skip }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mixed-')), make = (n, s, r, d) => spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', `testsrc2=s=${s}:r=${r}:d=${d}`, '-pix_fmt', 'yuv420p', path.join(dir, n)]); make('one.mp4', '640x360', 24, 3); make("it's two; echo.mp4", '640x360', 30, 1); fs.writeFileSync(path.join(dir, 'broken.mp4'), 'no');
  const r = spawnSync(process.execPath, [path.join(__dirname, 'mixed-footage.js'), dir, '--json', '--ci'], { encoding: 'utf8' }); fs.rmSync(dir, { recursive: true }); assert.equal(r.status, 1, r.stderr); const j = JSON.parse(r.stdout); assert.equal(j.list.length, 2); assert.equal(j.common.fps, '24'); assert.deepEqual(j.unread, ['broken.mp4']); assert.equal(j.trouble, 1);
});
