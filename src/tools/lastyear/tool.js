const fs = require('fs'), path = require('path');
const shop = path.join(__dirname, '..', '..', '..', 'lastyear', 'examples', 'site');
module.exports = { title: 'what does your site still say from last year?', about: 'Finds the old footers, ended offers and broken promises that a website still shows after the year changes.',
h1: ['What does your site', 'still say from last year?'], lead: 'Old footers, offers that ended, "coming Q4 2026". Lastyear reads a page and lists everything the calendar has made untrue.',
actions: '<button class="btn" id="demo">See it on a made-up shop <i aria-hidden="true">&#8595;</i></button><a class="btn glass" href="#stage">Check my site</a>',
files: ['lastyear/lib.js'], data: { SHOP: () => Object.fromEntries(fs.readdirSync(shop).sort().map(f => [f, fs.readFileSync(path.join(shop, f), 'utf8').replace(/\r\n/g, '\n')])) },
css: `
.on { display: flex; align-items: center; gap: 10px; }
.on input { width: auto; min-height: 44px; padding: 8px 12px; }
.stage.ran textarea { min-height: 56px; height: 56px; }
.done { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 0; }
.done button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 6px 0 14px; border: 0; border-radius: 999px; background: #e6f0fb; color: var(--ink); font: 600 14px var(--font); cursor: pointer; max-width: 100%; }
.done button span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.done button b { min-width: 32px; height: 32px; padding: 0 8px; border-radius: 999px; display: grid; place-items: center; background: #fff; font: 500 13px var(--mono); }
.done button[aria-current=true] { background: var(--ink); color: #fff; }
.done button[aria-current=true] b { background: var(--lime); color: var(--ink); }
.reading { border-radius: 20px; padding: clamp(20px, 4vw, 40px); min-height: 300px; }
.reading .num { font-size: clamp(64px, 10vw, 112px); color: var(--lime); }
.reading ol { list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.reading li { font: 500 13px/1.4 var(--mono); padding: 5px 11px; border-radius: 8px; background: rgba(255, 255, 255, .1); overflow-wrap: anywhere; animation: rise .3s both; }
.reading li.hit { background: var(--lime); color: var(--ink); }
.steps { margin: 0 0 12px; padding-left: 20px; } .steps li { margin: 0 0 6px; }
#pane-live .cmd { margin: 10px 0 16px; }
`,
body: `
<section class="stage" id="stage" aria-label="Check a site">
<div class="bar"><div class="tabs" role="tablist" aria-label="How to check"><button role="tab" id="tab-paste" aria-controls="pane-paste" aria-selected="true">Paste a page</button><button role="tab" id="tab-files" aria-controls="pane-files" aria-selected="false" tabindex="-1">Drop files</button><button role="tab" id="tab-live" aria-controls="pane-live" aria-selected="false" tabindex="-1">Live site</button></div>
<label class="on">On this day <input type="date" id="on" min="2001-01-01" max="2099-12-31"></label></div>
<div id="pane-paste" role="tabpanel" aria-labelledby="tab-paste">
<textarea id="text" aria-label="The code of your page" spellcheck="false" placeholder="Paste a page's code or its text here. On a computer, Ctrl+U shows a page's code."></textarea>
</div>
<div id="pane-files" role="tabpanel" aria-labelledby="tab-files" hidden>
<div class="drop" id="drop"><label for="file">Drop your site's files here</label><span class="soft small">HTML, Markdown, JSX, Vue and other text files. Up to 300 at once.</span><input type="file" id="file" multiple accept=".html,.htm,.md,.mdx,.txt,.js,.jsx,.ts,.tsx,.vue,.svelte,.astro,.php,.liquid,.njk,.hbs,.ejs,.erb"></div>
</div>
<div id="pane-live" role="tabpanel" aria-labelledby="tab-live" hidden>
<form class="go-row" id="live" hidden><input type="text" id="site" aria-label="Site address" placeholder="yoursite.com" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="url"><button class="btn" id="go">Check it</button></form>
<div id="how">
<p>A web page isn't allowed to read other websites, so this part runs on your computer. This opens the same page there, with a box for any address:</p>
<div class="cmd"><code id="cmd-ui">npx github:Eltz0/little-oddities-side-quest lastyear ui</code><button class="btn" data-copy="cmd-ui">Copy</button></div>
<p class="soft small">You need Node 20 or newer and Git. It reads up to 25 public pages, follows robots.txt, and changes nothing.</p>
</div>
</div>
<div class="done" id="done" aria-label="Checked so far" hidden></div>
<div id="result" aria-live="polite"></div>
</section>
<section class="wrap"><h2>What it looks for</h2><div class="halves">
<div><h3>It catches</h3><ul><li>Footers stuck on an old year</li><li>Offers and sign-ups with an end date that has passed</li><li>"Coming Q4 2026" when Q4 2026 is over</li><li>"Best X of 2026" in a page title, heading or search description</li><li>Black Friday and other sales out of season</li><li>Old offer dates in the data search engines read</li></ul></div>
<div><h3>It misses</h3><ul><li>Text that a site draws with scripts after it loads</li><li>Dates like 12/31/26, since that order means different days in different countries</li><li>Languages other than English</li></ul><p class="soft" style="margin:14px 0 0">It leaves alone the date on a blog post, "since 2016", and pages about a year long gone.</p></div>
</div></section>`,
note: 'Nothing you paste or drop leaves this page.' };
