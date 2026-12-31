'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../load.js');
const { checkShots, headline, DEMO } = load(__dirname, 'checkShots', 'headline', 'DEMO');
const states = (r, name, part) => [...r.people.find(p => p.name === name).rows.find(x => x.part === part).cells].map(c => c.state);

test('demo: hair and coat change and change back', () => {
  const r = checkShots(DEMO);
  assert.deepEqual(states(r, 'Mara', 'hair'), ['first', 'same', 'changed', 'gone', 'changed']);
  assert.deepEqual(states(r, 'Mara', 'outer'), ['first', 'same', 'changed', 'changed', 'same']);
  assert.match(headline(r), /^Mara changed 6 times in 5 shots$/);
});
test('a shorter description agrees with a longer one', () => {
  assert.deepEqual(states(checkShots('Remy in a worn red leather jacket\nRemy in a red jacket\nRemy in a blue jacket'), 'Remy', 'outer'), ['first', 'same', 'changed']);
});
test('two people keep their own clothes', () => {
  const r = checkShots('Anya in a green coat talks to Tomas in a black hat\nTomas in a black hat waves at Anya, green coat');
  assert.deepEqual(states(r, 'Anya', 'outer'), ['first', 'same']); assert.deepEqual(states(r, 'Tomas', 'head'), ['first', 'same']);
  assert.equal(headline(r), 'Nobody changed in 2 shots');
});
test('names you type in, and shots without the person', () => {
  const r = checkShots('the old fisherman, grey beard\na boat at sea\nthe old fisherman, white beard', 'the old fisherman');
  assert.deepEqual(states(r, 'the old fisherman', 'beard'), ['first', 'away', 'changed']);
});
test('no character', () => assert.match(headline(checkShots('A boat at sea\nA red coat on a hook')), /couldn't find/));
