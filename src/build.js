'use strict';
// Puts each page together as one file: node src/build.js
// tools/<name>/tool.js holds the words and the styles. core.js does the work. ui.js connects it to the page.
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n').trimEnd();
// One file with everything in it, fonts included, so it works offline and asks nobody for anything.
const font = f => fs.readFileSync(path.join(__dirname, 'look/fonts', f + '.woff2')).toString('base64');
const face = (family, f, weight) => `@font-face { font-family: "${family}"; src: url(data:font/woff2;base64,${font(f)}) format("woff2"); font-weight: ${weight}; font-display: block; }`;
const fonts = () => `${face('Plus Jakarta Sans', 'plus-jakarta-sans', '200 800')}\n${face('DM Mono', 'dm-mono', '500')}`;
const REPO = 'https://github.com/Eltz0/little-oddities-side-quest';
const MARK = '<svg viewBox="0 0 30 22" aria-hidden="true">' + [[12, 0], [18, 0], [6, 6], [12, 6], [18, 6], [24, 6, 1], [0, 12], [6, 12], [12, 12, 1], [18, 12], [24, 12]].map(([x, y, lime]) => `<rect x="${x}" y="${y + 2}" width="5.2" height="5.2" rx="1" fill="${lime ? '#c8f751' : '#fff'}"/>`).join('') + '</svg>';
// A library is written for Node. In a page it is plain code, so its last line goes.
const plain = f => read('../' + f).replace(/^'use strict';\n/m, '').replace(/^module\.exports = .*$/m, '').trimEnd();
const names = fs.readdirSync(path.join(__dirname, 'tools'));
const half = ([title, items]) => `<div><h3>${title}</h3><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`;
const command = (id, text) => `<div class="cmd"><code id="${id}">${text}</code><button class="btn" data-copy="${id}">Copy</button></div>`;
// Most pages are the same shape: something to put in, the answer, then what it can and can't do.
const usual = (n, t) => `<section class="stage" id="stage" aria-label="Try it">
${t.input.trim()}
<div id="result" aria-live="polite"></div>
</section>
<section class="wrap"><h2>${t.ask || 'What you get'}</h2><div class="halves">
${t.halves.map(half).join('\n')}
</div></section>${t.terminal ? `
<section class="wrap"><h2>${t.terminal[0]}</h2><p class="soft" style="max-width:62ch">${t.terminal[1]}</p>
${command('cmd-run', `npx github:Eltz0/little-oddities-side-quest ${t.terminal[2] || n}`)}
</section>` : ''}`;
// The page itself: the sky, the headline, then whatever the page is for.
const shell = t => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.title}</title>
<meta name="description" content="${t.about}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; img-src ${t.img || 'data: blob:'}${t.media ? '; media-src blob:' : ''}">
<style>
${fonts()}
${read('look/sky.css')}
${(t.css || '').trim()}
</style>
</head>
<body>
<main>
<header class="hero"><canvas class="sky" aria-hidden="true"></canvas>
<nav class="nav"><a class="brand" href="${t.up}">${MARK}little oddities</a><div><a href="${t.all[0]}">${t.all[1]}</a><a href="${t.code}">Code</a></div></nav>
<h1>${t.h1[0]} <span>${t.h1[1]}</span></h1>
<p class="lede">${t.lead}</p>
<div class="cta">${t.actions}</div>
</header>
${t.body.trim()}
</main>
<footer class="foot"><span>${t.note}</span><span>${t.name}, made by <a href="https://x.com/Kiropyyy">@Kiropyyy</a></span></footer>
<script id="core">
'use strict';
${[...(t.files || []).map(plain), ...['clouds', 'card'].map(l => read(`look/${l}.js`)), ...(t.libs || []).map(l => read(`lib/${l}.js`))].join('\n')}
${Object.entries(t.data || {}).map(([k, f]) => `const ${k} = ${JSON.stringify(f()).replace(/</g, '\\u003c')};\n`).join('')}${t.core || ''}
</script>
<script id="ui">
'use strict';
${read('look/sky.ui.js')}
${(t.uilibs || []).map(l => read(`lib/${l}.ui.js`) + '\n').join('')}${t.ui}
</script>
</body>
</html>
`;
const button = t => `<button class="btn" id="demo">${t.demo} <i aria-hidden="true">&#8595;</i></button><a class="btn glass" href="#stage">${t.own}</a>`;
function build(n) { const t = require(`./tools/${n}/tool.js`); return shell({ ...t, name: n, title: `${n}: ${t.title}`, up: '../', all: ['../', 'All tools'], code: `${REPO}/tree/main/${n}`, actions: t.actions || button(t), body: t.body || usual(n, t), core: read(`tools/${n}/core.js`), ui: read(`tools/${n}/ui.js`) }); }
const home = () => require('./home.js').page({ shell, repo: REPO });
if (require.main === module) { for (const n of names) fs.writeFileSync(path.join(__dirname, '..', n, 'index.html'), build(n)); fs.writeFileSync(path.join(__dirname, '..', 'index.html'), home()); }
module.exports = { names, build, home };
