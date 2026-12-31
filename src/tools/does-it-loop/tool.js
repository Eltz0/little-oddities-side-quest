module.exports = {
title: 'check whether a clip loops without a jump',
about: 'Drop a short clip and see how big the jump is when it starts over, and where to cut it so the jump is smallest.',
h1: ['Can you see it', 'start over?'],
lead: "Drop in a Short or an AI clip. You see the jump when it starts over, and the best place to cut so it doesn't.",
demo: 'Try a made-up clip',
own: 'Check my clip',
libs: ['draw'],
uilibs: ['pictures'],
media: true,
input: '<div class="drop" id="drop"><label for="file">Drop your clip here</label><span class="soft small">Up to 90 seconds, in any format your browser can play</span><input type="file" id="file" accept="video/*"></div>',
halves: [['It shows', ['The last and first frame side by side, and on top of each other', 'How big the jump is next to a normal frame change', 'The best start and end for a clean loop']], ['It misses', ['A jump in the sound', 'Something that was moving left and now moves right. Watch the cut before you post it.']]],
note: 'Your clip stays in this page.' };
