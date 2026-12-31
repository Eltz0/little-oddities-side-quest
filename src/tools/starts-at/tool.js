module.exports = { title: 'how long until your video actually starts?', about: 'Paste a transcript and see how many seconds go by before the video gets to the point.', h1: 'When does your video actually start?', lead: 'Paste a transcript or a script. Hellos, channel plugs and "before we begin" don\'t count.',
vars: '--bg:#fffdf7; --ink:#1b1a17; --field:#fff; --line:#bdb7a8; --accent:#e23d28; --font:system-ui, "Segoe UI", sans-serif;', libs: ['draw', 'time', 'words', 'srt'],
css: `.said span { padding: 2px 3px; border-radius: 3px; box-decoration-break: clone; -webkit-box-decoration-break: clone; } .said { line-height: 1.9; max-width: 68ch; } .hello { background: #ffd9d2; } .plug { background: #ffe59a; } .windup { background: #ffe0c2; } .ad { background: #d9dcff; } .key { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0 0 14px; } .key span { padding: 1px 6px; border-radius: 3px; }`,
body: `<label for="text">Transcript, captions file text or script</label>
<textarea id="text"></textarea>
<div class="row"><button id="demo">Try a made-up intro</button><label for="wpm" style="margin:0">Words a minute</label><input type="number" id="wpm" value="150" min="80" max="260" style="width:100px"></div>
<div id="out" aria-live="polite"></div>`,
note: 'It goes by phrases, in English, so read its reasons and decide for yourself. Times in the transcript are used when there are any. Nothing you paste leaves this page.' };
