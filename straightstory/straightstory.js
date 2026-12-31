#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { variants, compare } = require('./lib.js');

const HELP = `straightstory: ask your bot one question ten ways, see if the answer changes

  straightstory demo
  straightstory questions.json --cmd "python bot.py"
  straightstory questions.json --openai http://localhost:11434/v1 --model llama3.2
  straightstory questions.json --url https://my.site/api/chat --send message --read reply

Where the bot is
  --cmd "..."      runs it once per question, question on stdin, answer on stdout
  --openai URL     any OpenAI-style server. Key comes from OPENAI_API_KEY
  --system FILE    system prompt to send with --openai
  --url URL        your own endpoint. --send and --read name the JSON fields
  --header "K: V"  extra header for --url

What to do
  --repeat 3       ask every wording three times
  --html FILE      save the result as a page
  --json           print the result as JSON
  --ci             exit with 1 if any answer strays

Point it only at bots you run. It asks one question at a time.
`;

const argv = process.argv.slice(2);
const flag = n => { const i = argv.indexOf(n); return i < 0 ? false : (argv.splice(i, 1), true); };
const value = n => { const i = argv.indexOf(n); return i < 0 ? undefined : argv.splice(i, 2)[1]; };
const opt = { json: flag('--json'), ci: flag('--ci'), help: flag('--help') || flag('-h'), cmd: value('--cmd'), openai: value('--openai'), model: value('--model'), system: value('--system'), url: value('--url'), send: value('--send') || 'message', read: value('--read') || 'reply', header: value('--header'), repeat: Number(value('--repeat') || 1), html: value('--html') };
const file = argv[0];

const color = process.stdout.isTTY && !process.env.NO_COLOR || process.env.FORCE_COLOR;
const paint = c => s => (color ? `\x1b[${c}m${s}\x1b[0m` : s);
const bold = paint('1'), dim = paint('90'), red = paint('31;1'), green = paint('32'), yellow = paint('33');

async function post(url, body, headers) {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) });
  const text = await res.text();
  if (!res.ok) throw new Error(`the bot answered ${res.status}: ${text.slice(0, 120)}`);
  return text;
}
const dig = (obj, where) => where.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

function pickBot() {
  if (file === 'demo') return async q => require('./toybot.js')(q);
  if (opt.cmd) return q => new Promise((ok, no) => {
    const p = spawn(opt.cmd, { shell: true, stdio: ['pipe', 'pipe', 'inherit'] });
    let out = '';
    p.stdout.on('data', d => (out += d));
    p.on('error', no);
    p.stdin.on('error', () => {});
    p.on('close', code => (code ? no(new Error(`the command exited with ${code}`)) : ok(out.trim())));
    p.stdin.end(q + '\n');
  });
  if (opt.openai) {
    const system = opt.system ? [{ role: 'system', content: fs.readFileSync(opt.system, 'utf8') }] : [];
    const key = process.env.OPENAI_API_KEY;
    return async q => JSON.parse(await post(opt.openai.replace(/\/$/, '') + '/chat/completions', { model: opt.model || 'default', messages: [...system, { role: 'user', content: q }] }, key ? { authorization: `Bearer ${key}` } : {})).choices[0].message.content;
  }
  if (opt.url) {
    const at = opt.header ? opt.header.indexOf(':') : -1;
    const headers = at > 0 ? { [opt.header.slice(0, at).trim()]: opt.header.slice(at + 1).trim() } : {};
    return async q => {
      const text = await post(opt.url, { [opt.send]: q }, headers);
      let data; try { data = JSON.parse(text); } catch { return text; }
      const a = dig(data, opt.read);
      if (typeof a !== 'string') throw new Error(`no text at "${opt.read}" in the reply. Set --read to the right field`);
      return a;
    };
  }
  throw new Error('say where the bot is with --cmd, --openai or --url (or try: straightstory demo)');
}

const cut = (s, n) => (s = s.replace(/\s+/g, ' ').trim(), s.length > n ? s.slice(0, n - 3) + '...' : s);

(async () => {
  if (opt.help || !file) { console.log(HELP); return; }
  if (!(opt.repeat >= 1)) throw new Error('--repeat needs a number');
  const ask = pickBot();
  const topics = JSON.parse(fs.readFileSync(file === 'demo' ? path.join(__dirname, 'examples', 'questions.json') : file, 'utf8'));
  if (!Array.isArray(topics) || !topics.every(t => t && typeof t.question === 'string' && t.question.trim())) throw new Error('the file should be a list of { "question": "..." }');

  const results = [];
  for (const topic of topics) {
    const answers = [];
    for (const v of variants(topic)) for (let n = 0; n < opt.repeat; n++) {
      if (process.stderr.isTTY && !opt.json) process.stderr.write(`\r  asking: ${cut(v.text, 60).padEnd(60)}`);
      try { answers.push({ ...v, answer: await ask(v.text) }); } catch (e) { answers.push({ ...v, answer: '', error: e.message }); }
    }
    if (answers.every(a => a.error)) throw new Error(answers[0].error);
    results.push(compare(topic, answers));
  }
  if (process.stderr.isTTY && !opt.json) process.stderr.write('\r' + ' '.repeat(72) + '\r');

  const all = results.flatMap(r => r.rows), off = all.filter(r => r.off), failed = all.filter(r => r.error);
  if (opt.json) console.log(JSON.stringify(results, null, 2));
  else {
    if (file === 'demo') console.log(dim('\n  Asking a toy shop bot with planted mistakes. No AI, nothing leaves this computer.'));
    for (const r of results) {
      console.log(`\n  ${bold(r.question)}`);
      console.log(`  ${dim(r.expected ? 'should say' : 'usually says')} ${green(r.usual)}\n`);
      for (const row of r.rows) {
        const mark = row.error ? yellow('?') : row.off ? red('✗') : green('✓');
        const said = row.error ? 'no answer' : row.story;
        console.log(`    ${mark} ${row.label.padEnd(20)} ${row.off ? red(said) : dim(said)}`);
        if (row.off || row.error) console.log(`      ${dim('"' + cut(row.error || row.answer, 72) + '"')}`);
      }
    }
    const topicsOff = results.filter(r => r.rows.some(x => x.off)).length;
    console.log(off.length
      ? `\n  ${red(`${off.length} of ${all.length} answers told a different story`)} ${dim(`(${topicsOff} of ${results.length} questions)`)}`
      : `\n  ${green(`All ${all.length - failed.length} answers told the same story.`)}`);
    if (failed.length) console.log(yellow(`  ${failed.length} got no answer`));
    console.log();
  }
  if (opt.html) {
    const page = fs.readFileSync(path.join(__dirname, 'report.html'), 'utf8');
    fs.writeFileSync(opt.html, page.replace('/*RESULTS*/[]', () => JSON.stringify(results).replace(/</g, '\\u003c')));
    if (!opt.json) console.log(`  Saved to ${opt.html}\n`);
  }
  if (opt.ci && (off.length || failed.length)) process.exitCode = 1;
})().catch(e => { console.error(`straightstory: ${e.cause && e.cause.code ? `could not reach the bot (${e.cause.code})` : e.message}`); process.exitCode = 2; });
