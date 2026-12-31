'use strict';
// Puts each page together as one file: node src/build.js
// tools/<name>/tool.js holds the words and the styles. core.js does the work. ui.js connects it to the page.
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n').trimEnd();
const names = fs.readdirSync(path.join(__dirname, 'tools'));
function build(n) {
const d = `tools/${n}`, t = require(`./${d}/tool.js`);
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
if (require.main === module) for (const n of names) fs.writeFileSync(path.join(__dirname, '..', n, 'index.html'), build(n));
module.exports = { names, build };
