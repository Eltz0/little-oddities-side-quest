module.exports = { title: 'check whether a clip loops without a jump', about: 'Drop a short clip and see how big the jump is when it starts over, and where to cut it so the jump is smallest.', h1: 'Does it loop?', lead: 'Drop in a Short or an AI clip. You see the jump when it starts over, and the best place to cut so it doesn\'t.',
vars: '--bg:#0d0f1e; --ink:#eef0ff; --field:#1b1f38; --line:#4d5485; --accent:#5ef0c0; --font:system-ui, "Segoe UI", sans-serif;', libs: ['draw'], uilibs: ['pictures'], media: true,
css: 'progress { width: 100%; accent-color: var(--accent); }',
body: `<div class="drop" id="drop"><label for="file">Clip, up to 90 seconds</label><input type="file" id="file" accept="video/*"></div>
<div class="row"><button id="demo">Try a made-up clip</button></div>
<div id="out" aria-live="polite"></div>`,
note: "It compares pictures, not sound or movement, so watch the cut before you post it. Your clip stays in this page." };
