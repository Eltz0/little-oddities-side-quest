module.exports = {
title: 'find the points your script makes more than once',
about: 'Paste a script and see every sentence that says something you already said, joined by an arc.',
h1: ['Did you already', 'say that?'],
lead: 'Paste a long script. Sentences that repeat an earlier point get joined up, even when the words changed a little.',
demo: 'Try a made-up script',
own: 'Check my script',
libs: ['draw', 'time', 'words', 'alike'],
css: '.pair h3 { color: #0e4f9f; font: 500 14px var(--mono); } .list .pair p { display: block; margin: 0 0 8px; } .pair b { font: 500 14px var(--mono); margin-right: 10px; color: #0e4f9f; }',
input: `<label class="top" for="text">Script</label><textarea class="input" id="text" placeholder="Paste your script here"></textarea>
<div class="row" style="margin-top:10px;flex-wrap:nowrap;gap:16px"><label for="how" style="flex:none">How alike two sentences must be</label><input type="range" id="how" min="25" max="85" value="45"></div>`,
halves: [['It shows', ['Sentences that repeat an earlier one, even when the words changed', "When each one is said, and about how many seconds you'd save"]], ['It misses', ['A point repeated in completely new words. It compares words, not meaning.', 'Repeats that are there on purpose. You decide which ones stay.']]],
note: 'Nothing you paste leaves this page.' };
