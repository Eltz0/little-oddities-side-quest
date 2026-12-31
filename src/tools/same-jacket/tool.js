module.exports = { title: 'catch your character changing clothes between shots', about: 'Paste your AI video shot prompts and see where a character changes hair, clothes or props.', h1: 'Is your character still wearing the same jacket?', lead: 'Paste your AI video prompts, one shot per line. Every change of hair, clothes or props shows up in the grid.',
vars: '--bg:#fbeee6; --ink:#2a1416; --field:#fffaf6; --line:#d3b3a6; --accent:#0a7c86; --font:system-ui, "Segoe UI", sans-serif; --wide:1060px;', libs: ['draw'],
css: `table { border-collapse: collapse; font-size: 15px; } th, td { padding: 8px 10px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--line); min-width: 110px; } th:first-child { min-width: 90px; } td.changed { background: #ffc9bd; font-weight: 650; } td.gone { color: #8a6a60; } td.new { background: #cfeef0; }`,
body: `<label for="text">Shot prompts, one per line</label>
<textarea id="text" style="min-height:220px"></textarea>
<label for="names">Character names, if it misses any</label>
<input type="text" id="names" placeholder="Mara, the old fisherman">
<div class="row"><button id="demo">Try made-up prompts</button></div>
<div id="out" aria-live="polite"></div>`,
note: 'It reads the words in your prompts, not the finished clips. It knows common English words for clothes, hair and props. Nothing you paste leaves this page.' };
