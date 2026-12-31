'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { names, build } = require('./build.js');
for (const n of names) test(`${n}/index.html matches its source`, () => assert.equal(fs.readFileSync(path.join(__dirname, '..', n, 'index.html'), 'utf8').replace(/\r\n/g, '\n'), build(n), 'run: node src/build.js'));
