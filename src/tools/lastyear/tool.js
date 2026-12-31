const fs = require('fs'), path = require('path');
const shop = path.join(__dirname, '..', '..', '..', 'lastyear', 'examples', 'site');
module.exports = { look: 'sky', title: 'what does your site still say from last year?', about: 'Finds the old footers, ended offers and broken promises that a website still shows after the year changes.',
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
#result { margin-top: 16px; }
.reading { border-radius: 20px; padding: clamp(20px, 4vw, 40px); min-height: 300px; }
.reading .num { font-size: clamp(64px, 10vw, 112px); color: var(--lime); }
.reading ol { list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.reading li { font: 500 13px/1.4 var(--mono); padding: 5px 11px; border-radius: 8px; background: rgba(255, 255, 255, .1); overflow-wrap: anywhere; animation: rise .3s both; }
.reading li.hit { background: var(--lime); color: var(--ink); }
.found { display: grid; gap: 14px; grid-template-columns: minmax(0, 1fr); }
@media (min-width: 860px) { .found { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: start; } .count { position: sticky; top: 14px; } }
.count { border-radius: 20px; padding: clamp(20px, 3vw, 30px); animation: rise .4s both; }
.count .where { font: 500 14px/1.4 var(--mono); overflow-wrap: anywhere; margin: 0; }
.count .num { font-size: clamp(110px, 15vw, 190px); color: var(--lime); margin: 26px 0 8px -.04em; }
.count .what { font-size: 21px; line-height: 1.3; font-weight: 500; letter-spacing: -.02em; margin: 0 0 6px; max-width: 18ch; }
.count .read { color: #b9c7d6; margin: 0 0 22px; }
.count .row { display: flex; flex-wrap: wrap; gap: 8px; }
.list { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.list li { border-radius: 16px; background: var(--mist); padding: 16px 18px; animation: rise .45s cubic-bezier(.2, .8, .2, 1) both; }
.list q { quotes: none; font-weight: 600; font-size: 19px; line-height: 1.45; letter-spacing: -.015em; background: linear-gradient(transparent 58%, #d5f97c 58%, #d5f97c 94%, transparent 94%); overflow-wrap: anywhere; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.list p { margin: 8px 0 0; display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; justify-content: space-between; color: #3b4652; }
.nothing { border-radius: 20px; padding: clamp(24px, 5vw, 48px); background: linear-gradient(150deg, #dcff83, #bdf03c); animation: rise .4s both; }
.nothing h2 { margin: 0 0 8px; }
.oops { border-radius: 16px; background: #fdeceb; color: #7a1a14; padding: 18px 20px; margin: 0; overflow-wrap: anywhere; }
.steps { margin: 0 0 12px; padding-left: 20px; } .steps li { margin: 0 0 6px; }
#pane-live .cmd { margin: 10px 0 16px; }
.halves { display: grid; gap: 14px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); }
.halves > div { border-radius: 22px; padding: clamp(20px, 3vw, 30px); background: linear-gradient(160deg, #f1f6fc, #e4eefa); }
.halves ul { margin: 0; padding-left: 19px; } .halves li { margin: 0 0 8px; }`,
body: `
<section class="stage" id="stage" aria-label="Check a site">
<div class="bar"><div class="tabs" role="tablist" aria-label="How to check"><button role="tab" id="tab-paste" aria-controls="pane-paste" aria-selected="true">Paste a page</button><button role="tab" id="tab-files" aria-controls="pane-files" aria-selected="false" tabindex="-1">Drop files</button><button role="tab" id="tab-live" aria-controls="pane-live" aria-selected="false" tabindex="-1">Live site</button></div>
<label class="on">On this day <input type="date" id="on" min="2001-01-01" max="2099-12-31"></label></div>
<div id="pane-paste" role="tabpanel" aria-labelledby="tab-paste">
<textarea id="text" aria-label="The code of your page" spellcheck="false" placeholder="On your page, press Ctrl+U to see its code. Then Ctrl+A, Ctrl+C, and paste it here."></textarea>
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
