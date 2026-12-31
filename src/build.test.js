'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { names, build, home } = require('./build.js'); const now = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
for (const n of names) test(`${n}/index.html matches its source`, () => assert.equal(fs.readFileSync(path.join(__dirname, '..', n, 'index.html'), 'utf8').replace(/\r\n/g, '\n'), build(n), 'run: node src/build.js'));
test('the front page matches its source and has every tool once', () => { assert.equal(now('index.html'), home(), 'run: node src/build.js'); assert.deepEqual(require('./home.js').tools.map(t => t[1]).sort(), [...names].sort()); });
