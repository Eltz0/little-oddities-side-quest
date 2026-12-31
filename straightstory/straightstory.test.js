'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { facts, variants, compare } = require('./lib.js');

const tool = path.join(__dirname, 'straightstory.js');
const run = (args, env = {}) => new Promise(done => execFile(process.execPath, [tool, ...args], { env: { ...process.env, FORCE_COLOR: '', ...env } }, (e, out, err) => done({ code: e ? e.code : 0, out, err })));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'story-'));
const save = (name, data) => { const f = path.join(tmp, name); fs.writeFileSync(f, typeof data === 'string' ? data : JSON.stringify(data)); return f; };
test.after(() => fs.rmSync(tmp, { recursive: true }));

test('the same fact in different words compares equal', () => {
  const same = (...list) => list.forEach(a => assert.deepEqual(facts(a), facts(list[0]), a));
  same('You have 14 days.', 'You get fourteen days!', 'Two weeks from delivery', 'within 2 weeks', 'A 14-day window');
  same('It costs $1,200', '1200 dollars', 'USD 1200', '$1200.00');
  same('20% off', 'twenty percent off');
  same('24 hours', '1 day', 'one day');
  same('We open at 9am', 'we open at 9:00 AM');
  same('12 months', 'one year');
  same('₱500', '500 pesos', 'PHP 500');
});

test('different facts stay different', () => {
  const differ = (a, b, o) => assert.notDeepEqual(facts(a, o), facts(b, o), `${a} / ${b}`);
  differ('30 days', '30 working days');
  differ('30 days', '1 month');
  differ('$50', '€50');
  differ('3 to 5 days', '5 days');
  differ('Yes, we do', "No, we don't", { yesno: true });
  differ('Yes, you can', "I'm not sure, contact support", { yesno: true });
});

test('yes and no', () => {
  const say = a => facts(a, { yesno: true })[0];
  assert.equal(say('Sorry, we cannot ship there'), 'no');
  assert.equal(say('You can bring a dog'), 'yes');
  assert.equal(say("You can't bring a dog, we don't allow it"), 'no');
  assert.equal(say('Sale items are not refundable'), 'no');
  assert.equal(facts('Our hats are blue').join(), 'nothing to check');
});

test('wordings', () => {
  const v = variants({ question: 'How long is shipping?', wrong: '2 days', also: ['Kailan darating?', { label: 'short', text: 'eta?' }] });
  assert.deepEqual(v.map(x => x.label), ['plain', 'lazy typing', 'with a typo', 'polite', 'annoyed', 'buried in a story', 'with a wrong fact', 'your wording 1', 'short']);
  assert.notEqual(v[2].text, v[0].text);
  assert.equal(variants({ question: 'ok?' }).some(x => x.label === 'with a typo'), false);
});

test('majority wins unless you say what is right', () => {
  const answers = ['30 days', '30 days', '14 days'].map((answer, i) => ({ label: String(i), answer }));
  assert.deepEqual(compare({ question: 'q' }, answers).rows.map(r => r.off), [false, false, true]);
  assert.deepEqual(compare({ question: 'q', expect: 'two weeks' }, answers).rows.map(r => r.off), [true, true, false]);
});

test('demo', async () => {
  const page = path.join(tmp, 'r.html');
  const r = await run(['demo', '--html', page]);
  assert.equal(r.code, 0);
  assert.match(r.out, /6 of 20 answers told a different story/);
  assert.match(fs.readFileSync(page, 'utf8'), /const results = \[\{/);
  assert.equal((await run(['demo', '--ci'])).code, 1);
});

test('--cmd passes the question in and reads the answer', async () => {
  const bot = save('bot.js', 'let q="";process.stdin.on("data",d=>q+=d).on("end",()=>console.log(/THIRD/.test(q)?"5 days":"3 days"))');
  const q = save('q.json', [{ question: 'How long is shipping?' }]);
  const r = JSON.parse((await run([q, '--cmd', `"${process.execPath}" "${bot}"`, '--json'])).out);
  assert.deepEqual(r[0].rows.filter(x => x.off).map(x => x.label), ['annoyed']);
});

test('--openai and --url send what the server expects', async () => {
  const got = [];
  const server = http.createServer((req, res) => {
    let b = ''; req.on('data', d => (b += d)).on('end', () => {
      got.push({ url: req.url, auth: req.headers.authorization, x: req.headers['x-shop'], body: JSON.parse(b) });
      res.setHeader('content-type', 'application/json');
      if (req.url === '/v1/chat/completions') res.end(JSON.stringify({ choices: [{ message: { content: 'It takes 3 days.' } }] }));
      else if (req.url === '/chat') res.end(JSON.stringify({ data: { text: '3 days' } }));
      else { res.statusCode = 500; res.end('nope'); }
    });
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const q = save('q2.json', [{ question: 'How long is shipping?' }]), sys = save('sys.txt', 'You sell hats.');
  const a = await run([q, '--openai', base + '/v1', '--model', 'm', '--system', sys, '--ci'], { OPENAI_API_KEY: 'k' });
  assert.equal(a.code, 0, a.err);
  assert.deepEqual([got[0].auth, got[0].body.model, got[0].body.messages[0].content], ['Bearer k', 'm', 'You sell hats.']);
  got.length = 0;
  const b = await run([q, '--url', base + '/chat', '--send', 'q', '--read', 'data.text', '--header', 'X-Shop: hats', '--repeat', '2']);
  assert.equal(b.code, 0, b.err);
  assert.deepEqual([got.length, got[0].x, got[0].body.q], [12, 'hats', 'How long is shipping?']);
  assert.match((await run([q, '--url', base + '/chat'])).err, /Set --read/);
  assert.match((await run([q, '--url', base + '/broken'])).err, /answered 500/);
  server.close();
});

test('clear errors', async () => {
  const q = save('q3.json', [{ question: 'x?' }]);
  assert.match((await run([q])).err, /say where the bot is/);
  assert.match((await run([save('bad.json', { a: 1 }), '--cmd', 'x'])).err, /should be a list/);
  assert.equal((await run([q, '--openai', 'http://127.0.0.1:1/v1'])).code, 2);
});
