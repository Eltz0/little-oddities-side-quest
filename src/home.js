'use strict';
// The front page. Every tool gets one card: [name, what it does, does it have a command too].
const GROUPS = [
  ['video', 'Videos', [
    ['starts-at', 'Finds the second your video actually starts.'],
    ['said-twice', 'Finds the point your script makes more than once.'],
    ['they-keep-asking', 'Finds the question your viewers keep asking in different words.'],
    ['mixed-footage', "Finds the clips that won't match your timeline.", 1],
    ['same-jacket', 'Catches your AI video character changing clothes between prompts.'],
    ['shots-dont-match', 'Points out the shot that looks different from the rest.'],
    ['does-it-loop', 'Shows the jump when your Short starts over, and where to cut.'],
    ['final-final', 'Finds the real newest version among your "final" files.', 1],
    ['last-look', 'Watches your export and tells you what broke.', 1],
    ['below-the-fold', 'Shows the part of your YouTube description people see.'],
    ['credit-due', 'Checks the music and footage credits in your description.']]],
  ['site', 'Websites', [
    ['lastyear', 'Finds what your website still says from last year.', 1],
    ['wrong-logo', "Puts your headline under six other companies' logos."],
    ['everyonesays', 'Crosses out every phrase your page shares with your competitors.'],
    ['dear-null', 'Shows the most embarrassing emails in your mail merge.']]],
  ['ai', 'AI', [
    ['mcp-link-xray', 'Shows the whole command behind an "Add to Cursor" button.'],
    ['yes-receipt', 'Prints every "don\'t ask again" you gave Claude Code on a receipt.', 1],
    ['straightstory', 'Asks your chatbot one question many ways and catches the odd answer.', 1]]],
];
const FIRST = 'lastyear';
const tools = GROUPS.flatMap(([id, , list]) => list.map(t => [id, ...t]));
const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const css = `.first { display: grid; gap: clamp(18px, 3vw, 40px); grid-template-columns: minmax(0, 1fr); align-items: center; } @media (min-width: 860px) { .first { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); } .first > div { padding-left: 16px; } }
.first img { display: block; width: 100%; height: auto; border-radius: 18px; } .first h2 { margin: 0 0 12px; } .first p { color: #3b4652; max-width: 40ch; } .first .btn { margin-top: 6px; }
.picker { display: flex; flex-wrap: wrap; gap: 14px 24px; justify-content: space-between; align-items: end; margin-bottom: 22px; } .picker h2 { margin: 0; } .tabs button[aria-pressed=true] { background: var(--ink); color: #fff; }
.cards { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); }
.cards a { display: flex; flex-direction: column; height: 100%; border-radius: 22px; overflow: hidden; background: #fff; text-decoration: none; box-shadow: 0 0 0 1px var(--line); transition: box-shadow .25s, transform .25s; } .cards a:hover { transform: translateY(-3px); box-shadow: 0 0 0 1px #b8d3f0, 0 22px 40px -22px rgba(16, 60, 120, .55); }
.shot { overflow: hidden; aspect-ratio: 16 / 10; background: #2a8fec; } .shot img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 0 0; transition: transform .5s cubic-bezier(.2, .8, .2, 1); } .cards a:hover img { transform: scale(1.03); }
.cards .words { padding: 16px 18px 20px; display: flex; flex-direction: column; gap: 6px; flex: 1; } .cards h3 { margin: 0; font-size: 20px; } .cards p { margin: 0; color: #3b4652; } .cards .tag { align-self: flex-start; margin-top: auto; } .cards p + .tag { margin-top: 8px; }
.how { border-radius: 28px; padding: clamp(24px, 5vw, 56px); display: grid; gap: clamp(22px, 4vw, 56px); grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); align-items: center; } .how h2 { margin: 0 0 14px; } .how p { color: #cdd9e5; max-width: 52ch; } .how .cmd { background: rgba(255, 255, 255, .09); } .how :focus-visible { outline-color: #fff; }`;
const card = ([group, name, text, both]) => `<li data-group="${group}"><a href="${name}/"><span class="shot"><img src="${name}/demo.png" alt="" loading="lazy" decoding="async"></span><span class="words"><h3>${name}</h3><p>${esc(text)}</p>${both ? '<span class="tag">page and terminal</span>' : ''}</span></a></li>`;
module.exports = { GROUPS, tools, css, page: ({ shell, repo }) => shell({
  title: 'little oddities: small free tools for oddly specific problems', about: `${tools.length} small free tools for people who make videos, websites and AI things.`, img: "'self' data: blob:", css, up: './', code: repo, all: ['https://x.com/Kiropyyy', 'My X'],
  h1: ['Small tools for', 'oddly specific problems'], lead: `${tools.length} free tools for people who make videos, websites and AI things. Each one does one job, and there's nothing to sign up for.`,
  actions: `<a class="btn" href="#tools">See all ${tools.length} <i aria-hidden="true">&#8595;</i></a><a class="btn glass" href="${repo}">Get the code</a>`,
  body: `<section class="stage first" id="stage" aria-label="A good one to start with"><div><h2>It's 2027. Does your website know?</h2><p>Lastyear reads your site and lists what stopped being true at midnight: old footers, ended offers, "coming Q4 2026".</p><a class="btn" href="${FIRST}/">Open lastyear <i aria-hidden="true">&#8594;</i></a></div><a href="${FIRST}/" tabindex="-1" aria-hidden="true"><img src="${FIRST}/demo.png" width="2400" height="1350" alt=""></a></section>
<section class="wrap" id="tools" style="scroll-margin-top:0"><div class="picker"><h2>Pick a problem</h2><div class="tabs" role="group" aria-label="Show"><button aria-pressed="true" data-show="">All</button>${GROUPS.map(([id, t]) => `<button aria-pressed="false" data-show="${id}">${t}</button>`).join('')}</div></div>
<ul class="cards">
${tools.map(card).join('\n')}
</ul></section>
<section class="wrap"><div class="how dark"><div><h2>What you paste stays with you</h2><p>Each tool is one file that runs in your browser. A rule inside it blocks the page from contacting anything, fonts included. You can download it and use it with the internet off.</p></div><div><p>${tools.filter(t => t[3]).length} of them also run in a terminal, with Node 20 or newer and Git. Each one has a demo on made-up data:</p><div class="cmd"><code id="cmd-run">npx github:Eltz0/little-oddities-side-quest lastyear demo</code><button class="btn" data-copy="cmd-run">Copy</button></div></div></div></section>`,
  note: 'Free and open source, under the MIT licence.', name: 'little oddities',
  ui: `const chips = [...document.querySelectorAll('[data-show]')]; for (const b of chips) b.onclick = () => { chips.forEach(c => c.setAttribute('aria-pressed', c === b)); for (const li of document.querySelectorAll('.cards li')) li.hidden = b.dataset.show && li.dataset.group !== b.dataset.show; };` }) };
