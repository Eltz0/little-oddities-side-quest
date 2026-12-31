'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { checkCredits, checkCredit, headline, DEMO } = load(__dirname, 'checkCredits', 'checkCredit', 'headline', 'DEMO');
const full = lic => `Song by Ana Reyes\nhttps://a.example/song\n${lic} https://creativecommons.org/licenses/x/`;

test('demo', () => { const l = checkCredits(DEMO); assert.deepEqual([...l].map(c => c.level), ['good', 'stop', 'stop', 'stop', 'good']); assert.equal(headline(l), '3 of 5 credits need fixing'); assert.equal(l[0].creator, 'Lena Okafor'); });
test('names each licence, longest name first', () => { for (const x of ['CC BY', 'CC BY-SA', 'CC BY-NC', 'CC BY-ND', 'CC BY-NC-SA', 'CC BY-NC-ND', 'CC0']) assert.equal(checkCredit(full(x)).licence, x); });
test('no ads makes NC fine, no changes makes ND fine', () => { assert.equal(checkCredit(full('CC BY-NC'), { money: false }).level, 'good'); assert.equal(checkCredit(full('CC BY-ND'), { changed: false }).level, 'good'); assert.equal(checkCredit(full('CC BY-ND')).level, 'stop'); });
test('says what is missing', () => { assert.match([...checkCredit('Song\nCC BY 4.0').stop].join(), /who made it.*link/); assert.match([...checkCredit('Rain sound').stop].join(), /no licence/); });
test('a list with no gaps is still split up, and headings are skipped', () => { assert.equal(checkCredits('Song A by Ana\nhttps://a.example\nCC BY\nSong B by Bo\nhttps://b.example\nCC0').length, 2); assert.equal(checkCredits('Music:\n\nSong A by Ana\nhttps://a.example\nCC0').length, 1); });
