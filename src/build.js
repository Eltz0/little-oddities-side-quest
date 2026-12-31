'use strict';
// Puts each page together as one file: node src/build.js
// tools/<name>/tool.js holds the words and the styles. core.js does the work. ui.js connects it to the page.
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n').trimEnd();
// The sky look: one file with everything in it, fonts included, so it works offline and asks nobody for anything.
const font = f => fs.readFileSync(path.join(__dirname, 'look/fonts', f + '.woff2')).toString('base64');
const face = (family, f, weight) => `@font-face { font-family: "${family}"; src: url(data:font/woff2;base64,${font(f)}) format("woff2"); font-weight: ${weight}; font-display: block; }`;
const fonts = () => `${face('Plus Jakarta Sans', 'plus-jakarta-sans', '200 800')}\n${face('DM Mono', 'dm-mono', '500')}`;
const REPO = 'https://github.com/Eltz0/little-oddities-side-quest';
const MARK = '<svg viewBox="0 0 30 22" aria-hidden="true">' + [[12, 0], [18, 0], [6, 6], [12, 6], [18, 6], [24, 6, 1], [0, 12], [6, 12], [12, 12, 1], [18, 12], [24, 12]].map(([x, y, lime]) => `<rect x="${x}" y="${y + 2}" width="5.2" height="5.2" rx="1" fill="${lime ? '#c8f751' : '#fff'}"/>`).join('') + '</svg>';
// A library is written for Node. In a page it is plain code, so its last line goes.
const plain = f => read('../' + f).replace(/^'use strict';\n/m, '').replace(/^module\.exports = .*$/m, '').trimEnd();
const names = fs.readdirSync(path.join(__dirname, 'tools'));
function build(n) {
const d = `tools/${n}`, t = require(`./${d}/tool.js`);
if (t.look === 'sky') return sky(n, d, t);
return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${n}: ${t.title}</title>
<meta name="description" content="${t.about}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:${t.media?'; media-src blob:':''}${t.fonts?'; font-src blob: data:':''}">
<style>
:root { ${t.vars} }
${read('base.css')}
${(t.css||'').trim()}
</style>
</head>
<body>
<main>
<h1>${t.h1}</h1>
<p>${t.lead}</p>
${t.body.trim()}
<p class="soft">${t.note}</p>
</main>
<script id="core">
'use strict';
${(t.libs||[]).map(l=>read(`lib/${l}.js`)).join('\n')}
${read(`${d}/core.js`)}
</script>
<script id="ui">
'use strict';
${read('base.ui.js')}
${(t.uilibs||[]).map(l=>read(`lib/${l}.ui.js`)+'\n').join('')}${read(`${d}/ui.js`)}
</script>
</body>
</html>
`;
}
function sky(n, d, t) {
return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${n}: ${t.title}</title>
<meta name="description" content="${t.about}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; img-src data: blob:${t.media ? '; media-src blob:' : ''}">
<style>
${fonts()}
${read('look/sky.css')}
${(t.css || '').trim()}
</style>
</head>
<body>
<main>
<header class="hero"><canvas class="sky" aria-hidden="true"></canvas>
<nav class="nav"><a class="brand" href="../">${MARK}little oddities</a><div><a href="../">All tools</a><a href="${REPO}/tree/main/${n}">Code</a></div></nav>
<h1>${t.h1[0]} <span>${t.h1[1]}</span></h1>
<p class="lede">${t.lead}</p>
<div class="cta">${t.actions}</div>
</header>
${t.body.trim()}
</main>
<footer class="foot"><span>${t.note}</span><span>${n}, made by <a href="https://x.com/Kiropyyy">@Kiropyyy</a></span></footer>
<script id="core">
'use strict';
${[...(t.files || []).map(plain), ...['clouds', 'card'].map(l => read(`look/${l}.js`)), ...(t.libs || []).map(l => read(`lib/${l}.js`))].join('\n')}
${Object.entries(t.data || {}).map(([k, f]) => `const ${k} = ${JSON.stringify(f()).replace(/</g, '\\u003c')};\n`).join('')}${read(`${d}/core.js`)}
</script>
<script id="ui">
'use strict';
${read('look/sky.ui.js')}
${(t.uilibs || []).map(l => read(`lib/${l}.ui.js`) + '\n').join('')}${read(`${d}/ui.js`)}
</script>
</body>
</html>
`;
}
if (require.main === module) for (const n of names) fs.writeFileSync(path.join(__dirname, '..', n, 'index.html'), build(n));
module.exports = { names, build };
