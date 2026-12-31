'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { findQuestions, headline, DEMO } = load(__dirname, 'findQuestions', 'headline', 'DEMO');

test('demo: the camera question wins', () => { const r = findQuestions(DEMO); assert.match(r.groups[0].question, /camera/); assert.ok(r.groups[0].asked >= 4, String(r.groups[0].asked)); assert.ok([...r.groups[0].all].every(q => /camera/.test(q))); assert.ok([...r.groups].some(g => /restoration/.test(g.question) && g.asked === 2)); assert.ok([...r.groups].some(g => /rust/.test(g.question) && g.asked === 2)); });
test('ignores what the comment page adds', () => { const r = findQuestions('@sam_w\n2 weeks ago\nWhere is this bridge?\n14\nReply\n3 replies\n@ana.b 3 days ago (edited)\nLovely work'); assert.equal(r.questions, 1); assert.equal(r.comments, 2); });
test('questions without a question mark count, statements do not', () => { assert.equal(findQuestions('how do you sharpen the blade\nwhat a lovely day!\nThis is how it goes').questions, 1); });
test('the same question word for word is counted', () => assert.equal(headline(findQuestions('Where is this bridge?\nwhere is this bridge?')), 'Asked 2 times, in the same words'));
test('different questions stay apart', () => assert.equal(headline(findQuestions('Where is this bridge?\nHow old is your dog?')), 'Nobody asked the same thing twice'));
test('nothing to find', () => assert.equal(headline(findQuestions('nice\ncool')), 'No questions in there'));
