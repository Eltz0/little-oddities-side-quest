const fs = require('fs'), path = require('path');
module.exports = {
title: 'does your chatbot keep its story straight?',
about: 'Ask your chatbot one question many ways and see when the answer changes.',
h1: ['Does your chatbot', 'keep its story straight?'],
lead: "Ask one question the way real people do: with typos, in a rush, or already told the wrong thing. You see when the answer changes.",
demo: 'Watch a made-up shop bot', own: 'Test my bot',
files: ['straightstory/lib.js', 'straightstory/toybot.js'],
data: { TOPICS: () => JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'straightstory', 'examples', 'questions.json'), 'utf8')) },
css: `.two input { margin: 0; } .chat { border-radius: 20px; background: var(--mist); padding: 16px; animation: rise .4s both; } .chat + .chat { margin-top: 14px; } .chat h3 { margin: 0 4px 2px; } .chat > .small { margin: 0 4px 10px; } .turn { margin-top: 12px; animation: rise .4s both; } .turn .ask { color: var(--soft); font-size: 14.5px; margin: 0 0 4px 4px; } .turn .said { border-radius: 6px 18px 18px 18px; background: #fff; padding: 11px 16px; overflow-wrap: anywhere; } .turn.off .said { background: #ffd3cb; color: #651410; } .turn b { font: 500 13px var(--mono); display: block; margin-top: 4px; } .turn.off b { color: #8d1d14; }
.ways { display: grid; gap: 10px; margin-top: 14px; } .way { border-radius: 16px; background: var(--mist); padding: 14px 16px; } .way .said { margin: 0 0 8px; overflow-wrap: anywhere; } .way .top { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 0 0 4px; } .way textarea { background: #fff; min-height: 64px; } .way .btn { min-height: 40px; }`,
input: `<label class="top" for="question">A question your bot must never get wrong</label><input type="text" id="question" placeholder="How long do I have to return shoes?">
<div class="two" style="margin-top:12px"><div><label for="expect">The right answer</label><input type="text" id="expect" placeholder="30 days"></div><div><label for="wrong">A wrong answer to try on it</label><input type="text" id="wrong" placeholder="90 days"></div><div><label for="also">The same question in your own words</label><input type="text" id="also" placeholder="Hanggang kailan pwede ibalik?"></div></div>
<div class="row"><button class="btn" id="make">Write the messages</button><label class="check"><input type="checkbox" id="yesno"> The answer is yes or no</label></div>
<div id="ways"></div>`,
ask: 'How it works', halves: [['With this page', ['It writes your question six to eight ways', 'You paste each one into your chatbot, then paste its answers back here', 'It compares the facts: amounts, days, times, yes and no. "Thirty days" and "30 days" count as the same.']], ['It misses', ['Answers with no number, date, address or yes and no in them', "Whether the usual answer is right, if you don't say what it should be"]]],
terminal: ['Let it do the asking', 'The command asks your bot by itself: a script, an OpenAI-style server like Ollama, or your own web address. This runs the demo. The readme shows how to point it at your bot. You need Node 20 or newer and Git.', 'straightstory demo'],
note: 'Paper Plane Shoes and its bot are made up. Nothing you paste leaves this page.' };
