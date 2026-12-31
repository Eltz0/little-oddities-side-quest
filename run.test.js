'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const run = (...a) => spawnSync(process.execPath, [path.join(__dirname, 'run.js'), ...a], { encoding: 'utf8' });

test('lists the tools', () => { const r = run(); assert.equal(r.status, 0); assert.match(r.stdout, /lastyear .*\n.*yes-receipt/); });
test('runs a tool and passes its options on', () => { const r = run('final-final', 'demo', '--json'); assert.equal(r.status, 0, r.stderr); assert.equal(JSON.parse(r.stdout).count, 12); });
test('says so when there is no such tool', () => { for (const n of ['nope', 'toString', '../x']) assert.equal(run(n).status, 2); });
