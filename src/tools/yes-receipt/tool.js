const fs = require('fs'), path = require('path');
const made = path.join(__dirname, '..', '..', '..', 'yes-receipt', 'examples', 'projects');
module.exports = {
title: 'every "don\'t ask again" you gave Claude Code, on one receipt',
about: 'See every standing yes you gave Claude Code, sorted into plain words, and the passwords that got saved with them.',
h1: ["Every \"don't ask again\"", 'on one receipt'],
lead: 'Claude Code keeps each "yes, and don\'t ask again" in a settings file. Drop yours in and read what you agreed to.',
demo: 'See a made-up receipt', own: 'Check mine',
files: ['yes-receipt/rules.js'],
data: { DEMO: () => fs.readdirSync(made).sort().flatMap(p => ['settings.json', 'settings.local.json'].filter(f => fs.existsSync(path.join(made, p, 'dot-claude', f))).map(f => [`${p}/.claude/${f}`, fs.readFileSync(path.join(made, p, 'dot-claude', f), 'utf8').replace(/\r\n/g, '\n')])) },
css: `.paper { display: grid; place-items: center; border-radius: 20px; background: linear-gradient(180deg, #2a8fec, #8ccafb); padding: 26px 14px; animation: rise .45s both; } .paper canvas { width: min(100%, 460px); height: auto; display: block; filter: drop-shadow(0 14px 22px rgba(6, 40, 90, .35)); } .rule { font: 500 14px/1.5 var(--mono); }`,
input: `<div class="two"><div class="drop" id="drop"><label for="file">Drop your settings files here</label><span class="soft small">settings.json and settings.local.json, from the .claude folder in each project</span><input type="file" id="file" accept=".json,application/json" multiple></div>
<div><label for="text">Or paste one</label><textarea id="text" spellcheck="false" placeholder='{ "permissions": { "allow": ["Bash(git push:*)"] } }'></textarea></div></div>`,
halves: [['It shows', ['How many standing yeses you have, in plain words like "Delete files" and "Push code"', 'Projects set to never ask at all', 'Passwords and keys saved inside a rule. You see the kind and the length, never the secret.']], ['It misses', ["Projects you don't drop in. The command below finds them all.", "Rules from a company's managed settings or the command line", "Secrets in a shape it doesn't know. No finding isn't proof."]]],
terminal: ['Every project at once', 'A web page can only read the files you hand it. This looks through your home folder for every project, and also tells you when git is already carrying a saved password. You need Node 20 or newer and Git. It only reads.', 'yes-receipt'],
note: 'Your files stay in this page. Not affiliated with Anthropic.' };
