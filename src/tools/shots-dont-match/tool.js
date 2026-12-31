module.exports = { title: 'find the shot whose color doesn\'t match the others', about: 'Drop one still from each shot and see which ones are too warm, too dark or too washed out next to the rest.', h1: 'Which shot doesn\'t belong?', lead: 'Drop in one still from each shot. The one that\'s too warm, too dark or too washed out next to the others gets pointed out.',
vars: '--bg:#e7e4df; --ink:#1c1b19; --field:#faf8f5; --line:#a8a297; --accent:#c4391d; --font:system-ui, "Segoe UI", sans-serif; --wide:1060px;', libs: ['draw', 'pixels'], uilibs: ['pictures'],
css: `#strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 230px), 1fr)); gap: 16px; } #strip figure { margin: 0; background: #faf8f5; } #strip figure.off { outline: 4px solid var(--accent); } #strip canvas { width: 100%; display: block; } #strip figcaption { padding: 8px 10px 12px; }`,
body: `<div class="drop" id="drop"><label for="file">Stills, in order</label><input type="file" id="file" accept="image/*" multiple></div>
<div class="row"><button id="demo">Try six made-up stills</button></div>
<div id="out" aria-live="polite"></div>`,
note: 'A night shot in a daytime video will stand out, and that may be the point. It looks at the whole frame, not at faces. Your pictures stay in this page.' };
