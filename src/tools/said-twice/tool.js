module.exports = { title: 'find the points your script makes more than once', about: 'Paste a script and see every sentence that says something you already said, joined by an arc.', h1: 'Did you already say that?', lead: 'Paste a long script. Sentences that repeat an earlier point get joined up, even when the words changed a little.',
vars: '--bg:#f3f0fa; --ink:#221a38; --field:#fff; --line:#b9b0d0; --accent:#d9480f; --font:Georgia, "Times New Roman", serif;', libs: ['draw', 'time', 'words', 'alike'],
css: `.pair { background: #fff; border-radius: 4px; padding: 14px 16px; margin: 0 0 10px; } .pair p { margin: 0 0 6px; max-width: none; } .pair b { font-weight: 700; margin-right: 8px; }`,
body: `<label for="text">Script</label>
<textarea id="text"></textarea>
<label for="how">How alike two sentences must be</label>
<input type="range" id="how" min="25" max="85" value="45">
<div class="row"><button id="demo">Try a made-up script</button></div>
<div id="out" aria-live="polite"></div>`,
note: 'It compares words, so it misses a point repeated in completely new words, and some repeats are there on purpose. Nothing you paste leaves this page.' };
