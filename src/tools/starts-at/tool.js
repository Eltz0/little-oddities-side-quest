module.exports = {
title: 'how long until your video actually starts?',
about: 'Paste a transcript and see how many seconds go by before the video gets to the point.',
h1: ['When does your video', 'actually start?'],
lead: `Paste a transcript or a script. Hellos, channel plugs and "before we begin" don't count.`,
demo: 'Try a made-up intro',
own: 'Check my intro',
libs: ['draw', 'time', 'words', 'srt'],
css: '.said { line-height: 1.95; margin: 0; } .said span, .said strong { padding: 2px 4px; border-radius: 5px; box-decoration-break: clone; -webkit-box-decoration-break: clone; } .said strong { background: var(--lime); font-weight: 600; } .hello { background: #ffd3cb; } .plug { background: #ffe08a; } .windup { background: #ffd9b8; } .ad { background: #d6d9ff; } .key { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 14px; } .key span { padding: 3px 10px; border-radius: 8px; font: 500 13px var(--mono); }',
input: `<label class="top" for="text">Transcript, captions file text or script</label><textarea class="input" id="text" placeholder="Paste the first few minutes here"></textarea>
<div class="row" style="margin-top:12px"><label for="wpm">Words a minute</label><input type="number" id="wpm" value="150" min="80" max="260" style="width:110px"></div>`,
halves: [['It shows', ['The time of your first real line, and what it is', 'How long goes to hello, channel plugs and winding up', 'Every sentence it skipped, with the reason']], ['It misses', ["A slow opening that's doing its job. It can get marked too, so read the reasons and decide.", 'Languages other than English. It goes by phrases.']]],
note: 'Times come from the transcript when it has them. Nothing you paste leaves this page.' };
