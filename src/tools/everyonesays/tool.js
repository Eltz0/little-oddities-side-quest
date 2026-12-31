module.exports = {
title: 'the lines you share with your competitors',
about: "Paste your page and your competitors' pages. Every phrase you share gets crossed out. What is left is yours.",
h1: ['Cross out', 'what everyone says'],
lead: 'Paste the text of your page, then two or more competitors. Phrases you share get crossed out.',
demo: 'Try four made-up companies',
own: 'Check my page',
css: `.copy { font-size: 20px; line-height: 1.65; white-space: pre-wrap; } .copy s { color: #6c7885; text-decoration: line-through 3px #e0483c; } #them { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 12px; margin: 12px 0; } #them label { display: block; margin: 0 0 6px 4px; } #them textarea { min-height: 110px; } .ran #them textarea { min-height: 76px; height: 76px; }
.said-by { padding: 0; margin: 0; list-style: none; } .said-by li { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--line); } .said-by li:last-child { border: 0; } .said-by span:last-child { color: var(--soft); text-align: right; flex: none; max-width: 45%; } .mine { display: flex; flex-wrap: wrap; gap: 6px; } .mine span { background: var(--lime); border-radius: 8px; padding: 3px 10px; font-weight: 600; }`,
input: '<label class="top" for="you">Your page</label><textarea class="input" id="you" placeholder="Paste the words from your page"></textarea><div id="them"></div><button class="btn plain" id="more">Add another competitor</button>',
halves: [['It shows', ['Your page with the shared phrases crossed out, and how much of it that is', 'The phrases themselves, with who else says them', 'The words only you use']], ['It misses', ['Two different sentences that mean the same thing. It only compares words.', 'Whether a shared phrase is worth keeping. Your customers may search for it.']]],
note: 'Nothing you paste leaves this page.' };
