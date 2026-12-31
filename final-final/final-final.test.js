'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { look, root, size } = require('./lib.js');
function folder(files) { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-')); for (const [n, body, age] of files) { const p = path.join(dir, n); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); const t = new Date(Date.now() - age * 864e5); fs.utimesSync(p, t, t); } return dir; }

test('sees through the names people give their files', () => { for (const n of ['edit cut.mp4', 'edit cut_final.mp4', 'edit cut FINAL final (2).mp4', 'edit_cut_v12_final2.mp4', 'edit cut - Copy.mp4', 'Copy of edit cut.mp4', 'edit-cut-USE-THIS-ONE.mp4', 'edit cut_final_final_real.mp4']) assert.equal(root(n).key, 'edit cut.mp4', n); });
test('leaves ordinary names alone', () => { assert.notEqual(root('interview anna.mov').key, root('interview ben.mov').key); assert.equal(root('final.mp4').key, 'final.mp4'); assert.notEqual(root('cut.mp4').key, root('cut.mov').key); });
test('numbered clips and dated vlogs are not versions of each other', () => { const dir = folder([['IMG_0041.MOV', 'a', 1], ['IMG_0042.MOV', 'b', 1], ['A001.mov', 'c', 1], ['A002.mov', 'd', 1], ['scene 1.mp4', 'e', 1], ['scene 2.mp4', 'f', 1], ['vlog 2026-03-04.mp4', 'g', 1], ['vlog 2026-03-11.mp4', 'h', 1]]), r = look(dir); fs.rmSync(dir, { recursive: true }); assert.equal(r.chains.length, 0); });
test('the newest is not always the one called final', () => { const dir = folder([['a_final_final.mp4', '1', 5], ['a_final.mp4', '2', 7], ['a_v4.mp4', '3', 1]]), r = look(dir); fs.rmSync(dir, { recursive: true }); assert.equal(r.chains[0].newest.name, 'a_v4.mp4'); assert.equal(r.chains[0].liar.name, 'a_final_final.mp4'); assert.equal(r.champion.finals, 2); });
test('copies are the same bytes, not only the same size', () => { const dir = folder([['x.wav', 'same', 2], ['sub/y.wav', 'same', 1], ['z.wav', 'diff', 1], ['e1.txt', '', 1], ['e2.txt', '', 1]]), r = look(dir); fs.rmSync(dir, { recursive: true }); assert.equal(r.copies.length, 1); assert.equal(r.wasted, 4); });
test('changes nothing', () => { const dir = folder([['a_final.mp4', '1', 5], ['a.mp4', '1', 7]]), list = () => fs.readdirSync(dir).map(n => n + fs.statSync(path.join(dir, n)).mtimeMs).join(), before = list(); const r = spawnSync(process.execPath, [path.join(__dirname, 'final-final.js'), dir], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); assert.equal(list(), before); fs.rmSync(dir, { recursive: true }); });
test('sizes read well', () => assert.deepEqual([size(12), size(2160000), size(48.2e9)], ['12 bytes', '2.2 MB', '48 GB']));
