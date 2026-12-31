module.exports = {
title: "find the shot whose color doesn't match the others",
about: 'Drop one still from each shot and see which ones are too warm, too dark or too washed out next to the rest.',
h1: ['Which shot', "doesn't belong?"],
lead: "Drop in one still from each shot. The one that's too warm, too dark or too washed out next to the others gets pointed out.",
demo: 'Try six made-up stills',
own: 'Check my stills',
libs: ['draw', 'pixels'],
uilibs: ['pictures'],
css: '#strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr)); gap: 10px; } #strip figure { margin: 0; border-radius: 16px; overflow: hidden; background: var(--mist); animation: rise .45s both; } #strip figure.off { box-shadow: 0 0 0 4px var(--lime), 0 0 0 5px #7da51f; } #strip canvas { width: 100%; display: block; } #strip figcaption { padding: 10px 14px 13px; font-size: 15px; line-height: 1.4; } #strip .off figcaption { font-weight: 600; }',
input: '<div class="drop" id="drop"><label for="file">Drop your stills here, in order</label><span class="soft small">Three or more. Export one frame from each shot.</span><input type="file" id="file" accept="image/*" multiple></div>',
halves: [['It compares', ['Brightness, contrast, warmth and tint, each still against the others', 'AI clips, stock footage and graded shots']], ['It misses', ['Shots that differ on purpose. A night shot among daytime ones will stand out.', 'Faces and skin. It looks at the whole frame.']]],
note: 'Your pictures stay in this page.' };
